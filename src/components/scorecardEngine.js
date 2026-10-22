import DATA from '../data/scorecardData.json'

// Imperative controller for the Scorecard page: binds to the markup rendered by
// ScorecardConfig.jsx under `root` and returns a cleanup for window listeners.
export function initScorecard(root) {
  /* Real data captured from the CRM via REA/CDP (read-only GETs): 71 modules with their dropdown fields,
     value lists, currency fields, the 27-colour palette, and the saved colours of the 20 existing scorecards. */
  const MOD = Object.fromEntries(DATA.mods.map(m => [m.v, m]));
  const PAL = DATA.pal.map(([name, bg, ink]) => ({ name, bg, ink }));
  const PALMAP = Object.fromEntries(PAL.map(p => [p.name, p]));
  const RANDOM_POOL = PAL.map(p => p.name).filter(n => n !== "black" && n !== "white");   // same 25 colours the live page picks defaults from
  const FALLBACK = "indigogrey";   // the live page's own fallback for a value with no saved colour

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
  const fieldMeta = (rm, fn) => (MOD[rm]?.f || []).find(f => f[1] === fn);
  const fieldLabel = (rm, fn, fb) => fieldMeta(rm, fn)?.[0] || fb || fn;
  const curLabel = (rm, ck, fb) => ck ? ((MOD[rm]?.c || []).find(c => c[0] === ck)?.[1] || fb || ck) : "";
  const savedColors = (rm, fn) => {
    const arr = DATA.saved[rm + "|" + fn]; if (!arr) return {};
    return Object.fromEntries(arr.map(e => [e.field_name || "", PALMAP[e.color_value] ? e.color_value : FALLBACK]));
  };
  let nextId = 1;
  const mkRec = (rm, fn, ck, def, ffb, afb, colors) => ({
    id: nextId++, rm, fn, ck, def: !!def,
    mod: LABELS[rm] || rm.replace(/([a-z])([A-Z])/g, "$1 $2"),   // singular list-page style; the dialog's module picker keeps the Create page's plural labels
    field: fieldLabel(rm, fn, ffb), amt: curLabel(rm, ck, afb),
    colors: colors || savedColors(rm, fn)
  });
  let data = RAW.map(r => mkRec(r[0], r[1], r[2], r[3], r[4], r[5]));

  const state = { key:"mod", dir:1, page:1, len:10, q:"" };
  const $ = s => root.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const TRASH = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 3h6l1 2h5v2H3V5h5zM5 9h14l-1 12H6z"/></svg>';

  function view() {
    const q = state.q.trim().toLowerCase();
    let rows = data.filter(r => !q || (r.mod+" "+r.field+" "+r.amt).toLowerCase().includes(q));
    const k = state.key;
    rows.sort((a,b) => {
      let x = k==="def" ? (a.def?0:1) : a[k].toLowerCase(), y = k==="def" ? (b.def?0:1) : b[k].toLowerCase();
      if (x<y) return -state.dir; if (x>y) return state.dir;
      return a.mod.localeCompare(b.mod) || a.field.localeCompare(b.field) || a.id-b.id;
    });
    return rows;
  }

  function render() {
    const rows = view(), total = rows.length;
    const pages = Math.max(1, Math.ceil(total/state.len));
    state.page = Math.min(state.page, pages);
    const start = (state.page-1)*state.len, slice = rows.slice(start, start+state.len);
    const byMod = state.key==="mod";
    const tbody = $("#rows");
    if (!slice.length) {
      tbody.innerHTML = '<tr class="empty"><td colspan="5">No matching scorecards</td></tr>';
    } else {
      tbody.innerHTML = slice.map((r,i) => {
        const prev = slice[i-1];
        const same = byMod && prev && prev.mod===r.mod;   // blank the repeat only while grouped by module
        const newMod = byMod && prev && prev.mod!==r.mod;
        return `<tr class="${newMod?"newmod":""}" data-id="${r.id}">
          <td class="mod ${same?"rep":""}" ${same?'aria-hidden="true"':""}>${esc(r.mod)}</td>
          <td class="field"><a href="#" data-act="edit" title="Edit scorecard colours">${esc(r.field)}</a></td>
          <td class="amt ${r.amt?"":"none"}">${r.amt?esc(r.amt):"—"}</td>
          <td class="def">${r.def
            ? '<span class="badge-default">Default</span>'
            : `<button class="btn-make" data-act="make" aria-label="Make ${esc(r.field)} the default for ${esc(r.mod)}">Make default</button>`}</td>
          <td class="act"><button class="btn-del" data-act="del" ${r.def?'disabled title="Make another scorecard the default first"':'title="Delete"'} aria-label="${r.def?"Cannot delete the default scorecard":"Delete "+esc(r.field)}">${TRASH}</button></td>
        </tr>`;
      }).join("");
    }
    $("#info").textContent = total
      ? `Showing ${start+1} to ${start+slice.length} of ${total} entries` + (state.q ? ` (filtered from ${data.length} total entries)` : "")
      : "Showing 0 entries";
    let h = `<button data-p="prev" ${state.page===1?"disabled":""}>Previous</button>`;
    for (let p=1;total && p<=pages;p++) {
      h += `<button data-p="${p}" class="pg ${p===state.page?"cur":""}" aria-label="Page ${p}" ${p===state.page?'aria-current="page"':""}>${p}</button>`;
    }
    h += `<button data-p="next" ${state.page===pages?"disabled":""}>Next</button>`;
    $("#pager").innerHTML = h;
    root.querySelectorAll("thead th.sortable").forEach(th => {
      const on = th.dataset.k===state.key;
      th.classList.toggle("on", on);
      th.setAttribute("aria-sort", on ? (state.dir===1?"ascending":"descending") : "none");
      th.querySelector(".arr").textContent = on ? (state.dir===1?"▲":"▼") : "▲▼";
    });
  }

  /* ---- undo toast ---- */
  let undoFn = null, tTimer = null;
  function toast(msg, undo) {
    $("#toastMsg").textContent = msg; undoFn = undo;
    $("#undo").style.display = undo ? "" : "none";
    $("#toast").classList.add("show");
    clearTimeout(tTimer); tTimer = setTimeout(()=>{ $("#toast").classList.remove("show"); undoFn=null; }, 6000);
  }
  $("#undo").addEventListener("click", () => { if (undoFn) undoFn(); $("#toast").classList.remove("show"); undoFn=null; render(); });

  /* ---- table actions (client-side stand-ins for POST set-default / delete) ---- */
  $("#rows").addEventListener("click", e => {
    const el = e.target.closest("[data-act]"); if (!el || el.disabled) return;
    const id = +el.closest("tr").dataset.id, rec = data.find(r=>r.id===id);
    if (el.dataset.act==="edit") { e.preventDefault(); openDialog("edit", rec); }
    else if (el.dataset.act==="make") {
      const before = data.map(r=>[r.id,r.def]);
      data.forEach(r => { if (r.mod===rec.mod) r.def = (r.id===id); });   // one default per module
      render();
      toast(`${rec.field} is now the default for ${rec.mod}`, () => before.forEach(([i,d]) => data.find(r=>r.id===i).def = d));
    } else {
      const idx = data.findIndex(r=>r.id===id), copy = data[idx];
      data.splice(idx,1); render();
      toast(`Deleted ${copy.field} (${copy.mod})`, () => data.splice(idx,0,copy));
    }
  });
  root.querySelectorAll("thead th.sortable").forEach(th => th.addEventListener("click", () => {
    const k = th.dataset.k;
    if (state.key===k) state.dir *= -1; else { state.key=k; state.dir=1; }
    state.page = 1; render();
  }));
  $("#pager").addEventListener("click", e => {
    const b = e.target.closest("button[data-p]"); if (!b || b.disabled) return;
    const p = b.dataset.p;
    state.page = p==="prev" ? state.page-1 : p==="next" ? state.page+1 : +p; render();
  });
  $("#len").addEventListener("change", e => { state.len = +e.target.value; state.page = 1; render(); });
  $("#q").addEventListener("input", e => { state.q = e.target.value; state.page = 1; render(); });

  /* =====================  Create / Edit dialog  ===================== */
  /* Searchable select: replaces the live page's custom-searchable-select. */
  let comboSeq = 0;
  function Combo(root, placeholder, onChange) {
    const id = "cb" + (++comboSeq);
    root.classList.add("combo");
    root.innerHTML = `<input type="text" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="${id}" autocomplete="off" placeholder="${esc(placeholder)}"><span class="caret" aria-hidden="true">▾</span><ul id="${id}" role="listbox" hidden></ul>`;
    const input = root.querySelector("input"), list = root.querySelector("ul");
    let options = [], value = "", active = -1, shown = [];
    const labelOf = v => options.find(o => o.v === v)?.l || "";
    function draw(filter) {
      const f = (filter||"").toLowerCase();
      shown = options.filter(o => !f || o.l.toLowerCase().includes(f));
      list.innerHTML = shown.length ? shown.map((o,i) =>
        `<li role="option" id="${id}-${i}" data-i="${i}" aria-selected="${o.v===value}" ${o.disabled?'aria-disabled="true"':""}>${esc(o.l)}${o.hint?`<small>${esc(o.hint)}</small>`:""}</li>`).join("")
        : '<li class="none" role="presentation">No matches</li>';
      active = shown.findIndex(o => !o.disabled && o.v===value); if (active<0) active = shown.findIndex(o => !o.disabled);
      mark();
    }
    function mark() {
      list.querySelectorAll("li[role=option]").forEach((li,i) => li.classList.toggle("act", i===active));
      const cur = list.querySelector(".act"); if (cur) { cur.scrollIntoView({block:"nearest"}); input.setAttribute("aria-activedescendant", cur.id); }
    }
    function open() {
      if (input.disabled) return;
      draw(input.dataset.typed ? input.value : "");
      const r = input.getBoundingClientRect();
      list.style.cssText = `left:${r.left}px;top:${r.bottom+2}px;width:${r.width}px;max-height:${Math.max(120, Math.min(260, innerHeight - r.bottom - 16))}px`;
      list.hidden = false; input.setAttribute("aria-expanded","true");
    }
    function close() { list.hidden = true; input.setAttribute("aria-expanded","false"); delete input.dataset.typed; input.value = labelOf(value); }
    function pick(i) {
      const o = shown[i]; if (!o || o.disabled) return;
      value = o.v; close(); onChange && onChange(value);
    }
    input.addEventListener("focus", () => { input.select(); open(); });
    input.addEventListener("input", () => { input.dataset.typed = "1"; open(); });
    input.addEventListener("blur", () => setTimeout(close, 120));
    input.addEventListener("keydown", e => {
      if (e.key==="ArrowDown"||e.key==="ArrowUp") {
        e.preventDefault(); if (list.hidden) open();
        const dir = e.key==="ArrowDown"?1:-1; let i = active;
        do { i += dir; } while (i>=0 && i<shown.length && shown[i].disabled);
        if (i>=0 && i<shown.length) { active = i; mark(); }
      } else if (e.key==="Enter") { if (!list.hidden) { e.preventDefault(); pick(active); } }
      else if (e.key==="Escape") { if (!list.hidden) { e.stopPropagation(); e.preventDefault(); close(); } }
    });
    list.addEventListener("mousedown", e => { e.preventDefault(); const li = e.target.closest("li[data-i]"); if (li) pick(+li.dataset.i); });
    return {
      setOptions(o) { options = o; if (!options.some(x => x.v===value)) value = ""; input.value = labelOf(value); },
      set(v, silent) { value = v; input.value = labelOf(v); if (!silent && onChange) onChange(v); },
      get value() { return value; },
      disable(b) { input.disabled = b; root.classList.toggle("locked", b); },
      focus() { input.focus(); }
    };
  }

  const dlg = $("#scDialog");
  const D = { mode:"create", rec:null, rm:"", fn:"", ck:"", colors:{}, initial:{}, values:[], sel:new Set(), last:-1 };
  const cbMod = Combo($("#cbMod"), "Select a module", v => { D.rm = v; D.fn = ""; D.ck = ""; fillFields(); fillCurrency(); setValues(); if (v) cbField.focus(); });   // picking a module jumps straight into the field list
  const cbField = Combo($("#cbField"), "Select a field", v => { D.fn = v; setValues(); });
  const cbCur = Combo($("#cbCur"), "None", v => { D.ck = v; });

  /* palette */
  $("#palette").innerHTML = PAL.map(p => `<button type="button" class="sw" data-c="${p.name}" style="--c:${p.bg}" title="${esc(p.name)}" aria-label="Colour ${esc(p.name)}"></button>`).join("");

  const listLen = f => { const n = (DATA.lists[f[2]]||[]).length; return n ? n + " values" : ""; };
  function fillFields() {
    const used = new Set(data.filter(r => r.rm===D.rm && r!==D.rec).map(r => r.fn));
    const fs = (MOD[D.rm]?.f || []).map(f => ({ v:f[1], l:f[0], disabled:used.has(f[1]), hint: used.has(f[1]) ? "Already has a scorecard" : listLen(f) }));
    cbField.setOptions(fs); cbField.disable(D.mode==="edit" || !D.rm);
    cbField.set(D.fn, true);
  }
  function fillCurrency() {
    cbCur.setOptions([{v:"",l:"None"}, ...(MOD[D.rm]?.c || []).map(c => ({v:c[0], l:c[1]}))]);
    cbCur.disable(!D.rm); cbCur.set(D.ck, true);
  }
  function listFor(rm, fn) {
    const m = fieldMeta(rm, fn); return m ? (DATA.lists[m[2]] || []).map(x => x[1]) : null;
  }
  function setValues() {
    const known = listFor(D.rm, D.fn);
    const saved = D.rec ? Object.keys(D.rec.colors).filter(k => k!=="") : [];
    const vals = D.fn ? (known || saved) : [];
    D.values = D.fn ? ["", ...vals] : [];   // "" = the empty option, listed first as on the live page
    if (D.mode==="create") D.colors = {};   // a new field starts from fresh defaults, not the previous field's colours
    let bag = [];
    D.values.forEach(v => {
      if (D.colors[v]) return;   // keep saved colours; only fill the gaps
      if (!bag.length) bag = [...RANDOM_POOL].sort(() => Math.random() - .5);   // no repeats until all 25 are used
      D.colors[v] = bag.pop();
    });
    D.initial = { ...D.colors };   // what "Reset colours" restores
    D.sel.clear(); D.last = -1;
    drawValues();
  }
  function drawValues() {
    const has = D.values.length > 0;
    $("#colorsEmpty").hidden = has;
    $("#colorsBox").hidden = !has;
    $("#valCount").textContent = D.values.length ? `${D.values.length - 1} values + empty` : "";
    $("#chips").innerHTML = D.values.map((v,i) => {
      const p = PALMAP[D.colors[v] || FALLBACK] || PALMAP[FALLBACK];
      return `<button type="button" class="vchip ${D.sel.has(i)?"sel":""}" data-i="${i}" aria-pressed="${D.sel.has(i)}" style="--c:${p.bg};--t:${p.ink}" title="${esc(v===""?"Empty":v)} — ${esc(D.colors[v]||FALLBACK)}"><i></i><span>${v===""?"<em>Empty</em>":esc(v)}</span></button>`;
    }).join("");
    const n = D.sel.size;
    $("#selInfo").textContent = n ? `${n} selected` : "Select values, then pick a colour";
    $("#selInfo").title = D.multi ? "Shift-click selects a range" : "";
    $("#selMulti").setAttribute("aria-pressed", D.multi);
    $("#selMulti").textContent = D.multi ? "Deselect" : "Select";
    $("#palette").classList.toggle("off", !n);
    $("#palette").querySelectorAll(".sw").forEach(b => b.disabled = !n);
    validate();
  }
  $("#chips").addEventListener("click", e => {
    const b = e.target.closest(".vchip"); if (!b) return;
    const i = +b.dataset.i;
    if (!D.multi) {   // default: one value at a time
      const only = D.sel.size===1 && D.sel.has(i);
      D.sel.clear(); if (!only) D.sel.add(i);
    } else if (e.shiftKey && D.last >= 0) { const [a,z] = [Math.min(i,D.last), Math.max(i,D.last)]; for (let k=a;k<=z;k++) D.sel.add(k); }
    else { D.sel.has(i) ? D.sel.delete(i) : D.sel.add(i); }
    D.last = i; drawValues();
  });
  $("#palette").addEventListener("click", e => {
    const b = e.target.closest(".sw"); if (!b || b.disabled) return;
    D.sel.forEach(i => D.colors[D.values[i]] = b.dataset.c);
    D.sel.clear(); D.last = -1;   // the values deselect once a colour is applied
    drawValues();
  });
  $("#selMulti").addEventListener("click", () => {
    D.multi = !D.multi;
    if (!D.multi && D.sel.size > 1) { const keep = D.sel.has(D.last) ? D.last : [...D.sel][0]; D.sel.clear(); D.sel.add(keep); }
    drawValues();
  });
  $("#resetColors").addEventListener("click", () => {   // back to the colours first assigned (random on create, saved on edit)
    D.colors = { ...D.initial }; D.sel.clear(); D.last = -1; drawValues();
  });

  function validate() {
    const ok = !!(D.rm && D.fn);
    $("#dlgSave").disabled = !ok;
    $("#dlgHint").textContent = ok ? "" : "Choose a module and a field to continue";
  }

  function openDialog(mode, rec) {
    D.mode = mode; D.rec = rec || null; D.multi = false;
    D.rm = rec ? rec.rm : ""; D.fn = rec ? rec.fn : ""; D.ck = rec ? rec.ck : "";
    D.colors = rec ? { ...rec.colors } : {};
    $("#dlgTitle").textContent = mode==="edit" ? "Edit scorecard" : "Create scorecard";
    $("#dlgSub").textContent = mode==="edit" ? "Module and field can't be changed. Change colours or the amount field." : "Scorecard colour configuration";
    cbMod.setOptions(DATA.mods.map(m => ({ v:m.v, l:m.l })));
    if (mode==="edit" && !MOD[D.rm]) cbMod.setOptions([{ v:D.rm, l:rec.mod }]);
    cbMod.set(D.rm, true); cbMod.disable(mode==="edit");
    fillFields();
    if (mode==="edit" && !fieldMeta(D.rm, D.fn)) { cbField.setOptions([{ v:D.fn, l:rec.field }]); cbField.set(D.fn, true); }
    fillCurrency();
    if (mode==="edit" && D.ck && !(MOD[D.rm]?.c||[]).some(c => c[0]===D.ck)) { cbCur.setOptions([{ v:"", l:"None" }, { v:D.ck, l:rec.amt }]); cbCur.set(D.ck, true); }
    setValues();
    $("#dlgBody").scrollTop = 0;
    dlg.showModal();
    if (mode==="create") cbMod.focus();
  }
  $("#btnCreate").addEventListener("click", () => openDialog("create"));
  $("#dlgCancel").addEventListener("click", () => dlg.close());
  $("#dlgX").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });   // backdrop click

  $("#dlgForm").addEventListener("submit", e => {
    e.preventDefault();
    if (!(D.rm && D.fn)) return;
    const colors = {}; D.values.forEach(v => colors[v] = D.colors[v] || FALLBACK);
    if (D.mode==="edit") {
      const r = D.rec, old = { ck:r.ck, amt:r.amt, colors:r.colors };
      r.ck = D.ck; r.amt = curLabel(r.rm, D.ck, r.amt); r.colors = colors;
      dlg.close(); render();
      toast(`Updated ${r.field} (${r.mod})`, () => Object.assign(r, old));
    } else {
      const first = !data.some(r => r.rm===D.rm);   // first scorecard for a module becomes its default
      const rec = mkRec(D.rm, D.fn, D.ck, first, "", "", colors);
      data.push(rec); dlg.close();
      state.q = ""; $("#q").value = ""; state.key = "mod"; state.dir = 1;
      state.page = Math.floor(view().findIndex(r => r.id===rec.id) / state.len) + 1;
      render();
      $("#rows tr[data-id='"+rec.id+"']")?.scrollIntoView({block:"nearest"});
      toast(`Created ${rec.field} (${rec.mod})`, () => { data = data.filter(r => r.id!==rec.id); });
    }
  });
  const onResize = () => root.querySelectorAll(".combo ul").forEach(u => u.hidden = true);
  window.addEventListener("resize", onResize);

  render();

  return () => window.removeEventListener("resize", onResize);
}
