<script setup>
import { computed } from 'vue'
import { isMathOperator, operatorLabel, operatorTitle } from '../utils/operators'

// Renders a rule operator by the shared rule in utils/operators.js:
// math operators (= ≠ < ≤ > ≥) as a symbol only, all other operators as text.
const props = defineProps({ operator: { type: String, required: true } })
const math = computed(() => isMathOperator(props.operator))
</script>

<template>
  <span v-if="math" class="op-label op-label--symbol" role="img" :aria-label="operatorTitle(operator)" :title="operatorTitle(operator)">{{ operatorLabel(operator) }}</span>
  <span v-else class="op-label op-label--text">{{ operator }}</span>
</template>
