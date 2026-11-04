<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

// Row checkbox cell (live CRM: AgCheckboxCell).
const props = defineProps({ params: Object })
const checked = ref(props.params.node.isSelected() ?? false)
const sync = () => (checked.value = props.params.node.isSelected() ?? false)
onMounted(() => props.params.node.addEventListener('rowSelected', sync))
onUnmounted(() => props.params.node.removeEventListener('rowSelected', sync))
const toggle = () => props.params.node.setSelected(!props.params.node.isSelected())
</script>

<template>
  <div style="display: flex; align-items: center; justify-content: center; width: 100%; height: 100%">
    <input type="checkbox" class="row-checkbox" :checked="checked" @click.stop="toggle" />
  </div>
</template>
