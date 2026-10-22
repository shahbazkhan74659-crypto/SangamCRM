<script setup>
import { hexToRgba } from '../utils/color'

defineProps({
  title: String,
  count: [Number, String],
  accent: String,
  badge: { type: String, default: null },
  fullWidth: Boolean,
  tint: Boolean,
})
</script>

<template>
  <div v-if="tint" class="tile tile--full">
    <div class="tile-banner" :style="{ borderColor: hexToRgba(accent, 0.35) }">
      <div class="tile-banner-top">
        <span class="tile-banner-label">
          <i class="fas fa-exclamation-triangle tile-banner-icon" :style="{ color: accent }" />
          {{ title }}
        </span>
        <span
          v-if="badge"
          class="tile-badge-pill"
          :style="{ color: accent, background: hexToRgba(accent, 0.12), borderColor: hexToRgba(accent, 0.35) }"
        >{{ badge }}</span>
      </div>
      <div class="tile-banner-count" :style="{ color: accent }">{{ count }}</div>
    </div>
  </div>

  <div v-else :class="['tile', { 'tile--full': fullWidth }]">
    <div class="tile-card" :style="{ borderLeftColor: accent }">
      <div v-if="badge" class="tile-badge-corner">
        <span
          class="tile-badge-pill"
          :style="{ color: accent, background: hexToRgba(accent, 0.12), borderColor: hexToRgba(accent, 0.35) }"
        >{{ badge }}</span>
      </div>
      <div class="tile-title">{{ title }}</div>
      <div class="tile-count" :style="{ color: accent }">{{ count }}</div>
    </div>
  </div>
</template>
