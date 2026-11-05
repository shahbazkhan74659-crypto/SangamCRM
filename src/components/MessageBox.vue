<script setup>
// Live `messageBox(text, 'Info', 'ok', true, cb)` (app.js): a static modal-sm "Info" dialog with one red OK button.
defineProps({ open: Boolean, text: { type: String, default: '' }, title: { type: String, default: 'Info' } })
const emit = defineEmits(['ok'])
</script>

<template>
  <Teleport to="body">
    <template v-if="open">
      <div class="mb-backdrop" />
      <div class="mb-modal" role="dialog" aria-modal="true">
        <div class="mb-dialog">
          <div class="mb-content">
            <div class="mb-header">{{ title }}</div>
            <div class="mb-body">
              <h6>{{ text }}</h6>
              <div class="mb-actions"><button type="button" class="mb-ok" autofocus @click="emit('ok')">OK</button></div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </Teleport>
</template>

<style>
.mb-backdrop { position: fixed; inset: 0; z-index: 2040; background: #000; opacity: 0.5; }
.mb-modal { position: fixed; inset: 0; z-index: 2050; display: flex; align-items: center; justify-content: center; font-family: Nunito, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif; color: #111827; }
.mb-dialog { width: 300px; max-width: calc(100% - 20px); }
.mb-content { background: #fff; border: 1px solid rgba(0, 0, 0, 0.2); border-radius: 4.8px; }
.mb-header { padding: 10px 15px; border-bottom: 1px solid #e2e8f0; box-shadow: rgb(95, 95, 95) 0 4px 4px -6px; font: 600 16px/23.2px Nunito, sans-serif; color: #5f5f5f; }
.mb-body { padding: 10px 20px 15px; }
.mb-body h6 { margin: 0 0 8px; padding: 10px; font: 600 16px/19.2px Nunito, sans-serif; color: #111; }
.mb-actions { display: flex; justify-content: center; }
.mb-ok { height: 26.8px; padding: 6px 12px; border: 1px solid #e74a3b; border-radius: 2px; background: transparent; color: #e74a3b; font: 600 16px/12.8px Nunito, sans-serif; cursor: pointer; }
.mb-ok:hover, .mb-ok:focus { color: #fff; background: #e74a3b; outline: none; }
</style>
