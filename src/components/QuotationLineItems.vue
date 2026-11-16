<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import SearchableSelect from './SearchableSelect.vue'
import './QuotationLineItems.css'

// Sales > Quotations > Create, Step 2 (Line Item). Content body extracted from the Stitch design
// (quotation_line_item_redesign); the CRM's own header, rail and footer are kept. Seeded with the Stitch sample data so the
// opening totals match the design (Grand Total 2,28,260.00); every figure recalculates from the rows and charges below.

// ---------- settings ----------
const CURRENCIES = {
  INR: { label: 'Indian Rupee (₹)', symbol: '₹', locale: 'en-IN', name: 'Indian Rupee (INR - ₹)' },
  USD: { label: 'US Dollar ($)', symbol: '$', locale: 'en-US', name: 'US Dollar (USD - $)' },
  EUR: { label: 'Euro (€)', symbol: '€', locale: 'en-US', name: 'Euro (EUR - €)' },
}
const settings = reactive({ showGroupTotal: false, showGrandTotal: false, ledger: 'Domestic Sales - GST (Default)', currency: 'INR' })
const cur = computed(() => CURRENCIES[settings.currency])
const fmt = (n) => new Intl.NumberFormat(cur.value.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Math.abs(n) < 0.005 ? 0 : n)
const money = (n) => `${n < 0 ? '- ' : ''}${cur.value.symbol} ${fmt(Math.abs(n))}`
const whole = (n) => new Intl.NumberFormat(cur.value.locale, { maximumFractionDigits: 0 }).format(n)

// UOM options copied from the live UAT line-item UOM dropdown (td-fd-uom), in the same order.
const UOMS = ['Box', 'Carton', 'Dozen', 'Each', 'Hours', 'Impressions', 'Lb', 'M', 'Pack', 'Pages', 'Pieces', 'Quantity', 'Reams', 'Sheet', 'Spiral Binder', 'Square Feet', 'User', 'Set', 'No']

const UOM_OPTIONS = UOMS.map((u) => ({ value: u, label: u }))

// Tax groups copied from the live UAT line-item "Select Tax" dropdown, with the breakup its read-only box shows.
const TAX_GROUPS = [
  { id: 'group-tax-test', label: 'Group tax test', parts: [['SGST @14%', 14], ['Test tax', 0], ['SGST @6%', 6], ['IGST @5%', 5]] },
  { id: 'gst18', label: 'GST @18%', parts: [['CGST @9%', 9], ['SGST @9%', 9]] },
  { id: 'gst18-os', label: 'GST @18% (Other State)', parts: [['IGST @18%', 18]] },
  { id: 'gst28', label: 'GST @28%', parts: [['CGST @14%', 14], ['SGST @14%', 14]] },
  { id: 'gst28-os', label: 'GST @28% (Other State)', parts: [['IGST @28%', 28]] },
  { id: 'gst5', label: 'GST @5%', parts: [['CGST @2.5%', 2.5], ['SGST @2.5%', 2.5]] },
  { id: 'gst5-os', label: 'GST @5% (Other State)', parts: [['IGST @5%', 5]] },
  { id: 'r1-gst12', label: 'R1 - GST @12% (Other State) & GST @12% (Other State) GST @12% (Other State) &', parts: [['CGST @14%', 14], ['IGST @12%', 12]] },
  { id: 'test-tax-group', label: 'Test Tax group', parts: [['Test tax', 0]] },
]
const TAX_OPTIONS = TAX_GROUPS.map((g) => ({ value: g.id, label: g.label }))
const taxGroupOf = (id) => TAX_GROUPS.find((g) => g.id === id)
const taxRateOf = (id) => (taxGroupOf(id)?.parts || []).reduce((a, p) => a + p[1], 0)

const PRICE_BOOKS = [
  { id: 'wholesale', name: 'Standard Wholesale Price List 2026', code: 'PB-2026-WHOLESALE', meta: 'Margin Target: 20%', active: true },
  { id: 'gold', name: 'Enterprise Gold Tier Preferred', code: 'PB-ENT-GOLD', meta: 'Discount: 15% on MSRP', active: true },
  { id: 'legacy', name: 'FY 2024 Legacy Retail Price Book', code: 'PB-2024-LEGACY', meta: '', active: false },
]
const globalPriceBook = ref(PRICE_BOOKS[0].name)

const PRODUCTS = [
  { name: 'HPE ProLiant DL380 Gen11 Server', description: 'Intel Xeon Gold 5416S, 64GB DDR5, 2x 960GB SSD, MR408i-o controller, 2x 800W PSU.', price: 142000, transfer: 112000, per: 'Unit', uom: 'Each', taxable: true },
  { name: 'Cisco Catalyst 9200 24-Port Switch', description: '24x 1G PoE+ ports, Network Essentials, 4x 1G uplink, stackable.', price: 86500, transfer: 68000, per: 'Unit', uom: 'Each', taxable: true },
  { name: 'Fortinet FortiGate 100F Firewall', description: '20 Gbps firewall throughput, 22 x GE RJ45 ports, dual power supply.', price: 64000, transfer: 49000, per: 'Unit', uom: 'Each', taxable: true },
  { name: 'Microsoft 365 Business Premium', description: 'Per-user subscription, 1 year, annual billing.', price: 21600, transfer: 17500, per: 'License', uom: 'User', taxable: true },
  { name: 'Annual Maintenance Contract (AMC)', description: 'Next business day on-site support, quarterly preventive maintenance visits.', price: 35000, transfer: 22000, per: 'Year', uom: 'Quantity', taxable: false },
  { name: 'APC Smart-UPS 3000VA', description: 'Rack-mount line-interactive UPS, 230V, with network management card.', price: 78000, transfer: 61000, per: 'Unit', uom: 'Each', taxable: true },
]

// ---------- rows / groups ----------
let seq = 100
const makeItem = (o) => ({
  id: ++seq, name: '', description: '', price: 0, per: 'Unit', priceBook: null, transfer: 0, qty: 1, uom: 'Box', uoms: UOMS,
  discType: 'pct', discValue: 0, taxGroup: null, taxable: true, optional: false,
  details: { category: '', sku: '', warranty: '', extra1: '', extra2: '' }, ...o,
})
const groups = ref([
  {
    id: 1, name: 'Hardware & Server Infrastructure', open: true,
    items: [
      makeItem({
        name: 'Dell Server',
        description: 'Intel Xeon Silver 4310 2.1G, 32GB RDIMM, 2x 480GB SSD SATA, PERC H755, Dual Hot-Plug Power Supply 800W.',
        price: 125000, per: 'Unit', priceBook: 'Enterprise Gold Tier', transfer: 98000, qty: 1, uom: 'Each',
        discType: 'pct', discValue: 4, taxGroup: 'gst18',
        details: { category: 'Server Hardware', sku: 'PE-R750XS-01', warranty: '3 Years Next Business Day Onsite OEM Warranty by Dell India', extra1: 'Dual Hot-Plug PSU Config (800W Titanium)', extra2: 'ReadyRails Sliding Rails With Cable Management Arm' },
      }),
      makeItem({
        name: 'SLA Agreement',
        description: 'Includes 4-hour on-site response time, quarterly firmware audits, and dedicated technical account manager for tier-1 incidents.',
        price: 28250, per: 'Year', priceBook: null, transfer: 18000, qty: 1, uom: 'Quantity', taxable: false,
      }),
    ],
  },
])
let groupSeq = 1

// ---------- calculations ----------
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0)
function calc(it) {
  const qty = num(it.qty)
  const amount = num(it.price) * qty
  const discount = it.discType === 'pct' ? (amount * num(it.discValue)) / 100 : num(it.discValue)
  const net = amount - discount
  const tax = it.taxable && it.taxGroup ? (net * taxRateOf(it.taxGroup)) / 100 : 0
  const margin = net - num(it.transfer) * qty
  return {
    qty, amount, discount, net, tax, total: net + tax, margin,
    unitMargin: qty ? margin / qty : 0,
    discPct: amount ? (discount / amount) * 100 : 0,
    markup: num(it.price) ? ((num(it.price) - num(it.transfer)) / num(it.price)) * 100 : 0,
    markupAmt: num(it.price) - num(it.transfer),
  }
}
function groupTotals(g) {
  const t = { qty: 0, amount: 0, discount: 0, margin: 0, tax: 0, subtotal: 0, total: 0, count: g.items.length }
  for (const it of g.items) {
    const c = calc(it)
    t.qty += c.qty; t.amount += c.amount; t.discount += c.discount; t.margin += c.margin; t.tax += c.tax
  }
  t.subtotal = t.amount - t.discount
  t.total = t.subtotal + t.tax
  return t
}
const gt = computed(() => Object.fromEntries(groups.value.map((g) => [g.id, groupTotals(g)])))

const charges = reactive({ packaging: 1200, freight: 2500, transport: 800, other: 0, extra: 0, adjustment: 0, taxRate: 18 })
const packagingLabel = ref('Packaging and forwarding charges')
const editingPackLabel = ref(false)
const editingChargeTax = ref(false)

const totals = computed(() => {
  const t = { qty: 0, subtotal: 0, discount: 0, tax: 0, items: 0, activeGroups: 0 }
  for (const g of groups.value) {
    const x = gt.value[g.id]
    t.qty += x.qty; t.subtotal += x.amount; t.discount += x.discount; t.tax += x.tax; t.items += x.count
    if (x.count) t.activeGroups++
  }
  t.lineTotal = t.subtotal - t.discount
  t.charges = num(charges.packaging) + num(charges.freight) + num(charges.transport) + num(charges.other) + num(charges.extra)
  t.chargeTax = (t.charges * num(charges.taxRate)) / 100
  t.grand = t.lineTotal + t.tax + t.charges + t.chargeTax + num(charges.adjustment)
  return t
})

// ---------- row / group actions ----------
const qtyChange = (it, e) => {
  const n = Math.abs(parseFloat(e.target.value))
  it.qty = Number.isNaN(n) ? 0 : n
  e.target.value = it.qty
}
// Price / Margin % / Margin Price are linked through the row's transfer price (cost):
// margin price = price - cost, margin % = margin price / price. Editing any one re-derives the price.
function priceChange(it, e) {
  it.price = num(e.target.value)
  e.target.value = it.price
}
function marginPctChange(it, e) {
  const m = num(e.target.value)
  if (m < 100) it.price = Number((num(it.transfer) / (1 - m / 100)).toFixed(2))
  e.target.value = Number(calc(it).markup.toFixed(2))
}
function marginAmtChange(it, e) {
  it.price = Number((num(it.transfer) + num(e.target.value)).toFixed(2))
  e.target.value = Number(calc(it).markupAmt.toFixed(2))
}
const itemLabel = (n) => `${n} ${n === 1 ? 'Item' : 'Items'}`
const toggleGroup = (g) => { g.open = !g.open }

const toast = ref(null) // { message, restore }
let toastTimer
function showToast(message, restore) {
  toast.value = { message, restore }
  clearTimeout(toastTimer)
  toastTimer = setTimeout(closeToast, 6000)
}
function closeToast() { clearTimeout(toastTimer); toast.value = null }
function undoToast() { toast.value?.restore?.(); closeToast() }

function deleteItem(g, it) {
  const index = g.items.indexOf(it)
  if (index < 0) return
  g.items.splice(index, 1)
  showToast(`Row removed — ${it.name}`, () => g.items.splice(Math.min(index, g.items.length), 0, it))
}
const confirmGroup = ref(null)
function deleteGroup() {
  const g = confirmGroup.value
  confirmGroup.value = null
  const index = groups.value.indexOf(g)
  if (index < 0) return
  groups.value.splice(index, 1)
  showToast(`Group "${g.name}" deleted.`, () => groups.value.splice(Math.min(index, groups.value.length), 0, g))
}
function addGroup() {
  groups.value.push({ id: ++groupSeq + 100, name: `New Group ${groupSeq}`, open: true, items: [], optional: false })
}

// product picker (Add Product) / group-master picker (Add Group Product)
const picker = ref(null) // { group, mode, q }
const openPicker = (group, mode) => { picker.value = { group, mode, q: '' } }
const pickerList = computed(() => {
  const q = (picker.value?.q || '').toLowerCase()
  return PRODUCTS.filter((p) => !q || p.name.toLowerCase().includes(q))
})
function addProduct(p) {
  const g = picker.value.group
  g.items.push(makeItem({ name: p.name, description: p.description, price: p.price, per: p.per, transfer: p.transfer, uom: p.uom, taxable: p.taxable }))
  g.open = true
  picker.value = null
}

// ---------- drag & drop reordering (same mechanism as UAT: jQuery UI sortable) ----------
// UAT: $('.line-item-row').sortable({ connectWith: '.line-item-row', items: '> tr:not(.li-it-empty-tr)' }) with no handle option,
// so the WHOLE ROW is the handle (inputs/buttons/selects excluded), the real row follows the pointer, the others make room
// live, and a row can be dropped into another group. Groups themselves are not sortable in UAT.
const drag = ref(null) // { kind: 'item' | 'group', g, it }
let ds = null
const NO_DRAG = 'input, textarea, button, select, option, a, label, .custom-search-list, .li-edit'
const findEl = () => (ds.kind === 'item' ? document.querySelector(`tr[data-rid="${ds.it.id}"]`) : document.querySelector(`article[data-gid="${ds.g.id}"]`))
function placeDragged() {
  const el = findEl()
  if (!el) return
  ds.el = el
  el.classList.add('li-lift')
  el.style.transform = ''
  const nat = el.getBoundingClientRect()
  el.style.transform = `translateY(${ds.y - ds.grab - nat.top}px)`
}
function startDrag(kind, g, it, e) {
  if (e.button !== 0 || ds) return
  if (e.target.closest(NO_DRAG) && kind === 'item') return
  const el = e.currentTarget.closest(kind === 'item' ? 'tr' : 'article')
  const r = el.getBoundingClientRect()
  ds = { kind, g, it, el, grab: e.clientY - r.top, y: e.clientY, x0: e.clientX, y0: e.clientY, active: false }
  window.addEventListener('pointermove', moveDrag)
  window.addEventListener('pointerup', endDrag)
  window.addEventListener('pointercancel', endDrag)
}
function activateDrag() {
  ds.active = true
  drag.value = { kind: ds.kind, g: ds.g, it: ds.it }
  document.body.classList.add('li-grabbing')
  getSelection()?.removeAllRanges()
  placeDragged()
}
function moveDrag(e) {
  if (!ds) return
  if (!ds.active) {
    if (Math.hypot(e.clientX - ds.x0, e.clientY - ds.y0) < 4) return
    activateDrag()
  }
  e.preventDefault()
  ds.y = e.clientY
  placeDragged()
  const mr = ds.el.getBoundingClientRect()
  const cy = mr.top + mr.height / 2
  if (ds.kind === 'group') {
    const sibs = Array.from(ds.el.parentElement.children).filter((n) => n !== ds.el && n.matches('article.li-group'))
    const newIdx = sibs.filter((n) => { const r = n.getBoundingClientRect(); return r.top + r.height / 2 < cy }).length
    const cur = groups.value.indexOf(ds.g)
    if (newIdx !== cur) { groups.value.splice(cur, 1); groups.value.splice(newIdx, 0, ds.g); nextTick(placeDragged) }
    return
  }
  // item: pick the group body under the pointer (connectWith), then the slot inside it
  let target = ds.g
  for (const tb of document.querySelectorAll('tbody[data-gid]')) {
    const r = tb.getBoundingClientRect()
    if (e.clientY >= r.top - 12 && e.clientY <= r.bottom + 12) { target = groups.value.find((x) => String(x.id) === tb.dataset.gid) || target; break }
  }
  const tbody = document.querySelector(`tbody[data-gid="${target.id}"]`)
  const rows = tbody ? Array.from(tbody.querySelectorAll('tr[data-rid]')).filter((n) => n !== ds.el) : []
  const newIdx = rows.filter((n) => { const r = n.getBoundingClientRect(); return r.top + r.height / 2 < cy }).length
  const from = ds.g.items.indexOf(ds.it)
  if (target === ds.g && newIdx === from) return
  ds.g.items.splice(from, 1)
  target.items.splice(newIdx, 0, ds.it)
  ds.g = target
  drag.value = { kind: 'item', g: target, it: ds.it }
  nextTick(placeDragged)
}
function endDrag() {
  window.removeEventListener('pointermove', moveDrag)
  window.removeEventListener('pointerup', endDrag)
  window.removeEventListener('pointercancel', endDrag)
  document.body.classList.remove('li-grabbing')
  if (ds) { const el = findEl() || ds.el; if (el) { el.style.transform = ''; el.classList.remove('li-lift') } }
  ds = null
  drag.value = null
}

// Discount / Tax pencils open a small dropdown anchored under the pencil (like the live CRM), not a dialog.
// Changes apply live; it closes on outside click, Esc or scroll.
const pop = ref(null) // { kind: 'discount' | 'tax', it, top, left }
const DISC_TYPES = [{ value: 'pct', label: 'Percentage' }, { value: 'amt', label: 'Amount' }]
const TAX_SELECT = [{ value: '', label: '— Select —' }, ...TAX_OPTIONS]
function openPop(kind, it, e) {
  if (pop.value && pop.value.kind === kind && pop.value.it === it) { pop.value = null; return }
  const r = e.currentTarget.getBoundingClientRect()
  const width = 280
  pop.value = { kind, it, top: r.bottom + 6, left: Math.max(8, Math.min(r.right - width, window.innerWidth - width - 8)) }
}
const openDiscount = (it, e) => openPop('discount', it, e)
const openTax = (it, e) => { if (it.taxable) openPop('tax', it, e) }
const discValueLabel = computed(() => (pop.value?.it.discType === 'pct' ? '%' : cur.value.symbol))
function setDiscountType(it, t) {
  if (it.discType === t) return
  const c = calc(it) // keep the same discount when switching type
  it.discValue = Number((t === 'pct' ? c.discPct : c.discount).toFixed(2))
  it.discType = t
}
const taxPreview = computed(() => {
  const it = pop.value?.it
  if (!it) return null
  const g = taxGroupOf(it.taxGroup)
  const c = calc(it)
  return g ? g.parts.map(([n, pct]) => ({ name: n, amt: (c.net * pct) / 100 })) : []
})
const taxText = computed(() => (taxPreview.value || []).map((p) => `${p.name}: ${fmt(p.amt)}`).join('\n'))
function onDocDown(e) {
  if (pop.value && !e.target.closest('.li-pop, .custom-search-list, .li-edit')) pop.value = null
}

// edit product details
const productEdit = ref(null)
function openProductEdit(it) { productEdit.value = { it, ...it.details, notes: it.description } }
function applyProductEdit() {
  const e = productEdit.value
  e.it.details = { category: e.category, sku: e.sku, warranty: e.warranty, extra1: e.extra1, extra2: e.extra2 }
  e.it.description = e.notes
  productEdit.value = null
}

// price book picker
const priceBookOpen = ref(false)
const priceBookRow = ref(null) // the row being given its own price book; null = the global one
const openGlobalPriceBook = () => { priceBookRow.value = null; priceBookOpen.value = true }
const openRowPriceBook = (it) => { priceBookRow.value = it; priceBookOpen.value = true }
function pickPriceBook(pb) {
  if (priceBookRow.value) priceBookRow.value.priceBook = pb.name
  else globalPriceBook.value = pb.name
  priceBookOpen.value = false
}
function clearRowPriceBook() { if (priceBookRow.value) priceBookRow.value.priceBook = null; priceBookOpen.value = false }

// Esc closes the topmost overlay (#4)
function onKey(e) {
  if (e.key !== 'Escape') return
  if (confirmGroup.value) confirmGroup.value = null
  else if (pop.value) pop.value = null
  else if (productEdit.value) productEdit.value = null
  else if (picker.value) picker.value = null
  else if (priceBookOpen.value) priceBookOpen.value = false
  else if (toast.value) closeToast()
}
// Close on page scroll only; scrolling inside the dropdown's own list (or the popover) must not close it.
const closePop = (e) => { if (e && e.target instanceof Element && e.target.closest('.li-pop, .custom-search-list')) return; pop.value = null }
onMounted(() => { window.addEventListener('keydown', onKey); document.addEventListener('mousedown', onDocDown); document.addEventListener('scroll', closePop, true) })
onBeforeUnmount(() => { window.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onDocDown); document.removeEventListener('scroll', closePop, true); clearTimeout(toastTimer) })
</script>

<template>
  <div class="qc-body li">
    <!-- settings -->
    <section class="qc-card li-settings">
      <div class="li-checks">
        <label class="li-check"><input v-model="settings.showGroupTotal" type="checkbox" /><span>Show Group Total</span><em>(Shown on printed quote)</em></label>
        <label class="li-check"><input v-model="settings.showGrandTotal" type="checkbox" /><span>Show Grand Total</span><em>(Shown on printed quote)</em></label>
      </div>
      <div class="li-settings-grid">
        <div class="qc-f">
          <label>Discount Apply On</label>
          <select disabled><option>Line Items</option><option>Overall Quote</option></select>
        </div>
        <div class="qc-f">
          <label>Tax Apply On</label>
          <select disabled><option>Line Items</option><option>Group Level</option></select>
        </div>
        <div class="qc-f">
          <label>Tally Sales Ledger</label>
          <select v-model="settings.ledger"><option>Domestic Sales - GST (Default)</option><option>Export Sales - Zero Rated</option><option>SEZ Unit Sales</option></select>
        </div>
        <div class="qc-f">
          <label>Currency</label>
          <select v-model="settings.currency"><option v-for="(c, k) in CURRENCIES" :key="k" :value="k">{{ c.label }}</option></select>
        </div>
      </div>
      <div class="li-pb">
        <div class="li-pb-l">
          <label>Global Price Book <span>(Applies to all line items by default):</span></label>
          <div class="li-pb-box">
            <input :value="globalPriceBook" readonly placeholder="No price book selected" />
            <button type="button" title="Search Price Books" @click="openGlobalPriceBook"><span class="material-symbols-outlined">search</span></button>
            <button type="button" class="li-del" title="Clear Global Price Book" @click="globalPriceBook = ''"><span class="material-symbols-outlined">delete</span></button>
          </div>
        </div>
        <small>* Individual item rows can override this price book</small>
      </div>
    </section>

    <!-- groups -->
    <article v-for="(g, gi) in groups" :key="g.id" :data-gid="g.id" class="li-group">
      <div :class="['li-gh', { 'li-gh--closed': !g.open, 'li-gh--click': g.items.length }]" @click="toggleGroup(g)">
        <div class="li-gh-l">
          <button type="button" class="li-chev" :aria-expanded="g.open" :title="g.open ? 'Collapse group' : 'Expand group'" @click.stop="toggleGroup(g)">
            <span :class="['material-symbols-outlined', { 'li-rot': !g.open }]">expand_more</span>
          </button>
          <span class="li-gtitle" @click.stop>Group:</span>
          <input v-model="g.name" class="li-gname" type="text" @click.stop />
          <span :class="['li-pill', { 'li-pill--zero': !g.items.length }]">{{ itemLabel(g.items.length) }}</span>
          <span v-if="g.items.length" class="li-sub">Group Subtotal: {{ money(gt[g.id].subtotal) }}</span>
          <em v-if="!g.open" class="li-hint">(Click bar to expand)</em>
        </div>
        <div class="li-gh-r" @click.stop>
          <label v-if="gi > 0" class="li-gopt" title="Mark this group as optional"><input v-model="g.optional" type="checkbox" /><span>Optional</span></label>
          <button type="button" class="li-del" title="Delete Group" @click="confirmGroup = g"><span class="material-symbols-outlined">delete</span></button>
        </div>
      </div>

      <div v-show="g.open">
        <template v-if="g.items.length">
          <div class="li-scroll">
            <table class="li-table">
              <thead>
                <tr>
                  <th class="c w8">#</th><th class="c w10">Sr</th><th class="pd">Product Details</th><th class="pr">Price</th><th class="qt">Quantity</th>
                  <th class="um">UOM</th><th class="ds">Line Item Discount</th><th class="tx">Tax</th><th class="tt">Total</th><th class="c w14">Opt</th><th class="c w10"></th>
                </tr>
              </thead>
              <tbody :data-gid="g.id">
                <tr v-for="(it, i) in g.items" :key="it.id" :data-rid="it.id" class="li-row" @pointerdown="startDrag('item', g, it, $event)">
                  <td class="c li-drag" title="Drag to reorder"><span class="material-symbols-outlined">drag_indicator</span></td>
                  <td class="c li-sr">{{ i + 1 }}</td>
                  <td>
                    <div class="li-pname">
                      <strong>{{ it.name }}</strong>
                      <button type="button" class="li-edit" title="Edit Product Details" @click="openProductEdit(it)"><span class="material-symbols-outlined">edit</span></button>
                    </div>
                    <div :class="['li-desc', { 'li-desc--open': it.descOpen }]">{{ it.description }}</div>
                    <button v-if="(it.description || '').length > 110" type="button" class="li-more" @click="it.descOpen = !it.descOpen">{{ it.descOpen ? 'See less' : 'See more' }}</button>
                  </td>
                  <td>
                    <div class="li-price">
                      <span class="li-cur">{{ cur.symbol }}</span>
                      <input class="li-in" type="number" step="0.01" :value="num(it.price)" aria-label="Price" @change="priceChange(it, $event)" />
                      <small>/ {{ it.per }}</small>
                      <button
                        type="button" :class="['li-pbtn', { 'li-pbtn--on': it.priceBook }]"
                        :title="it.priceBook ? `Price book: ${it.priceBook}` : globalPriceBook ? `Inherits global price book: ${globalPriceBook}` : 'Select price book'"
                        :aria-label="it.priceBook ? `Price book: ${it.priceBook}` : 'Select price book'" @click="openRowPriceBook(it)"
                      ><span class="material-symbols-outlined">sell</span></button>
                    </div>
                    <div class="li-mrg">
                      <label>Margin %:<input class="li-in li-pos" type="number" step="0.1" :value="Number(calc(it).markup.toFixed(2))" aria-label="Margin percent" @change="marginPctChange(it, $event)" /></label>
                      <label>Margin Price:<input class="li-in li-pos" type="number" step="0.01" :value="Number(calc(it).markupAmt.toFixed(2))" aria-label="Margin price" @change="marginAmtChange(it, $event)" /></label>
                    </div>
                  </td>
                  <td>
                    <input class="li-qty" type="number" min="0" :value="it.qty" @change="qtyChange(it, $event)" />
                    <div :class="['li-amt', { 'li-amt--blue': i === 0 }]">Amt: {{ cur.symbol }} {{ whole(calc(it).amount) }}</div>
                  </td>
                  <td>
                    <SearchableSelect v-model="it.uom" :options="UOM_OPTIONS" />
                  </td>
                  <td>
                    <div class="li-disc">
                      <b :class="{ 'li-neg': calc(it).discount > 0 }">{{ money(calc(it).discount) }}</b>
                      <span>({{ calc(it).discPct.toFixed(1) }}%)</span>
                      <button type="button" class="li-edit" title="Modify Discount" @click="openDiscount(it, $event)"><span class="material-symbols-outlined">edit</span></button>
                    </div>
                    <div v-if="calc(it).discount > 0" class="li-tag li-tag--green">After Disc: {{ money(calc(it).net) }}</div>
                  </td>
                  <td>
                    <div class="li-disc">
                      <b :class="['li-taxamt', { 'li-dim': !it.taxable }]" tabindex="-1">{{ money(calc(it).tax) }}</b>
                      <button type="button" class="li-edit" :disabled="!it.taxable" :title="it.taxable ? 'Select Tax' : 'This product is non-taxable'" @click="openTax(it, $event)"><span class="material-symbols-outlined">edit</span></button>
                    </div>
                    <div v-if="!it.taxable" class="li-tag li-tag--rose">Tax: Non-Taxable</div>
                    <div v-else-if="!it.taxGroup" class="li-tag li-tag--amber">Tax: Not Selected</div>
                    <div v-else class="li-tag li-tag--indigo">Tax: {{ taxGroupOf(it.taxGroup).label }}</div>
                  </td>
                  <td>
                    <div class="li-total" tabindex="-1">{{ money(calc(it).total) }}</div>
                    <div class="li-box">
                      <div><span>Unit Margin:</span><b>{{ cur.symbol }} {{ whole(calc(it).unitMargin) }}</b></div>
                      <div><span>Total Margin:</span><b class="li-pos">{{ cur.symbol }} {{ whole(calc(it).margin) }}</b></div>
                    </div>
                  </td>
                  <td class="c li-top"><input v-model="it.optional" type="checkbox" title="Mark as Optional" /></td>
                  <td class="c li-top"><button type="button" class="li-del" title="Delete Line Item" @click="deleteItem(g, it)"><span class="material-symbols-outlined">delete</span></button></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="li-gfoot">
            <div class="li-btns">
              <button type="button" class="li-btn" @click="openPicker(g, 'product')"><span class="material-symbols-outlined">add</span>Add Product</button>
              <button type="button" class="li-btn" @click="openPicker(g, 'group')"><span class="material-symbols-outlined">add</span>Add Group Product</button>
            </div>
            <div class="li-gsum">
              <div><span>Total Quantity:</span><b>{{ fmt(gt[g.id].qty) }}</b></div>
              <div><span>Total Amount:</span><b>{{ money(gt[g.id].amount) }}</b></div>
              <div class="li-neg"><span>Total Discount:</span><b>{{ money(gt[g.id].discount) }}</b></div>
              <div class="li-pos"><span>Margin Total:</span><b>{{ money(gt[g.id].margin) }}</b></div>
              <div><span>Tax Total:</span><b>{{ money(gt[g.id].tax) }}</b></div>
              <div class="li-gsum-t"><span>Group Total:</span><b>{{ money(gt[g.id].total) }}</b></div>
            </div>
          </div>
        </template>
        <div v-else class="li-empty">
          <span class="material-symbols-outlined">deployed_code</span>
          <p>No Item Added</p>
          <small>Click "+ Add Product" to include products in this group.</small>
          <div class="li-btns li-btns--c">
            <button type="button" class="li-btn" @click="openPicker(g, 'product')">+ Add Product</button>
            <button type="button" class="li-btn" @click="openPicker(g, 'group')">+ Add Group Product</button>
          </div>
        </div>
      </div>
    </article>

    <button type="button" class="li-addgroup" @click="addGroup"><span class="material-symbols-outlined">add</span>Add Line Item Group</button>

    <!-- totals -->
    <section class="qc-card li-totals">
      <div class="li-totals-grid">
        <div class="li-tl">
          <h3>Quotation Totals Breakdown</h3>
          <div class="li-line"><span>Total Quantity:</span><b>{{ fmt(totals.qty) }}</b></div>
          <div class="li-line"><span>Sub Total:</span><b>{{ money(totals.subtotal) }}</b></div>
          <div class="li-line li-neg"><span>Total Discount:</span><b>{{ totals.discount ? '- ' : '' }}{{ money(totals.discount) }}</b></div>
          <div class="li-line"><span>Total Tax:</span><b>{{ money(totals.tax) }}</b></div>
        </div>
        <div class="li-tr">
          <h3>Charges &amp; Grand Total</h3>
          <div class="li-cl"><span>Line Total:</span><b>{{ money(totals.lineTotal) }}</b></div>
          <div class="li-cl">
            <span class="li-lbl">
              <template v-if="editingPackLabel"><input v-model="packagingLabel" class="li-lblinp" type="text" autofocus @blur="editingPackLabel = false" @keydown.enter="editingPackLabel = false" /></template>
              <template v-else>{{ packagingLabel }}</template>
              <button type="button" class="li-edit" title="Rename this charge in printout" @click="editingPackLabel = true"><span class="material-symbols-outlined">edit</span></button>
            </span>
            <span class="li-cin"><i>{{ cur.symbol }}</i><input v-model.number="charges.packaging" type="number" step="0.01" /></span>
          </div>
          <div class="li-cl"><span>Freight Charges:</span><span class="li-cin"><i>{{ cur.symbol }}</i><input v-model.number="charges.freight" type="number" step="0.01" /></span></div>
          <div class="li-cl"><span>Transport Charges:</span><span class="li-cin"><i>{{ cur.symbol }}</i><input v-model.number="charges.transport" type="number" step="0.01" /></span></div>
          <div class="li-cl"><span>Other Charges:</span><span class="li-cin"><i>{{ cur.symbol }}</i><input v-model.number="charges.other" type="number" step="0.01" /></span></div>
          <div class="li-cl"><span>Extra Charges:</span><span class="li-cin"><i>{{ cur.symbol }}</i><input v-model.number="charges.extra" type="number" step="0.01" /></span></div>
          <div class="li-cl">
            <span class="li-lbl">Tax On Charges
              <button type="button" class="li-edit" title="Modify Tax Rule on Shipping/Charges" @click="editingChargeTax = !editingChargeTax"><span class="material-symbols-outlined">edit</span></button>
              <span v-if="editingChargeTax" class="li-rate"><input v-model.number="charges.taxRate" type="number" min="0" step="0.5" />%</span>
            </span>
            <b tabindex="-1">{{ money(totals.chargeTax) }}</b>
          </div>
          <div class="li-cl"><span>Adjustment (+/-):</span><span class="li-cin"><i>{{ cur.symbol }}</i><input v-model.number="charges.adjustment" type="number" step="0.01" /></span></div>
          <div class="li-grand"><span>Grand Total:</span><b tabindex="-1">{{ money(totals.grand) }}</b></div>
        </div>
      </div>
    </section>
  </div>

  <!-- group delete confirm -->
  <div v-if="confirmGroup" class="qc-backdrop" @click.self="confirmGroup = null">
    <div class="qc-modal li-modal-sm" role="dialog" aria-modal="true">
      <div class="qc-modal-h"><span>Delete group?</span><button type="button" class="qc-x" @click="confirmGroup = null"><span class="material-symbols-outlined">close</span></button></div>
      <div class="li-mb">
        <p>Are you sure you want to delete the group <b>"{{ confirmGroup.name }}"</b>?</p>
        <p class="li-mut">This will remove all associated line item rows and recalculate totals. You can undo right after.</p>
      </div>
      <div class="li-mf">
        <button type="button" class="qc-btn qc-btn--plain" @click="confirmGroup = null">Cancel</button>
        <button type="button" class="li-danger" @click="deleteGroup">Delete Group</button>
      </div>
    </div>
  </div>

  <!-- product picker -->
  <div v-if="picker" class="qc-backdrop" @click.self="picker = null">
    <div class="qc-modal li-modal-md" role="dialog" aria-modal="true">
      <div class="qc-modal-h"><span>{{ picker.mode === 'group' ? 'Select Product Group Master' : 'Select Product' }}</span><button type="button" class="qc-x" @click="picker = null"><span class="material-symbols-outlined">close</span></button></div>
      <div class="li-mb">
        <template v-if="picker.mode === 'group'">
          <p class="li-emptyp">No product group masters are available.</p>
        </template>
        <template v-else>
          <input v-model="picker.q" class="li-search" type="text" placeholder="Search products..." />
          <div class="li-plist">
            <button v-for="p in pickerList" :key="p.name" type="button" class="qc-opp" @click="addProduct(p)">
              <strong>{{ p.name }}</strong><small>{{ money(p.price) }} / {{ p.per }}{{ p.taxable ? '' : ' • Non-taxable' }}</small><span>Add</span>
            </button>
            <p v-if="!pickerList.length" class="li-emptyp">No products match.</p>
          </div>
        </template>
      </div>
    </div>
  </div>

  <!-- discount / tax dropdown, anchored under its pencil -->
  <Teleport to="body">
    <div v-if="pop" class="li-pop" :style="{ top: pop.top + 'px', left: pop.left + 'px' }" role="dialog">
      <template v-if="pop.kind === 'discount'">
        <div class="li-pop-h">Set discount in</div>
        <SearchableSelect :model-value="pop.it.discType" :options="DISC_TYPES" :list-height="224" @update:model-value="(v) => setDiscountType(pop.it, v)" />
        <div class="li-valbox"><input v-model.number="pop.it.discValue" type="number" step="0.1" min="0" aria-label="Discount value" /><span>{{ discValueLabel }}</span></div>
      </template>
      <template v-else>
        <div class="li-pop-h">Select tax</div>
        <SearchableSelect :model-value="pop.it.taxGroup || ''" :options="TAX_SELECT" :list-height="224" @update:model-value="(v) => (pop.it.taxGroup = v || null)" />
        <textarea class="li-pop-box" readonly rows="4" :value="taxText"></textarea>
      </template>
    </div>
  </Teleport>

  <!-- edit product details -->
  <div v-if="productEdit" class="qc-backdrop" @click.self="productEdit = null">
    <div class="qc-modal li-modal-lg" role="dialog" aria-modal="true">
      <div class="qc-modal-h"><div><div>Edit Product Details</div><small class="li-mut">Configure specifications, warranty, and custom line item fields. (Esc to close)</small></div><button type="button" class="qc-x" @click="productEdit = null"><span class="material-symbols-outlined">close</span></button></div>
      <div class="li-mb li-mb--scroll">
        <div class="li-locked">
          <h4><span class="material-symbols-outlined">lock</span>Master Catalog Details (Read Only)</h4>
          <div class="li-g3">
            <div><label>Product Name</label><input :value="productEdit.it.name" readonly /></div>
            <div><label>HSN/SAC Code</label><input value="84714900" readonly /></div>
            <div><label>Default UOM</label><input :value="productEdit.it.uom" readonly /></div>
          </div>
        </div>
        <div class="li-g2">
          <div><label>Product Category</label><input v-model="productEdit.category" /></div>
          <div><label>Part Number (SKU)</label><input v-model="productEdit.sku" /></div>
        </div>
        <div><label>Terms &amp; Warranty Conditions</label><input v-model="productEdit.warranty" /></div>
        <div class="li-g2">
          <div><label>Product Extra 1</label><input v-model="productEdit.extra1" /></div>
          <div><label>Product Extra 2</label><input v-model="productEdit.extra2" /></div>
        </div>
        <div><label>Custom Scope of Work / Notes</label><textarea v-model="productEdit.notes" rows="3"></textarea></div>
      </div>
      <div class="li-mf">
        <button type="button" class="qc-btn qc-btn--plain" @click="productEdit = null">Cancel</button>
        <button type="button" class="qc-btn qc-btn--solid" @click="applyProductEdit">Apply Changes</button>
      </div>
    </div>
  </div>

  <!-- price book -->
  <div v-if="priceBookOpen" class="qc-backdrop" @click.self="priceBookOpen = false">
    <div class="qc-modal li-modal-md" role="dialog" aria-modal="true">
      <div class="qc-modal-h"><div><div>Select Price Book</div><small class="li-mut">{{ priceBookRow ? 'Pick a price book for this line item only' : 'Pick an active price book to apply to all line items by default' }}</small></div><button type="button" class="qc-x" @click="priceBookOpen = false"><span class="material-symbols-outlined">close</span></button></div>
      <div class="li-mb li-plist">
        <div v-for="pb in PRICE_BOOKS" :key="pb.id" :class="['li-pbrow', { 'li-pbrow--off': !pb.active }]">
          <div>
            <b>{{ pb.name }}</b>
            <span :class="['li-state', pb.active ? 'li-state--on' : 'li-state--off']">{{ pb.active ? 'Active' : 'Archived' }}</span>
            <small>Code: {{ pb.code }}{{ pb.meta ? ' | ' + pb.meta : '' }}</small>
          </div>
          <button type="button" class="li-pick" :disabled="!pb.active" @click="pickPriceBook(pb)">{{ pb.active ? 'Select' : 'Archived' }}</button>
        </div>
      </div>
      <div class="li-mf">
        <button v-if="priceBookRow && priceBookRow.priceBook" type="button" class="qc-btn qc-btn--plain" @click="clearRowPriceBook">Use global price book</button>
        <button type="button" class="qc-btn qc-btn--plain" @click="priceBookOpen = false">Close</button>
      </div>
    </div>
  </div>

  <!-- undo toast -->
  <div v-if="toast" class="li-toast" role="status">
    <span class="material-symbols-outlined">warning</span>
    <span>{{ toast.message }}</span>
    <button type="button" class="li-toast-undo" @click="undoToast">Undo</button>
    <button type="button" class="li-toast-x" aria-label="Dismiss" @click="closeToast">×</button>
  </div>
</template>
