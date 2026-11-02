<script setup>
// Live Call Dashboard — copy of the real CRM's /calls/reports/live-dashboard page and its mechanism:
//   1. page shows a shimmer placeholder
//   2. "settings" request loads the template + break/AUX settings for the selected branch
//   3. "data" request fills the 4 summary cards, the agent table and the queue table
//   4. 500 ms after every data response finishes, it asks again (a loop) until the page is left
//   5. a card whose number changed flashes pale green; changing the branch restarts from step 2
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import LiveDataTable from './LiveDataTable.vue'
import { BRANCHES, fetchData, fetchSettings } from '../data/liveDashboard'

const branch = ref(BRANCHES[0].id)
const loadingTemplate = ref(true)
const brk = ref(null) // breakManagementDetails
const errorMsg = ref('')

const summary = reactive({
  login_agents_count: 0,
  idle_agents_count: 0,
  break_agents_count: 0,
  average_talktime: 0,
})
const flashing = reactive({})
const agentRows = ref([])
const queueRows = ref([])

const CARDS = [
  { id: 'login_agents_count', label: 'Logged In Agent' },
  { id: 'idle_agents_count', label: 'Idle Agent' },
  { id: 'break_agents_count', label: 'Break Agents Count' },
  { id: 'average_talktime', label: 'Average Talk Time' },
]

const IMG = {
  lr: '/image/arrow-left-right.svg',
  inbound: '/image/telephone-inbound.svg',
  outbound: '/image/telephone-outbound.svg',
}

const breakActive = computed(() => brk.value?.status === 'Active')
const showAuxSince = computed(() => breakActive.value && brk.value.break.length > 0)
const showOutboundAux = computed(() => breakActive.value && brk.value.aux_break_list.includes('OutboundAux'))
const showEmailAux = computed(() => breakActive.value && brk.value.aux_break_list.includes('EmailAux'))

// Columns of the agent table, in order. `sort` is the index of the column in each data row.
const agentColumns = computed(() => {
  const cols = [
    { label: 'Extension' },
    { label: 'Subject' },
    { label: 'Status' },
    { label: 'Since' },
    { label: 'CLI' },
  ]
  if (showAuxSince.value) cols.push({ label: 'AUX Since' })
  cols.push(
    { label: 'Direction', icon: IMG.lr },
    { label: 'Total', icon: IMG.inbound },
    { label: 'Duration', icon: IMG.inbound },
    { label: 'Average', icon: IMG.inbound },
    { label: 'Total', icon: IMG.outbound },
    { label: 'Answered', icon: IMG.outbound },
    { label: 'Duration', icon: IMG.outbound },
    { label: 'Average', icon: IMG.outbound }
  )
  return cols
})

const agentHeaderRows = computed(() => {
  const first = agentColumns.value.map((c, i) => ({ ...c, rowspan: 2, sort: i }))
  const second = []
  let idx = agentColumns.value.length
  if (showOutboundAux.value) {
    first.push({ label: 'Outbound AUX', colspan: 3, center: true })
    second.push(
      { label: 'Count', title: 'Outbound Aux Count', sort: idx++, center: true },
      { label: 'Duration', title: 'Outbound Aux Duration', sort: idx++, center: true },
      { label: 'Average', title: 'Outbound Aux Average Duration', sort: idx++, center: true }
    )
  }
  if (showEmailAux.value) {
    first.push({ label: 'Email AUX', colspan: 2, center: true })
    second.push(
      { label: 'Count', title: 'Email Aux Count', sort: idx++, center: true },
      { label: 'Duration', title: 'Email Aux Duration', sort: idx++, center: true }
    )
  }
  return second.length ? [first, second] : [first.map((c) => ({ ...c, rowspan: 1 }))]
})

const agentCenterCols = computed(() => {
  const n = agentHeaderRows.value[0].reduce((s, c) => s + (c.colspan || 1), 0)
  return [2, 3, 4, 5, 6, 7].filter((i) => i < n)
})

const queueHeaderRows = [
  [
    { label: 'Queue', sort: 0 },
    { label: 'Service', sort: 1, center: true },
    { label: 'Total Calls', sort: 2, center: true },
    { label: 'Answered', sort: 3, center: true },
    { label: 'Abandoned Calls', sort: 4, center: true },
    { label: 'Queue Calls', sort: 5, center: true },
    { label: 'Hold Time', sort: 6 },
  ],
]
const queueFooter = computed(() => {
  const sum = (i) => queueRows.value.reduce((s, r) => s + Number(r[i] || 0), 0)
  // Same quirk as the real page: its footer code writes each column's sum one cell to the right of where it reads it,
  // so "Service" shows 0 (sum of the text column), the three call counts line up, and "Queue Calls" shows ----.
  return ['Total', 0, sum(2), sum(3), sum(4), '----', '']
})

// ---------- the loop ----------
let alive = true
let loopToken = 0
let timer = null

function applyData(data) {
  for (const [key, value] of Object.entries(data.summary)) {
    if (summary[key] !== value) {
      // pale-green flash, like the real page's animate({backgroundColor:"#E2FCDF"}) then back to white
      flashing[key] = true
      setTimeout(() => (flashing[key] = false), 700)
    }
    summary[key] = value
  }
  queueRows.value = Object.entries(data.queue_details).map(([id, q]) => [
    id,
    q.service_name,
    q.total_calls_count,
    q.answered_calls_count,
    q.abandoned_calls_count,
    q.queue_calls_count,
    q.hold_time,
  ])
  agentRows.value = Object.entries(data.agent_details).map(([ext, a]) => {
    const row = [ext, a.agent_name, a.term_status, a.since, a.cl1]
    if (showAuxSince.value) row.push(a.aux_since)
    row.push(
      a.direction,
      a.total_calls,
      a.total_duration,
      a.average_duration,
      a.outgoing_total,
      a.outgoing_answered,
      a.outgoing_duration,
      a.outgoing_average
    )
    if (showOutboundAux.value) row.push(0, '00:00:00', '00:00:00')
    if (showEmailAux.value) row.push(a.email_count, a.email_duration)
    return row
  })
}

async function poll(token) {
  if (!alive || token !== loopToken) return
  try {
    const data = await fetchData(branch.value)
    if (!alive || token !== loopToken) return
    applyData(data)
    errorMsg.value = ''
  } catch {
    errorMsg.value = 'Error Occured in Live Dashboard Please Contact to Administrator'
    return // the real loop stops when the data call reports an error
  }
  timer = setTimeout(() => poll(token), 500)
}

async function loadSettingsWiseData() {
  loopToken += 1
  const token = loopToken
  clearTimeout(timer)
  loadingTemplate.value = true
  const settings = await fetchSettings(branch.value)
  if (!alive || token !== loopToken) return
  brk.value = settings.breakManagementDetails
  loadingTemplate.value = false
  poll(token)
}

onMounted(loadSettingsWiseData)
onBeforeUnmount(() => {
  alive = false
  clearTimeout(timer)
})
</script>

<template>
  <div class="og-dashboard og-live">
    <div class="row crumbs-btn-header">
      <div class="col crumbs-col-1st">
        <ol class="breadcrumb">
          <li class="breadcrumb-item">
            <RouterLink to="/more/calls"><span>Calls</span></RouterLink>
          </li>
          <li class="breadcrumb-item active"><span>Live Dashboard</span></li>
        </ol>
      </div>
      <div class="col crumbs-btn-col-2nd live-branch">
        <label for="branch" class="col-form-label col-form-label-sm">Select Branch</label>
        <select id="branch" v-model="branch" class="form-control form-control-sm custom-select custom-select-sm" @change="loadSettingsWiseData">
          <option v-for="b in BRANCHES" :key="b.id" :value="b.id">{{ b.name }}</option>
        </select>
      </div>
    </div>

    <div class="live-body">
      <div v-if="errorMsg" class="live-error" role="alert">{{ errorMsg }}</div>

      <!-- shimmer placeholder while the template loads -->
      <div v-if="loadingTemplate" class="card live-shimmer-card">
        <div class="live-shimmer-row">
          <div class="add-shimmer-sc-live-dash" />
          <div class="add-shimmer-sc-live-dash" />
          <div class="add-shimmer-sc-live-dash" />
        </div>
        <div class="live-shimmer-bar" />
        <div class="live-shimmer-table">
          <span v-for="i in 7" :key="i" class="table-header-shemmer" />
          <div v-for="r in 3" :key="r" class="live-shimmer-tr">
            <span v-for="i in 7" :key="i" class="add-tr-shimmer" />
          </div>
        </div>
      </div>

      <div v-else id="live-dashboard-template">
        <div class="tab-content">
          <div class="tab-pane active">
            <div id="scorecard" class="row scorecard-row scorecard-width">
              <div class="col js-horizontal-scroll">
                <ul class="list-group list-group-horizontal scorecard-ul scorecard-dashboard">
                  <li v-for="c in CARDS" :key="c.id" class="list-group-item scorecard-li scorecard-color-" :data-value="c.label">
                    <div class="card">
                      <div class="card-body getFieldScorecard p-0">
                        <div :id="c.id" :class="['row mx-0 sc-row', { 'sc-flash': flashing[c.id] }]">
                          <div class="col-12 scorecard-title" :title="c.label"><label>{{ c.label }}</label></div>
                          <div class="col-12 scorecard-count"><span :title="summary[c.id]">{{ summary[c.id] }}</span></div>
                        </div>
                      </div>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div id="Status">
          <ul class="nav nav-tabs">
            <li class="nav-item"><a class="nav-link active" role="tab" href="#" @click.prevent>Live Agent Details</a></li>
          </ul>
          <div class="card-body pb-1">
            <LiveDataTable
              table-id="agent-table"
              :header-rows="agentHeaderRows"
              :rows="agentRows"
              :center-cols="agentCenterCols"
              :order="[3, 'desc']"
              report-title="Agent Status Report"
              file-prefix="Agent_Report"
            />
          </div>
        </div>

        <div id="queueStatus">
          <ul class="nav nav-tabs">
            <li class="nav-item"><a class="nav-link active" role="tab" href="#" @click.prevent>Live Queue Details</a></li>
          </ul>
          <div class="card-body pb-1">
            <LiveDataTable
              table-id="queue-table"
              :header-rows="queueHeaderRows"
              :rows="queueRows"
              :center-cols="[1, 2, 3, 4, 5]"
              :order="[1, 'desc']"
              :footer="queueFooter"
              report-title="Queue Status Report"
              file-prefix="Queue_Report"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style src="./Dashboard.css"></style>
<style src="./LiveCallDashboard.css"></style>
