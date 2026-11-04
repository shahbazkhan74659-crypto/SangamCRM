<script setup>
import { ref } from 'vue'

// Header "select all" checkbox with the caret (live CRM: AgCheckboxHeader).
const props = defineProps({ params: Object })
const checked = ref(false)
const toggle = () => {
  checked.value = !checked.value
  if (checked.value) props.params.api.selectAll()
  else props.params.api.deselectAll()
}
</script>

<template>
  <div style="display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; gap: 2px">
    <input type="checkbox" class="row-checkbox" :checked="checked" @click.stop="toggle" />
    <button
      type="button"
      class="header-select-caret"
      title="Selection options"
      style="background: none; border: none; padding: 0; cursor: pointer; display: flex; align-items: center; color: rgb(107, 114, 128)"
    >
      <span class="material-symbols-outlined" aria-hidden="true" style="font-size: 1.1em">arrow_drop_down</span>
    </button>
  </div>
</template>
