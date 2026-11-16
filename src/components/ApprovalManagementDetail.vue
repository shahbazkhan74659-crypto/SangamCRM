<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { getApprovalDetail } from '../data/approvalManagements'
import OperatorLabel from './OperatorLabel.vue'
import { EMPTY_OPERATORS, operatorTitle } from '../utils/operators'

// Admin > Approval Managements > Details (/admin/approval-managements/:id).
// Content body from the Stitch redesign (Stitch/code.html): action bar, then four timeline sections.
// The CRM's own header, sidebar and footer stay as they are (see App.vue).
const route = useRoute()
const router = useRouter()
const detail = computed(() => getApprovalDetail(route.params.recordId))

const isEmpty = (v) => v === undefined || v === null || v === '' || v === '-'
const initials = (name) =>
  String(name)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')

// ---- Status (the "Deactivate / Activate" menu item flips what is shown; there is no backend in this mock) ----
const statusOverride = ref(null)
const status = computed(() => statusOverride.value ?? detail.value?.status ?? 'Inactive')
const isActive = computed(() => status.value === 'Active')

// ---- Rule: operators come from utils/operators.js (math = symbol only, others = text); amounts in Indian grouping ----
const MONEY_FIELD = /amount|cost|price|total|value|claim|budget/i
const PERCENT_FIELD = /probability|percent/i
const formatRuleValue = (field, value) => {
  if (isEmpty(value)) return ''
  if (/^\d+(\.\d+)?$/.test(String(value))) {
    const n = Number(value)
    if (MONEY_FIELD.test(field)) return { money: true, text: n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }
    if (PERCENT_FIELD.test(field)) return { money: false, text: `${value}%` }
    return { money: false, text: String(value) }
  }
  return { money: false, text: String(value) }
}
const ruleRows = computed(() => {
  const d = detail.value
  if (!d) return []
  const list = d.rules || [d.rule]
  return list.map((r) => ({
    field: r.field,
    operator: r.operator,
    noValue: EMPTY_OPERATORS.includes(r.operator),
    value: formatRuleValue(r.field, r.value),
    repeat: r.repeat ?? d.repeatApproval, // Repeat Approval is per rule row
  }))
})
const showLineItem = computed(() => detail.value?.moduleKey === 'Quotation')

// ---- Long text: wrap, then offer "Show more" ----
const LONG = 110
const nameOpen = ref(false)
const descOpen = ref(false)

// ---- Action bar ----
const dateText = (d) =>
  d instanceof Date ? d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }) : ''

const actionCards = computed(() => {
  const d = detail.value
  if (!d) return []
  const make = (key, title, tone, icon) => {
    const a = d.actions[key]
    const uf = a.updateField && typeof a.updateField === 'object' ? a.updateField : null
    return {
      key,
      title,
      tone,
      icon,
      alertOn: a.alertOn,
      template: a.template,
      updateField: uf,
      configured: !isEmpty(a.alertOn) || !isEmpty(a.template) || !!uf || !isEmpty(a.updateField),
    }
  }
  return [
    make('approve', 'Action On Approve', 'approve', 'fas fa-check'),
    make('reject', 'Action On Reject', 'reject', 'fas fa-times'),
    make('cancel', 'Action on Self Cancellation', 'cancel', 'fas fa-undo'),
  ]
})

const menuOpen = ref(false)
const menuRef = ref(null)
const onDocClick = (e) => {
  if (menuRef.value && !menuRef.value.contains(e.target)) menuOpen.value = false
}
onMounted(() => document.addEventListener('click', onDocClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocClick))

const modal = ref(null) // 'audit'
const deleteOpen = ref(false)
const openAudit = () => {
  menuOpen.value = false
  modal.value = 'audit'
}
const toggleStatus = () => {
  menuOpen.value = false
  statusOverride.value = isActive.value ? 'Inactive' : 'Active'
}
const duplicateRule = () => {
  menuOpen.value = false
  router.push('/admin/approval-managements/create')
}
const askDelete = () => {
  menuOpen.value = false
  deleteOpen.value = true
}
const confirmDelete = () => {
  deleteOpen.value = false
  router.push('/admin/approval-managements')
}
</script>

<template>
  <div class="og-apd">
    <div v-if="!detail" class="apd-missing">Approval process not found.</div>
    <template v-else>
      <!-- ============ Top action bar: breadcrumb, pending requests, metadata, Edit + menu ============ -->
      <div class="apm-bar">
        <div class="apm-bar-left">
          <nav class="apm-crumbs" aria-label="Breadcrumb">
            <RouterLink to="/admin/panel">Admin</RouterLink>
            <span class="apm-crumb-sep">›</span>
            <RouterLink to="/admin/approval-managements">Approval Managements</RouterLink>
            <span class="apm-crumb-sep">›</span>
            <span class="apm-crumb-current">Details</span>
          </nav>

          <span class="apm-divider">|</span>

          <!-- Pending approval requests (editing the rule deletes them) -->
          <a
            href="#"
            :class="['apm-pending', { 'apm-pending--none': detail.pendingRequests === 0 }]"
            title="Editing this rule will delete in-flight approval requests"
            @click.prevent
          >
            <i :class="detail.pendingRequests ? 'fas fa-exclamation-triangle' : 'far fa-check-circle'" aria-hidden="true" />
            <span><strong>{{ detail.pendingRequests }}</strong> pending approval {{ detail.pendingRequests === 1 ? 'request' : 'requests' }}</span>
            <i class="fas fa-external-link-alt apm-pending-ext" aria-hidden="true" />
          </a>

          <span class="apm-divider">|</span>

          <!-- Metadata (Change Log lives in the "..." menu only) -->
          <div class="apm-meta">
            <span>Updated <span>{{ dateText(detail.updatedAt) }}</span></span>
          </div>
        </div>

        <div class="apm-bar-right">
          <RouterLink class="apm-btn-primary" :to="`/admin/approval-managements/${route.params.recordId}/edit`">
            <i class="fas fa-edit" aria-hidden="true" />
            <span>Edit</span>
          </RouterLink>

          <div ref="menuRef" class="apm-menu-wrap">
            <button type="button" class="apm-btn-more" title="More Actions" :aria-expanded="menuOpen" @click.stop="menuOpen = !menuOpen">
              <i class="fas fa-ellipsis-h" aria-hidden="true" />
            </button>
            <div v-if="menuOpen" class="apm-menu" role="menu">
              <button type="button" class="apm-menu-item" role="menuitem" @click="toggleStatus">
                <i :class="isActive ? 'far fa-pause-circle' : 'far fa-play-circle'" aria-hidden="true" />
                <span>{{ isActive ? 'Deactivate Rule' : 'Activate Rule' }}</span>
              </button>
              <button type="button" class="apm-menu-item" role="menuitem" @click="duplicateRule">
                <i class="far fa-copy" aria-hidden="true" />
                <span>Duplicate Rule</span>
              </button>
              <button type="button" class="apm-menu-item" role="menuitem" @click="openAudit">
                <i class="fas fa-history" aria-hidden="true" />
                <span>View Full Audit Log</span>
              </button>
              <div class="apm-menu-sep" />
              <button type="button" class="apm-menu-item apm-menu-item--danger" role="menuitem" @click="askDelete">
                <i class="far fa-trash-alt" aria-hidden="true" />
                <span>Delete Rule...</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Delete confirmation -->
      <div v-if="deleteOpen" class="apm-delete" role="alertdialog" aria-labelledby="apmDelTitle">
        <div class="apm-delete-text">
          <div class="apm-delete-icon"><i class="fas fa-exclamation-triangle" aria-hidden="true" /></div>
          <div>
            <h4 id="apmDelTitle">Delete this approval rule?</h4>
            <p>This action cannot be undone. In-flight requests will be removed from approval pipelines.</p>
          </div>
        </div>
        <div class="apm-delete-actions">
          <button type="button" class="apm-btn-ghost" @click="deleteOpen = false">Cancel</button>
          <button type="button" class="apm-btn-danger" @click="confirmDelete">Confirm Delete</button>
        </div>
      </div>

      <!-- ============ Timeline ============ -->
      <div class="apm-body">
        <div class="apm-timeline">
          <!-- 1. Approval Process -->
          <section class="apm-sec">
            <div class="apm-node"><span /></div>
            <div class="apm-sec-head">
              <h2>Approval Process</h2>
              <span class="apm-sec-count">Section 1 of 4</span>
            </div>
            <div class="apm-grid">
              <div>
                <label class="apm-label">Name</label>
                <div :class="['apm-value', 'apm-value--strong', { 'apm-clamp': detail.name.length > LONG && !nameOpen }]">{{ detail.name }}</div>
                <button v-if="detail.name.length > LONG" type="button" class="apm-more" @click="nameOpen = !nameOpen">{{ nameOpen ? 'Show less' : 'Show more' }}</button>
              </div>

              <div>
                <label class="apm-label">Select Module</label>
                <span class="apm-tip">
                  <span class="apm-value apm-value--strong">{{ detail.module }}</span>
                  <span class="apm-tip-box">Module: {{ detail.module }}</span>
                </span>
              </div>

              <div>
                <label class="apm-label">Status</label>
                <span :class="['apm-pill', isActive ? 'apm-pill--active' : 'apm-pill--inactive']">
                  <span class="apm-pill-dot" />
                  {{ status }}
                </span>
              </div>

              <div>
                <label class="apm-label">Description / Summary</label>
                <template v-if="isEmpty(detail.description)"><span class="apm-notset">Not set</span></template>
                <template v-else>
                  <div :class="['apm-value', { 'apm-clamp': detail.description.length > LONG && !descOpen }]">{{ detail.description }}</div>
                  <button v-if="detail.description.length > LONG" type="button" class="apm-more" @click="descOpen = !descOpen">{{ descOpen ? 'Show less' : 'Show more' }}</button>
                </template>
              </div>
            </div>
          </section>

          <!-- 2. Approval Rule -->
          <section class="apm-sec">
            <div class="apm-node"><span /></div>
            <div class="apm-sec-head">
              <div class="apm-sec-title">
                <h2>Approval Rule</h2>
                <span v-if="showLineItem" class="apm-chip"><span class="apm-chip-key">Line Item Approval:</span> <b :class="detail.lineItemApproval ? 'apm-on' : 'apm-off'">{{ detail.lineItemApproval ? 'On' : 'Off' }}</b></span>
              </div>
              <span class="apm-sec-count">Section 2 of 4</span>
            </div>

            <div class="apm-rules">
              <template v-for="(r, i) in ruleRows" :key="i">
                <span v-if="i > 0" class="apm-and">AND</span>
                <div class="apm-rule-line">
                  <div class="apm-rule">
                    <div class="apm-rule-field">{{ r.field }}</div>
                    <span class="apm-tip apm-rule-op">
                      <OperatorLabel :operator="r.operator" />
                      <span class="apm-tip-box">Operator: {{ operatorTitle(r.operator) }}</span>
                    </span>
                    <div v-if="!r.noValue" class="apm-rule-val">
                      <template v-if="r.value">
                        <span v-if="r.value.money" class="apm-rule-cur">₹</span>
                        <span>{{ r.value.text }}</span>
                      </template>
                      <span v-else class="apm-notset">Not set</span>
                    </div>
                  </div>
                  <!-- Repeat Approval is set per rule row -->
                  <span class="apm-chip"><span class="apm-chip-key">Repeat Approval:</span> <b :class="r.repeat ? 'apm-on' : 'apm-off'">{{ r.repeat ? 'On' : 'Off' }}</b></span>
                </div>
              </template>
            </div>
          </section>

          <!-- 3. Approver -->
          <section class="apm-sec">
            <div class="apm-node"><span /></div>
            <div class="apm-sec-head">
              <h2>Approver</h2>
              <span class="apm-sec-count">Section 3 of 4</span>
            </div>
            <div class="apm-grid">
              <div>
                <label class="apm-label">Alert On</label>
                <div v-if="!isEmpty(detail.approver.alertOn)" class="apm-value apm-value--strong apm-icon-row">
                  <i v-if="detail.approver.alertOn === 'Email'" class="far fa-envelope" aria-hidden="true" />
                  <span>{{ detail.approver.alertOn }}</span>
                </div>
                <span v-else class="apm-notset">Not set</span>
              </div>

              <div>
                <label class="apm-label">Template</label>
                <span v-if="!isEmpty(detail.approver.template)" class="apm-tip">
                  <a href="#" class="apm-link" @click.prevent>
                    <span>{{ detail.approver.template }}</span>
                    <i class="fas fa-external-link-alt" aria-hidden="true" />
                  </a>
                  <span class="apm-tip-box">Template: {{ detail.approver.template }}</span>
                </span>
                <span v-else class="apm-notset">Not set</span>
              </div>

              <div>
                <label class="apm-label">Approval Method</label>
                <div v-if="!isEmpty(detail.approver.method)" class="apm-value apm-value--strong">{{ detail.approver.method }}</div>
                <span v-else class="apm-notset">Not set</span>
              </div>

              <div>
                <label class="apm-label">Approval Order</label>
                <div v-if="!isEmpty(detail.approver.order)" class="apm-value apm-value--strong">{{ detail.approver.order }}</div>
                <span v-else class="apm-notset">Not set</span>
              </div>

              <div>
                <label class="apm-label">Reports-to</label>
                <div v-if="!isEmpty(detail.approver.reportsTo)" class="apm-value apm-value--strong">{{ detail.approver.reportsTo }}</div>
                <span v-else class="apm-notset">Not set</span>
              </div>

              <div>
                <label class="apm-label">Alternate User</label>
                <span v-if="!isEmpty(detail.approver.alternateUser)" class="apm-plain">
                  <span class="apm-avatar apm-avatar--alt">{{ initials(detail.approver.alternateUser) }}</span>
                  <span>{{ detail.approver.alternateUser }}</span>
                </span>
                <span v-else class="apm-notset">Not set</span>
              </div>

              <div>
                <label class="apm-label">User</label>
                <span v-if="!isEmpty(detail.approver.user)" class="apm-plain">
                  <span class="apm-avatar">{{ initials(detail.approver.user) }}</span>
                  <span>{{ detail.approver.user }}</span>
                </span>
                <span v-else class="apm-notset">Not set</span>
              </div>
            </div>
          </section>

          <!-- 4. Actions on Approval / Rejection: three parallel outcomes -->
          <section class="apm-sec apm-sec--last">
            <div class="apm-node apm-node--fork"><i class="fas fa-code-branch" aria-hidden="true" /></div>
            <div class="apm-sec-head">
              <div class="apm-sec-title">
                <h2>Actions on Approval / Rejection</h2>
              </div>
              <span class="apm-sec-count">Section 4 of 4</span>
            </div>

            <div class="apm-actions">
              <div v-for="card in actionCards" :key="card.key" :class="['apm-card', `apm-card--${card.tone}`]">
                <div class="apm-card-head">
                  <span class="apm-card-icon"><i :class="card.icon" aria-hidden="true" /></span>
                  <h3>{{ card.title }}</h3>
                </div>

                <div v-if="card.configured" class="apm-card-rows">
                  <div>
                    <span class="apm-card-label">Alert On</span>
                    <div v-if="!isEmpty(card.alertOn)" class="apm-value apm-value--strong apm-icon-row">
                      <i v-if="card.alertOn === 'Email'" class="far fa-envelope" aria-hidden="true" />
                      <span>{{ card.alertOn }}</span>
                    </div>
                    <span v-else class="apm-notset">Not set</span>
                  </div>
                  <div>
                    <span class="apm-card-label">Template</span>
                    <span v-if="!isEmpty(card.template)" class="apm-tip">
                      <a href="#" class="apm-link apm-link--plain" @click.prevent>{{ card.template }}</a>
                      <span class="apm-tip-box">Template: {{ card.template }}</span>
                    </span>
                    <span v-else class="apm-notset">Not set</span>
                  </div>
                  <div>
                    <span class="apm-card-label">Update Field</span>
                    <div v-if="card.updateField" class="apm-chips">
                      <span class="apm-chips-k">{{ card.updateField.field }}</span>
                      <span class="apm-chips-is">Is</span>
                      <span class="apm-chips-v">{{ card.updateField.value }}</span>
                    </div>
                    <span v-else class="apm-notset">Not set</span>
                  </div>
                </div>
                <div v-else class="apm-card-empty"><i class="fas fa-info-circle" aria-hidden="true" /><span>No action configured</span></div>
              </div>
            </div>
          </section>
        </div>
      </div>

      <!-- Change Log modal (its contents load via AJAX on the live CRM; not captured) -->
      <template v-if="modal">
        <div class="apd-backdrop" @click="modal = null" />
        <div class="apd-modal" role="dialog">
          <div class="apd-modal-header">
            <h5>Change Log</h5>
            <button type="button" class="apd-modal-close" aria-label="Close" @click="modal = null">&times;</button>
          </div>
          <div class="apd-modal-body">No changes recorded.</div>
          <div class="apd-modal-footer">
            <button type="button" class="apm-btn-ghost" @click="modal = null">Close</button>
          </div>
        </div>
      </template>
    </template>
  </div>
</template>

<style src="./ApprovalManagementDetail.css"></style>
