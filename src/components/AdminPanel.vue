<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { ADMIN_PANEL_GROUPS, ADMIN_PANEL_TINTS } from '../data/adminPanelConfig'
import AdminPanelSkeleton from './AdminPanelSkeleton.vue'

const SECTION_LINKS = {
  Scorecard: '/admin/scorecard',
}

function filterGroup(group, query) {
  if (!query) return group
  if (group.label.toLowerCase().includes(query)) return group
  const sections = group.sections.filter(
    (section) =>
      section.title.toLowerCase().includes(query) ||
      section.bullets.some((bullet) => bullet.toLowerCase().includes(query))
  )
  return sections.length ? { ...group, sections } : null
}

const query = ref('')
const loading = ref(true)
const navOpen = ref(false)
const groupRefs = {}
let timer = null

onMounted(() => {
  timer = setTimeout(() => (loading.value = false), 1000)
})
onBeforeUnmount(() => clearTimeout(timer))

const visibleGroups = computed(() => {
  const q = query.value.trim().toLowerCase()
  return ADMIN_PANEL_GROUPS.map((group) => filterGroup(group, q)).filter(Boolean)
})

const setGroupRef = (label) => (el) => {
  if (el) groupRefs[label] = el
  else delete groupRefs[label]
}

const jumpToCategory = async (label) => {
  navOpen.value = false
  if (query.value.trim()) query.value = ''
  await nextTick()
  groupRefs[label]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <AdminPanelSkeleton v-if="loading" />

  <div v-else class="admin-panel-page">
    <div class="ap-subheader">
      <div class="ap-subheader-left">
        <span class="ap-title-dot" />
        <span class="ap-title">Admin Panel</span>
        <span class="ap-title-sep">|</span>
        <span class="ap-subtitle">System Configuration &amp; Preferences</span>
      </div>
      <div class="ap-search">
        <svg class="ap-search-icon" viewBox="0 0 24 24" width="13" height="13" aria-hidden="true">
          <path
            fill="currentColor"
            d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z"
          />
        </svg>
        <input v-model="query" type="text" placeholder="Search settings..." />
        <kbd class="ap-search-kbd">Ctrl F</kbd>
      </div>
    </div>

    <button
      type="button"
      :class="['ap-nav-toggle', { active: navOpen }]"
      @click="navOpen = !navOpen"
    >
      <i class="fas fa-list-ul" aria-hidden="true" />
      <span>Categories</span>
    </button>

    <div :class="['ap-nav-panel', { active: navOpen }]">
      <div class="ap-nav-header">Categories</div>
      <ul class="ap-nav-list">
        <li v-for="group in ADMIN_PANEL_GROUPS" :key="group.label" class="ap-nav-item">
          <button type="button" class="ap-nav-link" @click="jumpToCategory(group.label)">
            <i :class="['fas', group.icon]" aria-hidden="true" />
            {{ group.label }}
          </button>
        </li>
      </ul>
    </div>

    <div class="ap-scroll">
      <div class="ap-grid">
        <div
          v-for="group in visibleGroups"
          :key="group.label"
          :ref="setGroupRef(group.label)"
          class="ap-col"
        >
          <div class="ap-group-heading">
            <span
              class="ap-group-icon"
              :style="{
                background: ADMIN_PANEL_TINTS[group.tint].bg,
                borderColor: ADMIN_PANEL_TINTS[group.tint].border,
                color: ADMIN_PANEL_TINTS[group.tint].icon,
              }"
            >
              <i :class="['fas', group.icon]" aria-hidden="true" />
            </span>
            <span>{{ group.label }}</span>
          </div>
          <ul class="ap-sections">
            <li v-for="section in group.sections" :key="section.title" class="ap-section">
              <RouterLink
                v-if="SECTION_LINKS[section.title]"
                :to="SECTION_LINKS[section.title]"
                class="ap-section-title"
              >
                {{ section.title }}
                <i class="fas fa-chevron-right ap-section-chevron" aria-hidden="true" />
              </RouterLink>
              <button v-else type="button" class="ap-section-title">
                {{ section.title }}
                <i class="fas fa-chevron-right ap-section-chevron" aria-hidden="true" />
              </button>
              <ul class="ap-bullets">
                <li v-for="bullet in section.bullets" :key="bullet">{{ bullet }}</li>
              </ul>
            </li>
          </ul>
        </div>

        <div v-if="visibleGroups.length === 0" class="ap-empty">
          No settings match &ldquo;{{ query }}&rdquo;.
        </div>
      </div>
    </div>
  </div>
</template>

<style src="./AdminPanel.css"></style>
