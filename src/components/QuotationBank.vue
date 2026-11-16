<script setup>
import { reactive } from 'vue'
import QuotationRichBox from './QuotationRichBox.vue'
import './QuotationTerms.css'

// Sales > Quotations > Create, Step 4 (Bank Details). Fields copied from the live UAT Bank Details tab (a Bank Details
// dropdown + a rich-text description), styled like Step 3. The CRM's own header, sidebar and footer are kept.
const BANKS = ['ICIC Bank', 'Dsfsdf', 'Te', 'Te2', 'Tesr', 'Tesr', 'Test', 'Test without description'] // same list and order as UAT

const form = reactive({ bank: '', descriptionHtml: '' })
</script>

<template>
  <div class="qc-body qt">
    <section class="qc-card">
      <header class="qc-card-h">
        <h2><span class="material-symbols-outlined">account_balance</span>Bank Details</h2>
      </header>
      <div class="qt-rows">
        <div class="qt-row">
          <label class="qt-lbl qt-lbl--top" for="qb-bank">Bank Details</label>
          <div class="qt-fld">
            <select id="qb-bank" v-model="form.bank">
              <option value="">Select</option>
              <option v-for="(b, i) in BANKS" :key="i" :value="b + '|' + i">{{ b }}</option>
            </select>
          </div>
        </div>
        <div class="qt-row">
          <label class="qt-lbl qt-lbl--top">Description</label>
          <div class="qt-fld">
            <QuotationRichBox v-model="form.descriptionHtml" toolbar="full" :min-height="140" :max-height="224" placeholder="Select a bank above or enter the bank details here." />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
