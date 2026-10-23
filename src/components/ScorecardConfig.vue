<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import ScorecardSkeleton from './ScorecardSkeleton.vue'
import { initScorecard } from './scorecardEngine'

const router = useRouter()
const loading = ref(true)
const rootRef = ref(null)
let timer = null
let cleanup = null

onMounted(() => {
  timer = setTimeout(async () => {
    loading.value = false
    await nextTick()
    // The engine owns the table DOM (marked v-pre below), so bind it
    // once per mounted element.
    const root = rootRef.value
    if (root && !root.dataset.scInit) {
      root.dataset.scInit = '1'
      cleanup = initScorecard(root, { edit: id => router.push(`/admin/scorecard/${id}/edit`) })
    }
  }, 1000)
})

onBeforeUnmount(() => {
  clearTimeout(timer)
  if (typeof cleanup === 'function') cleanup()
})
</script>

<template>
  <ScorecardSkeleton v-if="loading" />

  <div v-else ref="rootRef" class="scorecard-page sc-list">
    <div class="crumbbar">
      <nav class="crumbs" aria-label="Breadcrumb">
        <RouterLink to="/admin/panel">Admin</RouterLink>
        <span class="sep">▶</span>
        <a href="#" @click.prevent>Features</a>
        <span class="sep">▶</span>
        <span class="here">Scorecard</span>
      </nav>
      <RouterLink class="btn-create" to="/admin/scorecard/create">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Create
      </RouterLink>
    </div>

    <section v-pre class="content">
      <div class="controls">
        <div class="len-group">
          <span class="len-lbl">Show:</span>
          <div id="len" class="seg" role="group" aria-label="Entries per page">
            <button type="button" data-len="10" class="on" aria-pressed="true">10</button>
            <button type="button" data-len="25" aria-pressed="false">25</button>
            <button type="button" data-len="50" aria-pressed="false">50</button>
            <button type="button" data-len="100" aria-pressed="false">100</button>
          </div>
          entries
        </div>
        <div class="search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input id="q" type="search" placeholder="Search records..." aria-label="Search scorecards" />
        </div>
      </div>

      <div class="tablewrap">
        <table id="sc">
          <thead>
            <tr>
              <th class="sortable on" data-k="mod" aria-sort="ascending">Module<span class="arr">⌃</span></th>
              <th class="sortable" data-k="field">Field Name<span class="arr">⇅</span></th>
              <th class="sortable" data-k="amt">Currency<span class="arr">⇅</span></th>
              <th class="sortable" data-k="def">Default<span class="arr">⇅</span></th>
              <th class="act-h">Action</th>
            </tr>
          </thead>
          <tbody id="rows"></tbody>
        </table>
      </div>

      <div class="foot">
        <div id="info"></div>
        <div class="pager" id="pager"></div>
      </div>
    </section>

    <div v-pre class="toast" id="toast" role="status" aria-live="polite">
      <span id="toastMsg"></span>
      <button id="undo">Undo</button>
    </div>
  </div>
</template>

<style src="./ScorecardConfig.css"></style>
