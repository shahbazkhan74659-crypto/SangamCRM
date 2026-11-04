<script setup>
import { ref } from 'vue'

// Floating text filter: PrimeVue InputText markup, "Search..." placeholder.
const props = defineProps({ params: Object })
const value = ref('')
const onInput = () => props.params.context.setFilter(props.params.column.getColId(), value.value.trim())
defineExpose({ onParentModelChanged() {} })
</script>

<template>
  <input
    v-model="value"
    type="text"
    class="p-inputtext p-component p-inputtext-sm p-inputfield-sm ag-lv-filter-input"
    data-p="small"
    placeholder="Search..."
    @input="onInput"
  />
</template>
