<script setup>
import { computed, ref, watch } from 'vue'
import { RELATE_MODULES } from '../data/relateModules'

// Port of the live CRM relate popup (#relate-list): a static-backdrop modal-xl "Select <Module>" with Create + close in the header,
// a DataTables list (page-size select, sortable headers with per-column search row, name link + hover "View Record" eye,
// First/Prev/Next/Last pager with "[ a - b | c+ ]") and a left "Filter" slide tab. Clicking a name picks the record and closes.
const props = defineProps({ open: Boolean, module: { type: String, default: 'Contact' } })
const emit = defineEmits(['select', 'close'])

const def = computed(() => RELATE_MODULES[props.module] || RELATE_MODULES.Contact)
const pageSize = ref(10)
const page = ref(1)
const sortKey = ref('')
const sortDir = ref('asc')
const colFilters = ref({})
const filterOpen = ref(false)
const panel = ref({ field: '', value: '' })
const panelApplied = ref(null)

watch(
  () => [props.open, props.module],
  () => {
    pageSize.value = 10
    page.value = 1
    sortKey.value = ''
    colFilters.value = {}
    panel.value = { field: '', value: '' }
    panelApplied.value = null
    filterOpen.value = false
  }
)

const filtered = computed(() => {
  let rows = def.value.rows.filter((r) =>
    Object.entries(colFilters.value).every(([k, v]) => !v || String(r[k] ?? '').toLowerCase().includes(String(v).toLowerCase()))
  )
  if (panelApplied.value) {
    const { field, value } = panelApplied.value
    rows = rows.filter((r) => String(r[field] ?? '').toLowerCase().includes(value.toLowerCase()))
  }
  if (sortKey.value) {
    const k = sortKey.value
    const dir = sortDir.value === 'asc' ? 1 : -1
    rows = [...rows].sort((a, b) => String(a[k] ?? '').localeCompare(String(b[k] ?? '')) * dir)
  }
  return rows
})
const pages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)))
const visible = computed(() => filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value))
const from = computed(() => (filtered.value.length ? (page.value - 1) * pageSize.value + 1 : 0))
const to = computed(() => Math.min(page.value * pageSize.value, filtered.value.length))
const sort = (k) => {
  if (sortKey.value === k) sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  else {
    sortKey.value = k
    sortDir.value = 'asc'
  }
}
const setFilter = (k, v) => {
  colFilters.value = { ...colFilters.value, [k]: v }
  page.value = 1
}
const applyPanel = () => {
  panelApplied.value = panel.value.field && panel.value.value ? { ...panel.value } : null
  page.value = 1
}
const clearPanel = () => {
  panel.value = { field: '', value: '' }
  panelApplied.value = null
  page.value = 1
}
const pick = (row) => emit('select', { id: row.id, name: row.Name })
</script>

<template>
  <Teleport to="body">
    <template v-if="open">
      <div class="modal-backdrop fade show" />
      <div class="modal fade show relate-modal" role="dialog" aria-modal="true" style="display: block">
        <div class="modal-dialog modal-dialog-centered modal-xl relate-dialog" role="document">
          <div class="modal-content">
            <div class="modal-header">
              <span class="modal-header-span">Select {{ module }}</span>
              <div class="btn-group custom-btngrp popup-modal-create-btn-div"><a class="btn btn-outline-primary" href="#" @click.prevent>Create</a></div>
              <button type="button" class="close" aria-label="Close" @click="emit('close')"><span aria-hidden="true">&times;</span></button>
            </div>
            <div class="modal-body">
              <button type="button" class="toggle-filter" @click="filterOpen = !filterOpen">
                <i class="far fa-hand-point-left" v-if="filterOpen" /><i class="far fa-hand-point-right" v-else /><span>Filter</span>
              </button>
              <div class="relate-wrap">
                <div v-if="filterOpen" class="relate-filter-panel">
                  <div class="rf-title">{{ module }} Filter</div>
                  <select v-model="panel.field" class="rf-input">
                    <option value="">Select Field</option>
                    <option v-for="c in def.columns" :key="c.key" :value="c.key">{{ c.key }}</option>
                  </select>
                  <input v-model="panel.value" class="rf-input" type="text" placeholder="Value" />
                  <div class="rf-btns">
                    <button type="button" class="btn btn-outline-primary" @click="applyPanel">Search</button>
                    <button type="button" class="btn btn-outline-danger" @click="clearPanel">Clear</button>
                  </div>
                </div>
                <div class="relate-table-col">
                  <div class="dt-length">
                    <label>Show
                      <select v-model.number="pageSize" @change="page = 1"><option>10</option><option>25</option><option>50</option><option>100</option></select>
                      entries</label>
                  </div>
                  <div class="dt-scroll">
                    <table class="relate-table">
                      <thead>
                        <tr>
                          <th v-for="c in def.columns" :key="c.key" :class="['sorting', { asc: sortKey === c.key && sortDir === 'asc', desc: sortKey === c.key && sortDir === 'desc' }]" @click="sort(c.key)">{{ c.key }}</th>
                        </tr>
                        <tr class="filter-row">
                          <th v-for="c in def.columns" :key="c.key">
                            <select v-if="c.options" class="col-filter col-filter-select" :value="colFilters[c.key] || ''" @change="setFilter(c.key, $event.target.value)">
                              <option value="">Select</option>
                              <option v-for="o in c.options" :key="o" :value="o">{{ o }}</option>
                            </select>
                            <input v-else class="col-filter" type="text" placeholder="Search" :value="colFilters[c.key] || ''" @input="setFilter(c.key, $event.target.value)" />
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="r in visible" :key="r.id">
                          <td v-for="(c, i) in def.columns" :key="c.key" :class="{ 'relate-select-td': i === 0 }">
                            <template v-if="i === 0">
                              <a class="get-select-val" href="#" @click.prevent="pick(r)">{{ r[c.key] }}</a>
                              <span class="relate-select-btngrp"><a class="btn-eye" href="#" title="View Record" @click.prevent><i class="fas fa-eye" /></a></span>
                            </template>
                            <template v-else>{{ r[c.key] }}</template>
                          </td>
                        </tr>
                        <tr v-if="!visible.length"><td :colspan="def.columns.length" class="dt-empty">No matching records found</td></tr>
                      </tbody>
                    </table>
                  </div>
                  <div class="dt-foot">
                    <div class="dt-info"><span class="display-total-count">{{ from }} - {{ to }} of {{ filtered.length }}</span> entries</div>
                    <div class="dt-paginate">
                      <a :class="['paginate_button', { disabled: page === 1 }]" href="#" @click.prevent="page = 1">| First</a>
                      <a :class="['paginate_button', { disabled: page === 1 }]" href="#" @click.prevent="page > 1 && page--">Prev</a>
                      <span class="paginate_display_only">{{ page }}</span>
                      <a :class="['paginate_button', { disabled: page === pages }]" href="#" @click.prevent="page < pages && page++">Next</a>
                      <a :class="['paginate_button', { disabled: page === pages }]" href="#" @click.prevent="page = pages">Last |</a>
                      <span class="total-entries">[ {{ from }} - {{ to }} | {{ to + 1 }}+ ]</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </Teleport>
</template>

<style src="./RelatePopup.css"></style>
