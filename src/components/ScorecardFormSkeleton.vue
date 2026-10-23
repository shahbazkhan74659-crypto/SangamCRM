<template>
  <div class="scf-skel" aria-hidden="true">
    <div class="scf-skel-crumbbar">
      <span class="scf-skel-bar scf-skel-bar--crumb" />
      <span class="scf-skel-btns">
        <span class="scf-skel-bar scf-skel-bar--btn" />
        <span class="scf-skel-bar scf-skel-bar--btn" />
      </span>
    </div>
    <div class="scf-skel-body">
      <div class="scf-skel-inner">
        <div class="scf-skel-head">
          <span class="scf-skel-bar scf-skel-bar--title" />
          <span class="scf-skel-bar scf-skel-bar--sub" />
        </div>
        <div class="scf-skel-grid">
          <div v-for="n in 3" :key="n" class="scf-skel-fld">
            <span class="scf-skel-bar scf-skel-bar--label" />
            <span class="scf-skel-bar scf-skel-bar--input" />
            <span class="scf-skel-bar scf-skel-bar--help" />
          </div>
        </div>
        <div class="scf-skel-colors">
          <div class="scf-skel-colors-h">
            <span class="scf-skel-bar scf-skel-bar--section" />
            <span class="scf-skel-bar scf-skel-bar--chip" />
          </div>
          <div class="scf-skel-card" />
        </div>
      </div>
    </div>
  </div>
</template>

<style src="./ScorecardFormSkeleton.css"></style>
