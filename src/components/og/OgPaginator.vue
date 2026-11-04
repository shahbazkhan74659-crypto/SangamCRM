<script setup>
import { computed } from 'vue'

// Footer paginator (live CRM: AgPaginator).
const props = defineProps({
  currentPage: { type: Number, default: 1 },
  rowsPerPage: { type: Number, default: 25 },
  totalRecords: { type: Number, default: 0 },
  options: { type: Array, default: () => [10, 25, 50, 100] },
  loading: Boolean,
  recordLabel: { type: String, default: 'records' },
})
const emit = defineEmits(['page', 'size'])

const totalPages = computed(() => Math.max(1, Math.ceil(props.totalRecords / props.rowsPerPage)))
const off = computed(() => props.loading || props.totalRecords === 0)
const first = computed(() => Math.min((props.currentPage - 1) * props.rowsPerPage + 1, props.totalRecords))
const last = computed(() => Math.min(props.currentPage * props.rowsPerPage, props.totalRecords))
// 1 … 4 5 6 … 12 style window once there are more than 7 pages.
const pages = computed(() => {
  const n = totalPages.value
  const c = props.currentPage
  if (n <= 7) return Array.from({ length: n }, (_, i) => i + 1)
  const out = [1]
  if (c > 3) out.push('…')
  for (let p = Math.max(2, c - 1); p <= Math.min(n - 1, c + 1); p++) out.push(p)
  if (c < n - 2) out.push('…')
  out.push(n)
  return out
})
</script>

<template>
  <div class="ag-lv-paginator">
    <span class="ag-lv-paginator-report">
      {{
        loading
          ? 'Loading total…'
          : totalRecords === 0
            ? `No ${recordLabel}`
            : `Showing ${first}–${last} of ${totalRecords} ${recordLabel}`
      }}
    </span>
    <div class="ag-lv-paginator-right">
      <div class="ag-lv-paginator-rpp">
        <select class="ag-lv-rpp-select" :value="rowsPerPage" :disabled="loading" @change="emit('size', Number($event.target.value))">
          <option v-for="o in options" :key="o" :value="o">{{ o }}</option>
        </select>
        <span class="ag-lv-rpp-label">/ page</span>
      </div>
      <div class="ag-lv-paginator-nav">
        <button class="ag-lv-pag-btn" :disabled="off || currentPage <= 1" title="First page" @click="emit('page', 1)">
          <span class="material-symbols-outlined" aria-hidden="true">first_page</span>
        </button>
        <button class="ag-lv-pag-btn" :disabled="off || currentPage <= 1" title="Previous page" @click="emit('page', currentPage - 1)">
          <span class="material-symbols-outlined" aria-hidden="true">chevron_left</span>
        </button>
        <template v-for="(p, i) in pages" :key="i">
          <span v-if="p === '…'" class="ag-lv-pag-ellipsis">…</span>
          <button
            v-else
            :class="['ag-lv-pag-btn', 'ag-lv-pag-btn--page', { 'ag-lv-pag-btn--active': p === currentPage }]"
            :disabled="off"
            @click="emit('page', p)"
          >
            {{ p }}
          </button>
        </template>
        <button class="ag-lv-pag-btn" :disabled="off || currentPage >= totalPages" title="Next page" @click="emit('page', currentPage + 1)">
          <span class="material-symbols-outlined" aria-hidden="true">chevron_right</span>
        </button>
        <button class="ag-lv-pag-btn" :disabled="off || currentPage >= totalPages" title="Last page" @click="emit('page', totalPages)">
          <span class="material-symbols-outlined" aria-hidden="true">last_page</span>
        </button>
      </div>
    </div>
  </div>
</template>
