<script setup>
defineProps({
  isOpen: Boolean,
  activeModule: Object,
})
defineEmits(['close'])

const LEFT_ITEMS = [
  'Anniversary', 'Birthdate', 'Contract End Date',
  'Due Date', 'First Response', 'Invoice Date',
  'Reopen Ticket Date', 'Resolution End Date Time', 'Updated At',
]
const RIGHT_ITEMS = [
  'Auto Updated At', 'Close Date', 'Created At',
  'First Feedback Date', 'First Response End Date Time',
  'Last Communication Date', 'Reopen Until',
  'Start_Date_Time', 'Warranty Expiry Date',
]
</script>

<template>
  <Teleport to="body">
    <div v-if="isOpen && activeModule" class="gsm-overlay" @click="$emit('close')">
      <div class="gsm-modal-card" @click.stop>
        <div class="gsm-header">
          <div class="gsm-header-top">
            <div class="gsm-tab">
              <span class="gsm-tab-text">Group Setting</span>
              <div class="gsm-tab-indicator"></div>
            </div>
            <button class="gsm-close-btn" aria-label="Close modal" @click="$emit('close')">×</button>
          </div>
        </div>

        <div class="gsm-body">
          <h3 class="gsm-section-title">Primary Grouping</h3>
          <hr class="gsm-divider" />

          <div class="gsm-grid">
            <div class="gsm-grid-divider"></div>

            <div class="gsm-column">
              <label v-for="item in LEFT_ITEMS" :key="item" class="gsm-checkbox-label">
                <input type="checkbox" class="gsm-checkbox" />
                <span class="gsm-checkbox-text">{{ item }}</span>
              </label>
            </div>

            <div class="gsm-column">
              <label v-for="item in RIGHT_ITEMS" :key="item" class="gsm-checkbox-label">
                <input type="checkbox" class="gsm-checkbox" />
                <span class="gsm-checkbox-text">{{ item }}</span>
              </label>
            </div>
          </div>

          <div class="gsm-secondary-section">
            <h3 class="gsm-section-title">Secondary Grouping</h3>
            <div class="gsm-secondary-divider"></div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style src="./GroupSettingModal.css"></style>
