<script setup>
import { computed } from 'vue'
import router from '../../router'

const props = defineProps({ params: Object })

const to = computed(() => `${props.params.context.modulePath}/${props.params.data.id}`)
const href = computed(() => router.resolve(to.value).href)

// ag-Grid renders cells outside the router-view tree, so navigate via the router instance directly.
const go = (e) => {
  e.stopPropagation()
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
  e.preventDefault()
  router.push(to.value)
}
</script>

<template>
  <a :href="href" class="lv-cell-link" @click="go">{{ params.value }}</a>
</template>
