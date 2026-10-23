import DATA from '../data/scorecardData.json'

// State and lookups shared by the Scorecard list page and the Create/Edit page, so a scorecard
// made or changed on the form page is still there when the list page mounts again.
/* Real data captured from the CRM via REA/CDP (read-only GETs): 71 modules with their dropdown fields,
   value lists, currency fields, the 27-colour palette, and the saved colours of the 20 existing scorecards. */
export { DATA }
export const MOD = Object.fromEntries(DATA.mods.map(m => [m.v, m]));
export const PAL = DATA.pal.map(([name, bg, ink]) => ({ name, bg, ink }));
export const PALMAP = Object.fromEntries(PAL.map(p => [p.name, p]));
export const RANDOM_POOL = PAL.map(p => p.name).filter(n => n !== "black" && n !== "white");   // same 25 colours the live page picks defaults from
export const FALLBACK = "indigogrey";   // the live page's own fallback for a value with no saved colour

/* list-page labels (Account→Company, Lead→Enquiry, Note→Attachment confirmed on the live page; the rest humanised) */
const LABELS = { Account:"Company", Lead:"Enquiry", Note:"Attachment", InwardOutward:"Inward / Outward", PaymentDetail:"Payment Detail", ProductMaster:"Product Master" };
/* [module, raw field, raw currency, isDefault, fallback field label, fallback amount label] — from GET data-table */
const RAW = [
  ["Account","account_status","tally_debit_receivable_closing_balance",1],
  ["Call","call_status","",1],
  ["Campaign","status","",1],
  ["Contact","customer_type","currency_field_c",0],
  ["Contact","hierarchy","",1],
  ["Contract","status","",1],
  ["InwardOutward","inward_outward_status","",1,"Inward / Outward Status",""],
  ["Lead","next_followup_type","currency_field_c",1],
  ["Note","document_type","",1],
  ["Opportunity","sales_stage","amount",1],
  ["PaymentDetail","payment_method","pending_payment",1],
  ["Product","product_status","",1],
  ["ProductMaster","status","unit_price",1],
  ["Project","status","annual_revenue",1,"Status","Annual Revenue"],
  ["Quotation","quotation_stage","grand_total",1],
  ["Rma","rma_status","",1],
  ["Task","status","",1],
  ["Ticket","status","",1],
  ["Ticket","status","",1],
  ["User","status","",1],
  ["Whatsapp","status","",1]
];
export const fieldMeta = (rm, fn) => (MOD[rm]?.f || []).find(f => f[1] === fn);
const fieldLabel = (rm, fn, fb) => fieldMeta(rm, fn)?.[0] || fb || fn;
export const curLabel = (rm, ck, fb) => ck ? ((MOD[rm]?.c || []).find(c => c[0] === ck)?.[1] || fb || ck) : "";
const savedColors = (rm, fn) => {
  const arr = DATA.saved[rm + "|" + fn]; if (!arr) return {};
  return Object.fromEntries(arr.map(e => [e.field_name || "", PALMAP[e.color_value] ? e.color_value : FALLBACK]));
};
let nextId = 1;
export const mkRec = (rm, fn, ck, def, ffb, afb, colors) => ({
  id: nextId++, rm, fn, ck, def: !!def,
  mod: LABELS[rm] || rm.replace(/([a-z])([A-Z])/g, "$1 $2"),   // singular list-page style; the form's module picker keeps the Create page's plural labels
  field: fieldLabel(rm, fn, ffb), amt: curLabel(rm, ck, afb),
  colors: colors || savedColors(rm, fn)
});

export const store = {
  data: RAW.map(r => mkRec(r[0], r[1], r[2], r[3], r[4], r[5])),   // always mutated in place so list-page aliases stay valid
  pending: null   // { msg, undo, focusId } — the form page leaves this for the list page to show as a toast
};
