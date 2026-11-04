<script setup>
// Text / link cells of the list view (live CRM: name link, related-user link, read-only text).
const props = defineProps({ params: Object })
const kind = props.params.kind || 'text'
</script>

<template>
  <a v-if="kind === 'name'" href="#" class="cell-name-link" @click.prevent.stop="params.context?.openRecord?.(params.data)">{{ params.valueFormatted ?? params.value }}</a>
  <a v-else-if="kind === 'relate'" href="#" class="cell-relate cell-relate--link" @click.prevent.stop>{{ params.value }}</a>
  <span v-else class="cell-readonly">{{ params.valueFormatted ?? params.value }}</span>
</template>

<style>
#listview-app .cell-name-link,
#listview-app .cell-relate--link {
  color: var(--crm-theme-color, #3a5199);
  text-decoration: none;
  cursor: pointer;
}
#listview-app .cell-name-link:hover {
  text-decoration: underline;
}
</style>
