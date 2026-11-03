<script setup>
import { computed, ref } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import HeaderBar from './components/HeaderBar.vue'
import Footer from './components/Footer.vue'
import CelebrationReminder from './components/CelebrationReminder.vue'
import { SIDEBAR_MODULES } from './data/sidebarModules'
import { OG_SIDEBAR } from './data/ogSidebar'
import { getModulePath } from './data/moduleListConfigs'

const route = useRoute()
const moduleSearch = ref('')
const flyout = ref(null)
const showFlyout = (e, actions) => {
  const rect = e.currentTarget.getBoundingClientRect()
  flyout.value = { top: rect.top, left: rect.right, actions }
}
const hideFlyout = () => {
  flyout.value = null
}

const searchQuery = computed(() => moduleSearch.value.trim().toLowerCase())
const isSearching = computed(() => searchQuery.value.length > 0)

// Flat module list, in the real CRM's order, each pointing at its route.
const findPath = (item) => {
  const target = item.module ?? item.name
  for (const group of SIDEBAR_MODULES) {
    if (group.children.some((c) => c.name === target)) return getModulePath(group.label, target)
  }
  return '/'
}
const sidebarItems = OG_SIDEBAR.map((item) => ({ ...item, to: findPath(item) }))

// The module whose page is open is highlighted and moved to the top of the rail (as in the real CRM).
const activeKey = computed(() => {
  const path = route.path
  if (path.startsWith('/calls/reports/')) return 'Call'
  const hit = sidebarItems.find((item) => item.to !== '/' && (path === item.to || path.startsWith(`${item.to}/`)))
  return hit ? hit.key : null
})

const orderedItems = computed(() => {
  if (!activeKey.value) return sidebarItems
  const active = sidebarItems.find((item) => item.key === activeKey.value)
  return active ? [active, ...sidebarItems.filter((item) => item !== active)] : sidebarItems
})

const visibleItems = computed(() =>
  isSearching.value ? orderedItems.value.filter((item) => item.name.toLowerCase().includes(searchQuery.value)) : orderedItems.value
)
</script>

<template>
  <div id="app">
    <HeaderBar />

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
          <li v-if="visibleItems.length === 0" class="sidebar-nav-empty">No modules found</li>
          <li
            v-for="item in visibleItems"
            :key="item.key"
            :class="['sidebar-nav-item', { active: item.key === activeKey, 'has-create': item.create }]"
            @mouseenter="item.actions.length > 0 && showFlyout($event, item.actions)"
            @mouseleave="item.actions.length > 0 && hideFlyout()"
          >
            <RouterLink :to="item.to" class="sidebar-nav-link">
              <img class="sidebar-nav-img" :src="`/sidebar-icons/${item.key}.png`" :alt="item.name" loading="lazy" />
              <span class="sidebar-nav-link-text">{{ item.name }}</span>
            </RouterLink>
            <button v-if="item.create" type="button" class="sidebar-nav-create" :title="item.createLabel || `Create ${item.name}`" @click.stop.prevent>
              <i class="fas fa-plus" aria-hidden="true" />
            </button>
          </li>
        </ul>
      </div>
      <div class="sidebar-footer">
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
    <CelebrationReminder />
  </div>
</template>

<style src="./App.css"></style>
