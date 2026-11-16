<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import QuotationLineItems from './QuotationLineItems.vue'
import QuotationTerms from './QuotationTerms.vue'
import QuotationBank from './QuotationBank.vue'
import './QuotationCreate.css'

// Sales > Quotations > Create, Step 1 (Overview) only. Content body extracted from the Stitch design
// (quotation_line_item_redesign_1); Step 2 (Line Item) lives in QuotationLineItems.vue, Step 3 (Terms) in QuotationTerms.vue, Step 4 (Bank) in QuotationBank.vue. The CRM's own header, sidebar and footer are kept.
// Step 4 is not built yet.
const router = useRouter()
const listPath = '/sales/quotations'

const form = reactive({
  name: '', quotationNo: 'Quote No. Generate After Save', domain: 'IT Hardware & Networking',
  email: '', phone: '', branch: '', status: 'Active (A)', closeDate: '', quotationDate: '2026-11-14',
  city: '', invoiceNo: '', validUntil: '', licensePeriod: '', opportunity: '', comments: '',
  validUntilDays: '30', taxableAmount: '', lostReason: '',
  account: '', shippingAccount: '', quoteStage: 'Draft', billingContact: '', shippingContact: '',
  billingAddress: '', shippingAddress: '', description: '',
})
const team = ref(['Shahbaz Khan', 'All'])
const touched = ref(false)
const activeTab = ref(0)
const errors = () => ({ name: !form.name.trim(), branch: !form.branch })

const showEmailPopover = ref(false)
const emailExtra = reactive({ label: 'Work (Finance & Accounts)', address: '' })
const showOppModal = ref(false)
const OPPORTUNITIES = [
  { code: 'OPP-2026-DELL-DATAHUB', meta: 'Acme Technologies • Value: ₹ 2,50,000' },
  { code: 'OPP-2026-STORAGE-EXPANSION', meta: 'Infotech Global • Value: ₹ 4,20,000' },
]

const tabs = [
  { label: 'Overview', icon: 'description' },
  { label: 'Line Item', icon: 'receipt_long' },
  { label: 'Terms & Conditions', icon: 'gavel' },
  { label: 'Bank Details', icon: 'account_balance' },
]

function save() {
  touched.value = true
  const e = errors()
  if (e.name || e.branch) { activeTab.value = 0; return }
  router.push(listPath)
}
const cancel = () => router.push(listPath)
const copyToShipping = () => { form.shippingAddress = form.billingAddress }
const pickOpportunity = (code) => { form.opportunity = code; showOppModal.value = false }
</script>

<template>
  <div class="og-qc">
    <!-- breadcrumb + actions -->
    <div class="qc-bar">
      <div class="qc-crumbs">
        <a href="#" @click.prevent="cancel">Quotations</a>
        <span class="qc-sep">/</span>
        <span>Create</span>
      </div>
      <div class="qc-actions">
        <button type="button" class="qc-btn qc-btn--save" @click="save">Save</button>
        <button type="button" class="qc-btn qc-btn--cancel" @click="cancel">Cancel</button>
      </div>
    </div>

    <!-- step tabs: all four steps are built -->
    <nav class="qc-tabs">
      <button v-for="(t, i) in tabs" :key="t.label" type="button" :class="['qc-tab', { 'qc-tab--on': i === activeTab }]" @click="activeTab = i">
        <span class="material-symbols-outlined">{{ t.icon }}</span>{{ t.label }}
        <span v-if="i === 0 && touched && (errors().name || errors().branch)" class="qc-dot"></span>
      </button>
    </nav>

    <div v-show="activeTab === 0" class="qc-body">
      <!-- general -->
      <section class="qc-card">
        <header class="qc-card-h">
          <h2><span class="material-symbols-outlined">edit_note</span>General Quotation Parameters</h2>
          <span class="qc-req">* Denotes required fields</span>
        </header>
        <div class="qc-grid">
          <div class="qc-f">
            <label>Name <span class="qc-star">*</span></label>
            <input v-model="form.name" type="text" :class="{ 'qc-bad': touched && errors().name }" />
            <small v-if="touched && errors().name" class="qc-err">Name is required</small>
          </div>
          <div class="qc-f">
            <label class="qc-muted">Quotation No</label>
            <input :value="form.quotationNo" type="text" disabled />
          </div>

          <div class="qc-f">
            <label>Domain</label>
            <select v-model="form.domain">
              <option>IT Hardware &amp; Networking</option>
              <option>Cloud &amp; Datacenter Hosting</option>
              <option>Enterprise Telephony</option>
            </select>
          </div>
          <div class="qc-f qc-rel">
            <label>Email</label>
            <div class="qc-row">
              <input v-model="form.email" type="email" />
              <button type="button" class="qc-icon-btn" title="Add Additional Email" @click="showEmailPopover = !showEmailPopover">
                <span class="material-symbols-outlined">add</span>
              </button>
            </div>
            <div v-if="showEmailPopover" class="qc-pop">
              <div class="qc-pop-h">
                <span><span class="material-symbols-outlined">alternate_email</span>Add Secondary Email</span>
                <button type="button" class="qc-x" @click="showEmailPopover = false"><span class="material-symbols-outlined">close</span></button>
              </div>
              <label>Label / Type</label>
              <select v-model="emailExtra.label">
                <option>Work (Finance &amp; Accounts)</option>
                <option>CC / Procurement Lead</option>
                <option>Personal / Escalation</option>
              </select>
              <label>Email Address</label>
              <input v-model="emailExtra.address" type="email" placeholder="finance.ops@acme-corp.in" />
              <div class="qc-pop-f">
                <button type="button" class="qc-btn qc-btn--plain" @click="showEmailPopover = false">Cancel</button>
                <button type="button" class="qc-btn qc-btn--solid" @click="showEmailPopover = false">Add</button>
              </div>
            </div>
          </div>

          <div class="qc-f">
            <label>Branch <span class="qc-star">*</span></label>
            <select v-model="form.branch" :class="{ 'qc-bad': touched && errors().branch }">
              <option value="">Select</option>
              <option>Bangalore - Koramangala HQ</option>
              <option>Mumbai - BKC Branch</option>
              <option>Delhi NCR Office</option>
              <option>Pune - Hinjewadi Hub</option>
            </select>
            <small v-if="touched && errors().branch" class="qc-err">Branch is required</small>
          </div>
          <div class="qc-f">
            <label>Phone</label>
            <div class="qc-row">
              <input v-model="form.phone" type="tel" />
              <button type="button" class="qc-icon-btn" title="Add Additional Phone"><span class="material-symbols-outlined">add</span></button>
            </div>
          </div>

          <div class="qc-f">
            <label>Quotation Status</label>
            <select v-model="form.status">
              <option>Active (A)</option><option>Draft</option><option>Pending Approval</option><option>Closed Won</option>
            </select>
          </div>
          <div class="qc-f">
            <label>Close Date</label>
            <div class="qc-row">
              <input v-model="form.closeDate" type="date" />
              <button type="button" class="qc-icon-btn qc-icon-btn--del" title="Clear Date" @click="form.closeDate = ''"><span class="material-symbols-outlined">delete</span></button>
            </div>
          </div>

          <div class="qc-f">
            <label>Quotation Date</label>
            <input v-model="form.quotationDate" type="date" />
          </div>
          <div class="qc-f">
            <label>City Name</label>
            <select v-model="form.city">
              <option value="">Select</option>
              <option>Bengaluru (Karnataka)</option><option>Mumbai (Maharashtra)</option><option>Hyderabad (Telangana)</option><option>Chennai (Tamil Nadu)</option>
            </select>
          </div>

          <div class="qc-f">
            <label class="qc-muted">Invoice No</label>
            <input type="text" disabled placeholder="Pending Sales Finalization" />
          </div>
          <div class="qc-f">
            <label>Valid Until</label>
            <div class="qc-row">
              <input v-model="form.validUntil" type="date" />
              <button type="button" class="qc-icon-btn qc-icon-btn--del" title="Clear Date" @click="form.validUntil = ''"><span class="material-symbols-outlined">delete</span></button>
            </div>
          </div>

          <div class="qc-f">
            <label>License Period</label>
            <input v-model="form.licensePeriod" type="text" />
          </div>
          <div class="qc-f">
            <label>Opportunity</label>
            <div class="qc-row">
              <div class="qc-with-icon">
                <input v-model="form.opportunity" type="text" />
                <button type="button" class="qc-in-icon" title="Search Opportunity" @click="showOppModal = true"><span class="material-symbols-outlined">search</span></button>
              </div>
              <button type="button" class="qc-icon-btn qc-icon-btn--del" title="Clear Opportunity" @click="form.opportunity = ''"><span class="material-symbols-outlined">delete</span></button>
            </div>
          </div>

          <div class="qc-f">
            <label>Comments / History</label>
            <div class="qc-dashed"><span class="material-symbols-outlined">add_comment</span>+ Add a comment or audit specification log…</div>
          </div>
          <div class="qc-f">
            <label>Valid Until Days</label>
            <select v-model="form.validUntilDays">
              <option value="15">15 Days</option><option value="30">30 Days</option><option value="45">45 Days</option><option value="60">60 Days</option><option value="90">90 Days</option>
            </select>
          </div>

          <div class="qc-f">
            <label>Taxable Amount</label>
            <div class="qc-money"><span>₹</span><input v-model="form.taxableAmount" type="number" step="0.01" /><em>INR</em></div>
          </div>
          <div class="qc-f">
            <label>Lost Reason</label>
            <select v-model="form.lostReason">
              <option value="">-- None --</option>
              <option>Price Resistance / Competitor Undercut</option><option>Project Deferred / Cancelled</option><option>Lead Time Disqualification</option>
            </select>
          </div>
        </div>
      </section>

      <!-- billing -->
      <section class="qc-card">
        <header class="qc-card-h">
          <h2><span class="material-symbols-outlined">receipt</span>Billing Detail</h2>
          <span class="qc-chip">Tax Jurisdiction: Domestic GST</span>
        </header>
        <div class="qc-grid">
          <div class="qc-f">
            <label>Account</label>
            <div class="qc-row">
              <div class="qc-with-icon"><input v-model="form.account" type="text" /><button type="button" class="qc-in-icon"><span class="material-symbols-outlined">search</span></button></div>
              <button type="button" class="qc-icon-btn qc-icon-btn--del" @click="form.account = ''"><span class="material-symbols-outlined">delete</span></button>
            </div>
          </div>
          <div class="qc-f">
            <label>Shipping Account</label>
            <div class="qc-row">
              <div class="qc-with-icon"><input v-model="form.shippingAccount" type="text" /><button type="button" class="qc-in-icon"><span class="material-symbols-outlined">search</span></button></div>
              <button type="button" class="qc-icon-btn qc-icon-btn--del" @click="form.shippingAccount = ''"><span class="material-symbols-outlined">delete</span></button>
            </div>
          </div>

          <div class="qc-f">
            <label>Quote Stage</label>
            <select v-model="form.quoteStage">
              <option>Draft</option><option>Under Client Review</option><option>Delivered to Customer</option><option>Accepted / Committed</option>
            </select>
          </div>
          <div class="qc-gap"></div>

          <div class="qc-f">
            <label>Billing Contact</label>
            <div class="qc-with-icon"><input v-model="form.billingContact" type="text" /><button type="button" class="qc-in-icon"><span class="material-symbols-outlined">search</span></button></div>
          </div>
          <div class="qc-f">
            <label>Shipping Contact</label>
            <div class="qc-with-icon"><input v-model="form.shippingContact" type="text" /><button type="button" class="qc-in-icon"><span class="material-symbols-outlined">search</span></button></div>
          </div>

          <div class="qc-f">
            <label>Billing Address</label>
            <textarea v-model="form.billingAddress" rows="3"></textarea>
          </div>
          <div class="qc-f">
            <div class="qc-lbl-row">
              <label>Shipping Address</label>
              <button type="button" class="qc-copy" @click="copyToShipping"><span class="material-symbols-outlined">content_copy</span>Copy To Shipping</button>
            </div>
            <textarea v-model="form.shippingAddress" rows="3"></textarea>
          </div>
        </div>
      </section>

      <!-- user info -->
      <section class="qc-card">
        <header class="qc-card-h"><h2><span class="material-symbols-outlined">badge</span>User Info</h2></header>
        <div class="qc-stack">
          <div class="qc-f">
            <label>Team</label>
            <div class="qc-team">
              <span v-for="m in team" :key="m" class="qc-tag">
                <span v-if="m !== 'All'" class="material-symbols-outlined">person</span>{{ m }}
                <button type="button" @click="team = team.filter((x) => x !== m)">×</button>
              </span>
              <button type="button" class="qc-assign"><span class="material-symbols-outlined">add</span>Assign Team Member</button>
            </div>
          </div>
          <div class="qc-f">
            <label>Description / Summary</label>
            <textarea v-model="form.description" rows="4" placeholder="Enter deal summary, delivery milestones, custom terms, or client briefing notes..."></textarea>
          </div>
        </div>
      </section>
    </div>

    <QuotationLineItems v-if="activeTab === 1" />
    <QuotationTerms v-show="activeTab === 2" />
    <QuotationBank v-show="activeTab === 3" />

    <!-- opportunity lookup -->
    <div v-if="showOppModal" class="qc-backdrop" @click.self="showOppModal = false">
      <div class="qc-modal">
        <div class="qc-modal-h">
          <span><span class="material-symbols-outlined">manage_search</span>Select Opportunity</span>
          <button type="button" class="qc-x" @click="showOppModal = false"><span class="material-symbols-outlined">close</span></button>
        </div>
        <div class="qc-modal-b">
          <button v-for="o in OPPORTUNITIES" :key="o.code" type="button" class="qc-opp" @click="pickOpportunity(o.code)">
            <strong>{{ o.code }}</strong><small>{{ o.meta }}</small>
            <span>{{ form.opportunity === o.code ? 'Selected' : 'Select' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
