<script setup>
import { computed } from 'vue'

const props = defineProps({ params: Object })

const filled = computed(() => props.params.context.favorites.has(props.params.data.id))
const starStyle = computed(() =>
  filled.value
    ? { fontVariationSettings: '"FILL" 1, "GRAD" 0, "opsz" 20, "wght" 400', color: '#F4C430' }
    : undefined
)

const toggle = (e) => {
  e.stopPropagation()
  props.params.context.toggleFavorite(props.params.data.id)
}
</script>

<template>
  <button
    type="button"
    class="lv-star-btn"
    :aria-label="filled ? 'Remove from favourites' : 'Add to favourites'"
    @click="toggle"
  >
    <span class="material-symbols-outlined lv-star-icon" :style="starStyle">star</span>
  </button>
</template>
