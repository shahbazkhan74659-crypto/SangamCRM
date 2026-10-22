<script setup>
defineProps({
  title: String,
  icon: String,
  status: Object,
  dateLabel: String,
})
</script>

<template>
  <div class="dashboard-column">
    <div class="dashboard-column-card">
      <div class="dashboard-column-header">
        <div class="dashboard-column-header-left">
          <span class="dashboard-column-icon"><i :class="['fas', icon]" /></span>
          <span class="dashboard-column-title">{{ title }}</span>
        </div>
        <span v-if="status" class="dashboard-column-status">
          <span v-if="status.dot" class="dashboard-column-status-dot" />
          <i v-else :class="['fas', status.icon, 'dashboard-column-status-icon']" />
          {{ status.label }}
        </span>
      </div>

      <div class="dashboard-column-body">
        <button v-if="dateLabel" type="button" class="dashboard-date-bar">
          <span class="dashboard-date-bar-left">
            <span class="dashboard-date-bar-icon"><i class="far fa-calendar-alt" /></span>
            <span class="dashboard-date-bar-text">{{ dateLabel }}</span>
          </span>
          <i class="fas fa-chevron-down dashboard-date-bar-chevron" />
        </button>
        <div class="dashboard-tile-list"><slot /></div>
      </div>
    </div>
  </div>
</template>
