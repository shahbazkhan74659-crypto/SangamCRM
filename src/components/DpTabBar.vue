<script setup>
defineProps({
  tabs: Array,
  activeKey: String,
})
defineEmits(['change'])
</script>

<template>
  <div class="dp-tabbar">
    <button
      v-for="t in tabs"
      :key="t.key"
      type="button"
      :class="['dp-tab', { 'dp-tab--active': t.key === activeKey }]"
      @click="$emit('change', t.key)"
    >
      {{ t.label }}
    </button>
  </div>
</template>
