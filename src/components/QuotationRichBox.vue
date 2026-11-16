<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'

// Small rich-text box for the Quotation Terms step: a contenteditable area with a working Bold / Italic / Underline /
// align / list / undo / redo toolbar (document.execCommand) and live Words / Characters counts.
// Link, image, markdown, component and overflow buttons are visual only for now.
const props = defineProps({
  modelValue: { type: String, default: '' },
  toolbar: { type: String, default: 'full' }, // 'full' | 'basic' | 'mini'
  placeholder: { type: String, default: '' },
  minHeight: { type: Number, default: 90 },
  maxHeight: { type: Number, default: 160 },
  hint: { type: String, default: '' },
  hintTone: { type: String, default: 'muted' }, // 'muted' | 'ok'
  modeLabel: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue'])

const el = ref(null)
const text = ref('')
const words = computed(() => (text.value.trim() ? text.value.trim().split(/\s+/).length : 0))
const chars = computed(() => text.value.trim().length)

function sync() {
  if (el.value && el.value.innerHTML !== props.modelValue) el.value.innerHTML = props.modelValue
  text.value = el.value ? el.value.innerText : ''
}
onMounted(sync)
watch(() => props.modelValue, () => nextTick(sync))

function onInput() {
  text.value = el.value.innerText
  emit('update:modelValue', el.value.innerHTML)
}
function cmd(name, arg) {
  el.value?.focus()
  document.execCommand(name, false, arg)
  onInput()
}
const showNumbered = computed(() => props.toolbar === 'full')
const showBullets = computed(() => props.toolbar !== 'mini')
</script>

<template>
  <div class="qt-rte">
    <div class="qt-tb" :class="{ 'qt-tb--mini': toolbar === 'mini' }">
      <button type="button" title="Bold" class="qt-b" @mousedown.prevent @click="cmd('bold')">B</button>
      <button type="button" title="Italic" class="qt-i" @mousedown.prevent @click="cmd('italic')">I</button>
      <button type="button" title="Underline" class="qt-u" @mousedown.prevent @click="cmd('underline')">U</button>
      <template v-if="toolbar !== 'mini'">
        <button type="button" title="Font Color" @mousedown.prevent>A<span class="qt-caret">▼</span></button>
        <span class="qt-sep"></span>
        <button type="button" title="Align Left" @mousedown.prevent @click="cmd('justifyLeft')"><span class="material-symbols-outlined">format_align_left</span></button>
        <button type="button" title="Align Center" @mousedown.prevent @click="cmd('justifyCenter')"><span class="material-symbols-outlined">format_align_center</span></button>
        <span class="qt-sep"></span>
        <button v-if="showNumbered" type="button" title="Numbered List" @mousedown.prevent @click="cmd('insertOrderedList')"><span class="material-symbols-outlined">format_list_numbered</span></button>
        <button v-if="showBullets" type="button" title="Bulleted List" @mousedown.prevent @click="cmd('insertUnorderedList')"><span class="material-symbols-outlined">format_list_bulleted</span></button>
        <button type="button" title="Paragraph Format" @mousedown.prevent @click="cmd('formatBlock', 'p')">P</button>
        <span class="qt-sep"></span>
        <button type="button" title="Markdown" class="qt-mono" @mousedown.prevent>M↓</button>
        <button type="button" title="Insert Link" @mousedown.prevent><span class="material-symbols-outlined">link</span></button>
        <button type="button" title="Insert Image" @mousedown.prevent><span class="material-symbols-outlined">image</span></button>
        <button type="button" title="Insert Component" @mousedown.prevent><span class="material-symbols-outlined">add</span></button>
      </template>
      <template v-else>
        <span class="qt-sep"></span>
        <span class="qt-mode">{{ modeLabel }}</span>
      </template>
      <span class="qt-flex"></span>
      <button type="button" title="Undo" @mousedown.prevent @click="cmd('undo')"><span class="material-symbols-outlined">undo</span></button>
      <button type="button" title="Redo" @mousedown.prevent @click="cmd('redo')"><span class="material-symbols-outlined">redo</span></button>
      <button v-if="toolbar !== 'mini'" type="button" title="More Options" @mousedown.prevent>⋮</button>
    </div>
    <div
      ref="el" class="qt-area" contenteditable="true" :data-ph="placeholder"
      :style="{ minHeight: minHeight + 'px', maxHeight: maxHeight + 'px' }" @input="onInput"
    ></div>
    <div class="qt-foot">
      <span :class="['qt-hint', { 'qt-hint--ok': hintTone === 'ok' }]"><span v-if="hintTone === 'ok'" class="material-symbols-outlined">check</span>{{ hint }}</span>
      <span class="qt-counts"><span>Words : <b>{{ words }}</b></span><span>Characters : <b>{{ chars }}</b></span></span>
    </div>
  </div>
</template>
