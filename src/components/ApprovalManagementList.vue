<script setup>
import { computed, markRaw, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { AgGridVue } from 'ag-grid-vue3'
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-quartz.css'
import '../styles/og-listview.css'
import { APPROVAL_ROWS, APPROVAL_MODULES, APPROVAL_STATUSES } from '../data/approvalManagements'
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

// Admin > Approval Managements list: the live CRM's list view (/admin/approval-managements).
// Markup, class names, sizing rules and CSS come from the live page (styles/og-listview.css).
const rows = APPROVAL_ROWS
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

// ---- favourites ----
const favorites = ref(new Set())
const sortingFavourites = ref(false)
const gridApi = shallowRef(null)

// ---- filters (header filter boxes) ----
const filters = ref({})
const pad = (n) => String(n).padStart(2, '0')
const sameDay = (d, iso) => {
  const [y, m, day] = iso.split('-').map(Number)
  return d.getFullYear() === y && d.getMonth() + 1 === m && d.getDate() === day
}
const context = {
  favorites,
  sortingFavourites,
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
    gridApi.value?.onSortChanged?.()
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
const isExternalFilterPresent = () => Object.keys(filters.value).length > 0
const doesExternalFilterPass = (node) => {
  const d = node.data
  for (const [col, v] of Object.entries(filters.value)) {
    const cell = d[col]
    if (Array.isArray(v)) {
      if (!v.includes(cell)) return false
    } else if (cell instanceof Date) {
      if (!sameDay(cell, v)) return false
    } else if (!String(cell).toLowerCase().includes(String(v).toLowerCase())) return false
  }
  return true
}
function resortRows() {
  // "Sort favourites to top": starred rows first, otherwise the existing column sort order
  const api = gridApi.value
  if (!api) return
  const fav = favorites.value
  api.setGridOption('rowData', sortingFavourites.value ? [...rows].sort((a, b) => Number(fav.has(b.id)) - Number(fav.has(a.id))) : rows)
}

// ---- date / column helpers ----
const formatDateTime = ({ value }) => {
  if (!(value instanceof Date)) return ''
  const h = value.getHours()
  return `${pad(value.getDate())}/${pad(value.getMonth() + 1)}/${value.getFullYear()} ${pad(h % 12 || 12)}:${pad(value.getMinutes())} ${h >= 12 ? 'PM' : 'AM'}`
}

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
const textFilter = { floatingFilterComponent: markRaw(OgFilterText) }
const selectFilter = (options) => ({
  floatingFilterComponent: markRaw(OgFilterMultiSelect),
  floatingFilterComponentParams: { options },
})
const dateFilter = { floatingFilterComponent: markRaw(OgFilterDate) }

const columnDefs = [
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
  {
    ...colBase, ...textFilter, colId: 'name', field: 'name', headerName: 'Approval Name', headerTooltip: 'Approval Name',
    pinned: 'left', width: 164, minWidth: 100, sortable: true,
    cellRenderer: markRaw(OgCell), cellRendererParams: { kind: 'name' },
    headerClass: 'ag-lv-pinned-header', cellClass: ['ag-cell', 'ag-lv-pinned-cell'],
  },
  {
    ...colBase, ...selectFilter(APPROVAL_MODULES), colId: 'module', field: 'module', headerName: 'Modules', headerTooltip: 'Modules',
    width: 161, minWidth: 110, sortable: true, cellRenderer: markRaw(OgCell), cellClass: ['ag-cell'],
  },
  {
    ...colBase, ...selectFilter(APPROVAL_STATUSES), colId: 'status', field: 'status', headerName: 'Status', headerTooltip: 'Status',
    width: 161, minWidth: 110, sortable: true, cellRenderer: markRaw(OgCell), cellClass: ['ag-cell'],
  },
  {
    ...colBase, ...dateFilter, colId: 'createdAt', field: 'createdAt', headerName: 'Created At', headerTooltip: 'Created At',
    width: 161, minWidth: 150, sortable: true, valueFormatter: formatDateTime, cellRenderer: markRaw(OgCell), cellClass: ['ag-cell'],
  },
  {
    ...colBase, ...dateFilter, colId: 'updatedAt', field: 'updatedAt', headerName: 'Updated At', headerTooltip: 'Updated At',
    width: 161, minWidth: 150, sort: 'desc', sortable: true, valueFormatter: formatDateTime, cellRenderer: markRaw(OgCell), cellClass: ['ag-cell'],
  },
  {
    ...colBase, ...textFilter, colId: 'createdBy', field: 'createdBy', headerName: 'Created By', headerTooltip: 'Created By',
    width: 161, minWidth: 110, sortable: true, cellRenderer: markRaw(OgCell), cellRendererParams: { kind: 'relate' }, cellClass: ['ag-cell'],
  },
  {
    ...colBase, ...textFilter, colId: 'updatedBy', field: 'updatedBy', headerName: 'Updated By', headerTooltip: 'Updated By',
    width: 161, minWidth: 110, sortable: true, cellRenderer: markRaw(OgCell), cellRendererParams: { kind: 'relate' }, cellClass: ['ag-cell'],
  },
]
const defaultColDef = { unSortIcon: true }
const rowSelection = { mode: 'multiRow', checkboxes: false, headerCheckbox: false, enableClickSelection: false }
const getRowId = (p) => String(p.data.id)

// ---- pagination (footer is the live CRM's paginator, grid shows one page of rows) ----
const rowsPerPage = ref(25)
const currentPage = ref(1)
const totalRecords = ref(rows.length)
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

const fitColumns = () => gridApi.value?.sizeColumnsToFit()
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
</script>

<template>
  <div id="listview-app" ref="appRoot" class="og-listview-host">
    <div class="layout">
      <div class="layout-main">
        <div class="ab-two-row-wrapper">
          <div class="ab-breadcrumb-row">
            <RouterLink to="/admin/panel" class="bc-link">Admin</RouterLink>
            <span class="bc-sep">➤</span>
            <RouterLink to="/admin/panel" class="bc-link">Features</RouterLink>
            <span class="bc-sep">➤</span>
            <RouterLink to="/admin/approval-managements" class="bc-link">Approval Managements</RouterLink>
            <span class="bc-sep">➤</span>
            <span class="bc-current">List</span>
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
                <div class="density-btn-wrap">
                  <button class="p-button p-component p-button-icon-only p-button-secondary p-button-sm ab-icon-only ab-secondary-btn--active" data-p="small icon-only" type="button" data-p-severity="secondary" title="Layout">
                    <span class="material-symbols-outlined" aria-hidden="true" style="font-size: 1.429em">format_line_spacing</span>
                  </button>
                </div>
                <button class="p-button p-component p-button-icon-only p-button-secondary p-button-sm ab-icon-only" data-p="small icon-only" type="button" data-p-severity="secondary" title="Columns">
                  <span class="material-symbols-outlined" aria-hidden="true" style="font-size: 1.429em">view_column</span>
                </button>
                <button class="p-button p-component p-button-secondary p-button-text p-button-sm ab-secondary-btn ab-secondary-btn--with-label" data-p="small text" type="button" aria-label="Advance Search" data-p-severity="secondary">
                  <span class="material-symbols-outlined" aria-hidden="true" style="font-size: 1.429em">filter_alt</span>
                  <span class="p-button-label" data-p="small">Advance Search</span>
                </button>
                <a class="p-button p-component p-button-primary p-button-sm create-btn" data-p="small" aria-label="Create" data-p-severity="primary" href="#" @click.prevent>
                  <span class="material-symbols-outlined" aria-hidden="true" style="font-size: 1.429em">add</span>
                  <span class="p-button-label" data-p="small">Create</span>
                </a>
              </div>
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

<style>
/* Same fixed content box the other pages use: below the 50px header, right of the 55px sidebar, above the 31px footer. */
.og-listview-host {
  position: fixed;
  top: 50px;
  left: 55px;
  right: 0;
  bottom: 39px; /* 31px footer + an 8px gap */
  overflow: hidden;
}
#listview-app.og-listview-host .layout {
  height: 100%;
}
</style>
