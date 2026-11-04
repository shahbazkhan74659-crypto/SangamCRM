<script setup>
import { computed } from 'vue'

// Favourite star cell (live CRM: AgFavouriteCell).
const props = defineProps({ params: Object })
const on = computed(() => props.params.context.favorites.value.has(props.params.data.id))
const filledStyle = "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 20"
const toggle = (e) => {
  e.stopPropagation()
  props.params.context.toggleFavorite(props.params.data.id)
}
</script>

<template>
  <div style="display: flex; align-items: center; justify-content: center; width: 100%; height: 100%">
    <span
      class="material-symbols-outlined col-star-icon"
      aria-hidden="true"
      :title="on ? 'Remove from favourites' : 'Add to favourites'"
      :style="{
        color: on ? '#f59e0b' : '#c1c6d5',
        cursor: 'pointer',
        fontVariationSettings: on ? filledStyle : undefined,
      }"
      @click="toggle"
    >star</span>
  </div>
</template>
