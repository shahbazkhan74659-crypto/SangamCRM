<script setup>
import { computed, markRaw, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AgGridVue } from 'ag-grid-vue3'
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-quartz.css'
import { getModuleConfig } from '../data/moduleListConfigs'
import ListViewSkeleton from './ListViewSkeleton.vue'
import LinkCell from './cells/LinkCell.vue'
import CurrencyCell from './cells/CurrencyCell.vue'
import DashCell from './cells/DashCell.vue'
import CommentCell from './cells/CommentCell.vue'
import StarCell from './cells/StarCell.vue'

ModuleRegistry.registerModules([AllCommunityModule])

const props = defineProps({
  groupLabel: String,
  moduleName: String,
  modulePath: String,
  siblings: { type: Array, default: () => [] },
})

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]

const route = useRoute()
const router = useRouter()

const config = computed(() => getModuleConfig(props.groupLabel, props.moduleName))

// No real cross-module relations exist in the mock data, so a selected
// record's "equivalent" row in a sibling module is derived deterministically
// from its own index (lead-7 -> that sibling's 7th row, wrapped to its
// actual row count) rather than picked at random on every click.
function resolveSiblingRecordPath(sibling, selectedRow) {
  if (!selectedRow) return sibling.path
  const match = /-(\d+)$/.exec(String(selectedRow.id))
  const index = match ? Number(match[1]) : 0
  const targetRows = getModuleConfig(props.groupLabel, sibling.name).rows
  if (targetRows.length === 0) return sibling.path
  return `${sibling.path}/${targetRows[index % targetRows.length].id}`
}

const STAR_COLUMN = {
  colId: 'star',
  headerName: '',
  pinned: 'left',
  width: 36,
  minWidth: 36,
  maxWidth: 36,
  filter: false,
  sortable: false,
  resizable: false,
  suppressHeaderMenuButton: true,
  cellRenderer: markRaw(StarCell),
}

function buildColumnDefs(fields) {
  const dataCols = fields.map((f) => {
    const col = {
      field: f.field,
      headerName: f.headerName,
      pinned: f.pinned,
      width: f.width,
      flex: f.flex,
      minWidth: f.minWidth,
    }
    if (f.type === 'link') col.cellRenderer = markRaw(LinkCell)
    if (f.type === 'currency') col.cellRenderer = markRaw(CurrencyCell)
    if (f.type === 'dash') {
      col.cellRenderer = markRaw(DashCell)
      col.filter = false
      col.sortable = false
    }
    if (f.type === 'comment') {
      col.cellRenderer = markRaw(CommentCell)
      col.wrapText = true
      col.autoHeight = true
      col.cellClass = 'lv-wrap-cell'
    }
    if (f.type === 'number') col.type = 'rightAligned'
    return col
  })
  return [STAR_COLUMN, ...dataCols]
}

const activeTab = ref('all')
const gridApi = shallowRef(null)
const pageInfo = ref({ page: 0, totalPages: 1, rowCount: config.value.rows.length, pageSize: 10 })
const selectedCount = ref(0)
const selectedRow = ref(null)
const openTabMenu = ref(null)
const tabsRowRef = ref(null)
const loading = ref(true)

let loadTimer = null
onMounted(() => {
  loadTimer = setTimeout(() => (loading.value = false), 1000)
  document.addEventListener('mousedown', handleOutsideClick)
})
onBeforeUnmount(() => {
  clearTimeout(loadTimer)
  document.removeEventListener('mousedown', handleOutsideClick)
})

function handleOutsideClick(e) {
  if (openTabMenu.value && tabsRowRef.value && !tabsRowRef.value.contains(e.target)) {
    openTabMenu.value = null
  }
}

const dropdownTabsMode = computed(() => props.groupLabel === 'Sales' && selectedCount.value === 1)

const favorites = new Set()
const context = {
  favorites,
  modulePath: props.modulePath,
  toggleFavorite(id) {
    if (favorites.has(id)) favorites.delete(id)
    else favorites.add(id)
    gridApi.value?.redrawRows()
  },
}

const columnDefs = computed(() => buildColumnDefs(config.value.fields))

const displayedRows = computed(() => {
  if (activeTab.value === 'all') return config.value.rows
  return config.value.rows.filter((r) => r.statusKey === activeTab.value)
})

const defaultColDef = {
  sortable: true,
  filter: true,
  floatingFilter: true,
  resizable: true,
  suppressHeaderMenuButton: true,
}

const rowSelection = { mode: 'multiRow', checkboxes: true, headerCheckbox: true }
const selectionColumnDef = {
  pinned: 'left',
  width: 40,
  resizable: false,
  sortable: false,
  suppressHeaderMenuButton: true,
}
const getRowId = (p) => String(p.data.id)

const onGridReady = (params) => {
  gridApi.value = params.api
}

watch([activeTab, gridApi], () => {
  gridApi.value?.paginationGoToPage(0)
})

function syncPageInfo(api) {
  if (!api) return
  pageInfo.value = {
    page: api.paginationGetCurrentPage(),
    totalPages: Math.max(api.paginationGetTotalPages(), 1),
    rowCount: api.paginationGetRowCount(),
    pageSize: api.paginationGetPageSize(),
  }
}

const onPaginationChanged = (params) => syncPageInfo(params.api)

const onSelectionChanged = (params) => {
  const selected = params.api.getSelectedRows()
  selectedCount.value = selected.length
  selectedRow.value = selected.length === 1 ? selected[0] : null
  openTabMenu.value = null
}

const goToPage = (n) => gridApi.value?.paginationGoToPage(n)

const changePageSize = (size) => {
  if (!gridApi.value) return
  gridApi.value.setGridOption('paginationPageSize', size)
  syncPageInfo(gridApi.value)
}

const rangeStart = computed(() =>
  pageInfo.value.rowCount === 0 ? 0 : pageInfo.value.page * pageInfo.value.pageSize + 1
)
const rangeEnd = computed(() =>
  Math.min(pageInfo.value.rowCount, (pageInfo.value.page + 1) * pageInfo.value.pageSize)
)

const toggleTabMenu = (path) => {
  openTabMenu.value = openTabMenu.value === path ? null : path
}
const openSibling = (s) => {
  openTabMenu.value = null
  router.push(resolveSiblingRecordPath(s, selectedRow.value))
}
const openSiblingNewTab = (s) => {
  openTabMenu.value = null
  window.open(router.resolve(resolveSiblingRecordPath(s, selectedRow.value)).href, '_blank', 'noopener,noreferrer')
}

const formatAmount = (amount) => (amount >= 1000 ? `${(amount / 1000).toFixed(2)}K` : amount)
</script>

<template>
  <div class="module-list-page">
    <ListViewSkeleton v-if="loading" />

    <template v-else>
      <div class="ab-two-row-wrapper">
        <div class="ab-breadcrumb-row">
          <RouterLink class="bc-link" to="/">{{ config.breadcrumbLabel }}</RouterLink>
          <span class="bc-sep">➤</span>
          <span class="bc-current">List</span>
        </div>
        <div v-if="siblings.length > 1" ref="tabsRowRef" class="ab-module-tabs-row">
          <template v-for="s in siblings" :key="s.path">
            <RouterLink
              v-if="!dropdownTabsMode || s.path === route.path"
              :to="s.path"
              :class="['ab-module-tab', { active: s.path === route.path }]"
            >
              {{ s.name }}
              <span class="material-symbols-outlined ab-module-tab-caret">expand_more</span>
            </RouterLink>
            <div v-else class="ab-module-tab-dropdown">
              <button
                type="button"
                :class="['ab-module-tab-dropdown-btn', { open: openTabMenu === s.path }]"
                @click="toggleTabMenu(s.path)"
              >
                {{ s.name }}
                <span class="material-symbols-outlined ab-module-tab-caret">expand_more</span>
              </button>
              <div v-if="openTabMenu === s.path" class="ab-module-tab-menu">
                <button type="button" class="ab-module-tab-menu-item" @click="openSibling(s)">Open</button>
                <button type="button" class="ab-module-tab-menu-item" @click="openSiblingNewTab(s)">
                  Open in New Tab
                </button>
              </div>
            </div>
          </template>
        </div>
        <div class="actionbar">
          <div class="ab-saved-search-anchor">
            <button type="button" class="view-select">
              Save Search
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                <path fill="currentColor" d="M7 10l5 5 5-5z" />
              </svg>
            </button>
          </div>
          <div class="ab-dynamic-right">
            <div class="ab-right">
              <button type="button" class="ab-icon-only" title="Hide Scorecard">
                <span class="material-symbols-outlined">bar_chart</span>
              </button>
              <button type="button" class="ab-icon-only" title="Import">
                <span class="material-symbols-outlined">input</span>
              </button>
              <button type="button" class="ab-icon-only" title="Layout">
                <span class="material-symbols-outlined">format_line_spacing</span>
              </button>
              <button type="button" class="ab-icon-only" title="Columns">
                <span class="material-symbols-outlined">view_column</span>
              </button>
              <button type="button" class="ab-secondary-btn ab-secondary-btn--with-label" title="Advance Search">
                <span class="material-symbols-outlined">filter_alt</span>
                Advance Search
              </button>
              <button type="button" class="create-btn">
                <span class="material-symbols-outlined">add</span>
                Create
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="scorecard-container">
        <div class="scorecard-bar">
          <button
            v-for="tab in config.scorecardTabs"
            :key="tab.key"
            type="button"
            :class="['score-tab', { active: activeTab === tab.key }]"
            :style="{ backgroundColor: tab.palette.bg, borderLeftColor: tab.palette.border }"
            @click="activeTab = tab.key"
          >
            <div class="score-tab__top">
              <span class="score-tab__label" :style="{ color: tab.palette.label }">{{ tab.label }}</span>
              <span
                class="score-tab__pct"
                :style="{ color: tab.key === 'all' ? tab.palette.label : '#3A5199' }"
              >{{ tab.pct.toFixed(2) }}%</span>
            </div>
            <div class="score-tab__count-row">
              <div
                class="score-tab__count"
                :style="{ color: tab.key === 'all' ? '#1C1C1C' : '#071B39' }"
              >{{ tab.count }}</div>
              <div
                class="score-tab__amount-badge"
                :style="{
                  color: tab.palette.badgeText,
                  backgroundColor: tab.palette.badgeBg,
                  borderColor: tab.palette.badgeBorder,
                }"
              >₹ {{ formatAmount(tab.amount) }}</div>
            </div>
          </button>
        </div>
        <div class="scorecard-controls">
          <button type="button" class="scorecard-control-btn settings-btn" title="Settings">
            <span class="material-symbols-outlined">settings</span>
          </button>
        </div>
      </div>

      <div class="content-area">
        <div class="datatable-region">
          <div class="table-wrapper">
            <div class="ag-theme-quartz ag-lv-grid lv-density--compact lv-wrap">
              <AgGridVue
                theme="legacy"
                style="width: 100%; height: 100%"
                :row-data="displayedRows"
                :column-defs="columnDefs"
                :default-col-def="defaultColDef"
                :get-row-id="getRowId"
                :row-selection="rowSelection"
                :selection-column-def="selectionColumnDef"
                :context="context"
                :pagination="true"
                :pagination-page-size="10"
                :pagination-page-size-selector="false"
                :suppress-pagination-panel="true"
                dom-layout="normal"
                :animate-rows="false"
                @grid-ready="onGridReady"
                @pagination-changed="onPaginationChanged"
                @selection-changed="onSelectionChanged"
              />
            </div>
          </div>
          <div class="ag-lv-paginator">
            <div class="ag-lv-paginator-report">
              {{
                pageInfo.rowCount === 0
                  ? 'No records'
                  : `Showing ${rangeStart}–${rangeEnd} of ${pageInfo.rowCount} records`
              }}
            </div>
            <div class="ag-lv-paginator-right">
              <div class="ag-lv-paginator-rpp">
                <select
                  class="ag-lv-rpp-select"
                  :value="pageInfo.pageSize"
                  @change="changePageSize(Number($event.target.value))"
                >
                  <option v-for="size in PAGE_SIZE_OPTIONS" :key="size" :value="size">{{ size }}</option>
                </select>
                <span>/ page</span>
              </div>
              <div class="ag-lv-paginator-nav">
                <button
                  type="button"
                  class="ag-lv-pag-btn"
                  :disabled="pageInfo.page <= 0"
                  aria-label="First page"
                  @click="goToPage(0)"
                >
                  <span class="material-symbols-outlined">first_page</span>
                </button>
                <button
                  type="button"
                  class="ag-lv-pag-btn"
                  :disabled="pageInfo.page <= 0"
                  aria-label="Previous page"
                  @click="goToPage(pageInfo.page - 1)"
                >
                  <span class="material-symbols-outlined">chevron_left</span>
                </button>
                <button
                  v-for="n in pageInfo.totalPages"
                  :key="n"
                  type="button"
                  :class="['ag-lv-pag-btn', 'ag-lv-pag-btn--page', { active: n - 1 === pageInfo.page }]"
                  @click="goToPage(n - 1)"
                >
                  {{ n }}
                </button>
                <button
                  type="button"
                  class="ag-lv-pag-btn"
                  :disabled="pageInfo.page >= pageInfo.totalPages - 1"
                  aria-label="Next page"
                  @click="goToPage(pageInfo.page + 1)"
                >
                  <span class="material-symbols-outlined">chevron_right</span>
                </button>
                <button
                  type="button"
                  class="ag-lv-pag-btn"
                  :disabled="pageInfo.page >= pageInfo.totalPages - 1"
                  aria-label="Last page"
                  @click="goToPage(pageInfo.totalPages - 1)"
                >
                  <span class="material-symbols-outlined">last_page</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style src="./ModuleListPage.css"></style>
