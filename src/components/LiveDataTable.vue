<script setup>
// A small DataTables look-alike (the real page uses jQuery DataTables with the Buttons extension):
// export bar (PDF / Excel / CSV / Print / Copy), search box, click-to-sort headers, empty-state row,
// "Showing x to y of z entries" and an optional footer row.
import { computed, ref } from 'vue'

const props = defineProps({
  tableId: String,
  // header rows; each cell: { label, icon?, title?, rowspan?, colspan?, sort?: columnIndex, center?: bool }
  headerRows: { type: Array, required: true },
  rows: { type: Array, default: () => [] }, // array of arrays (cell values)
  centerCols: { type: Array, default: () => [] },
  order: { type: Array, default: () => [0, 'asc'] }, // [columnIndex, 'asc' | 'desc']
  footer: { type: Array, default: null }, // e.g. ['Total', 5, 3, ...]
  reportTitle: String,
  filePrefix: String,
})

const search = ref('')
const sortCol = ref(props.order[0])
const sortDir = ref(props.order[1])
const notice = ref('')

const toggleSort = (idx) => {
  if (idx == null) return
  if (sortCol.value === idx) sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  else {
    sortCol.value = idx
    sortDir.value = 'asc'
  }
}
const sortClass = (idx) => {
  if (idx == null) return ''
  if (sortCol.value !== idx) return 'sorting'
  return sortDir.value === 'asc' ? 'sorting_asc' : 'sorting_desc'
}

const num = (v) => {
  const n = Number(String(v).replace(/[$,]/g, ''))
  return Number.isNaN(n) ? null : n
}
const compare = (a, b) => {
  const na = num(a)
  const nb = num(b)
  if (na !== null && nb !== null && String(a).trim() !== '' && String(b).trim() !== '') return na - nb
  return String(a).localeCompare(String(b), undefined, { numeric: true })
}

const visibleRows = computed(() => {
  const q = search.value.trim().toLowerCase()
  let list = props.rows
  if (q) list = list.filter((r) => r.some((c) => String(c).toLowerCase().includes(q)))
  const idx = sortCol.value
  const dir = sortDir.value === 'asc' ? 1 : -1
  return [...list].sort((a, b) => dir * compare(a[idx], b[idx]))
})

const info = computed(() => {
  const n = visibleRows.value.length
  const total = props.rows.length
  const base = n === 0 ? 'Showing 0 to 0 of 0 entries' : `Showing 1 to ${n} of ${n} entries`
  return n < total ? `${base} (filtered from ${total} total entries)` : base
})

const colCount = computed(() => props.headerRows[0].reduce((s, c) => s + (c.colspan || 1), 0))

// ---------- exports ----------
const leafLabels = computed(() => {
  const labels = []
  const first = props.headerRows[0]
  const second = props.headerRows[1] || []
  let si = 0
  for (const cell of first) {
    if (cell.colspan && cell.colspan > 1) {
      for (let k = 0; k < cell.colspan; k++) labels.push(`${cell.label} ${second[si++]?.label ?? ''}`.trim())
    } else labels.push(cell.label)
  }
  return labels
})
const exportMatrix = computed(() => {
  const m = [leafLabels.value, ...visibleRows.value.map((r) => r.map(String))]
  if (props.footer) m.push(props.footer.map(String))
  return m
})
const stamp = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${p(d.getDate())}-${p(d.getMonth() + 1)}-${d.getFullYear()}_${p(d.getHours())}-${p(d.getMinutes())}-${p(d.getSeconds())}`
}
const download = (name, mime, text) => {
  const url = URL.createObjectURL(new Blob([text], { type: mime }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const tableHtml = () =>
  `<h2>${esc(props.reportTitle)}</h2><table border="1" cellspacing="0" cellpadding="4">${exportMatrix.value
    .map((r, i) => `<tr>${r.map((c) => `<${i === 0 ? 'th' : 'td'}>${esc(c)}</${i === 0 ? 'th' : 'td'}>`).join('')}</tr>`)
    .join('')}</table>`

const flashNotice = (text) => {
  notice.value = text
  setTimeout(() => (notice.value = ''), 2000)
}
const doCsv = () => {
  const csv = exportMatrix.value.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n')
  download(`${props.filePrefix}_${stamp()}.csv`, 'text/csv;charset=utf-8', csv)
}
const doExcel = () =>
  download(
    `${props.filePrefix}_${stamp()}.xls`,
    'application/vnd.ms-excel',
    `<html><head><meta charset="utf-8"></head><body>${tableHtml()}</body></html>`
  )
const doPrint = () => {
  const w = window.open('', '_blank', 'width=900,height=600')
  if (!w) return
  w.document.write(`<html><head><title>${esc(props.reportTitle)}</title></head><body style="font-family:sans-serif">${tableHtml()}</body></html>`)
  w.document.close()
  w.focus()
  w.print()
}
const doCopy = async () => {
  const text = exportMatrix.value.map((r) => r.join('\t')).join('\n')
  try {
    await navigator.clipboard.writeText(text)
    flashNotice(`Copied ${visibleRows.value.length} rows to clipboard`)
  } catch {
    flashNotice('Copy failed')
  }
}
</script>

<template>
  <div class="dataTables_wrapper no-footer">
    <div class="dt-buttons">
      <button type="button" class="btn btn-outline-danger border-0 rounded dt-button" @click="doPrint">
        <i title="PDF" class="fa fa-file-pdf" /> PDF
      </button>
      <button type="button" class="btn btn-outline-success border-0 rounded dt-button" @click="doExcel">
        <i title="Excel" class="fa fa-file-excel" /> Excel
      </button>
      <button type="button" class="btn btn-outline-primary border-0 rounded dt-button" @click="doCsv">
        <i title="CSV" class="fa fa-file-csv" /> CSV
      </button>
      <button type="button" class="btn btn-outline-warning border-0 rounded dt-button" @click="doPrint">
        <i title="Print" class="fa fa-print" /> Print
      </button>
      <button type="button" class="btn btn-outline-dark border-0 rounded dt-button" @click="doCopy">
        <i title="Copy" class="fas fa-copy" /> Copy
      </button>
      <span v-if="notice" class="dt-notice">{{ notice }}</span>
    </div>
    <div class="dataTables_filter">
      <label>Search:<input v-model="search" type="search" placeholder="" /></label>
    </div>

    <div class="dt-scroll-x">
      <table :id="tableId" class="table table-hover table-bordered compact dataTable no-footer">
        <thead>
          <tr v-for="(row, r) in headerRows" :key="r">
            <th
              v-for="(cell, c) in row"
              :key="c"
              :rowspan="cell.rowspan || 1"
              :colspan="cell.colspan || 1"
              :title="cell.title"
              :class="[cell.sort != null ? sortClass(cell.sort) : '', { 'text-center': cell.center || cell.colspan > 1 }]"
              @click="toggleSort(cell.sort)"
            >
              <img v-if="cell.icon" :src="cell.icon" alt="" />{{ cell.label }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="visibleRows.length === 0" class="odd">
            <td :colspan="colCount" class="dataTables_empty">No data available in table</td>
          </tr>
          <tr v-for="(row, i) in visibleRows" :key="i" :class="i % 2 ? 'even' : 'odd'">
            <td v-for="(cell, c) in row" :key="c" :class="{ 'text-center': centerCols.includes(c) }">{{ cell }}</td>
          </tr>
        </tbody>
        <tfoot v-if="footer">
          <tr>
            <th v-for="(cell, c) in footer" :key="c" :class="{ 'text-center': centerCols.includes(c) }">{{ cell }}</th>
          </tr>
        </tfoot>
      </table>
    </div>
    <div class="dataTables_info" role="status">{{ info }}</div>
  </div>
</template>
