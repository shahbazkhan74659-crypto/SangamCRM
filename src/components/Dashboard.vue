<script setup>
import { computed, inject, onBeforeUnmount, ref, watch } from 'vue'
import DashboardColumn from './DashboardColumn.vue'
import DashboardSkeleton from './DashboardSkeleton.vue'
import Tile from './Tile.vue'
import ResultBreakdownCard from './ResultBreakdownCard.vue'
import { DASHBOARD_DATASETS, ACCENTS } from '../data/dashboardTiles'

const TODAY_LABEL = 'Today (08/10/2026)'

const dashboardView = inject('dashboardView', ref('mine'))
const loading = ref(true)
let timer = null

const dataset = computed(() => DASHBOARD_DATASETS[dashboardView.value] ?? DASHBOARD_DATASETS.mine)

watch(
  dashboardView,
  () => {
    loading.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      loading.value = false
    }, 1000)
  },
  { immediate: true }
)

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <DashboardSkeleton v-if="loading" />

  <div v-else class="dashboard-body">
    <DashboardColumn title="Open" icon="fa-folder-open" :status="{ label: 'Active', dot: true }">
      <Tile v-for="tile in dataset.openTiles" :key="tile.key" v-bind="tile" />
    </DashboardColumn>

    <DashboardColumn
      title="Periodic"
      icon="fa-calendar-alt"
      :status="{ label: 'Timeline', icon: 'fa-history' }"
      :date-label="TODAY_LABEL"
    >
      <Tile v-for="tile in dataset.periodicTiles" :key="tile.key" v-bind="tile" />
    </DashboardColumn>

    <DashboardColumn
      title="Result"
      icon="fa-chart-bar"
      :status="{ label: 'Summary', icon: 'fa-check' }"
      :date-label="TODAY_LABEL"
    >
      <ResultBreakdownCard
        title="Tickets"
        :count="dataset.result.tickets.count"
        :accent="ACCENTS.tickets"
        :columns="3"
        :items="dataset.result.tickets.items"
      />
      <Tile
        title="Completed Activities"
        :count="dataset.result.completedActivities"
        :accent="ACCENTS.activities"
        :badge="null"
        full-width
      />
      <ResultBreakdownCard
        title="Opportunities"
        :count="dataset.result.opportunities.count"
        :accent="ACCENTS.opportunities"
        :columns="2"
        :items="dataset.result.opportunities.items"
      />
    </DashboardColumn>
  </div>
</template>

<style src="./Dashboard.css"></style>
