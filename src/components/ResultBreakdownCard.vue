<script setup>
import { hexToRgba } from '../utils/color'

defineProps({
  title: String,
  count: [Number, String],
  accent: String,
  columns: Number,
  items: Array,
})
</script>

<template>
  <div class="tile tile--full">
    <div class="result-card" :style="{ borderLeftColor: accent }">
      <div class="result-card-header">
        <span class="result-card-title">{{ title }}</span>
        <span
          class="result-card-count"
          :style="{ color: accent, background: hexToRgba(accent, 0.12), borderColor: hexToRgba(accent, 0.35) }"
        >({{ count }})</span>
      </div>
      <div class="result-grid" :style="{ gridTemplateColumns: `repeat(${columns}, 1fr)` }">
        <div v-for="item in items" :key="item.label" class="result-cell">
          <div v-if="item.dot" class="result-cell-label-row">
            <span class="result-cell-dot" :style="{ background: item.dot }" />
            <span class="result-cell-label">{{ item.label }}</span>
          </div>
          <span v-else class="result-cell-label">{{ item.label }}</span>
          <span
            v-if="item.pill"
            class="result-cell-pill"
            :style="{
              color: item.pillColor,
              background: hexToRgba(item.pillColor, 0.12),
              borderColor: hexToRgba(item.pillColor, 0.35),
            }"
          >{{ item.value }}</span>
          <span v-else class="result-cell-value" :style="{ color: item.dot || item.pillColor }">{{ item.value }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
