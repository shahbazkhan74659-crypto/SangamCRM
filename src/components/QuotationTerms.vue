<script setup>
import { computed, reactive } from 'vue'
import QuotationRichBox from './QuotationRichBox.vue'
import './QuotationTerms.css'

// Sales > Quotations > Create, Step 3 (Terms & Conditions). Content body extracted from the Stitch design
// (quotation_line_item_redesign_2); the CRM's own header, sidebar and footer are kept.

const STANDARD_TERMS =
  '<p><b>1. Validity &amp; Acceptance:</b></p><p>This quotation is valid for 30 calendar days from the date of issuance. Prices are subject to revision thereafter. Acceptance shall be confirmed via signed PO or written email confirmation.</p>' +
  '<p><b>2. Hardware Warranty &amp; SLA Support:</b></p><p>Standard manufacturer warranty of 12 months applies to all physical server &amp; rack equipment. Extended 24/7 SLA maintenance protocol commences post successful physical installation &amp; provisioning.</p>' +
  '<p><b>3. Taxes &amp; Statutory Levies:</b></p><p>GST @ 18% or prevailing rate shall be charged extra on applicable line items as mandated by government statutory compliance.</p>' +
  '<p><b>4. Jurisdiction &amp; Dispute Resolution:</b></p><p>All legal disputes arising out of or related to this quotation/order shall be subject to the exclusive jurisdiction of the competent courts in Bengaluru, Karnataka.</p>'

const TERMS = [
  { value: '', label: 'Select', html: '' },
  { value: 'standard', label: 'Sangam CRM Standard Terms', html: STANDARD_TERMS },
  { value: 'terms-test', label: 'Terms & condition test', html: '<p><b>1. Test Terms:</b></p><p>These are sample terms used for testing the quotation print layout.</p>' },
  { value: 'test-tc', label: 'Test terms and condition', html: '<p><b>1. Test Terms and Conditions:</b></p><p>Sample clause text for testing purposes only.</p>' },
  { value: 'enterprise-sla', label: 'Enterprise SLA & Support Contract Terms', html: '<p><b>1. Support Hours:</b></p><p>24/7 support with a 4-hour on-site response for tier-1 incidents.</p><p><b>2. Escalation:</b></p><p>Incidents unresolved within the SLA window are escalated to the dedicated technical account manager.</p>' },
]

const PAYMENT_DEFAULT = 'Payment test1'
const PAYMENTS = [
  { value: '', label: 'Select payment term', html: '' },
  { value: 'Payment test1', label: 'Payment test1', html: '<p>100% advance payment along with purchase order for hardware items. Support and license invoices to be cleared within 15 days of invoice generation.</p>' },
  { value: '100% Advance', label: '100% Advance', html: '<p>100% of the order value is payable in advance along with the purchase order.</p>' },
  { value: '50% Advance, 50% on Delivery', label: '50% Advance, 50% on Delivery', html: '<p>50% advance along with the purchase order and the remaining 50% on delivery.</p>' },
  { value: 'Net 30 Days', label: 'Net 30 Days', html: '<p>Payment is due within 30 days of the invoice date.</p>' },
]

const form = reactive({
  term: '',
  termHtml: '',
  payment: '',
  paymentHtml: '',
  attentionHtml: '',
})
const paymentIsDefault = computed(() => form.payment === PAYMENT_DEFAULT)

function onTermChange() {
  form.termHtml = TERMS.find((t) => t.value === form.term)?.html ?? ''
}
function onPaymentChange() {
  form.paymentHtml = PAYMENTS.find((p) => p.value === form.payment)?.html ?? ''
}
function clearPayment() {
  form.payment = ''
  form.paymentHtml = ''
}
</script>

<template>
  <div class="qc-body qt">
    <!-- card 1: terms & conditions -->
    <section class="qc-card">
      <header class="qc-card-h">
        <h2><span class="material-symbols-outlined">description</span>Terms &amp; Conditions Specification</h2>
        <span class="qt-side">Applies to printed PDF &amp; proposal email</span>
      </header>
      <div class="qt-rows">
        <div class="qt-row">
          <label class="qt-lbl qt-lbl--top" for="qt-term">Terms &amp; Conditions <span class="qc-star">*</span></label>
          <div class="qt-fld">
            <select id="qt-term" v-model="form.term" @change="onTermChange">
              <option v-for="t in TERMS" :key="t.value" :value="t.value">{{ t.label }}</option>
            </select>
          </div>
        </div>
        <div class="qt-row">
          <label class="qt-lbl qt-lbl--top">Description</label>
          <div class="qt-fld">
            <QuotationRichBox v-model="form.termHtml" toolbar="full" :min-height="140" :max-height="224" placeholder="Select a template above or write your terms and conditions here." :hint="form.term === 'standard' ? 'Standard Clauses Loaded' : ''" hint-tone="ok" />
          </div>
        </div>
      </div>
    </section>

    <!-- card 2: payment terms -->
    <section class="qc-card">
      <header class="qc-card-h">
        <h2><span class="material-symbols-outlined">payments</span>Payment Terms</h2>
        <span class="qt-side">Specifies billing schedule</span>
      </header>
      <div class="qt-rows qt-rows--loose">
        <div class="qt-row qt-row--center">
          <label class="qt-lbl" for="qt-pay">Payment Terms</label>
          <div class="qt-fld qt-payfld">
            <select id="qt-pay" v-model="form.payment" @change="onPaymentChange">
              <option v-for="p in PAYMENTS" :key="p.value" :value="p.value">{{ p.label }}</option>
            </select>
            <span v-if="form.payment" class="qt-paytools">
              <span v-if="paymentIsDefault" class="qt-tag qt-tag--blue">Default</span>
              <button type="button" class="qt-clear" title="Clear currently selected payment term" @click="clearPayment">Clear</button>
            </span>
          </div>
        </div>
        <div class="qt-row">
          <label class="qt-lbl qt-lbl--top">Description</label>
          <div class="qt-fld">
            <QuotationRichBox
              v-model="form.paymentHtml" toolbar="basic" :min-height="90" :max-height="160"
              placeholder="Select a payment term or enter custom terms."
              :hint="form.payment === PAYMENT_DEFAULT ? 'Custom payment milestone rules applied' : ''"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- card 3: kind attention -->
    <section class="qc-card">
      <header class="qc-card-h">
        <h2><span class="material-symbols-outlined">person_pin</span>Kind Attention</h2>
        <span class="qt-side">Addressee contact printed on the quote</span>
      </header>
      <div class="qt-rows">
        <div class="qt-row">
          <label class="qt-lbl qt-lbl--top">Kind Attention</label>
          <div class="qt-fld">
            <QuotationRichBox
              v-model="form.attentionHtml" toolbar="full" :min-height="90" :max-height="160"
              placeholder="Enter the contact or designation."
            />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
