<script setup>
// Loading placeholders for the pages that had none: generic record detail, Approval Management detail and the create/edit wizard.
// Shapes mirror each page's real layout (breadcrumb bar, cards, form grid) and use the same shimmering grey bars as the other
// skeletons (ScorecardSkeleton, ListViewSkeleton). Shown by the route wrapper in router/index.ts.
defineProps({ variant: { type: String, default: 'detail' } })
</script>

<template>
  <div class="pg-skel" aria-hidden="true">
    <!-- breadcrumb bar (every variant) -->
    <div class="pg-skel-crumbbar">
      <div class="pg-skel-crumbs">
        <span class="pg-skel-bar pg-skel-bar--crumb" />
        <span class="pg-skel-bar pg-skel-bar--sep" />
        <span class="pg-skel-bar pg-skel-bar--crumb pg-skel-bar--crumb-long" />
        <template v-if="variant === 'wizard'">
          <span class="pg-skel-bar pg-skel-bar--sep" />
          <span class="pg-skel-bar pg-skel-bar--crumb" />
        </template>
      </div>
      <div class="pg-skel-actions">
        <span class="pg-skel-bar pg-skel-bar--btn" />
        <span v-if="variant !== 'approval'" class="pg-skel-bar pg-skel-bar--btn" />
      </div>
    </div>

    <!-- record detail -->
    <div v-if="variant === 'detail'" class="pg-skel-body">
      <div class="pg-skel-tabs">
        <span v-for="i in 4" :key="i" class="pg-skel-bar pg-skel-bar--tab" />
      </div>
      <div class="pg-skel-card">
        <span class="pg-skel-bar pg-skel-bar--title" />
        <div class="pg-skel-grid">
          <div v-for="i in 8" :key="i" class="pg-skel-field">
            <span class="pg-skel-bar pg-skel-bar--label" />
            <span class="pg-skel-bar pg-skel-bar--value" />
          </div>
        </div>
      </div>
      <div v-for="i in 2" :key="i" class="pg-skel-card pg-skel-card--panel">
        <span class="pg-skel-bar pg-skel-bar--title" />
        <div v-for="r in 3" :key="r" class="pg-skel-row">
          <span v-for="(w, c) in ['22%', '30%', '18%', '14%']" :key="c" class="pg-skel-bar" :style="{ width: w }" />
        </div>
      </div>
    </div>

    <!-- approval management detail -->
    <div v-else-if="variant === 'approval'" class="pg-skel-body">
      <div class="pg-skel-card">
        <div class="pg-skel-cols">
          <div v-for="c in 3" :key="c" class="pg-skel-col">
            <span class="pg-skel-bar pg-skel-bar--title" />
            <div v-for="r in 3" :key="r" class="pg-skel-field pg-skel-field--inline">
              <span class="pg-skel-bar pg-skel-bar--label" />
              <span class="pg-skel-bar pg-skel-bar--value" />
            </div>
          </div>
        </div>
      </div>
      <div class="pg-skel-card">
        <div class="pg-skel-cols">
          <div v-for="c in 3" :key="c" class="pg-skel-col">
            <span class="pg-skel-bar pg-skel-bar--title" />
            <div v-for="r in 4" :key="r" class="pg-skel-field pg-skel-field--inline">
              <span class="pg-skel-bar pg-skel-bar--label" />
              <span class="pg-skel-bar pg-skel-bar--value" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- create / edit wizard -->
    <template v-else>
      <div class="pg-skel-progress"><span /></div>
      <div class="pg-skel-body pg-skel-body--wizard">
        <div class="pg-skel-form">
          <template v-for="i in 4" :key="i">
            <span class="pg-skel-bar pg-skel-bar--label" />
            <span :class="['pg-skel-bar', 'pg-skel-bar--input', { 'pg-skel-bar--textarea': i === 3 }]" />
          </template>
        </div>
        <div class="pg-skel-rules">
          <span class="pg-skel-bar pg-skel-bar--repeat" />
          <div class="pg-skel-rulecard">
            <span class="pg-skel-bar pg-skel-bar--input" />
            <span class="pg-skel-bar pg-skel-bar--input" />
            <span class="pg-skel-bar pg-skel-bar--input" />
            <span class="pg-skel-bar pg-skel-bar--switch" />
          </div>
          <span class="pg-skel-bar pg-skel-bar--addbtn" />
        </div>
      </div>
      <div class="pg-skel-subfooter">
        <span class="pg-skel-bar pg-skel-bar--navbtn" />
        <span class="pg-skel-bar pg-skel-bar--navbtn" />
      </div>
    </template>
  </div>
</template>

<style src="./PageSkeleton.css"></style>
