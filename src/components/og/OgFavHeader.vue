<script setup>
// Star header: sorts favourites to the top (live CRM: AgFavHeader).
const props = defineProps({ params: Object })
const click = () => props.params.context.toggleFavouriteSort()
</script>

<template>
  <div style="display: flex; align-items: center; justify-content: center; width: 100%; height: 100%">
    <span
      class="material-symbols-outlined col-star-icon"
      aria-hidden="true"
      :title="params.context.sortingFavourites.value ? 'Remove favourite sort' : 'Sort favourites to top'"
      :style="{ color: params.context.sortingFavourites.value ? '#f59e0b' : '#c1c6d5', cursor: 'pointer' }"
      @click="click"
    >star</span>
  </div>
</template>
