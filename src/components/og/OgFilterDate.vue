<script setup>
import { computed, ref } from 'vue'

// Floating date filter: the live CRM's "Select date" field (sdc-field).
const props = defineProps({ params: Object })
const input = ref(null)
const value = ref('')
const text = computed(() => {
  if (!value.value) return 'Select date'
  const [y, m, d] = value.value.split('-')
  return `${d}/${m}/${y}`
})
const openPicker = () => (input.value?.showPicker ? input.value.showPicker() : input.value?.click())
const onChange = () => props.params.context.setFilter(props.params.column.getColId(), value.value)
defineExpose({ onParentModelChanged() {} })
</script>

<template>
  <div class="sdc-field ag-lv-filter-input ag-lv-filter-input--date" style="position: relative" @click="openPicker">
    <span class="material-symbols-outlined sdc-field-icon" aria-hidden="true">calendar_today</span>
    <span class="sdc-field-text">{{ text }}</span>
    <span class="material-symbols-outlined sdc-field-chevron" aria-hidden="true">expand_more</span>
    <input
      ref="input"
      v-model="value"
      type="date"
      tabindex="-1"
      style="position: absolute; inset: 0; opacity: 0; pointer-events: none"
      @change="onChange"
    />
  </div>
</template>
