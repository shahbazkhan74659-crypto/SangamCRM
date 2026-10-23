import DATA from '../data/scorecardData.json'

// State and lookups shared by the Scorecard list page and the Create/Edit page, so a scorecard
// made or changed on the form page is still there when the list page mounts again.
/* Real data captured from the CRM via REA/CDP (read-only GETs): 71 modules with their dropdown fields,
   value lists, currency fields, the 27-colour palette, and the saved colours of the 20 existing scorecards. */
export { DATA }
export const MOD = Object.fromEntries(DATA.mods.map(m => [m.v, m]));
/* Four-colour palette (red / blue / green / orange). Other captured colours are not offered. */
const KEEP = ["red", "lightblue", "green", "amber"];
export const PAL = DATA.pal.filter(([name]) => KEEP.includes(name)).map(([name, bg, ink]) => ({ name, bg, ink }));
export const PALMAP = Object.fromEntries(PAL.map(p => [p.name, p]));
export const FALLBACK = "lightblue";   // anything with no saved colour

/* Default colour by meaning: negative -> red, danger/warning -> orange, positive/safe -> green, else random.
   Negatives are tested first so "Inactive", "Unpaid" and "Not met" don't match their positive stems. */
const NEGATIVE = /\b(no|not|lost|close[d]? lost|rejected?|declined?|cancel(?:l?ed)?|failed?|failure|inactive|expired|terminated|blocked|suspended|dead|junk|spam|disqualified|unqualified|unpaid|incomplete|not (?:met|approved|interested|started|qualified)|negative|bad|denied|refused|dropped|defaulted?|breach(?:ed)?|abandoned|disconnected)\b/i;
const DANGER = /\b(overdue|critical|urgent|escalated?|high|risk|at risk|warning|delayed?|pending|on hold|hold|waiting|expiring|partial(?:ly)?|blocked|stuck|dispute[d]?|unassigned|follow ?up)\b/i;
const POSITIVE = /\b(yes|won|close[d]? won|active|completed?|done|success(?:ful)?|approved|accepted|paid|resolved|delivered|verified|qualified|converted|confirmed|met|closed|signed|live|available|ok)\b/i;
/* Shuffled bag over the four colours: no repeats until all four are used. */
export const makePicker = () => {
  let bag = [];
  return () => {
    if (!bag.length) bag = PAL.map(p => p.name).sort(() => Math.random() - .5);
    return bag.pop();
  };
};
export const colorFor = (v, pick) => {
  const t = String(v || "").replace(/[_-]+/g, " ").trim();
  if (!t) return pick ? pick() : FALLBACK;
  if (NEGATIVE.test(t)) return "red";
  if (DANGER.test(t)) return "amber";
  if (POSITIVE.test(t)) return "green";
  return pick ? pick() : FALLBACK;   // neutral values get a random palette colour
};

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
  const pick = makePicker();
  return Object.fromEntries(arr.map(e => [e.field_name || "", colorFor(e.field_name, pick)]));   // re-derived: the captured colours are outside the four-colour palette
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
