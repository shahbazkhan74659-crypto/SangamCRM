<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import SearchableSelect from './SearchableSelect.vue'
import RelatePopup from './RelatePopup.vue'
import MultiSelectBox from './MultiSelectBox.vue'
import MessageBox from './MessageBox.vue'
import {
  APPROVAL_WIZARD_MODULES,
  APPROVAL_STATUS_OPTIONS,
  APPROVAL_MODULE_FIELDS,
  APPROVAL_DEFAULT_FIELDS,
  APPROVAL_OPERATORS,
  APPROVAL_NO_VALUE_OPERATORS,
  APPROVAL_USERS,
  APPROVAL_TEMPLATES,
  getApprovalFormData,
} from '../data/approvalManagements'
import { OPERATORS_BY_KIND, EMPTY_OPERATORS, MULTI_OPERATORS, BETWEEN_OPERATORS, getFieldKind } from '../data/approvalRuleKinds'
import { operatorOption } from '../utils/operators'
import { RELATE_MODULES } from '../data/relateModules'
import { APPROVAL_ALERT_TEMPLATES } from '../data/approvalTemplates'
import { UPDATE_FIELDS, UPDATE_DATE_OPTIONS, getUpdateField } from '../data/approvalUpdateFields'

// Admin > Features > Approval Managements > Create / Edit — the live CRM's 4-step wizard
// (/admin/approval-managements/create and /:id/edit). Step state, validation order and show/hide rules
// follow approval-process.js: step1 -> step2 -> step3 -> step4, Back from step 2, Submit on step 4.
const route = useRoute()
const router = useRouter()
const recordId = route.params.recordId
const isEdit = computed(() => route.path.endsWith('/edit'))

const blank = () => ({
  name: '',
  module: '',
  description: '',
  status: 'Active',
  rules: [{ field: '', operator: '', value: '', value2: '', valueId: '', values: [], repeat: false }],
  approver: { alertOn: '', template: '', method: '', order: '', approvers: [{ type: '', user: '', userId: '', level: '' }], alternateUser: '', alternateUserId: '' },
  actions: {
    approve: { alertOn: '', template: '', updates: [{ field: '', value: '', valueId: '' }] },
    reject: { alertOn: '', template: '', updates: [{ field: '', value: '', valueId: '' }] },
    cancel: { alertOn: '', template: '', updates: [{ field: '', value: '', valueId: '' }] },
  },
})
const form = reactive((isEdit.value && getApprovalFormData(recordId)) || blank())

// The module select stores the live option *value* (e.g. Enquiry -> 'Lead'); records from other modules
// (Bug, Company, ...) get their own option so edit mode still shows them, as the disabled select does live.
const moduleOptions = computed(() => {
  const opts = [...APPROVAL_WIZARD_MODULES]
  if (form.module && !opts.some((o) => o.value === form.module)) opts.push({ value: form.module, label: form.module })
  return opts
})
const moduleLabel = computed(() => moduleOptions.value.find((o) => o.value === form.module)?.label || '')

// data-normalize-text-case="sentence" (text-normalization.js): on input strip everything but letters, digits,
// whitespace and ' - . , ; collapse spaces, drop leading space, capitalise the first letter; trim on blur.
const normalizeName = (v) => {
  let o = (v || '').replace(/[^\p{L}\p{N}\s'\-.,]+/gu, '').replace(/\s+/g, ' ').replace(/^\s+/, '')
  return o.length ? o.charAt(0).toUpperCase() + o.slice(1) : o
}
const onNameInput = (e) => {
  errors.name = ''
  form.name = e.target.value = normalizeName(e.target.value)
}
const onNameBlur = () => (form.name = form.name.trim())

const STEPS = ['Approval Process & Rules', 'Who Should Approve', 'Actions / Alerts'] // Add Rules now lives inside step 1
const step = ref(1)
// the progress strip starts empty and slides out to step 1 right after the page opens, so the movement is visible
const progressReady = ref(false)
onMounted(() => requestAnimationFrame(() => requestAnimationFrame(() => (progressReady.value = true))))
const errors = reactive({})
const toast = ref('')
const toastType = ref('danger')
let toastTimer
const flash = (msg, type = 'danger') => {
  toast.value = msg
  toastType.value = type
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 3500)
}

const fieldOptions = (rule) => {
  const base = APPROVAL_MODULE_FIELDS[moduleLabel.value] || APPROVAL_DEFAULT_FIELDS
  return rule.field && !base.includes(rule.field) ? [rule.field, ...base] : base
}
const fieldSelectFor = (rule) => [{ value: '', label: 'Select' }, ...fieldOptions(rule).map((f) => ({ value: f, label: f }))]
// ---- per-field kind: picklist / number / relate / text decide the operator list and the value cell (see data/approvalRuleKinds.js) ----
const kindOf = (rule) => getFieldKind(rule.field)
const operatorOptionsFor = (rule) => {
  const ops = OPERATORS_BY_KIND[kindOf(rule).kind]
  const list = rule.operator && !ops.includes(rule.operator) ? [rule.operator, ...ops] : ops
  return list.map(operatorOption) // math operators show as a symbol only, the rest as text (utils/operators.js)
}
// live: the operator <select> has no blank option, so picking a field selects its first operator (Is) and loads the value cell
const onFieldChange = (rule) => {
  rule.fieldError = false
  rule.operator = rule.field ? OPERATORS_BY_KIND[kindOf(rule).kind][0] : ''
  resetValue(rule)
}
const resetValue = (rule) => {
  rule.value = ''
  rule.value2 = ''
  rule.valueId = ''
  rule.values = []
}
// operator change swaps the cell: empty-type clears it, Between adds a 2nd box, Is One Of switches to a multiselect
const onOperatorChange = (rule) => {
  if (!needsValue(rule)) resetValue(rule)
  if (!isBetween(rule)) rule.value2 = ''
  if (isMulti(rule)) {
    rule.value = ''
    rule.valueId = ''
  } else rule.values = []
}
const isBetween = (rule) => BETWEEN_OPERATORS.includes(rule.operator)
const isMulti = (rule) => MULTI_OPERATORS.includes(rule.operator)
const needsValue = (rule) => !EMPTY_OPERATORS.includes(rule.operator)
const multiOptions = (rule) => {
  const k = kindOf(rule)
  return k.kind === 'picklist' ? k.options : (RELATE_MODULES[k.relateModule]?.rows || []).map((r) => r.Name)
}
const picklistOptions = (rule) => [{ value: '', label: 'Select' }, ...kindOf(rule).options.map((o) => ({ value: o, label: o }))]

// relate popup (live: .btn-relate opens #relate-list; clicking a name fills the input + hidden id)
const popup = reactive({ open: false, module: 'Contact', apply: null })
const openRelate = (moduleName, apply) => {
  popup.module = moduleName
  popup.apply = apply
  popup.open = true
}
const openPopup = (rule) =>
  openRelate(kindOf(rule).relateModule, (rec) => {
    rule.value = rec.name
    rule.valueId = rec.id
  })
const onPopupSelect = (rec) => {
  popup.apply?.(rec)
  popup.open = false
}
const pickUser = (p) =>
  openRelate('User', (rec) => {
    p.user = rec.name
    p.userId = rec.id
  })
const clearUser = (p) => {
  p.user = ''
  p.userId = ''
}
const pickAlternate = () =>
  openRelate('User', (rec) => {
    form.approver.alternateUser = rec.name
    form.approver.alternateUserId = rec.id
    errors.alternateUser = ''
  })
const clearAlternate = () => {
  form.approver.alternateUser = ''
  form.approver.alternateUserId = ''
}
const clearRelate = (rule) => {
  rule.value = ''
  rule.valueId = ''
}
const REPORTS_TO_LEVELS = ['Level 1', 'Level 2', 'Level 3']
const ALERT_TYPES = ['Email', 'Notification', 'Email & Notification']
const APPROVER_TYPES = [{ value: '', label: 'Select' }, { value: 'user', label: 'User' }, { value: 'reports-to', label: 'Reports To' }]
// "Reports To" can be chosen on only one approver row: it is disabled in every other row's type dropdown
const approverTypeOptions = (i) =>
  APPROVER_TYPES.map((o) => ({
    ...o,
    disabled: o.value === 'reports-to' && form.approver.approvers.some((p, j) => j !== i && p.type === 'reports-to'),
  }))
const LEVEL_OPTIONS = [{ value: '', label: 'Select Level' }, ...REPORTS_TO_LEVELS.map((l, i) => ({ value: String(i + 1), label: l }))]
const METHOD_OPTIONS = [{ value: '', label: 'Select' }, { value: 'Anyone', label: 'Anyone' }, { value: 'Everyone', label: 'Everyone' }]
const ORDER_OPTIONS = [{ value: '', label: 'Select' }, { value: 'Sequential', label: 'Sequential' }, { value: 'Parallel', label: 'Parallel' }]
const REQUEST_TYPE_OPTIONS = [{ value: '', label: 'Select Method' }, { value: 'email', label: 'Email' }]
const TEMPLATE_OPTIONS = [{ value: '', label: 'Select Template' }, ...APPROVAL_ALERT_TEMPLATES.map((t) => ({ value: t, label: t }))]

const saveEnabled = computed(() => !!form.name.trim() && !!form.module)
const needsOrder = computed(() => form.approver.method === 'Everyone')

const onModuleChange = () => {
  form.rules = [{ field: '', operator: '', value: '', value2: '', valueId: '', values: [], repeat: false }]
  errors.module = ''
}
const addRule = () => {
  const last = form.rules[form.rules.length - 1]
  if (!last.field) {
    last.fieldError = true // shown under the rule's field dropdown
    return
  }
  form.rules.push({ field: '', operator: '', value: '', value2: '', valueId: '', values: [], repeat: false })
}
const removeRule = (i) => {
  if (form.rules.length > 1) form.rules.splice(i, 1)
}
// live approverLen()/approvalMethod(): the Approval Method block shows once there is more than one approver or a Reports To level > 1;
// Everyone adds Set Order. Delete shows on every row when there is more than one approver.
const approverCount = computed(() => form.approver.approvers.length)
// Approval Method appears only once the approvers are actually filled in: a Reports To row with its Level chosen, or two (or more) approvers
// that each have a user / level picked. Clicking Add (which only adds a blank row) must not open it.
const approverFilled = (p) => (p.type === 'user' ? !!p.userId : p.type === 'reports-to' ? !!p.level : false)
const showMethod = computed(() => {
  const list = form.approver.approvers
  return list.filter(approverFilled).length > 1 || list.some((p) => p.type === 'reports-to' && !!p.level)
})
watch(showMethod, (on) => {
  if (!on) {
    form.approver.method = ''
    form.approver.order = ''
  }
})
const showOrder = computed(() => showMethod.value && form.approver.method === 'Everyone')
const resetMethodIfHidden = () => {
  if (!showMethod.value) {
    form.approver.method = ''
    form.approver.order = ''
  }
}
const onApproverType = (p) => {
  p.user = ''
  p.userId = ''
  p.level = ''
  resetMethodIfHidden()
}
const onApproverLevel = () => resetMethodIfHidden()
const addApprover = () => {
  const last = form.approver.approvers[form.approver.approvers.length - 1]
  if (!last.type || (last.type === 'user' ? !last.userId : !last.level)) return
  form.approver.approvers.push({ type: '', user: '', userId: '', level: '' })
}
const removeApprover = (i) => {
  if (form.approver.approvers.length > 1) form.approver.approvers.splice(i, 1)
  resetMethodIfHidden()
}
const onMethodChange = () => {
  if (form.approver.method !== 'Everyone') form.approver.order = ''
}
const onAlertOn = () => {
  form.approver.template = ''
  errors.template = false
}

// message box (live messageBox(text,'Info','ok'))
const msgBox = reactive({ open: false, text: '' })
const showMsg = (text) => {
  msgBox.text = text
  msgBox.open = true
}

// ---- Step 4: Action on Approval / Rejection / Self Cancellation (live .approval-process-step-four) ----
const ACTIONS = [
  { key: 'approve', title: 'Action on Approval' },
  { key: 'reject', title: 'Action on Rejection' },
  { key: 'cancel', title: 'Action on Self Cancellation' },
]
const UPDATE_FIELD_OPTIONS = [{ value: '', label: 'Select' }, ...UPDATE_FIELDS.map((f) => ({ value: f.label, label: f.label }))]
const updField = (u) => getUpdateField(u.field)
const updSelectOptions = (u) => [{ value: '', label: 'Select' }, ...(updField(u)?.options || []).map((o) => ({ value: o, label: o }))]
// live: a field can be used once per section ("Field already exit." warning); picking one loads its value cell
const onUpdateField = (key, u) => {
  const list = form.actions[key].updates
  if (u.field && list.some((o) => o !== u && o.field === u.field)) {
    u.field = ''
    u.value = ''
    u.valueId = ''
    return flash('Field already exit.', 'warning')
  }
  u.value = updField(u)?.kind === 'date' ? 'now' : ''
  u.valueId = ''
}
const addUpdate = (key) => {
  const list = form.actions[key].updates
  if (!list[list.length - 1].field) return
  list.push({ field: '', value: '', valueId: '' })
}
const removeUpdate = (key, i) => {
  const list = form.actions[key].updates
  if (list.length > 1) list.splice(i, 1)
}
const onActionAlert = (key) => {
  form.actions[key].template = ''
  errors['tpl_' + key] = false
}
const pickUpdateRelate = (u) =>
  openRelate(updField(u).module, (rec) => {
    u.value = rec.name
    u.valueId = rec.id
  })
const clearUpdateRelate = (u) => {
  u.value = ''
  u.valueId = ''
}
const submitStep4 = () => {
  let bad = false
  for (const { key } of ACTIONS) {
    errors['tpl_' + key] = !!(form.actions[key].alertOn && !form.actions[key].template)
    bad = bad || errors['tpl_' + key]
  }
  if (!bad) save()
}

const validateRules = () =>
  form.rules.every((r) => {
    if (!r.field || !r.operator) return false
    if (!needsValue(r)) return true
    if (isMulti(r)) return r.values.length > 0
    if (isBetween(r)) return !!(r.value && r.value2)
    if (kindOf(r).kind === 'relate' && r.operator !== 'Contains') return !!r.valueId
    return true
  })

const next = () => {
  if (step.value === 1) {
    errors.name = form.name.trim() ? '' : 'Name  Field Is Required'
    errors.module = form.module ? '' : 'Select Module  Field Is Required'
    if (errors.name || errors.module) return
    if (!validateRules()) return flash('Please select valid rule.')
    step.value = 2
  } else if (step.value === 2) {
    const a = form.approver
    const list = a.approvers
    const ids = list.filter((p) => p.type === 'user' && p.userId).map((p) => p.userId)
    errors.alternateUser = ''
    if (list.some((p) => !p.type || (p.type === 'user' ? !p.userId : !p.level))) return showMsg('Please add the user')
    if (new Set(ids).size !== ids.length) return showMsg('Select Unique Users')
    if (showMethod.value && !a.method) return showMsg('Select the Approval Method')
    if (showOrder.value && !a.order) return showMsg('Select the Approval Order')
    if (!a.alternateUserId) {
      errors.alternateUser = 'Please select alternate user'
      return showMsg('Select the Alternate User')
    }
    errors.template = !!(a.alertOn && !a.template)
    if (errors.template) return
    step.value = 3
  }
}
const back = () => {
  if (step.value > 1) step.value -= 1
}
const goList = () => router.push('/admin/approval-managements')
const save = () => {
  if (!saveEnabled.value) return
  flash(isEdit.value ? 'Approval process updated successfully.' : 'Approval process created successfully.')
  setTimeout(goList, 600)
}
</script>

<template>
  <div class="og-apw">
    <div class="sticky">
      <div class="row crumbs-btn-header">
        <div class="col crumbs-col-1st">
          <ol class="breadcrumb">
            <li class="breadcrumb-item"><RouterLink to="/admin/panel">Admin</RouterLink></li>
            <li class="breadcrumb-item"><RouterLink to="/admin/panel">Features</RouterLink></li>
            <li class="breadcrumb-item"><RouterLink to="/admin/approval-managements">Approval Managements</RouterLink></li>
            <li class="breadcrumb-item active approvel-current-route"><span>{{ isEdit ? 'Edit' : 'Create' }}</span></li>
          </ol>
        </div>
        <div class="col crumbs-btn-col-2nd">
          <button id="btn_save" type="button" class="btn btn-outline-primary approval-save-btn" :disabled="!saveEnabled" @click="save">Save</button>
          <button type="button" class="btn btn-outline-danger" @click="goList">Cancel</button>
        </div>
      </div>
      <!-- progress: thin brand-blue strip along the bottom of the subheader, grows with the step -->
      <div class="wizard-progress" role="progressbar" :aria-valuenow="step" aria-valuemin="1" :aria-valuemax="STEPS.length" :aria-label="STEPS[step - 1]">
        <div class="wizard-progress-bar" :style="{ width: progressReady ? (step / STEPS.length) * 100 + '%' : '0%' }" />
      </div>
    </div>

    <form class="wizard-form" novalidate @submit.prevent>
      <!-- Step 1: Approval Process Create -->
      <div v-show="step === 1" class="approval-process-step-one form-grid">
        <label class="lbl" for="rule-name">Name</label>
        <div class="fld">
          <input id="rule-name" :value="form.name" name="name" type="text" autocomplete="off" data-normalize-text-case="sentence" :class="['form-control', 'step1-required', form.name.trim() ? 'valid-field' : 'required-field']" @input="onNameInput" @blur="onNameBlur" />
          <div class="invalid-feedback">{{ errors.name }}</div>
        </div>
        <label class="lbl" for="module_name">Select Module</label>
        <div class="fld">
          <SearchableSelect id="module_name" v-model="form.module" name="module_name" required :options="moduleOptions" @change="onModuleChange" />
          <div class="invalid-feedback">{{ errors.module }}</div>
        </div>
        <label class="lbl" for="description">Description / Summary</label>
        <div class="fld"><textarea id="description" v-model="form.description" class="form-control" rows="3" /></div>
        <label class="lbl" for="approval_process_status">Status</label>
        <div class="fld">
          <SearchableSelect id="approval_process_status" v-model="form.status" name="approval_process_status" :options="APPROVAL_STATUS_OPTIONS" />
        </div>
      </div>

      <!-- Add Rules (live .approval-process-step-two), now shown under the step 1 fields -->
      <div v-show="step === 1" class="approval-process-step-two">
        <div class="row mx-0 mb-2 other-header">
          <div class="col-md-9" />
          <div class="col-md-3 d-flex">
            Repeat Approval
            <div class="pl-3" title="If this field is checked and the record is approved then if any changes are made in this field then it will go in approval again based on the last approval.">
              <i class="fas fa-info-circle py-0 px-0 text-secondary" aria-hidden="true" />
            </div>
          </div>
        </div>
        <section class="multi-listgroup">
          <ul class="list-group approval-add-more-rule">
            <li v-for="(rule, i) in form.rules" :key="i" class="list-group-item approval-clone-rule field-list approval-li">
              <div class="row mx-0 dd-list">
                <div class="col-md-3 py-1">
                  <SearchableSelect v-model="rule.field" :required="!!form.module" :disabled="!form.module" :options="fieldSelectFor(rule)" @change="onFieldChange(rule)" />
                  <div v-if="rule.fieldError" class="invalid-feedback rule-field-error">Add the first Rule</div>
                </div>
                <div class="col-md-3 py-1 approval-operator">
                  <SearchableSelect v-if="rule.field" v-model="rule.operator" :options="operatorOptionsFor(rule)" @change="onOperatorChange(rule)" />
                </div>
                <div class="col-md-3 py-1 field-list-div approval-value">
                  <template v-if="rule.field && rule.operator && needsValue(rule)">
                    <MultiSelectBox v-if="isMulti(rule)" v-model="rule.values" :options="multiOptions(rule)" />
                    <div v-else-if="kindOf(rule).kind === 'relate'" class="textDropdownField">
                      <div class="input-group input-group-sm">
                        <input v-model="rule.value" type="text" class="form-control form-control-sm relate-blade" autocomplete="off" @input="rule.valueId = ''" />
                        <div class="input-group-append icon-btngrp">
                          <button type="button" class="btn btn-relate" title="Search" @click="openPopup(rule)"><i class="fas fa-search-plus" /></button>
                          <button type="button" class="btn relate-field-trash-button" title="Clear" @click="clearRelate(rule)"><i class="fas fa-trash-alt" /></button>
                        </div>
                      </div>
                    </div>
                    <SearchableSelect v-else-if="kindOf(rule).kind === 'picklist'" v-model="rule.value" :options="picklistOptions(rule)" />
                    <template v-else-if="kindOf(rule).kind === 'number'">
                      <div class="input-group input-group-sm">
                        <input v-model="rule.value" type="number" :step="kindOf(rule).step" class="form-control form-control-sm field-value number-field" />
                        <div v-if="kindOf(rule).icon" class="input-group-append icon-btngrp"><span class="btn btn-relate input-icon"><i :class="['fas', kindOf(rule).icon]" /></span></div>
                      </div>
                      <div v-if="isBetween(rule)" class="input-group input-group-sm mt-2">
                        <input v-model="rule.value2" type="number" :step="kindOf(rule).step" class="form-control form-control-sm field-value-2 number-field" />
                        <div v-if="kindOf(rule).icon" class="input-group-append icon-btngrp"><span class="btn btn-relate input-icon"><i :class="['fas', kindOf(rule).icon]" /></span></div>
                      </div>
                    </template>
                    <template v-else>
                      <input v-model="rule.value" type="text" autocomplete="off" class="form-control form-control-sm field-value" />
                      <input v-if="isBetween(rule)" v-model="rule.value2" type="text" autocomplete="off" class="form-control form-control-sm field-value-2 mt-2" />
                    </template>
                  </template>
                </div>
                <div class="col-md-3">
                  <div class="row">
                    <div class="col-md-7 py-0 mt-1 text-center">
                      <div class="custom-switch custom-switch-rollup-sum px-1 py-1">
                        <div class="custom-control custom-checkbox">
                          <input :id="`approval_check_${i}`" v-model="rule.repeat" type="checkbox" class="custom-control-input approval_check" autocomplete="off" />
                          <label class="custom-control-label approval_check_label" :for="`approval_check_${i}`" />
                        </div>
                      </div>
                    </div>
                    <div class="col-md-1 py-1 value-delete center-flex">
                      <div class="btn-group icon-btngrp float-right" role="group">
                        <button type="button" :class="['btn', 'remove-approval-rule', { 'd-none': form.rules.length < 2 }]" title="Remove rule" @click="removeRule(i)">
                          <i class="fas fa-trash-alt" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </section>
        <div class="row mt-2">
          <div class="col-12">
            <div class="btn-group custom-btngrp" role="group">
              <button id="add-approval-rules" type="button" class="btn btn-outline-secondary" title="Add Rule" @click="addRule">Add Rules</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 3: Who Should Approve (live: .approval-process-step-three) -->
      <div v-show="step === 2" class="row mx-0 approval-process-step-three">
        <div class="col-md-8">
          <div class="note-msg approver-note"><span>Note: At least 1 User Selection Or Reports To Selection Is Required</span></div>
          <section class="multi-listgroup">
            <ul class="list-group approver-add-ul">
              <li v-for="(p, i) in form.approver.approvers" :key="i" class="list-group-item add-param-item approver-clone-li">
                <div class="row mx-0 dd-list">
                  <div class="col-md-5 center-flex">
                    <SearchableSelect v-model="p.type" required :options="approverTypeOptions(i)" @change="onApproverType(p)" />
                  </div>
                  <div v-if="p.type === 'user'" class="col-md-6 approval-user-select py-1">
                    <div class="textDropdownField">
                      <div class="input-group input-group-sm">
                        <input v-model="p.user" type="text" class="form-control form-control-sm relate-blade" :class="p.userId ? 'valid-field' : 'required-field'" autocomplete="off" @input="p.userId = ''" />
                        <div class="input-group-append icon-btngrp">
                          <button type="button" class="btn btn-relate" title="Search" @click="pickUser(p)"><i class="fas fa-search-plus" /></button>
                          <button type="button" class="btn relate-default-trash-button" title="Clear" @click="clearUser(p)"><i class="fas fa-trash-alt" /></button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div v-else-if="p.type === 'reports-to'" class="col-md-6 approval-reports-to-select py-1">
                    <SearchableSelect v-model="p.level" required :options="LEVEL_OPTIONS" @change="onApproverLevel" />
                  </div>
                  <div v-else class="col-md-6" />
                  <div :class="['col-md-1', 'py-1', 'value-delete', 'center-flex', { 'd-none': approverCount < 2 }]">
                    <div class="btn-group icon-btngrp float-right" role="group">
                      <button type="button" :class="['btn', 'remove-approver', { 'd-none': approverCount < 2 }]" title="Remove" @click="removeApprover(i)"><i class="fas fa-trash-alt" /></button>
                    </div>
                  </div>
                </div>
              </li>
            </ul>
          </section>
          <div class="row mt-2">
            <div class="col-12">
              <div class="btn-group custom-btngrp" role="group">
                <button id="add-more-approver" type="button" class="btn btn-outline-secondary" title="Add" @click="addApprover">Add</button>
              </div>
            </div>
          </div>
        </div>

        <div class="col-md-4 alternate-user-col">
          <label class="col-form-label col-form-label-sm">Alternate User</label>
          <div class="textDropdownField">
            <div class="input-group input-group-sm">
              <input id="alternate_user_name" v-model="form.approver.alternateUser" type="text" class="form-control form-control-sm relate-blade" :class="form.approver.alternateUserId ? 'valid-field' : 'required-field'" autocomplete="off" @input="form.approver.alternateUserId = ''; errors.alternateUser = ''" />
              <div class="input-group-append icon-btngrp">
                <button type="button" class="btn btn-relate" title="Search" @click="pickAlternate"><i class="fas fa-search-plus" /></button>
                <button type="button" class="btn relate-default-trash-button" title="Clear" @click="clearAlternate"><i class="fas fa-trash-alt" /></button>
              </div>
            </div>
            <div v-if="errors.alternateUser" id="invalid_feedback_alternate_user" class="invalid-feedback">{{ errors.alternateUser }}</div>
          </div>
          <div class="mt-2 note-msg p-0"><span> Approval will be sent to this user when reports to or user is not found or inactive </span></div>
        </div>

        <div v-if="showMethod" class="col-md-6 approvar-sequnce">
          <div class="row mt-3">
            <div class="col-md-4 label-col"><label class="col-form-label col-form-label-sm">Select Approval Method</label></div>
            <div class="col-md-8">
              <SearchableSelect id="approval-method" v-model="form.approver.method" required :options="METHOD_OPTIONS" @change="onMethodChange" />
              <div v-if="form.approver.method !== 'Everyone'" class="col-md-12 anyone-msg mt-2 note-msg p-0"><span> Approval is required from any of the selected approver </span></div>
              <div v-else class="col-md-12 everyone-msg mt-2 note-msg p-0"><span>Approval is required from all selected approver</span></div>
            </div>
          </div>
        </div>
        <div v-if="showOrder" class="col-md-6 approval-everyone-method-order">
          <div class="row mt-3">
            <div class="col-md-4 label-col"><label class="col-form-label col-form-label-sm">Set Order</label></div>
            <div class="col-md-8">
              <SearchableSelect id="approval-order" v-model="form.approver.order" required :options="ORDER_OPTIONS" />
              <div class="col-md-12 mt-2 note-msg approval-order-info p-0">
                <span v-if="form.approver.order === 'Parallel'" class="info-parallel">Approval Alert will fire to all selected approver at once</span>
                <span v-else class="info-sequential">Approval Alert will fire to selected approver in sequence</span>
              </div>
            </div>
          </div>
        </div>

        <div class="col-md-12">
          <div class="row form-panel"><div class="col-md-12 form-panel-header"><span>Alert on Request</span></div></div>
        </div>
        <div class="col-md-12 mx-0">
          <div class="row mt-3">
            <div class="col-md-2 label-col"><label class="col-form-label col-form-label-sm">Alert On</label></div>
            <div class="col-md-4">
              <SearchableSelect id="request_type" v-model="form.approver.alertOn" :options="REQUEST_TYPE_OPTIONS" @change="onAlertOn" />
            </div>
            <div class="col-md-2 label-col"><label class="col-form-label col-form-label-sm">Select Template</label></div>
            <div class="col-md-4">
              <div class="input-group select-template">
                <SearchableSelect id="request_template_id" v-model="form.approver.template" :required="!!form.approver.alertOn" :disabled="!form.approver.alertOn" :options="TEMPLATE_OPTIONS" @change="errors.template = false" />
                <div class="input-group-append icon-btngrp">
                  <a class="btn p-0" href="#" target="_blank" @click.prevent><button title="Create Template" class="create-template-btn" type="button"><i class="fas fa-file-medical" aria-hidden="true" /></button></a>
                </div>
              </div>
            </div>
            <div class="col-md-12 mt-1 template-validate-msg"><span v-if="errors.template" class="text-danger approavl-error-msg">This Field Is Required</span></div>
          </div>
        </div>
      </div>

      <!-- Step 4: Actions / Alerts (live: .approval-process-step-four) -->
      <div v-show="step === 3" class="mx-0 approval-process-step-four">
        <div v-for="act in ACTIONS" :key="act.key" class="col-md-12 px-0 pb-2">
          <div class="col-md-12">
            <div class="row form-panel"><div class="col-md-12 form-panel-header mt-0"><span>{{ act.title }}</span></div></div>
          </div>
          <div class="col-md-12 d-flex gap-2">
            <div class="col-md-6 alert-template pl-0">
              <div class="row mt-3">
                <div class="col-md-4 label-col"><label class="col-form-label col-form-label-sm">Alert On</label></div>
                <div class="col-md-8">
                  <SearchableSelect v-model="form.actions[act.key].alertOn" :options="REQUEST_TYPE_OPTIONS" @change="onActionAlert(act.key)" />
                </div>
              </div>
              <div class="row mt-3">
                <div class="col-md-4 label-col"><label class="col-form-label col-form-label-sm">Select Template</label></div>
                <div class="col-md-8">
                  <div class="input-group select-template">
                    <SearchableSelect v-model="form.actions[act.key].template" :required="!!form.actions[act.key].alertOn" :disabled="!form.actions[act.key].alertOn" :options="TEMPLATE_OPTIONS" @change="errors['tpl_' + act.key] = false" />
                    <div class="input-group-append icon-btngrp">
                      <a class="btn p-0" href="#" target="_blank" @click.prevent><button title="Create Template" class="create-template-btn" type="button"><i class="fas fa-file-medical" aria-hidden="true" /></button></a>
                    </div>
                  </div>
                  <div class="col-md-12 mt-1 template-validate-msg"><span v-if="errors['tpl_' + act.key]" class="text-danger approavl-error-msg">This Field Is Required</span></div>
                </div>
              </div>
            </div>
            <div class="col-md-6">
              <div class="row mt-3 d-flex">
                <div class="col-md-4 label-col"><label class="col-form-label col-form-label-sm">Update Fields</label></div>
                <div class="col-md-8 p-0">
                  <div class="append-element">
                    <div v-for="(u, i) in form.actions[act.key].updates" :key="i" class="row multi-listgroup pt-2 mx-0 pr-0 update-row">
                      <div class="col-md-5 pl-0">
                        <SearchableSelect v-model="u.field" :options="UPDATE_FIELD_OPTIONS" @change="onUpdateField(act.key, u)" />
                      </div>
                      <div class="col-md-6 px-0 field_update">
                        <template v-if="updField(u)">
                          <div v-if="updField(u).kind === 'relate'" class="textDropdownField">
                            <div class="input-group input-group-sm">
                              <input v-model="u.value" type="text" class="form-control form-control-sm relate-blade" autocomplete="off" @input="u.valueId = ''" />
                              <div class="input-group-append icon-btngrp">
                                <button type="button" class="btn btn-relate" title="Search" @click="pickUpdateRelate(u)"><i class="fas fa-search-plus" /></button>
                                <button type="button" class="btn relate-field-trash-button" title="Clear" @click="clearUpdateRelate(u)"><i class="fas fa-trash-alt" /></button>
                              </div>
                            </div>
                          </div>
                          <SearchableSelect v-else-if="updField(u).kind === 'date'" v-model="u.value" :options="UPDATE_DATE_OPTIONS" />
                          <SearchableSelect v-else v-model="u.value" :options="updSelectOptions(u)" />
                        </template>
                      </div>
                      <div class="col-md-1 value-delete center-flex">
                        <div class="btn-group icon-btngrp float-right" role="group">
                          <button type="button" class="btn remove-approval-update" :disabled="form.actions[act.key].updates.length < 2" @click="removeUpdate(act.key, i)"><i class="fas fa-trash-alt" /></button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="btn-group custom-btngrp mt-2" role="group">
                    <button type="button" class="btn btn-outline-secondary approval-add-btn" @click="addUpdate(act.key)">Add</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="wizard-nav">
        <button v-if="step > 1" type="button" class="btn btn-outline-secondary approval-back-btn" @click="back">Back</button>
        <button v-if="step < 3" type="button" class="btn btn-outline-primary approval-next-btn" @click="next">Next</button>
        <button v-else id="submit-approval-data" type="button" class="btn btn-outline-primary approval-save-btn" @click="submitStep4">Save</button>
      </div>
    </form>

    <MessageBox :open="msgBox.open" :text="msgBox.text" @ok="msgBox.open = false" />
    <RelatePopup :open="popup.open" :module="popup.module" @select="onPopupSelect" @close="popup.open = false" />

    <div v-if="toast" :class="['apw-toast', `apw-toast--${toastType}`]" role="alert">{{ toast }}</div>
  </div>
</template>

<style src="./ApprovalManagementWizard.css"></style>
