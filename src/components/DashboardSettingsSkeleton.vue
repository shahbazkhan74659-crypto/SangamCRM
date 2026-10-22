<script setup>
const COLUMN_ROWS = [3, 3, 2, 2]
</script>

<template>
  <div class="dss-skel">
    <div class="dss-skel-subheader">
      <span class="dss-skel-bar dss-skel-bar--crumb" />
      <div class="dss-skel-actions">
        <span class="dss-skel-bar dss-skel-bar--btn" />
        <span class="dss-skel-bar dss-skel-bar--btn" />
        <span class="dss-skel-bar dss-skel-bar--btn" />
      </div>
    </div>

    <div class="dss-skel-page">
      <div class="dss-skel-card">
        <div class="dss-skel-header">
          <span class="dss-skel-shimmer dss-skel-bar--title" />
          <span class="dss-skel-shimmer dss-skel-bar--subtitle" />
        </div>

        <div class="dss-skel-grid">
          <div v-for="(rows, colIdx) in COLUMN_ROWS" :key="colIdx" class="dss-skel-col">
            <div v-for="rowIdx in rows" :key="rowIdx" class="dss-skel-row">
              <span class="dss-skel-box" />
              <span class="dss-skel-shimmer dss-skel-bar--label" />
              <span class="dss-skel-box dss-skel-box--gear" />
            </div>
          </div>
        </div>

        <div class="dss-skel-footer">
          <span class="dss-skel-shimmer dss-skel-bar--note" />
        </div>
      </div>
    </div>
  </div>
</template>

<style src="./DashboardSettingsSkeleton.css"></style>
