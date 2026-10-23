<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ScorecardFormSkeleton from './ScorecardFormSkeleton.vue'
import { initScorecardForm } from './scorecardFormEngine'

const route = useRoute()
const router = useRouter()
const mode = route.params.id ? 'edit' : 'create'
const loading = ref(true)
const rootRef = ref(null)
let timer = null
let cleanup = null

const toList = () => router.push('/admin/scorecard')

onMounted(() => {
  timer = setTimeout(async () => {
    loading.value = false
    await nextTick()
    // The engine owns the form DOM (marked v-pre below), so bind it once per mounted element.
    const root = rootRef.value
    if (root && !root.dataset.scInit) {
      root.dataset.scInit = '1'
      cleanup = initScorecardForm(root, {
        mode,
        id: Number(route.params.id),
        nav: { done: toList, cancel: toList },
      })
    }
  }, 1000)
})

onBeforeUnmount(() => {
  clearTimeout(timer)
  if (typeof cleanup === 'function') cleanup()
})
</script>

<template>
  <ScorecardFormSkeleton v-if="loading" />

  <div v-else ref="rootRef" class="scorecard-page">
    <div class="crumbbar">
      <nav class="crumbs" aria-label="Breadcrumb">
        <RouterLink to="/admin/panel">Admin</RouterLink>
        <span class="sep">▶</span>
        <RouterLink to="/admin/panel">Features</RouterLink>
        <span class="sep">▶</span>
        <RouterLink to="/admin/scorecard">Scorecard</RouterLink>
        <span class="sep">▶</span>
        <span class="here">{{ mode === 'edit' ? 'Edit' : 'Create' }}</span>
      </nav>
      <div v-pre class="btns">
        <button type="submit" form="scForm" class="btn-save" id="dlgSave" disabled>Save</button>
        <button type="button" class="btn-cancel" id="dlgCancel">Cancel</button>
      </div>
    </div>

    <form v-pre id="scForm" class="sc-form" novalidate>
      <div class="form-body">
        <div class="form-inner">
          <div class="form-head">
            <div>
              <div class="form-title-row">
                <h2 id="formTitle" class="form-title">Scorecard Color Configuration</h2>              </div>
              <p id="formSub" class="form-sub">Map individual values within dropdown fields to specific visual accents and alerts across your dashboards.</p>
            </div>
            <span class="req-note">Fields with <b>*</b> are required</span>
          </div>
          <div class="grid2">
            <div class="fld req">
              <label>Module</label>
              <div id="cbMod"></div>
              <p class="fld-help">Choose the entity that houses the target scorecard metrics.</p>
            </div>
            <div class="fld req">
              <label>Fields</label>
              <div id="cbField"></div>
              <p class="fld-help">Select which picklist attribute will receive custom coloring.</p>
            </div>
            <div class="fld">
              <label>Currency <span class="opt">(optional)</span></label>
              <div id="cbCur"></div>
              <p class="fld-help">Apply a standardized currency prefix if this relates to financial bands.</p>
            </div>
          </div>
          <div class="colors-sec">
            <div class="colors-h">
              <div>
                <h3>Dropdown Field Values Colors</h3>
                <p>Manually define custom background colors and badge indicators for each value once selected.</p>
              </div>
              <span id="valCount" class="chip">Pending Selection</span>
            </div>
            <span id="dlgHint" class="form-hint" aria-live="polite"></span>
            <div id="colorsEmpty" class="empty-card">
              <div class="empty-ico">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"></path></svg>
              </div>
              <h3>Choose a module and a field to continue</h3>
              <p>Select a module and field above to load its picklist options. You will then be able to manually assign custom colors for each individual dropdown value.</p>
            </div>
        <div id="colorsBox" hidden>
          <div id="valList" class="vlist" role="group" aria-label="Field value colours"></div>
        </div>
          </div>
        </div>
      </div>
    </form>
  </div>
</template>

<style src="./ScorecardConfig.css"></style>
