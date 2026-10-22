<script setup>
import { computed, onBeforeUnmount, onMounted, provide, ref } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import HeaderToolbar from './components/HeaderToolbar.vue'
import Footer from './components/Footer.vue'
import { SIDEBAR_MODULES } from './data/sidebarModules'
import { getModulePath } from './data/moduleListConfigs'

const DASHBOARD_SELECTION_OPTIONS = [
  'My Dashboard',
  'My Team Dashboard',
  'Selected User Dashboard',
  'Selected Teams Dashboard',
]

// Only two mock datasets exist (single user vs. team-aggregated); the
// "Selected User/Teams" variants reuse whichever shape they resemble.
const DASHBOARD_VIEW_BY_OPTION = {
  'My Dashboard': 'mine',
  'My Team Dashboard': 'team',
  'Selected User Dashboard': 'mine',
  'Selected Teams Dashboard': 'team',
}

// Name of the sidebar module whose list or detail page is open, or null.
function findOpenModuleName(pathname) {
  for (const module of SIDEBAR_MODULES) {
    for (const item of module.children) {
      const path = getModulePath(module.label, item.name)
      if (pathname === path || pathname.startsWith(`${path}/`)) return item.name
    }
  }
  return null
}

const route = useRoute()
const moduleSearch = ref('')
const flyout = ref(null)
const dashboardMenuOpen = ref(false)
const dashboardLabel = ref('My Dashboard')
const dashboardMenuRef = ref(null)

const isDashboard = computed(() => route.path === '/')
const dashboardView = computed(() => DASHBOARD_VIEW_BY_OPTION[dashboardLabel.value] ?? 'mine')
const moduleName = computed(() => findOpenModuleName(route.path))

provide('dashboardView', dashboardView)

const showFlyout = (e, actions) => {
  const rect = e.currentTarget.getBoundingClientRect()
  flyout.value = { top: rect.top, left: rect.right, actions }
}
const hideFlyout = () => {
  flyout.value = null
}

const onPointerDown = (e) => {
  if (dashboardMenuOpen.value && dashboardMenuRef.value && !dashboardMenuRef.value.contains(e.target)) {
    dashboardMenuOpen.value = false
  }
}
onMounted(() => document.addEventListener('mousedown', onPointerDown))
onBeforeUnmount(() => document.removeEventListener('mousedown', onPointerDown))

const selectDashboard = (option) => {
  dashboardLabel.value = option
  dashboardMenuOpen.value = false
}

const searchQuery = computed(() => moduleSearch.value.trim().toLowerCase())
const isSearching = computed(() => searchQuery.value.length > 0)

const visibleModules = computed(() =>
  SIDEBAR_MODULES.map((module) => {
    if (!isSearching.value) return module
    if (module.label.toLowerCase().includes(searchQuery.value)) return module
    const children = module.children.filter((item) => item.name.toLowerCase().includes(searchQuery.value))
    return children.length ? { ...module, children } : null
  }).filter(Boolean)
)

const isMatch = (item) => isSearching.value && item.name.toLowerCase().includes(searchQuery.value)
</script>

<template>
  <div id="app">
    <header class="top-nav-bar">
      <div class="logodiv">
        <RouterLink class="header-logo-btn" to="/">
          <img class="img-fluid" src="/crm-logo.svg" alt="" />
        </RouterLink>
      </div>
      <div class="global-search">
        <input type="text" placeholder="Global Search (Ctrl + G)" />
        <i class="fas fa-search global-search-icon" aria-hidden="true" />
      </div>

      <HeaderToolbar :is-dashboard="isDashboard" :module-name="moduleName" />
    </header>

    <div v-if="isDashboard" class="dashboard-subheader">
      <ol class="breadcrumb">
        <li class="breadcrumb-item">
          <RouterLink to="/">Dashboard</RouterLink>
        </li>
        <li class="breadcrumb-item active">
          <span>{{ dashboardLabel }}</span>
        </li>
      </ol>
      <div class="subheader-actions">
        <RouterLink to="/dashboard/settings" class="subheader-btn" aria-label="Settings">
          <svg
            viewBox="0 0 24 24"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </RouterLink>
        <div ref="dashboardMenuRef" class="dashboard-menu">
          <button
            type="button"
            class="subheader-btn"
            aria-label="More options"
            :aria-expanded="dashboardMenuOpen"
            @click="dashboardMenuOpen = !dashboardMenuOpen"
          >
            <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
              <circle cx="5" cy="12" r="2.4" fill="currentColor" />
              <circle cx="12" cy="12" r="2.4" fill="currentColor" />
              <circle cx="19" cy="12" r="2.4" fill="currentColor" />
            </svg>
          </button>
          <div v-if="dashboardMenuOpen" class="dashboard-menu-panel">
            <p class="dashboard-menu-heading">Dashboard Selection</p>
            <button
              v-for="option in DASHBOARD_SELECTION_OPTIONS"
              :key="option"
              type="button"
              :class="['dashboard-menu-item', { active: option === dashboardLabel }]"
              @click="selectDashboard(option)"
            >
              {{ option }}
            </button>
            <div class="dashboard-menu-divider" />
            <p class="dashboard-menu-heading">Reports</p>
            <button type="button" class="dashboard-menu-item" @click="dashboardMenuOpen = false">
              Live Call Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>

    <aside class="sidebar">
      <div class="sidebar-search">
        <span class="sidebar-search-icon">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z"
            />
          </svg>
        </span>
        <input v-model="moduleSearch" type="text" class="sidebar-search-input" placeholder="Search Module.." />
      </div>
      <div class="sidebar-menu">
        <ul class="sidebar-nav">
          <li v-if="visibleModules.length === 0" class="sidebar-nav-empty">No modules found</li>
          <template v-for="module in visibleModules" :key="module.label">
            <li class="sidebar-nav-label" aria-hidden="true">
              <span class="sidebar-nav-label-text">{{ module.label }}</span>
            </li>
            <li
              v-for="item in module.children"
              :key="`${module.label}-${item.name}`"
              class="sidebar-nav-item"
              @mouseenter="item.actions.length > 0 && showFlyout($event, item.actions)"
              @mouseleave="item.actions.length > 0 && hideFlyout()"
            >
              <RouterLink
                :to="getModulePath(module.label, item.name)"
                :class="['sidebar-nav-link', { match: isMatch(item) }]"
              >
                <span class="sidebar-nav-icon" :style="{ backgroundColor: module.color }">
                  {{ item.name.slice(0, 2).toUpperCase() }}
                </span>
                <span class="sidebar-nav-link-text">{{ item.name }}</span>
              </RouterLink>
            </li>
          </template>
        </ul>
      </div>
      <div class="sidebar-footer">
        <RouterLink to="/" class="sidebar-footer-link">
          <span class="sidebar-footer-icon"><i class="fas fa-home" aria-hidden="true" /></span>
          <span class="sidebar-footer-label">Home</span>
        </RouterLink>
        <button type="button" class="sidebar-footer-link">
          <span class="sidebar-footer-icon"><i class="fa fa-bullhorn" aria-hidden="true" /></span>
          <span class="sidebar-footer-label">Group Notices</span>
        </button>
      </div>
    </aside>

    <div
      v-if="flyout"
      class="sidebar-flyout"
      :style="{ top: `${flyout.top}px`, left: `${flyout.left}px` }"
      @mouseenter.stop
      @mouseleave="hideFlyout"
    >
      <button v-for="action in flyout.actions" :key="action" type="button" class="sidebar-flyout-link">
        {{ action }}
      </button>
    </div>

    <RouterView :key="route.fullPath" />
    <Footer />
  </div>
</template>

<style src="./App.css"></style>
