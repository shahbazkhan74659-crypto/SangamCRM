<script setup>
const COLUMNS = [
  { sections: 4, bullets: [2, 3, 2, 2] },
  { sections: 3, bullets: [2, 2, 2] },
  { sections: 4, bullets: [1, 2, 1, 2] },
]
</script>

<template>
  <div class="ap-skel">
    <div class="ap-skel-subheader">
      <span class="ap-skel-bar ap-skel-bar--title" />
      <span class="ap-skel-bar ap-skel-bar--search" />
    </div>

    <div class="ap-skel-grid">
      <div v-for="(col, colIdx) in COLUMNS" :key="colIdx" class="ap-skel-col">
        <div class="ap-skel-heading">
          <span class="ap-skel-bar ap-skel-bar--icon" />
          <span class="ap-skel-bar ap-skel-bar--heading" />
        </div>
        <div v-for="sIdx in col.sections" :key="sIdx" class="ap-skel-section">
          <span class="ap-skel-shimmer ap-skel-shimmer--title" />
          <span
            v-for="bIdx in col.bullets[sIdx - 1]"
            :key="bIdx"
            class="ap-skel-shimmer ap-skel-shimmer--bullet"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style src="./AdminPanelSkeleton.css"></style>
