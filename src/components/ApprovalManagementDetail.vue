<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { getApprovalDetail } from '../data/approvalManagements'

// Admin > Approval Managements > Details (/admin/approval-managements/:id), copied from the live CRM:
// fixed sticky crumbs bar, then one card with four timeline sections (see ApprovalManagementDetail.css).
const route = useRoute()
const router = useRouter()
const detail = computed(() => getApprovalDetail(route.params.recordId))

const flowSteps = computed(() => {
  const d = detail.value
  if (!d) return []
  return [
    {
      title: 'Approval Process',
      rows: [
        { label: 'Name', value: d.name },
        { label: 'Select Module', value: d.module },
        { label: 'Status', value: d.status },
        { label: 'Description / Summary', value: d.description },
      ],
    },
    {
      title: 'Approval Rule',
      rule: d.rule,
      rows: [],
    },
    {
      title: 'Approver',
      rows: [
        { label: 'Alert On', value: d.approver.alertOn },
        { label: 'Template', value: d.approver.template },
        { label: 'Approval Method', value: d.approver.method },
        { label: 'Approval Order', value: d.approver.order },
        { label: 'User', value: d.approver.user },
        { label: 'Alternate User', value: d.approver.alternateUser },
      ],
    },
  ]
})

const menuOpen = ref(false)
const menuRef = ref(null)
const onDocClick = (e) => {
  if (menuRef.value && !menuRef.value.contains(e.target)) menuOpen.value = false
}
onMounted(() => document.addEventListener('click', onDocClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocClick))

const modal = ref(null) // 'audit' | 'delete'
const openModal = (name) => {
  menuOpen.value = false
  modal.value = name
}
const confirmDelete = () => {
  modal.value = null
  router.push('/admin/approval-managements')
}
</script>

<template>
  <div class="og-apd">
    <div v-if="!detail" class="apd-missing">Approval process not found.</div>
    <template v-else>
      <div class="sticky">
        <div class="row crumbs-btn-header">
          <div class="col crumbs-col-1st">
            <ol class="breadcrumb">
              <li class="breadcrumb-item"><RouterLink to="/admin/panel">Admin</RouterLink></li>
              <li class="breadcrumb-item"><RouterLink to="/admin/approval-managements">Approval Managements</RouterLink></li>
              <li class="breadcrumb-item active"><span>Details</span></li>
            </ol>
          </div>
          <div class="col crumbs-btn-col-2nd">
            <div class="btn-group custom-btngrp" role="group">
              <RouterLink class="btn btn-outline-primary edit-approval" :to="`/admin/approval-managements/${route.params.recordId}/edit`">Edit</RouterLink>
              <div ref="menuRef" class="dropdown btn-group" role="group">
                <button
                  type="button"
                  class="dropdown btn btn-outline-secondary btn-group custom-btngrp"
                  :aria-expanded="menuOpen"
                  @click.stop="menuOpen = !menuOpen"
                >
                  <i class="fas fa-ellipsis-h" aria-hidden="true" />
                </button>
                <div v-if="menuOpen" class="dropdown-menu shadow-sm dropdown-menu-right show" role="menu">
                  <a id="auditModal" href="#" class="dropdown-item" role="presentation" @click.prevent="openModal('audit')">Change Log</a>
                  <button type="button" class="dropdown-item" @click="openModal('delete')">Delete</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="card camping-card header-margin">
        <div class="card-body pr-5 ml-3 mt-0 pt-0">
          <div class="camping-card-body">
            <!-- Actions on Approval / Rejection -->
            <div class="row actions-top">
              <div class="col-md-12 pl-4 camp-temp-panel-col">
                <div class="row">
                  <div v-for="col in [
                    { key: 'approve', title: 'Action On Approve', tone: 'text-success' },
                    { key: 'reject', title: 'Action On Reject', tone: 'text-danger' },
                    { key: 'cancel', title: 'Action on Self Cancellation', tone: 'text-info' },
                  ]" :key="col.key" class="col-md-4">
                    <div :class="['row', 'data-col', 'h6', col.tone]"><strong>{{ col.title }}</strong></div>
                    <div class="row">
                      <div class="col-md-4 label-col"><label class="col-form-label col-form-label-sm">Alert On</label></div>
                      <div class="col-md-8 data-col"><span>{{ detail.actions[col.key].alertOn }}</span></div>
                      <div class="col-md-4 label-col"><label class="col-form-label col-form-label-sm">Template</label></div>
                      <div class="col-md-8 data-col"><span>{{ detail.actions[col.key].template }}</span></div>
                      <div class="col-md-4 label-col"><label class="col-form-label col-form-label-sm">Update Field</label></div>
                      <div class="col-md-4 data-col"><span>{{ detail.actions[col.key].updateField }}</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Approval flow: Process -> Rule -> Approver, laid out horizontally; each step lists key / value rows -->
            <div class="row flow-h">
              <div class="col-md-12 pl-4 camp-temp-panel-col">
                <div class="row">
                  <div v-for="step in flowSteps" :key="step.title" class="col-md-4 flow-step">
                    <div class="flow-head">{{ step.title }}</div>
                    <div v-if="step.rule" class="flow-rule">
                      <div class="flow-rule-key">{{ step.rule.field }}</div>
                      <div class="flow-rule-op">{{ step.rule.operator }}</div>
                      <div class="flow-rule-val"><span v-if="step.rule.value" class="flow-badge-pill">{{ step.rule.value }}</span></div>
                    </div>
                    <div v-else class="row flow-rows">
                      <template v-for="item in step.rows" :key="item.label">
                        <div class="col-md-4 label-col"><label class="col-form-label col-form-label-sm">{{ item.label }}</label></div>
                        <div :class="['col-md-8', 'data-col', { 'badge-smokewhite flow-badge': item.badge }]"><span>{{ item.value }}</span></div>
                      </template>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Change Log / Delete modals (their contents load via AJAX on the live CRM; not captured) -->
      <template v-if="modal">
        <div class="apd-backdrop" @click="modal = null" />
        <div class="apd-modal" role="dialog">
          <div class="apd-modal-header">
            <h5>{{ modal === 'audit' ? 'Change Log' : 'Delete Approval Process' }}</h5>
            <button type="button" class="apd-modal-close" aria-label="Close" @click="modal = null">&times;</button>
          </div>
          <div class="apd-modal-body">
            <template v-if="modal === 'audit'">No changes recorded.</template>
            <template v-else>Are you sure you want to delete "{{ detail.name }}"? There are no pending approvals for this process.</template>
          </div>
          <div class="apd-modal-footer">
            <button type="button" class="btn btn-outline-secondary" @click="modal = null">{{ modal === 'audit' ? 'Close' : 'Cancel' }}</button>
            <button v-if="modal === 'delete'" type="button" class="btn btn-outline-danger" @click="confirmDelete">Delete</button>
          </div>
        </div>
      </template>
    </template>
  </div>
</template>

<style src="./ApprovalManagementDetail.css"></style>
