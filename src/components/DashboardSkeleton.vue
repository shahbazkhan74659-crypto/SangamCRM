<script setup>
const COLUMNS = [
  { title: 'Open', tiles: 6 },
  { title: 'Periodic', tiles: 6 },
  { title: 'Result', tiles: 3 },
]
</script>

<template>
  <div class="dash-skel-body">
    <div v-for="col in COLUMNS" :key="col.title" class="dash-skel-column">
      <div class="dash-skel-card">
        <div class="dash-skel-header">{{ col.title }}</div>
        <div class="dash-skel-tiles">
          <div v-for="i in col.tiles" :key="i" class="dash-skel-tile" />
        </div>
      </div>
    </div>
  </div>
</template>

<style src="./DashboardSkeleton.css"></style>
