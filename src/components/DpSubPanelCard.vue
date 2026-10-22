<script setup>
defineProps({
  title: String,
  count: [Number, String],
  links: { type: Array, default: () => [] },
  expanded: Boolean,
  setRef: Function,
})
defineEmits(['toggle'])
</script>

<template>
  <div :ref="setRef" class="dp-subpanel-card">
    <div class="dp-subpanel-header" role="button" tabindex="0" @click="$emit('toggle')">
      <span :class="['dp-subpanel-chevron', { 'dp-subpanel-chevron--open': expanded }]">
        <span class="material-symbols-outlined">chevron_right</span>
      </span>
      <span class="dp-subpanel-title">{{ title }} ({{ count }})</span>
      <span v-if="links.length > 0" class="dp-subpanel-links">
        <button v-for="label in links" :key="label" type="button" class="dp-subpanel-link" @click.stop>
          {{ label }}
        </button>
      </span>
    </div>
    <div v-if="expanded" class="dp-subpanel-body"><slot /></div>
  </div>
</template>
