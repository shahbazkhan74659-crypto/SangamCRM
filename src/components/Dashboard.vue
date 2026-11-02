<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import DashletTile from './DashletTile.vue'
import { DASHBOARD_DATASETS, DASHLETS } from '../data/dashboardTiles'

// Dashboard Selection options (OG "..." menu). Only two mock datasets exist, so the
// "Selected ..." variants reuse whichever shape they resemble.
const SELECTION_OPTIONS = [
  { label: 'My Dashboard', view: 'mine' },
  { label: 'My Team Dashboard', view: 'team' },
  { label: 'Selected User Dashboard', view: 'mine' },
  { label: 'Selected Teams Dashboard', view: 'team' },
]

const selection = ref(SELECTION_OPTIONS[0])
const menuOpen = ref(false)
const menuRef = ref(null)
const activeTab = ref('open')
const loading = ref(true)
let timer = null

const data = computed(() => DASHBOARD_DATASETS[selection.value.view])

// dd/mm/yyyy, like the OG date bars
const todayLabel = (() => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`
})()

// The OG renders the real tiles with `add-shimmer-dashboard` until /dashboard-data returns.
watch(
  selection,
  () => {
    loading.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      loading.value = false
    }, 1000)
  },
  { immediate: true }
)

const choose = (option) => {
  selection.value = option
  menuOpen.value = false
}

const onPointerDown = (e) => {
  if (menuOpen.value && menuRef.value && !menuRef.value.contains(e.target)) menuOpen.value = false
}
onMounted(() => document.addEventListener('mousedown', onPointerDown))
onBeforeUnmount(() => {
  clearTimeout(timer)
  document.removeEventListener('mousedown', onPointerDown)
})

const amountOf = (entry) => (entry.amount === null || entry.amount === undefined ? null : String(entry.amount))
</script>

<template>
  <div class="og-dashboard">
    <div class="row crumbs-btn-header">
      <div class="crumbs-col-1st">
        <ol id="dashboard-nav-bar" class="breadcrumb align-items-center">
          <li class="breadcrumb-item dashboard-nav-item">
            <RouterLink to="/"><span>Dashboard</span></RouterLink>
          </li>
          <li class="breadcrumb-item active dashboard-nav-item">
            <span>{{ selection.label }}</span>
          </li>
        </ol>
      </div>
      <div class="crumbs-btn-col-2nd dash-sticky-btngp">
        <div class="btn-group custom-btngrp" role="group">
          <RouterLink class="btn btn-outline-dropdown" title="Dashboard Setting" role="button" to="/dashboard/settings">
            <i class="fas fa-cog" />
          </RouterLink>
          <div ref="menuRef" class="dropdown btn-group no-arrow" role="group">
            <button
              class="btn dropdown-toggle btn-outline-dropdown"
              title="Options"
              type="button"
              :aria-expanded="menuOpen"
              @click="menuOpen = !menuOpen"
            >
              <i class="fas fa-ellipsis-h" />
            </button>
            <div v-if="menuOpen" class="dropdown-menu shadow-sm dropdown-menu-right animated--fade-in show" role="menu">
              <p class="text-center dropdown-header">Dashboard Selection</p>
              <a
                v-for="option in SELECTION_OPTIONS"
                :key="option.label"
                class="dropdown-item"
                role="presentation"
                href="#"
                @click.prevent="choose(option)"
              >
                {{ option.label }}
              </a>
              <RouterLink class="dropdown-item" to="/calls/reports/live-dashboard" @click="menuOpen = false">
                Live Call Dashboard
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="dash-body">
      <ul class="nav nav-tabs nav-justified dash-tab-ul">
        <li v-for="tab in ['open', 'periodic', 'result']" :key="tab" class="nav-item">
          <a
            :class="['nav-link', { active: activeTab === tab }]"
            role="tab"
            href="#"
            @click.prevent="activeTab = tab"
          >{{ tab }}</a>
        </li>
      </ul>

      <div class="tab-content dash-tab-content">
        <!-- Open -->
        <div :class="['tab-pane dash-tab-pane', { active: activeTab === 'open' }]" role="tabpanel">
          <div class="col-md-4 opr-content open-main-col">
            <div class="row"><div class="col-12 opr-main-title"><span>Open</span></div></div>
            <div class="row opr-content-scroll-area">
              <div class="col-12">
                <div class="row dashlet-row currencyisvisible">
                  <DashletTile
                    id="overdue-activities"
                    title="Overdues"
                    :count="data.open.overdue.count"
                    :amount="amountOf(data.open.overdue)"
                    :hint="data.open.overdue.title"
                    color-class="color-overdue-activities dashlet-color-danger"
                    :loading="loading"
                  />
                  <DashletTile
                    id="today-activities"
                    title="Due Today"
                    :count="data.open.today.count"
                    :amount="amountOf(data.open.today)"
                    color-class="color-todays-activities dashlet-color-todays-activities"
                    :loading="loading"
                  />
                  <DashletTile
                    v-for="d in DASHLETS"
                    :id="`color-dashlet-o-${d.module}`"
                    :key="d.module"
                    :title="d.label"
                    :count="data.open[d.module].count"
                    :amount="amountOf(data.open[d.module])"
                    :hint="data.open[d.module].title"
                    :color-class="`color-dash dashlet-color-${d.color}`"
                    :loading="loading"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Periodic -->
        <div :class="['tab-pane dash-tab-pane', { active: activeTab === 'periodic' }]" role="tabpanel">
          <div class="col-md-4 opr-content perodic-main-col">
            <div class="row"><div class="col-12 opr-main-title"><span>Periodic</span></div></div>
            <div class="row px-1">
              <div class="col-12 dash-date">
                <a href="#" @click.prevent>
                  <i class="far fa-calendar-alt mr-1" />
                  <span>Today<span class="ml-2">(</span><span>{{ todayLabel }}</span><span>)</span></span>
                </a>
              </div>
            </div>
            <div class="row opr-content-scroll-area">
              <div class="col-12">
                <div class="row dashlet-row currencyisvisible">
                  <DashletTile
                    v-for="d in DASHLETS"
                    :id="`color-dashlet-p-${d.module}`"
                    :key="d.module"
                    :title="d.label"
                    :count="data.periodic[d.module].count"
                    :amount="amountOf(data.periodic[d.module])"
                    :hint="data.periodic[d.module].title"
                    :color-class="`color-dash dashlet-color-${d.color}`"
                    :loading="loading"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Result -->
        <div :class="['tab-pane dash-tab-pane', { active: activeTab === 'result' }]" role="tabpanel">
          <div class="col-md-4 opr-content result-main-col">
            <div class="row"><div class="col opr-main-title"><span>Result</span></div></div>
            <div class="row px-1">
              <div class="col-12 dash-date">
                <a href="#" @click.prevent>
                  <i class="far fa-calendar-alt mr-1" />
                  <span>Today<span class="ml-2">(</span><span>{{ todayLabel }}</span><span>)</span></span>
                </a>
              </div>
            </div>
            <div class="row opr-content-scroll-area">
              <div class="col-12">
                <div class="row dashlet-row currencyisvisible">
                  <!-- Quotations -->
                  <div id="color-dashlet-r-Quotation" class="col-12 single-dashlet result-color-dash dashlet-item color-dash dashlet-color-99a3a4">
                    <div :class="['card', { 'add-shimmer-dashboard': loading }]">
                      <div class="card-body">
                        <div class="row">
                          <div class="col-md-12 p-0">
                            <div class="col-12 dashlet-title dashlet-result-header">
                              <label>Quotations</label><span class="dash-left-bracket">(</span><span class="dashlet-count">{{ data.result.quotation.count }}</span><span class="dash-right-bracket">)</span>
                            </div>
                          </div>
                          <div class="col-md-12 p-0">
                            <div class="row single-multiple-count sub-dashboard-link" title="Lost">
                              <div class="col-12 dashlet-title"><label class="col-form-label">Lost Quotations</label></div>
                              <div class="col-12 dashlet-count"><span>{{ data.result.quotation.lost }}</span></div>
                              <span class="currency-link d-none"><span class="user-currency">$</span><span class="ml-1 currency-value">0</span></span>
                            </div>
                            <div class="row single-multiple-count sub-dashboard-link" title="Cancelled">
                              <div class="col-12 dashlet-title"><label class="col-form-label">Cancelled Quotations</label></div>
                              <div class="col-12 dashlet-count"><span>{{ data.result.quotation.cancelled }}</span></div>
                              <span class="currency-link d-none"><span class="user-currency">$</span><span class="ml-1 currency-value">0</span></span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Tickets -->
                  <div id="color-dashlet-r-Ticket" class="col-12 dashlet-item result-color-dash color-dash dashlet-color-ca158a">
                    <div :class="['card', { 'add-shimmer-dashboard': loading }]">
                      <div class="card-body">
                        <div class="row">
                          <div class="col-12">
                            <div class="row m-0">
                              <div class="col-12 dashlet-title dashlet-result-header sub-dashboard-link">
                                <label>Tickets</label><span class="dash-left-bracket">(</span><span class="dashlet-count">{{ data.result.ticket.count }}</span><span class="dash-right-bracket">)</span>
                              </div>
                            </div>
                            <div class="row result-output-data">
                              <div class="col-6 result-main-col positive-col">
                                <div class="row mx-0">
                                  <div class="col-12 result-output-col sub-dashboard-link" title="High">
                                    <div class="row">
                                      <div class="col-12 dashlet-title"><label class="col-form-label">High</label></div>
                                      <div class="col-12 dashlet-count"><span>{{ data.result.ticket.high }}</span></div>
                                    </div>
                                    <span class="currency-link d-none"><span class="user-currency">$</span><span class="ml-1 currency-value">0</span></span>
                                  </div>
                                </div>
                              </div>
                              <div class="col-6 result-main-col negative-col">
                                <div class="row mx-0">
                                  <div class="col-12 result-output-col sub-dashboard-link" title="Medium">
                                    <div class="row">
                                      <div class="col-12 dashlet-title"><label class="col-form-label">Medium</label></div>
                                      <div class="col-12 dashlet-count"><span>{{ data.result.ticket.medium }}</span></div>
                                    </div>
                                    <span class="currency-link d-none"><span class="user-currency">$</span><span class="ml-1 currency-value">0</span></span>
                                  </div>
                                </div>
                                <div class="row mx-0">
                                  <div class="col-12 result-output-col sub-dashboard-link" title="Low">
                                    <div class="row">
                                      <div class="col-12 dashlet-title"><label class="col-form-label">Low</label></div>
                                      <div class="col-12 dashlet-count"><span>{{ data.result.ticket.low }}</span></div>
                                    </div>
                                    <span class="currency-link d-none"><span class="user-currency">$</span><span class="ml-1 currency-value">0</span></span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Completed Activities -->
                  <div id="color-dashlet-r-Activity" class="col-12 single-dashlet result-color-dash dashlet-item color-dash dashlet-color-4a90e2">
                    <div :class="['card', { 'add-shimmer-dashboard': loading }]">
                      <div class="card-body">
                        <div class="row">
                          <div class="col-md-12 p-0">
                            <div class="row single-multiple-count sub-dashboard-link" title="Completed">
                              <div class="col-12 dashlet-title"><label class="col-form-label">Completed Activities</label></div>
                              <div class="col-12 dashlet-count"><span>{{ data.result.activity.completed }}</span></div>
                              <span class="currency-link"><span class="user-currency">$</span><span class="ml-1 currency-value">{{ data.result.activity.amount }}</span></span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- New Bugs -->
                  <div id="color-dashlet-r-Bug" class="col-12 single-dashlet result-color-dash dashlet-item color-dash dashlet-color-ec7063">
                    <div :class="['card', { 'add-shimmer-dashboard': loading }]">
                      <div class="card-body">
                        <div class="row">
                          <div class="col-md-12 p-0">
                            <div class="row single-multiple-count sub-dashboard-link" title="New">
                              <div class="col-12 dashlet-title"><label class="col-form-label">New Bugs</label></div>
                              <div class="col-12 dashlet-count"><span>{{ data.result.bug.new }}</span></div>
                              <span class="currency-link d-none"><span class="user-currency">$</span><span class="ml-1 currency-value">0</span></span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Opportunities -->
                  <div id="color-dashlet-r-Opportunity" class="col-12 dashlet-item result-color-dash color-dash dashlet-color-319936">
                    <div :class="['card', { 'add-shimmer-dashboard': loading }]">
                      <div class="card-body">
                        <div class="row">
                          <div class="col-12">
                            <div class="row m-0">
                              <div class="col-12 dashlet-title dashlet-result-header sub-dashboard-link">
                                <label>Opportunities</label><span class="dash-left-bracket">(</span><span class="dashlet-count">{{ data.result.opportunity.count }}</span><span class="dash-right-bracket">)</span>
                              </div>
                            </div>
                            <div class="row result-output-data">
                              <div class="col-6 result-main-col positive-col">
                                <div v-for="row in [
                                  { label: 'Negotiation/Review', value: data.result.opportunity.negotiation },
                                  { label: 'Closed Won', value: data.result.opportunity.won },
                                ]" :key="row.label" class="row mx-0">
                                  <div class="col-12 result-output-col sub-dashboard-link" :title="row.label">
                                    <div class="row">
                                      <div class="col-12 dashlet-title"><label class="col-form-label">{{ row.label }}</label></div>
                                      <div class="col-12 dashlet-count"><span>{{ row.value }}</span></div>
                                    </div>
                                    <span class="currency-link d-none"><span class="user-currency">$</span><span class="ml-1 currency-value">0</span></span>
                                  </div>
                                </div>
                              </div>
                              <div class="col-6 result-main-col negative-col">
                                <div v-for="row in [
                                  { label: 'On Hold', value: data.result.opportunity.onHold },
                                  { label: 'Closed Lost', value: data.result.opportunity.lost },
                                ]" :key="row.label" class="row mx-0">
                                  <div class="col-12 result-output-col sub-dashboard-link" :title="row.label">
                                    <div class="row">
                                      <div class="col-12 dashlet-title"><label class="col-form-label">{{ row.label }}</label></div>
                                      <div class="col-12 dashlet-count"><span>{{ row.value }}</span></div>
                                    </div>
                                    <span class="currency-link d-none"><span class="user-currency">$</span><span class="ml-1 currency-value">0</span></span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style src="./Dashboard.css"></style>
