<script setup>
// One OG "dashlet" tile: .dashlet-item > .card.sub-dashboard-link > .card-body
defineProps({
  id: String,
  title: String,
  count: [Number, String],
  amount: { type: String, default: null },
  hint: { type: String, default: '' },
  colorClass: String,
  extraClass: { type: String, default: '' },
  hidden: Boolean,
  loading: Boolean,
})
</script>

<template>
  <div v-if="!hidden" :id="id" :class="['col-6 dashlet-item', colorClass, extraClass]">
    <div :class="['card sub-dashboard-link', { 'add-shimmer-dashboard': loading }]" :title="hint">
      <div class="card-body">
        <div class="row">
          <div class="col-12 dashlet-title">
            <label class="col-form-label">{{ title }}</label>
          </div>
          <div class="col-12 dashlet-count"><span>{{ count }}</span></div>
        </div>
        <span :class="['currency-link', { 'd-none': amount === null }]">
          <span class="user-currency">$</span>
          <span class="ml-1 currency-value">{{ amount }}</span>
        </span>
      </div>
    </div>
  </div>
</template>
