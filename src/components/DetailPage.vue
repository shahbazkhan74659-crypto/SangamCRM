<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { getModulePath } from '../data/moduleListConfigs'
import { getDetailConfig } from '../data/detailConfigs'
import DpTabBar from './DpTabBar.vue'
import DpDataTable from './DpDataTable.vue'
import DpSubPanelCard from './DpSubPanelCard.vue'

const props = defineProps({
  groupLabel: String,
  moduleName: String,
  moduleColor: String,
})

const route = useRoute()
const modulePath = computed(() => getModulePath(props.groupLabel, props.moduleName))
const detail = computed(() =>
  getDetailConfig(props.groupLabel, props.moduleName, route.params.recordId)
)

const activeRecordTab = ref(detail.value?.tabs[0]?.key)
const favorited = ref(false)
const expandedAccordions = ref(new Set(['history']))
const ribbonOpen = ref(false)
const historyTabKey = ref(detail.value?.historyPanel.subTabs[0]?.key)
const accordionRefs = {}

const activeTab = computed(
  () => detail.value.tabs.find((t) => t.key === activeRecordTab.value) || detail.value.tabs[0]
)

const historyTabs = computed(() =>
  detail.value.historyPanel.subTabs.map((t) => ({ key: t.key, label: `${t.label} (${t.rows.length})` }))
)
const activeHistoryTab = computed(
  () =>
    detail.value.historyPanel.subTabs.find((t) => t.key === historyTabKey.value) ||
    detail.value.historyPanel.subTabs[0]
)
const historyCount = computed(() =>
  detail.value.historyPanel.subTabs.reduce((sum, t) => sum + t.rows.length, 0)
)

const toggleAccordion = (key) => {
  const next = new Set(expandedAccordions.value)
  if (next.has(key)) next.delete(key)
  else next.add(key)
  expandedAccordions.value = next
}

const jumpToAccordion = (key) => {
  expandedAccordions.value = new Set(expandedAccordions.value).add(key)
  ribbonOpen.value = false
  accordionRefs[key]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const setAccordionRef = (key) => (el) => {
  if (el) accordionRefs[key] = el
  else delete accordionRefs[key]
}
</script>

<template>
  <div v-if="!detail" class="dp-page">
    <div class="dp-sticky-header">
      <div class="dp-breadcrumb">
        <RouterLink :to="modulePath">{{ moduleName }}</RouterLink>
        <span class="dp-breadcrumb-sep">➤</span>
        <span class="dp-breadcrumb-current">Details</span>
      </div>
    </div>
    <div class="dp-not-found">
      <span class="material-symbols-outlined dp-not-found-icon">search_off</span>
      <div class="dp-not-found-title">Record not found</div>
      <div class="dp-not-found-desc">
        This {{ moduleName }} record doesn't exist or may have been removed.
      </div>
      <RouterLink :to="modulePath" class="dp-not-found-link">Back to {{ moduleName }} List</RouterLink>
    </div>
  </div>

  <div v-else class="dp-page">
    <div class="dp-sticky-header">
      <div class="dp-breadcrumb">
        <RouterLink :to="modulePath">{{ detail.breadcrumbLabel }}</RouterLink>
        <span class="dp-breadcrumb-sep">➤</span>
        <span class="dp-breadcrumb-current">Details</span>
      </div>
      <div class="dp-header-actions">
        <button v-if="detail.checkInEnabled" type="button" class="dp-btn dp-btn--checkin">
          <span class="material-symbols-outlined dp-btn-icon">location_on</span>
          Check In
        </button>
        <button v-if="detail.isLeads" type="button" class="dp-btn dp-btn--convert">Convert</button>
        <button type="button" class="dp-btn dp-btn--edit">Edit</button>
        <button type="button" class="dp-btn dp-btn--more" aria-label="More options">…</button>
      </div>
    </div>

    <div class="dp-summary-card">
      <div class="dp-avatar" :style="{ backgroundColor: moduleColor }">{{ detail.initials }}</div>
      <div class="dp-summary-info">
        <div class="dp-title-row">
          <span class="dp-record-title">{{ detail.recordTitle }}</span>
          <button
            type="button"
            class="dp-star-btn"
            :aria-label="favorited ? 'Remove from favourites' : 'Add to favourites'"
            @click="favorited = !favorited"
          >
            <span
              class="material-symbols-outlined"
              :style="
                favorited
                  ? { fontVariationSettings: '\'FILL\' 1, \'GRAD\' 0, \'opsz\' 20, \'wght\' 400', color: '#F4C430' }
                  : undefined
              "
            >star</span>
          </button>
        </div>
        <button type="button" class="dp-tags-link">
          <span class="material-symbols-outlined dp-tags-icon">sell</span>
          Add / Remove Tags
        </button>
        <div class="dp-summary-fields">
          <div v-for="f in detail.summaryFields" :key="f.label" class="dp-summary-field">
            <span class="dp-summary-field-label">{{ f.label }}</span>
            <span class="dp-summary-field-value">{{ f.value }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="dp-body">
      <DpTabBar :tabs="detail.tabs" :active-key="activeRecordTab" @change="activeRecordTab = $event" />

      <div class="dp-field-grid">
        <div
          v-for="(section, i) in activeTab.sections"
          :key="section.dividerLabel || i"
          class="dp-field-section"
        >
          <div v-if="section.dividerLabel" class="dp-field-divider">{{ section.dividerLabel }}</div>
          <div v-for="f in section.fields" :key="f.label" class="dp-field-row">
            <span class="dp-field-label">{{ f.label }}</span>
            <span class="dp-field-value">{{ f.value }}</span>
          </div>
        </div>
      </div>

      <div class="dp-subpanel-list">
        <DpSubPanelCard
          :set-ref="setAccordionRef('history')"
          title="History Panel"
          :count="historyCount"
          :expanded="expandedAccordions.has('history')"
          @toggle="toggleAccordion('history')"
        >
          <div class="dp-history-panel-body">
            <DpTabBar :tabs="historyTabs" :active-key="historyTabKey" @change="historyTabKey = $event" />
            <DpDataTable :columns="activeHistoryTab.columns" :rows="activeHistoryTab.rows" />
          </div>
        </DpSubPanelCard>

        <DpSubPanelCard
          v-for="a in detail.accordions"
          :key="a.key"
          :set-ref="setAccordionRef(a.key)"
          :title="a.label"
          :count="a.count"
          :links="a.links"
          :expanded="expandedAccordions.has(a.key)"
          @toggle="toggleAccordion(a.key)"
        >
          <div class="dp-subpanel-empty">No records found.</div>
        </DpSubPanelCard>
      </div>
    </div>

    <button type="button" class="dp-ribbon-toggle" @click="ribbonOpen = !ribbonOpen">
      <span class="dp-ribbon-toggle-label">Related Modules</span>
    </button>
    <div :class="['dp-ribbon-panel', { 'dp-ribbon-panel--open': ribbonOpen }]">
      <div class="dp-ribbon-panel-title">Related Modules</div>
      <ul class="dp-ribbon-list">
        <li>
          <button type="button" class="dp-ribbon-link" @click="jumpToAccordion('history')">History Panel</button>
        </li>
        <li v-for="a in detail.accordions" :key="a.key">
          <button type="button" class="dp-ribbon-link" @click="jumpToAccordion(a.key)">
            {{ a.label }} ({{ a.count }})
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>

<style src="./DetailPage.css"></style>
