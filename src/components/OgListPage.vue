<script setup>
import { computed, markRaw, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { AgGridVue } from 'ag-grid-vue3'
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-quartz.css'
import '../styles/og-listview.css'
import OG_MODULES from '../data/ogModules.json'
import { buildOgRows, buildScorecard, formatMoney, formatDateTime, formatDate } from '../data/ogRows'
import OgCheckboxCell from './og/OgCheckboxCell.vue'
import OgCheckboxHeader from './og/OgCheckboxHeader.vue'
import OgFavCell from './og/OgFavCell.vue'
import OgFavHeader from './og/OgFavHeader.vue'
import OgCell from './og/OgCell.vue'
import OgFilterText from './og/OgFilterText.vue'
import OgFilterMultiSelect from './og/OgFilterMultiSelect.vue'
import OgFilterDate from './og/OgFilterDate.vue'
import OgPaginator from './og/OgPaginator.vue'

ModuleRegistry.registerModules([AllCommunityModule])

// One list view for every sidebar module: the live CRM's list (same markup, classes and CSS as Approval Managements),
// driven by that module's captured definition in data/ogModules.json (columns, filters, scorecard, toolbar).
const props = defineProps({
  groupLabel: String,
  moduleName: String,
  modulePath: String,
  siblings: { type: Array, default: () => [] },
})
const router = useRouter()
// Only Quotations has a Create page so far (Step 1 of the form); the other modules' Create buttons stay inert.
const onCreate = () => { if (props.moduleName === 'Quotations') router.push(`${props.modulePath}/create`) }

const def = computed(() => OG_MODULES[`${props.groupLabel}/${props.moduleName}`])
const rows = computed(() => buildOgRows(def.value, props.groupLabel, props.moduleName))
const scorecard = computed(() => buildScorecard(def.value))
const hasScorecard = computed(() => scorecard.value.length > 0)
const loading = ref(true)

// ---- sizing: the live CRM derives grid heights from the page font size (32/14 and 40/14 em) ----
const appRoot = ref(null)
const fontSize = ref(14)
const readFont = () => {
  if (appRoot.value) {
    const f = parseFloat(getComputedStyle(appRoot.value).fontSize)
    if (!Number.isNaN(f)) fontSize.value = f
  }
}
const rowHeight = computed(() => (32 / 14) * fontSize.value)
const headerHeight = computed(() => (32 / 14) * fontSize.value)
const floatingFiltersHeight = computed(() => (40 / 14) * fontSize.value)

// ---- toolbar ----
const showScorecard = ref(true)
const activeTab = ref('All')
const toolbar = computed(() => def.value.buttons || [])
const iconOnly = (b) => !b.label && !b.create

// ---- favourites ----
const favorites = ref(new Set())
const sortingFavourites = ref(false)
const gridApi = shallowRef(null)

// ---- filters (header filter boxes + scorecard tab) ----
const filters = ref({})
const pad = (n) => String(n).padStart(2, '0')
const sameDay = (d, iso) => {
  const [y, m, day] = iso.split('-').map(Number)
  return d.getFullYear() === y && d.getMonth() + 1 === m && d.getDate() === day
}
const context = {
  favorites,
  sortingFavourites,
  openRecord: (data) => router.push(`${props.modulePath}/${data.id}`),
  toggleFavorite(id) {
    const next = new Set(favorites.value)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    favorites.value = next
    gridApi.value?.refreshCells({ columns: ['__lv_fav__'], force: true })
    if (sortingFavourites.value) gridApi.value?.onFilterChanged()
  },
  toggleFavouriteSort() {
    sortingFavourites.value = !sortingFavourites.value
    gridApi.value?.refreshHeader()
    resortRows()
  },
  setFilter(colId, value) {
    const next = { ...filters.value }
    if (value === '' || value == null || (Array.isArray(value) && value.length === 0)) delete next[colId]
    else next[colId] = value
    filters.value = next
    gridApi.value?.onFilterChanged()
    syncCounts()
  },
}
const isExternalFilterPresent = () => Object.keys(filters.value).length > 0 || (hasScorecard.value && activeTab.value !== 'All')
const doesExternalFilterPass = (node) => {
  const d = node.data
  if (hasScorecard.value && activeTab.value !== 'All' && d.__tab !== activeTab.value) return false
  for (const [col, v] of Object.entries(filters.value)) {
    const cell = d[col]
    if (Array.isArray(v)) {
      if (!v.includes(cell)) return false
    } else if (cell instanceof Date) {
      if (!sameDay(cell, v)) return false
    } else if (!String(cell ?? '').toLowerCase().includes(String(v).toLowerCase())) return false
  }
  return true
}
function resortRows() {
  const api = gridApi.value
  if (!api) return
  const fav = favorites.value
  api.setGridOption('rowData', sortingFavourites.value ? [...rows.value].sort((a, b) => Number(fav.has(b.id)) - Number(fav.has(a.id))) : rows.value)
}
function pickTab(label) {
  activeTab.value = label
  currentPage.value = 1
  gridApi.value?.onFilterChanged()
  syncCounts()
}

// ---- columns ----
const colBase = {
  resizable: true,
  suppressHeaderMenuButton: true,
  suppressMovable: true,
  filter: 'agTextColumnFilter',
  floatingFilter: true,
  autoHeight: true,
  wrapText: true,
  cellDataType: false,
}
const optionsFor = (c) => [...new Set(rows.value.map((r) => r[c.id]).filter((v) => v !== '' && v != null))].map(String).sort()

const columnDefs = computed(() => {
  const fixed = [
    {
      colId: '__lv_cb__', field: '__lv_cb__', headerName: '', width: 40, minWidth: 40, maxWidth: 40,
      pinned: 'left', lockPinned: true, lockPosition: true, sortable: false, resizable: false, filter: false,
      floatingFilter: false, cellRenderer: markRaw(OgCheckboxCell), headerComponent: markRaw(OgCheckboxHeader),
      suppressHeaderMenuButton: true, suppressMovable: true,
      cellClass: 'ag-lv-checkbox-col', headerClass: 'ag-lv-checkbox-header',
    },
    {
      colId: '__lv_fav__', field: '__lv_fav__', headerName: '', width: 36, minWidth: 36, maxWidth: 36,
      pinned: 'left', lockPinned: true, lockPosition: true, sortable: false, resizable: false, filter: false,
      floatingFilter: false, cellRenderer: markRaw(OgFavCell), headerComponent: markRaw(OgFavHeader),
      suppressHeaderMenuButton: true, suppressMovable: true,
      cellClass: 'ag-lv-fav-col', headerClass: 'ag-lv-fav-header',
    },
  ]
  const data = def.value.columns.map((c) => {
    const col = {
      ...colBase,
      colId: c.id, field: c.id, headerName: c.name, headerTooltip: c.name,
      width: c.width, minWidth: Math.min(c.width, 100), sortable: c.sortable,
      cellRenderer: markRaw(OgCell), cellClass: ['ag-cell'],
    }
    if (c.pinned) {
      col.pinned = 'left'
      col.headerClass = 'ag-lv-pinned-header'
      col.cellClass = ['ag-cell', 'ag-lv-pinned-cell']
    }
    if (c.type === 'link') col.cellRendererParams = { kind: c.pinned ? 'name' : 'relate' }
    if (c.type === 'currency') { col.valueFormatter = ({ value }) => (value == null || value === '' ? '' : formatMoney(value)); col.cellClass = ['ag-cell', 'ag-right-aligned-cell'] }
    if (c.type === 'number') col.cellClass = ['ag-cell', 'ag-right-aligned-cell']
    if (c.type === 'datetime') col.valueFormatter = ({ value }) => formatDateTime(value)
    if (c.type === 'date') col.valueFormatter = ({ value }) => formatDate(value)
    if (c.dash) col.valueFormatter = ({ value }) => (value == null || value === '' ? '—' : value)
    if (c.filter === 'select') Object.assign(col, { floatingFilterComponent: markRaw(OgFilterMultiSelect), floatingFilterComponentParams: { options: optionsFor(c) } })
    else if (c.filter === 'date') col.floatingFilterComponent = markRaw(OgFilterDate)
    else if (c.filter === 'text') col.floatingFilterComponent = markRaw(OgFilterText)
    else { col.filter = false; col.floatingFilter = false }
    if (c.id === 'updated_at') col.sort = 'desc'
    return col
  })
  return [...fixed, ...data]
})
const defaultColDef = { unSortIcon: true }
const rowSelection = { mode: 'multiRow', checkboxes: false, headerCheckbox: false, enableClickSelection: false }
const getRowId = (p) => String(p.data.id)

// ---- pagination (the live CRM's paginator; the grid shows one page of rows) ----
const rowsPerPage = ref(25)
const currentPage = ref(1)
const totalRecords = ref(rows.value.length)
const pageSizeOptions = [10, 25, 50, 100]

function syncCounts() {
  const api = gridApi.value
  if (!api) return
  totalRecords.value = api.getDisplayedRowCount()
  const pages = Math.max(1, Math.ceil(totalRecords.value / rowsPerPage.value))
  if (currentPage.value > pages) currentPage.value = pages
  api.paginationGoToPage(currentPage.value - 1)
}
const onPage = (p) => {
  currentPage.value = p
  gridApi.value?.paginationGoToPage(p - 1)
}
const onSize = (n) => {
  rowsPerPage.value = n
  currentPage.value = 1
  gridApi.value?.setGridOption('paginationPageSize', n)
  syncCounts()
}

// Wide modules (Leads has 26 columns) scroll horizontally on the live CRM at their own widths; only narrow ones stretch.
const fitColumns = () => {
  const api = gridApi.value
  const host = appRoot.value?.querySelector('.ag-lv-grid')
  if (!api || !host) return
  const total = 40 + 36 + def.value.columns.reduce((s, c) => s + c.width, 0)
  if (total < host.clientWidth) api.sizeColumnsToFit()
}
let fitFrame = null
const scheduleFit = () => {
  cancelAnimationFrame(fitFrame)
  fitFrame = requestAnimationFrame(fitColumns)
}
const onGridReady = (params) => {
  gridApi.value = params.api
  syncCounts()
  scheduleFit()
}

let loadTimer = null
let resizeTimer = null
const onResize = () => {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(readFont, 100)
}
onMounted(() => {
  readFont()
  requestAnimationFrame(readFont)
  window.addEventListener('resize', onResize)
  loadTimer = setTimeout(() => (loading.value = false), 1000)
})
onBeforeUnmount(() => {
  clearTimeout(loadTimer)
  clearTimeout(resizeTimer)
  cancelAnimationFrame(fitFrame)
  window.removeEventListener('resize', onResize)
})

const GREY = { bg: '#f4f6f6', border: '#99a3a4', text: '#424949' }
const tabStyle = (t) =>
  t.isAll
    ? { background: '#f2f2f2', borderColor: '#454545 #454545 #454545 #1c1c1c', minWidth: `${t.minWidth}px` }
    : { '--sc-tab-theme-bg': (t.theme || GREY).bg, '--sc-tab-theme-border': (t.theme || GREY).border, '--sc-tab-theme-text': (t.theme || GREY).text, minWidth: `${t.minWidth}px` }
const allText = { color: '#1c1c1c' }
const badgeStyle = (t) =>
  t.isAll
    ? { color: '#1c1c1c', background: '#f2f2f2', borderColor: '#454545' }
    : { color: (t.theme || GREY).text, background: (t.theme || GREY).bg, borderColor: (t.theme || GREY).border }
</script>

<template>
  <div id="listview-app" ref="appRoot" class="og-listview-host">
    <div class="layout">
      <div class="layout-main">
        <div class="ab-two-row-wrapper">
          <div class="ab-breadcrumb-row">
            <template v-for="(b, i) in def.breadcrumb" :key="i">
              <span v-if="i > 0" class="bc-sep">➤</span>
              <RouterLink v-if="i < def.breadcrumb.length - 1" :to="modulePath" class="bc-link">{{ b }}</RouterLink>
              <span v-else class="bc-current">{{ b }}</span>
            </template>
          </div>
          <div class="actionbar">
            <div class="ab-saved-search-anchor">
              <div class="p-select p-component p-inputwrapper p-select-sm p-inputfield-sm view-select" data-p="small">
                <span class="p-select-label p-placeholder" tabindex="0" role="combobox" aria-label="Save Search" aria-haspopup="listbox" aria-expanded="false">Save Search</span>
                <div class="p-select-dropdown">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" class="p-icon p-select-dropdown-icon">
                    <path d="M7.01744 10.398C6.91269 10.3985 6.8089 10.378 6.71215 10.3379C6.61542 10.2977 6.52766 10.2386 6.45405 10.1641L1.13907 4.84913C1.03306 4.69404 0.985221 4.5065 1.00399 4.31958C1.02276 4.13266 1.10693 3.95838 1.24166 3.82747C1.37639 3.69655 1.55301 3.61742 1.74039 3.60402C1.92777 3.59062 2.11386 3.64382 2.26584 3.75424L7.01744 8.47394L11.769 3.75424C11.9189 3.65709 12.097 3.61306 12.2748 3.62921C12.4527 3.64535 12.6199 3.72073 12.7498 3.84328C12.8797 3.96582 12.9647 4.12842 12.9912 4.30502C13.0177 4.48162 12.9841 4.662 12.8958 4.81724L7.58083 10.1322C7.50996 10.2125 7.42344 10.2775 7.32656 10.3232C7.22968 10.3689 7.12449 10.3942 7.01744 10.398Z" fill="currentColor" />
                  </svg>
                </div>
              </div>
            </div>
            <div class="ab-dynamic-right">
              <div class="ab-right">
                <template v-for="(b, i) in toolbar" :key="i">
                  <div v-if="b.icon === 'format_line_spacing'" class="density-btn-wrap">
                    <button class="p-button p-component p-button-icon-only p-button-secondary p-button-sm ab-icon-only ab-secondary-btn--active" data-p="small icon-only" type="button" data-p-severity="secondary" title="Layout">
                      <span class="material-symbols-outlined" aria-hidden="true" style="font-size: 1.429em">format_line_spacing</span>
                    </button>
                  </div>
                  <button
                    v-else-if="b.icon === 'bar_chart'"
                    :class="['p-button p-component p-button-icon-only p-button-secondary p-button-sm ab-icon-only', { 'ab-secondary-btn--active': showScorecard }]"
                    data-p="small icon-only" type="button" data-p-severity="secondary"
                    :title="showScorecard ? 'Hide Scorecard' : 'Show Scorecard'"
                    @click="showScorecard = !showScorecard"
                  >
                    <span class="material-symbols-outlined" aria-hidden="true" style="font-size: 1.429em">bar_chart</span>
                  </button>
                  <a
                    v-else-if="b.create"
                    class="p-button p-component p-button-primary p-button-sm create-btn" data-p="small" aria-label="Create" data-p-severity="primary" href="#" @click.prevent="onCreate"
                  >
                    <span class="material-symbols-outlined" aria-hidden="true" style="font-size: 1.429em">add</span>
                    <span class="p-button-label" data-p="small">Create</span>
                  </a>
                  <component
                    :is="b.tag === 'A' ? 'a' : 'button'"
                    v-else-if="iconOnly(b)"
                    class="p-button p-component p-button-icon-only p-button-secondary p-button-sm ab-icon-only" data-p="small icon-only"
                    :type="b.tag === 'A' ? undefined : 'button'" :href="b.tag === 'A' ? '#' : undefined" data-p-severity="secondary" :title="b.title"
                    @click.prevent
                  >
                    <span class="material-symbols-outlined" aria-hidden="true" style="font-size: 1.429em">{{ b.icon }}</span>
                  </component>
                  <component
                    :is="b.tag === 'A' ? 'a' : 'button'"
                    v-else
                    class="p-button p-component p-button-secondary p-button-text p-button-sm ab-secondary-btn ab-secondary-btn--with-label" data-p="small text"
                    :type="b.tag === 'A' ? undefined : 'button'" :href="b.tag === 'A' ? '#' : undefined" :aria-label="b.label" data-p-severity="secondary"
                    @click.prevent
                  >
                    <span v-if="b.icon" class="material-symbols-outlined" aria-hidden="true" style="font-size: 1.429em">{{ b.icon }}</span>
                    <span class="p-button-label" data-p="small">{{ b.label }}</span>
                  </component>
                </template>
              </div>
            </div>
          </div>
        </div>

        <div v-if="hasScorecard && showScorecard" class="scorecard-container">
          <div class="scorecard-bar">
            <div
              v-for="t in scorecard"
              :key="t.label"
              :class="['score-tab', { active: t.label === activeTab }]"
              :style="tabStyle(t)"
              @click="pickTab(t.label)"
            >
              <div class="score-tab__top">
                <span class="score-tab__label" :title="t.label" :style="t.isAll ? allText : undefined">{{ t.label }}</span>
                <span class="score-tab__pct" :style="t.isAll ? { ...allText, borderRadius: '999px', padding: '1px 6px' } : undefined">{{ t.pct }}</span>
              </div>
              <div class="score-tab__count-row">
                <div class="score-tab__count" :style="t.isAll ? allText : undefined">{{ t.count }}</div>
                <span v-if="t.amount" class="score-tab__amount-badge" :style="badgeStyle(t)">{{ t.amount }}</span>
              </div>
            </div>
          </div>
          <div class="scorecard-controls">
            <div class="scorecard-control-col">
              <button type="button" class="scorecard-control-btn settings-btn" title="Scorecard Settings">
                <span class="material-symbols-outlined" aria-hidden="true">settings</span>
              </button>
            </div>
          </div>
        </div>

        <div class="content-area">
          <div class="datatable-region">
            <div class="table-wrapper" style="display: flex; flex-direction: column; height: 100%; position: relative">
              <template v-if="loading">
                <div class="lv-loading-bar" aria-hidden="true" />
                <div class="lv-skeleton-overlay" aria-hidden="true">
                  <div v-for="n in 50" :key="n" class="lv-skeleton-line" />
                </div>
              </template>
              <div class="ag-theme-quartz ag-lv-grid lv-density--compact lv-wrap" style="flex: 1 1 0%; min-height: 0; overflow: hidden; position: relative">
                <AgGridVue
                  :key="`${groupLabel}/${moduleName}`"
                  theme="legacy"
                  style="position: absolute; inset: 0; height: 100%; width: 100%"
                  :row-data="rows"
                  :column-defs="columnDefs"
                  :default-col-def="defaultColDef"
                  :context="context"
                  :row-height="rowHeight"
                  :header-height="headerHeight"
                  :floating-filters-height="floatingFiltersHeight"
                  :row-selection="rowSelection"
                  :get-row-id="getRowId"
                  :is-external-filter-present="isExternalFilterPresent"
                  :does-external-filter-pass="doesExternalFilterPass"
                  :pagination="true"
                  :pagination-page-size="rowsPerPage"
                  :suppress-pagination-panel="true"
                  :animate-rows="false"
                  :suppress-column-virtualisation="true"
                  :suppress-row-virtualisation="true"
                  :row-buffer="25"
                  :suppress-movable-columns="true"
                  :suppress-drag-leave-hides-columns="true"
                  :enable-cell-text-selection="true"
                  :suppress-cell-focus="true"
                  :suppress-multi-sort="true"
                  @grid-ready="onGridReady"
                  @grid-size-changed="scheduleFit"
                  @first-data-rendered="scheduleFit"
                />
              </div>
              <OgPaginator
                :current-page="currentPage"
                :rows-per-page="rowsPerPage"
                :total-records="totalRecords"
                :options="pageSizeOptions"
                :loading="loading"
                @page="onPage"
                @size="onSize"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
