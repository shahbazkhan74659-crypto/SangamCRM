<script setup>
const BODY_ROWS = 8
const CELL_WIDTHS = ['18%', '14%', '12%', '14%', '12%', '10%', '20%']
</script>

<template>
  <div class="lv-skel">
    <div class="lv-skel-breadcrumb">
      <span class="lv-skel-bar lv-skel-bar--crumb" />
      <span class="lv-skel-bar lv-skel-bar--crumb-sep" />
      <span class="lv-skel-bar lv-skel-bar--crumb-2" />
    </div>

    <div class="lv-skel-actionbar">
      <div class="lv-skel-ab-left">
        <span class="lv-skel-bar lv-skel-bar--select" />
      </div>
      <div class="lv-skel-ab-right">
        <span class="lv-skel-bar lv-skel-bar--icon" />
        <span class="lv-skel-bar lv-skel-bar--icon" />
        <span class="lv-skel-bar lv-skel-bar--icon" />
        <span class="lv-skel-bar lv-skel-bar--tab" />
      </div>
    </div>

    <div class="lv-skel-scorecard">
      <span v-for="i in 5" :key="i" class="lv-skel-bar lv-skel-bar--score" />
    </div>

    <div class="lv-skel-header">
      <span class="lv-skel-cell lv-skel-cell--checkbox" />
      <span class="lv-skel-cell lv-skel-cell--star" />
      <span v-for="(w, i) in CELL_WIDTHS" :key="i" class="lv-skel-cell" :style="{ width: w }" />
    </div>

    <div class="lv-skel-body">
      <div v-for="row in BODY_ROWS" :key="row" class="lv-skel-row">
        <span class="lv-skel-cell lv-skel-cell--checkbox" />
        <span class="lv-skel-cell lv-skel-cell--star" />
        <span v-for="(w, i) in CELL_WIDTHS" :key="i" class="lv-skel-cell" :style="{ width: w }">
          <span class="lv-skel-shimmer" />
        </span>
      </div>
    </div>
  </div>
</template>

<style src="./ListViewSkeleton.css"></style>
