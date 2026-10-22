<script setup>
import { computed } from 'vue'

const props = defineProps({ params: Object })

const text = computed(() => {
  const n = Number(props.params.value) || 0
  return `₹ ${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
})
</script>

<template>
  <span>{{ text }}</span>
</template>
