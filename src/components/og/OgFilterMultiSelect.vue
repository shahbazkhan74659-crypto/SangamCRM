<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

// Floating "Any" multi-select filter: PrimeVue MultiSelect markup and panel classes.
const props = defineProps({ params: Object })
const root = ref(null)
const open = ref(false)
const picked = ref([])
const options = computed(() => props.params.options || [])
const label = computed(() =>
  picked.value.length === 0 ? 'Any' : picked.value.length <= 2 ? picked.value.join(', ') : `${picked.value.length} selected`
)

const apply = () => props.params.context.setFilter(props.params.column.getColId(), [...picked.value])
const toggleOption = (o) => {
  picked.value = picked.value.includes(o) ? picked.value.filter((x) => x !== o) : [...picked.value, o]
  apply()
}
const clear = () => {
  picked.value = []
  apply()
}
const onDocDown = (e) => {
  if (open.value && root.value && !root.value.contains(e.target)) open.value = false
}
onMounted(() => document.addEventListener('mousedown', onDocDown))
onBeforeUnmount(() => document.removeEventListener('mousedown', onDocDown))
defineExpose({ onParentModelChanged() {} })
</script>

<template>
  <div
    ref="root"
    :class="['p-multiselect p-component p-inputwrapper ag-lv-filter-select ag-lv-filter-multiselect', { 'p-focus': open }]"
    @click="open = !open"
  >
    <div class="p-multiselect-label-container">
      <div :class="['p-multiselect-label', { 'p-placeholder': picked.length === 0 }]">{{ label }}</div>
    </div>
    <div class="p-multiselect-dropdown">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" class="p-icon p-multiselect-dropdown-icon">
        <path
          d="M7.01744 10.398C6.91269 10.3985 6.8089 10.378 6.71215 10.3379C6.61542 10.2977 6.52766 10.2386 6.45405 10.1641L1.13907 4.84913C1.03306 4.69404 0.985221 4.5065 1.00399 4.31958C1.02276 4.13266 1.10693 3.95838 1.24166 3.82747C1.37639 3.69655 1.55301 3.61742 1.74039 3.60402C1.92777 3.59062 2.11386 3.64382 2.26584 3.75424L7.01744 8.47394L11.769 3.75424C11.9189 3.65709 12.097 3.61306 12.2748 3.62921C12.4527 3.64535 12.6199 3.72073 12.7498 3.84328C12.8797 3.96582 12.9647 4.12842 12.9912 4.30502C13.0177 4.48162 12.9841 4.662 12.8958 4.81724L7.58083 10.1322C7.50996 10.2125 7.42344 10.2775 7.32656 10.3232C7.22968 10.3689 7.12449 10.3942 7.01744 10.398Z"
          fill="currentColor"
        />
      </svg>
    </div>
    <div
      v-if="open"
      class="p-multiselect-overlay p-component"
      style="position: fixed; z-index: 1100; min-width: 14em; max-height: 18em; overflow: auto; margin-top: 2.2em; background: #fff; border: 1px solid var(--border, #e2e6ef); border-radius: 6px; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1)"
      @click.stop
    >
      <ul class="p-multiselect-list" role="listbox" style="list-style: none; margin: 0; padding: 0.3em">
        <li
          v-for="o in options"
          :key="o"
          :class="['p-multiselect-option', { 'p-multiselect-option-selected': picked.includes(o) }]"
          role="option"
          style="display: flex; align-items: center; gap: 0.5em; cursor: pointer; padding: 0.3em 0.6em"
          @click="toggleOption(o)"
        >
          <input type="checkbox" :checked="picked.includes(o)" tabindex="-1" style="pointer-events: none" />
          <span>{{ o }}</span>
        </li>
      </ul>
      <div v-if="picked.length" style="padding: 0.3em 0.6em; border-top: 1px solid var(--border, #e2e6ef)">
        <a href="#" @click.prevent="clear">Clear</a>
      </div>
    </div>
  </div>
</template>
