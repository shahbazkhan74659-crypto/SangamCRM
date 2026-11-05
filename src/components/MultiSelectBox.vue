<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'

// Live `select[multiple].custom-multi` (jquery multiselect: placeholder "Select Item", search, Select all, checkbox list),
// used for Is One Of / Is Not One Of. The panel is fixed-positioned under the button.
const props = defineProps({ modelValue: { type: Array, default: () => [] }, options: { type: Array, required: true } })
const emit = defineEmits(['update:modelValue'])
const open = ref(false)
const q = ref('')
const btn = ref(null)
const panel = ref(null)
const pos = ref({ top: 0, left: 0, width: 0 })

const shown = computed(() => props.options.filter((o) => o.toLowerCase().includes(q.value.toLowerCase())))
const label = computed(() => (props.modelValue.length ? props.modelValue.join(', ') : 'Select Item'))
const allOn = computed(() => shown.value.length > 0 && shown.value.every((o) => props.modelValue.includes(o)))
const toggle = (o) => emit('update:modelValue', props.modelValue.includes(o) ? props.modelValue.filter((x) => x !== o) : [...props.modelValue, o])
const toggleAll = () =>
  emit('update:modelValue', allOn.value ? props.modelValue.filter((x) => !shown.value.includes(x)) : [...new Set([...props.modelValue, ...shown.value])])

const place = () => {
  if (!btn.value) return
  const r = btn.value.getBoundingClientRect()
  pos.value = { top: r.bottom, left: r.left, width: r.width }
}
const onDoc = (e) => {
  if (panel.value?.contains(e.target) || btn.value?.contains(e.target)) return
  close()
}
const close = () => {
  open.value = false
  document.removeEventListener('mousedown', onDoc, true)
  window.removeEventListener('scroll', place, true)
}
const toggleOpen = () => {
  if (open.value) return close()
  q.value = ''
  place()
  open.value = true
  document.addEventListener('mousedown', onDoc, true)
  window.addEventListener('scroll', place, true)
}
onBeforeUnmount(close)
</script>

<template>
  <div class="ms-options-wrap">
    <button ref="btn" type="button" class="ms-btn form-control form-control-sm" :title="label" @click.stop="toggleOpen">{{ label }}</button>
    <Teleport to="body">
      <div v-if="open" ref="panel" class="ms-options" :style="{ top: pos.top + 'px', left: pos.left + 'px', width: pos.width + 'px' }">
        <div class="ms-search"><input v-model="q" type="text" placeholder="Search" /></div>
        <label class="ms-all"><input type="checkbox" :checked="allOn" @change="toggleAll" /> Select all</label>
        <ul>
          <li v-for="o in shown" :key="o"><label><input type="checkbox" :checked="modelValue.includes(o)" @change="toggle(o)" /> {{ o }}</label></li>
          <li v-if="!shown.length" class="ms-empty">No results found</li>
        </ul>
      </div>
    </Teleport>
  </div>
</template>

<style>
.ms-options-wrap { position: relative; width: 100%; }
.ms-options-wrap .ms-btn { display: block; width: 100%; height: 31px; padding: 4px 24px 4px 8px; border: 1px solid #d1d3e2; border-radius: 3.2px; background: #fff url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 5'%3E%3Cpath fill='%23343a40' d='M2 0L0 2h4zm0 5L0 3h4z'/%3E%3C/svg%3E") no-repeat right 12px center / 8px 10px; font: 14px/21px Nunito, sans-serif; color: #111; text-align: left; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: pointer; box-sizing: border-box; }
.ms-options { position: fixed; z-index: 99999; max-height: 280px; overflow-y: auto; background: #fff; border: 1px solid #ced4da; border-radius: 0.25rem; box-shadow: rgba(2, 8, 3, 0.2) 0 0 3px; font: 14px/21px Nunito, sans-serif; color: #111; box-sizing: border-box; }
.ms-options .ms-search { position: sticky; top: 0; padding: 4px; background: #fff; }
.ms-options .ms-search input { width: 100%; height: 31px; padding: 4px 8px; border: 1px solid #aaa; border-radius: 4px; font: 14px/21px Nunito, sans-serif; box-sizing: border-box; outline: none; }
.ms-options .ms-all, .ms-options li label { display: flex; align-items: center; gap: 8px; margin: 0; padding: 4px 8px; cursor: pointer; }
.ms-options .ms-all { border-bottom: 1px solid #eee; font-weight: 600; }
.ms-options ul { margin: 0; padding: 0; list-style: none; }
.ms-options li label:hover, .ms-options .ms-all:hover { background: #f1f3f9; }
.ms-options .ms-empty { padding: 4px 8px; color: #858796; font-style: italic; }
</style>
