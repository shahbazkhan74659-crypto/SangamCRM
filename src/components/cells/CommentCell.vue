<script setup>
defineProps({ params: Object })
</script>

<template>
  <div class="lv-comment-cell">
    <div class="lv-comment-text">{{ params.value }}</div>
    <div v-if="params.data.commentsBy" class="lv-comment-by">{{ params.data.commentsBy }}</div>
  </div>
</template>
