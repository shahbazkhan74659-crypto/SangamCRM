<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import DashboardSettingsSkeleton from './DashboardSettingsSkeleton.vue'
import GroupSettingModal from './GroupSettingModal.vue'

const COLUMNS = [
  [
    { key: 'projects', label: 'Projects', gear: true },
    { key: 'activities', label: 'Activities', gear: true },
    { key: 'enquiries', label: 'Enquiries', gear: true },
  ],
  [
    { key: 'opportunities', label: 'Opportunities', gear: true },
    { key: 'attendances', label: 'Attendances', gear: true },
    { key: 'companies', label: 'Companies', gear: true },
  ],
  [
    { key: 'tickets', label: 'Tickets', gear: true },
    { key: 'messages', label: 'Messages', gear: false },
  ],
  [
    { key: 'bugs', label: 'Bugs', gear: true },
    { key: 'contacts', label: 'Contacts', gear: true },
  ],
]

const ALL_KEYS = COLUMNS.flat().map((item) => item.key)

const router = useRouter()
const loading = ref(true)
const checked = ref(Object.fromEntries(ALL_KEYS.map((key) => [key, true])))
const saveState = ref('idle') // idle | saving | saved
const activeGearModule = ref(null)
const timers = []

onMounted(() => {
  timers.push(setTimeout(() => (loading.value = false), 1000))
})

onBeforeUnmount(() => timers.forEach(clearTimeout))

const handleReset = () => window.location.reload()

const handleSave = () => {
  timers.forEach(clearTimeout)
  saveState.value = 'saving'
  timers.push(
    setTimeout(() => {
      saveState.value = 'saved'
      timers.push(setTimeout(() => router.push('/'), 1000))
    }, 400)
  )
}

const handleCancel = () => router.push('/')
</script>

<template>
  <DashboardSettingsSkeleton v-if="loading" />

  <template v-else>
    <div class="dashboard-subheader">
      <ol class="breadcrumb">
        <li class="breadcrumb-item">
          <RouterLink to="/">Dashboard</RouterLink>
        </li>
        <li class="breadcrumb-item active">
          <span>Setting</span>
        </li>
      </ol>
      <div class="subheader-actions">
        <button type="button" class="ds-btn ds-btn-reset" @click="handleReset">Reset</button>
        <button
          type="button"
          class="ds-btn ds-btn-save"
          :disabled="saveState === 'saving'"
          @click="handleSave"
        >
          <i v-if="saveState === 'saving'" class="fas fa-spinner fa-spin" aria-hidden="true" />
          <i v-else class="fas fa-check" aria-hidden="true" />
          {{ saveState === 'saving' ? 'Saving...' : saveState === 'saved' ? 'Saved!' : 'Save' }}
        </button>
        <button type="button" class="ds-btn ds-btn-cancel" @click="handleCancel">Cancel</button>
      </div>
    </div>

    <div class="ds-page">
      <div class="ds-card">
        <div class="ds-card-header">
          <h1 class="ds-title">Dashboard Widget Visibility &amp; Preferences</h1>
          <p class="ds-subtitle">
            Select the active modules to display on your primary CRM dashboard view, and
            configure widget criteria with the settings gear.
          </p>
        </div>

        <div class="ds-grid">
          <div v-for="(column, i) in COLUMNS" :key="i" class="ds-column">
            <div v-for="item in column" :key="item.key" class="ds-row">
              <label class="ds-row-label">
                <input v-model="checked[item.key]" type="checkbox" class="ds-checkbox" />
                <span class="ds-row-text">{{ item.label }}</span>
              </label>
              <button
                v-if="item.gear"
                type="button"
                class="ds-row-gear"
                :title="`Configure ${item.label} Widget`"
                @click="activeGearModule = item"
              >
                <i class="fas fa-cog" aria-hidden="true" />
              </button>
              <span v-else class="ds-row-gear-spacer" />
            </div>
          </div>
        </div>

        <div class="ds-footer">
          <div class="ds-footer-note">
            <i class="fas fa-info-circle" aria-hidden="true" />
            <span>Unchecking any module will remove its dedicated card from the dashboard overview for your role.</span>
          </div>
        </div>
      </div>
    </div>

    <GroupSettingModal
      :is-open="!!activeGearModule"
      :active-module="activeGearModule"
      @close="activeGearModule = null"
    />
  </template>
</template>

<style src="./DashboardSettings.css"></style>
