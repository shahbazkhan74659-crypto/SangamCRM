<script setup>
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'

// Port of the live CRM's `select.new-custom-searchable-select` widget (app.js "customSearchSelect"):
// a hidden native <select> + `.custom-search-display` button + a `.custom-search-list` panel (search box + items)
// that is moved to <body> while open, positioned fixed under (or above) the display, max 7 rows / 320px.
const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  // [{ value, label, disabled?, title?, search? }]; `title` = full name shown on hover (e.g. for a symbol-only label),
  // `search` = extra text the search box also matches (e.g. "Greater Than >").
  options: { type: Array, required: true },
  disabled: Boolean,
  required: Boolean, // live: `nj-required` -> custom-valid / custom-invalid left border
  // optional fixed list height in px (otherwise the live auto-size: up to 7 rows / 320px)
  listHeight: { type: Number, default: 0 },
  id: { type: String, default: '' },
  name: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue', 'change'])

const MAX_HEIGHT = 320
const displayRef = ref(null)
const listRef = ref(null)
const inputRef = ref(null)
const open = ref(false)
const search = ref('')
const activeIdx = ref(0)
const pos = ref({ top: 0, left: 0, width: 0, maxHeight: MAX_HEIGHT, up: false, visible: false })

const selected = computed(() => props.options.find((o) => String(o.value) === String(props.modelValue)))
const displayText = computed(() => (selected.value ? selected.value.label.trim() : '') || 'Select')
const validity = computed(() => {
  if (!props.required) return ''
  return props.modelValue !== '' && props.modelValue != null && String(props.modelValue).trim() !== '' ? 'custom-valid' : 'custom-invalid'
})
const filtered = computed(() => {
  const q = search.value.toLowerCase()
  return props.options.filter((o) => !q || [o.label, o.title, o.search].some((t) => t && String(t).trim().toLowerCase().includes(q)))
})
const enabledIdx = () => filtered.value.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0)

const place = () => {
  const d = displayRef.value
  const l = listRef.value
  if (!d || !l) return
  const r = d.getBoundingClientRect()
  const first = l.querySelector('.custom-search-item')
  const rowH = first ? first.offsetHeight : 29
  const want = props.listHeight ? Math.min(props.listHeight, l.scrollHeight + 2) : Math.min(l.scrollHeight + 2, Math.min(Math.ceil((first ? first.offsetTop : 0) + 7 * rowH) + 2, MAX_HEIGHT))
  const below = Math.max(80, window.innerHeight - r.bottom - 8)
  const above = Math.max(80, r.top - 8)
  const up = above > below && above >= 120
  const h = up ? Math.min(want, above) : Math.min(want, below)
  const width = Math.ceil(r.width)
  const left = Math.max(8, Math.min(r.left, Math.max(8, window.innerWidth - width - 8)))
  pos.value = { top: up ? Math.max(8, r.top - h) : r.bottom, left, width, maxHeight: Math.max(80, h), up, visible: true }
}

const close = (refocus = false) => {
  if (!open.value) return
  open.value = false
  removeListeners()
  if (refocus) displayRef.value?.focus()
}
const onDocMouseDown = (e) => {
  if (listRef.value?.contains(e.target) || displayRef.value?.contains(e.target)) return
  close()
}
// scrolling the list itself must not re-measure it (that made it jump to a different height)
const onReflow = (e) => open.value && !(e && e.target instanceof Element && e.target.closest('.custom-search-list')) && place()
const removeListeners = () => {
  document.removeEventListener('mousedown', onDocMouseDown, true)
  window.removeEventListener('scroll', onReflow, true)
  window.removeEventListener('resize', onReflow)
}
const toggle = async () => {
  if (props.disabled) return
  if (open.value) return close()
  search.value = ''
  open.value = true
  pos.value = { ...pos.value, visible: false }
  const sel = filtered.value.findIndex((o) => String(o.value) === String(props.modelValue) && !o.disabled)
  activeIdx.value = sel >= 0 ? sel : (enabledIdx()[0] ?? 0)
  document.addEventListener('mousedown', onDocMouseDown, true)
  window.addEventListener('scroll', onReflow, true)
  window.addEventListener('resize', onReflow)
  await nextTick()
  place()
  inputRef.value?.focus({ preventScroll: true })
  listRef.value?.querySelector('.keyboard-active')?.scrollIntoView({ block: 'nearest' })
}
const pick = (opt) => {
  if (opt.disabled) return
  emit('update:modelValue', opt.value)
  emit('change', opt.value)
  close(true)
}
const onInput = async () => {
  const en = enabledIdx()
  const cur = filtered.value.findIndex((o) => String(o.value) === String(props.modelValue) && !o.disabled)
  activeIdx.value = cur >= 0 ? cur : (en[0] ?? 0)
  await nextTick()
  place()
}
const onSearchKey = (e) => {
  if (e.key === 'Escape' || e.key === 'Tab') {
    e.preventDefault()
    return close(true)
  }
  const en = enabledIdx()
  if (!en.length) return
  const pos0 = en.indexOf(activeIdx.value)
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    const step = e.key === 'ArrowDown' ? 1 : -1
    activeIdx.value = en[(pos0 + step + en.length) % en.length]
    nextTick(() => listRef.value?.querySelector('.keyboard-active')?.scrollIntoView({ block: 'nearest' }))
  } else if (e.key === 'Enter') {
    e.preventDefault()
    const o = filtered.value[activeIdx.value]
    if (o) pick(o)
  }
}
const onDisplayKey = (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    toggle()
  }
}
const words = (label) => label.trim().split(' ')
onBeforeUnmount(removeListeners)
</script>

<template>
  <select :id="id" :name="name" class="d-none-select" :value="modelValue" :disabled="disabled" tabindex="-1" aria-hidden="true">
    <option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option>
  </select>
  <div class="custom-search-dropdown-wrapper position-relative w-100">
    <div
      ref="displayRef"
      :class="['custom-search-display', 'form-control', 'form-control-sm', validity, { 'hover-none': disabled }]"
      tabindex="0"
      :title="selected && selected.title ? selected.title : displayText === 'Select' ? '' : displayText"
      :aria-label="selected && selected.title ? selected.title : undefined"
      @mousedown.prevent
      @click.stop="toggle"
      @keydown="onDisplayKey"
    >{{ displayText }}</div>
    <Teleport to="body">
      <div
        v-if="open"
        ref="listRef"
        :class="['custom-search-list', { 'open-up': pos.up }]"
        :style="{ position: 'fixed', top: pos.top + 'px', left: pos.left + 'px', width: pos.width + 'px', maxHeight: pos.maxHeight + 'px', visibility: pos.visible ? 'visible' : 'hidden' }"
        @mousedown="(e) => !e.target.closest('.custom-search-input') && e.preventDefault()"
      >
        <div class="custom-search-dropdown">
          <input ref="inputRef" v-model="search" type="text" class="custom-search-input form-control form-control-sm mb-1" placeholder="Search..." @input="onInput" @keydown="onSearchKey" @mousedown.stop @click.stop />
        </div>
        <div
          v-for="(o, i) in filtered"
          :key="o.value"
          :class="['custom-search-item', 'px-2', 'py-1', { active: String(o.value) === String(modelValue), 'keyboard-active': i === activeIdx, 'disabled-option text-muted': o.disabled, 'blank-option': !o.label.trim() }]"
          :data-value="o.value"
          :title="o.title || o.label.trim() || '— Select —'"
          @mouseenter="!o.disabled && (activeIdx = i)"
          @click.stop="pick(o)"
        >
          <template v-for="(w, wi) in words(o.label.trim() || '— Select —')" :key="wi"><template v-if="wi > 0">{{ ' ' }}</template><span class="custom-search-item-word">{{ w }}</span></template>
        </div>
        <div v-if="!filtered.length" class="no-custom-search-results px-2 py-1">No results found</div>
      </div>
    </Teleport>
  </div>
</template>

<style src="./SearchableSelect.css"></style>
