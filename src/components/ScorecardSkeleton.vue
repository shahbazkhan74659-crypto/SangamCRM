<script setup>
const ROWS = 9
const CELL_WIDTHS = ['20%', '28%', '22%', '14%', '6%']
</script>

<template>
  <div class="scp-skel" aria-hidden="true">
    <div class="scp-skel-shell">
      <div class="scp-skel-main">
        <div class="scp-skel-crumbbar">
          <span class="scp-skel-bar scp-skel-bar--crumb" />
          <span class="scp-skel-bar scp-skel-bar--btn" />
        </div>
        <div class="scp-skel-controls">
          <span class="scp-skel-bar scp-skel-bar--select" />
          <span class="scp-skel-bar scp-skel-bar--search" />
        </div>
        <div class="scp-skel-table">
          <div class="scp-skel-row scp-skel-row--head">
            <span v-for="(w, i) in CELL_WIDTHS" :key="i" class="scp-skel-bar" :style="{ width: w }" />
          </div>
          <div v-for="row in ROWS" :key="row" class="scp-skel-row">
            <span v-for="(w, i) in CELL_WIDTHS" :key="i" class="scp-skel-bar" :style="{ width: w }" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style src="./ScorecardSkeleton.css"></style>
