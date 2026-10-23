import { DATA, MOD, PAL, PALMAP, RANDOM_POOL, FALLBACK, fieldMeta, curLabel, mkRec, store } from './scorecardStore'

// Imperative controller for the Scorecard Create/Edit page: binds to the markup rendered by
// ScorecardForm.vue under `root`. `nav.done()` returns to the list, `nav.cancel()` leaves without saving.
export function initScorecardForm(root, { mode, id, nav }) {
  const data = store.data;
  const rec = mode === "edit" ? data.find(r => r.id === id) : null;
  if (mode === "edit" && !rec) { nav.cancel(); return () => {}; }

  const $ = s => root.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

  /* Searchable select: replaces the live page's custom-searchable-select. */
  let comboSeq = 0;
  function Combo(root, placeholder, onChange) {
    const id = "cb" + (++comboSeq);
    root.classList.add("combo");
    root.innerHTML = `<input type="text" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="${id}" autocomplete="off" placeholder="${esc(placeholder)}"><span class="caret" aria-hidden="true">▾</span><ul id="${id}" role="listbox" hidden></ul>`;
    const input = root.querySelector("input"), list = root.querySelector("ul");
    let options = [], value = "", active = -1, shown = [];
    const labelOf = v => options.find(o => o.v === v)?.l || "";
    const sync = () => root.classList.toggle("filled", !!value);   // drives the required-field strip colour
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
      value = o.v; sync(); close(); onChange && onChange(value);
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
      setOptions(o) { options = o; if (!options.some(x => x.v===value)) value = ""; input.value = labelOf(value); sync(); },
      set(v, silent) { value = v; input.value = labelOf(v); sync(); if (!silent && onChange) onChange(v); },
      get value() { return value; },
      disable(b) { input.disabled = b; root.classList.toggle("locked", b); },
      focus() { input.focus(); }
    };
  }

  const D = { rm: rec ? rec.rm : "", fn: rec ? rec.fn : "", ck: rec ? rec.ck : "", colors: rec ? { ...rec.colors } : {}, initial:{}, values:[] };
  const cbMod = Combo($("#cbMod"), "Select a module", v => { D.rm = v; D.fn = ""; D.ck = ""; fillFields(); fillCurrency(); setValues(); if (v) cbField.focus(); });   // picking a module jumps straight into the field list
  const cbField = Combo($("#cbField"), "Select a field", v => { D.fn = v; setValues(); });
  const cbCur = Combo($("#cbCur"), "None", v => { D.ck = v; });

  /* colour popup: one palette shared by every "Select Color" button in the value list */
  const pop = document.createElement("div");
  pop.className = "cpop"; pop.hidden = true; pop.setAttribute("role", "group"); pop.setAttribute("aria-label", "Colour palette");
  pop.innerHTML = PAL.map(p => `<button type="button" class="sw" data-c="${p.name}" style="--c:${p.bg}" title="${esc(p.name)}" aria-label="Colour ${esc(p.name)}"></button>`).join("");
  root.appendChild(pop);
  let popFor = -1;   // index in D.values the popup is editing
  function closePop() { pop.hidden = true; popFor = -1; }
  function openPop(btn, i) {
    popFor = i;
    const cur = D.colors[D.values[i]] || FALLBACK;
    pop.querySelectorAll(".sw").forEach(b => b.setAttribute("aria-pressed", b.dataset.c === cur));
    pop.hidden = false;
    const r = btn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    const left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8));
    const top = r.bottom + 4 + h > innerHeight - 8 ? Math.max(8, r.top - h - 4) : r.bottom + 4;
    pop.style.left = left + "px"; pop.style.top = top + "px";
  }
  pop.addEventListener("click", e => {
    const b = e.target.closest(".sw"); if (!b || popFor < 0) return;
    D.colors[D.values[popFor]] = b.dataset.c;
    closePop(); drawValues();
  });
  const onDocDown = e => { if (!pop.hidden && !pop.contains(e.target) && !e.target.closest(".vpick")) closePop(); };
  const onDocKey = e => { if (e.key === "Escape" && !pop.hidden) { e.stopPropagation(); closePop(); } };
  document.addEventListener("mousedown", onDocDown);
  document.addEventListener("keydown", onDocKey, true);

  function fillFields() {
    const used = new Set(data.filter(r => r.rm===D.rm && r!==rec).map(r => r.fn));
    const fs = (MOD[D.rm]?.f || []).filter(f => !used.has(f[1])).map(f => ({ v:f[1], l:f[0] }));   // fields that already have a scorecard are hidden
    cbField.setOptions(fs); cbField.disable(mode==="edit" || !D.rm);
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
    const saved = rec ? Object.keys(rec.colors).filter(k => k!=="") : [];
    const vals = D.fn ? (known || saved) : [];
    D.values = D.fn ? ["", ...vals] : [];   // "" = the empty option, listed first as on the live page
    if (mode==="create") D.colors = {};   // a new field starts from fresh defaults, not the previous field's colours
    let bag = [];
    D.values.forEach(v => {
      if (D.colors[v]) return;   // keep saved colours; only fill the gaps
      if (!bag.length) bag = [...RANDOM_POOL].sort(() => Math.random() - .5);   // no repeats until all 25 are used
      D.colors[v] = bag.pop();
    });
    D.initial = { ...D.colors };   // what "Reset colours" restores
    closePop();
    drawValues();
  }
  function drawValues() {
    const has = D.values.length > 0;
    $("#colorsEmpty").hidden = has;
    $("#colorsBox").hidden = !has;
    $("#valCount").textContent = D.values.length ? `${D.values.length - 1} values + empty` : "Pending Selection";
    const row = (v, i) => {
      const name = D.colors[v] || FALLBACK, p = PALMAP[name] || PALMAP[FALLBACK], label = v === "" ? "Empty" : esc(v);
      return `<div class="vrow"><span class="vname">${label}</span><div class="vctl"><span class="vsw" style="background:${p.bg}" title="${esc(name)}"></span><button type="button" class="vpick" data-i="${i}" aria-haspopup="true" aria-label="Select colour for ${v === "" ? "Empty" : esc(v)}">Select Color</button></div></div>`;
    };
    const half = Math.ceil(D.values.length / 2);   // fill the left column first, as in the design
    $("#valList").innerHTML =
      `<div class="vcol">${D.values.slice(0, half).map((v, i) => row(v, i)).join("")}</div>` +
      `<div class="vcol">${D.values.slice(half).map((v, i) => row(v, i + half)).join("")}</div>`;
    validate();
  }
  $("#valList").addEventListener("click", e => {
    const b = e.target.closest(".vpick"); if (!b) return;
    const i = +b.dataset.i;
    if (popFor === i && !pop.hidden) closePop(); else openPop(b, i);
  });
  $("#valList").addEventListener("scroll", closePop);

  function validate() {
    const ok = !!(D.rm && D.fn);
    $("#dlgSave").disabled = !ok;
    $("#dlgHint").textContent = ok ? "" : "Choose a module and a field to continue";
  }

  /* ---- initial state ---- */
  $("#formTitle").textContent = mode==="edit" ? "Edit Scorecard Color Configuration" : "Scorecard Color Configuration";
  if (mode==="edit") $("#formSub").textContent = "Module and field can't be changed. Change colours or the currency field.";
  cbMod.setOptions(DATA.mods.map(m => ({ v:m.v, l:m.l })));
  if (rec && !MOD[D.rm]) cbMod.setOptions([{ v:D.rm, l:rec.mod }]);
  cbMod.set(D.rm, true); cbMod.disable(mode==="edit");
  fillFields();
  if (rec && !fieldMeta(D.rm, D.fn)) { cbField.setOptions([{ v:D.fn, l:rec.field }]); cbField.set(D.fn, true); }
  fillCurrency();
  if (rec && D.ck && !(MOD[D.rm]?.c||[]).some(c => c[0]===D.ck)) { cbCur.setOptions([{ v:"", l:"None" }, { v:D.ck, l:rec.amt }]); cbCur.set(D.ck, true); }
  setValues();

  $("#dlgCancel").addEventListener("click", () => nav.cancel());

  $("#scForm").addEventListener("submit", e => {
    e.preventDefault();
    if (!(D.rm && D.fn)) return;
    const colors = {}; D.values.forEach(v => colors[v] = D.colors[v] || FALLBACK);
    if (mode==="edit") {
      const r = rec, old = { ck:r.ck, amt:r.amt, colors:r.colors };
      r.ck = D.ck; r.amt = curLabel(r.rm, D.ck, r.amt); r.colors = colors;
      store.pending = { msg: `Updated ${r.field} (${r.mod})`, undo: () => Object.assign(r, old) };
    } else {
      const first = !data.some(r => r.rm===D.rm);   // first scorecard for a module becomes its default
      const created = mkRec(D.rm, D.fn, D.ck, first, "", "", colors);
      data.push(created);
      store.pending = {
        msg: `Created ${created.field} (${created.mod})`, focusId: created.id,
        undo: () => { const i = data.findIndex(r => r.id===created.id); if (i >= 0) data.splice(i, 1); }
      };
    }
    nav.done();
  });
  const onResize = () => { root.querySelectorAll(".combo ul").forEach(u => u.hidden = true); closePop(); };
  window.addEventListener("resize", onResize);

  return () => {
    window.removeEventListener("resize", onResize);
    document.removeEventListener("mousedown", onDocDown);
    document.removeEventListener("keydown", onDocKey, true);
    pop.remove();
  };
}
