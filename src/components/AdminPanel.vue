<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { ADMIN_PANEL_SECTIONS, ADMIN_CONTENT_KEYWORDS } from '../data/adminPanelPage'

// Exact copy of the live CRM's /admin/panel: same markup, classes, copy and client-side search.
// Hrefs are the real paths; only routes that exist in this app navigate, the rest are inert.
const ROUTES = {
  '/admin/scorecard-settings': '/admin/scorecard',
  '/admin/approval-managements': '/admin/approval-managements',
}

const query = ref('')
const searchInput = ref(null)
const sectionRefs = ref([])
const stuck = ref([])

const normalize = (id) => id.toLowerCase().replace(/ /g, '')

// Same matching as admin-panel-search.js: an entry is shown when any of its keywords contains the text.
const matchedIds = computed(() => {
  const q = query.value.toLowerCase()
  if (!q) return null
  const ids = new Set()
  for (const [id, words] of Object.entries(ADMIN_CONTENT_KEYWORDS)) {
    if (words.some((w) => w.toLowerCase().includes(q))) ids.add(normalize(id))
  }
  return ids
})

const visibleSections = computed(() =>
  ADMIN_PANEL_SECTIONS.map((section) => ({
    ...section,
    items: matchedIds.value ? section.items.filter((i) => matchedIds.value.has(normalize(i.id))) : section.items,
  })).filter((s) => s.items.length > 0)
)
const noResults = computed(() => matchedIds.value !== null && visibleSections.value.length === 0)

// Section headings pin under the card header while their section scrolls past (admin-panel-search.js).
const updateSticky = () => {
  stuck.value = sectionRefs.value.map((el) => {
    if (!el) return false
    const rect = el.getBoundingClientRect()
    return rect.top < 130 && rect.top + rect.height >= 130
  })
}

const onKeydown = (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
    e.preventDefault()
    searchInput.value?.focus()
  }
}

const go = (e, href) => {
  if (!ROUTES[href]) e.preventDefault()
}

// Quick scroll: slide-out category list that jumps to a section.
const root = ref(null)
const navOpen = ref(false)
const activeSection = ref('')

const jumpTo = async (title) => {
  navOpen.value = false
  if (query.value) query.value = ''
  await nextTick()
  const el = [...root.value.querySelectorAll('.searchDiv')].find((d) => d.dataset.section === title)
  if (el) {
    root.value.scrollTo({ top: el.offsetTop - 50, behavior: 'smooth' })
    activeSection.value = title
  }
}

// Highlight the category whose section is currently under the pinned header.
const updateActive = () => {
  const current = sectionRefs.value.findIndex((el) => el && el.getBoundingClientRect().bottom > 130)
  if (current >= 0 && visibleSections.value[current]) activeSection.value = visibleSections.value[current].title
}

const onScroll = () => {
  updateSticky()
  updateActive()
}

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
  nextTick(updateSticky)
})
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div ref="root" class="og-admin-panel" @scroll="onScroll">
    <div class="card admin-card-height">
      <div class="card-header sticky">
        <div class="row">
          <div class="col-md-9 admin-card-hd">
            <span class="card-heading">Admin Panel</span>
          </div>
          <div class="col-md-3 search-input icon-btngrp">
            <i class="fas fa-search" />
            <input
              id="panel-search"
              ref="searchInput"
              v-model="query"
              type="text"
              name="panel-search"
              class="form-control form-control-sm pop-on-hover"
              placeholder="Search (Ctrl + F)"
              autocomplete="off"
            />
          </div>
        </div>
      </div>
      <div id="detailed-view" class="card-body collapse show">
        <div class="row admin-list marquee-visible main-container-element mt-5">
          <div
            v-for="(section, index) in visibleSections"
            :key="section.title"
            :ref="(el) => (sectionRefs[index] = el)"
            :data-section="section.title"
            class="col-sm-6 col-md-4 col-lg-4 mb-2 searchDiv"
          >
            <span :class="['heading', { 'sticky-admin-headers': stuck[index] }]">
              <i :class="[section.icon, 'pr-2']" />{{ section.title }}
            </span>
            <div class="border-line" />
            <ul class="listing">
              <li v-for="item in section.items" :key="item.id" class="searchingLi">
                <RouterLink v-if="ROUTES[item.href]" :to="ROUTES[item.href]" :data-id="item.id">{{ item.title }}</RouterLink>
                <a v-else :href="item.href" :data-id="item.id" @click="go($event, item.href)">{{ item.title }}</a>
                <span class="admin-sub-part">
                  <ul>
                    <li v-for="bullet in item.bullets" :key="bullet">{{ bullet }}</li>
                  </ul>
                </span>
              </li>
            </ul>
          </div>
          <div v-if="noResults" class="no-results col-md-12">No results found</div>
        </div>
      </div>
    </div>

    <button type="button" :class="['quick-scroll-toggle', { active: navOpen }]" title="Quick scroll" @click="navOpen = !navOpen">
      <i class="fas fa-list-ul" />
      <span>Quick Scroll</span>
    </button>
    <div :class="['quick-scroll-panel', { active: navOpen }]">
      <div class="quick-scroll-header">Quick Scroll</div>
      <ul class="quick-scroll-list">
        <li v-for="section in ADMIN_PANEL_SECTIONS" :key="section.title">
          <button
            type="button"
            :class="['quick-scroll-link', { current: activeSection === section.title }]"
            @click="jumpTo(section.title)"
          >
            <i :class="section.icon" />
            {{ section.title }}
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>

<style src="./AdminPanel.css"></style>
