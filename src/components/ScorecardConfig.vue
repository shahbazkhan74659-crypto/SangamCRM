<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import ScorecardSkeleton from './ScorecardSkeleton.vue'
import { initScorecard } from './scorecardEngine'

const loading = ref(true)
const rootRef = ref(null)
let timer = null
let cleanup = null

onMounted(() => {
  timer = setTimeout(async () => {
    loading.value = false
    await nextTick()
    // The engine owns the table/dialog DOM (marked v-pre below), so bind it
    // once per mounted element.
    const root = rootRef.value
    if (root && !root.dataset.scInit) {
      root.dataset.scInit = '1'
      cleanup = initScorecard(root)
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

  <div v-else ref="rootRef" class="scorecard-page">
    <div class="crumbbar">
      <nav class="crumbs" aria-label="Breadcrumb">
        <RouterLink to="/admin/panel">Admin</RouterLink>
        <span class="sep">▶</span>
        <a href="#" @click.prevent>Features</a>
        <span class="sep">▶</span>
        <span class="here">Scorecard</span>
      </nav>
      <button class="btn-create" id="btnCreate" type="button">Create</button>
    </div>

    <section v-pre class="content">
      <div class="controls">
        <label>
          Show
          <select id="len" aria-label="Entries per page">
            <option selected>10</option>
            <option>25</option>
            <option>50</option>
            <option>100</option>
          </select>
          entries
        </label>
        <label>
          Search: <input id="q" type="search" aria-label="Search scorecards" />
        </label>
      </div>

      <div class="tablewrap">
        <table id="sc">
          <thead>
            <tr>
              <th class="sortable on" data-k="mod" aria-sort="ascending">Module<span class="arr">▲</span></th>
              <th class="sortable" data-k="field">Field Name<span class="arr">▲▼</span></th>
              <th class="sortable" data-k="amt">Amount Field<span class="arr">▲▼</span></th>
              <th class="sortable" data-k="def">Default<span class="arr">▲▼</span></th>
              <th style="text-align: right">Action</th>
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

    <dialog v-pre id="scDialog" aria-labelledby="dlgTitle">
      <form id="dlgForm" method="dialog" novalidate>
        <div class="dlg-head">
          <div>
            <h2 id="dlgTitle">Create scorecard</h2>
            <p id="dlgSub"></p>
          </div>
          <button type="button" class="dlg-x" id="dlgX" aria-label="Close">×</button>
        </div>
        <div class="dlg-body" id="dlgBody">
          <div class="grid2">
            <div class="fld req">
              <label>Module</label>
              <div id="cbMod"></div>
            </div>
            <div class="fld req">
              <label>Field</label>
              <div id="cbField"></div>
            </div>
            <div class="fld">
              <label>Amount field <span class="opt">(optional)</span></label>
              <div id="cbCur"></div>
            </div>
          </div>
          <div class="colors-h">
            <h3>Colours for field values</h3>
            <span id="valCount"></span>
          </div>
          <p id="colorsEmpty">Choose a module and a field to colour its values.</p>
          <div id="colorsBox" hidden>
            <div class="stick">
              <div class="tools2">
                <button
                  type="button"
                  class="lnk"
                  id="selMulti"
                  aria-pressed="false"
                  title="Turn on to pick several values by clicking them"
                >Select</button>
                <button
                  type="button"
                  class="lnk"
                  id="resetColors"
                  title="Restore each value's original colour"
                >Reset colours</button>
                <span id="selInfo" aria-live="polite"></span>
              </div>
              <div id="palette" role="group" aria-label="Colour palette"></div>
            </div>
            <div id="chips" role="group" aria-label="Field values"></div>
          </div>
        </div>
        <div class="dlg-foot">
          <span id="dlgHint" aria-live="polite"></span>
          <div class="btns">
            <button type="button" class="btn-cancel" id="dlgCancel">Cancel</button>
            <button type="submit" class="btn-save" id="dlgSave" disabled>Save</button>
          </div>
        </div>
      </form>
    </dialog>
  </div>
</template>

<style src="./ScorecardConfig.css"></style>
