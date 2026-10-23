import { store } from './scorecardStore'

// Imperative controller for the Scorecard list page: binds to the markup rendered by
// ScorecardConfig.vue under `root` and returns a cleanup. Create/Edit live on their own page
// (ScorecardForm.vue); `nav.edit(id)` opens it, and the form hands back a toast via `store.pending`.
export function initScorecard(root, nav) {
  const data = store.data;   // shared with the form page; only ever mutated in place

  const state = { key:"mod", dir:1, page:1, len:10, q:"" };
  const $ = s => root.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const TRASH = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>';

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
            : `<label class="def-radio"><input type="radio" class="set-default" name="def-${esc(r.rm)}" data-act="make" aria-label="Make ${esc(r.field)} the default for ${esc(r.mod)}"><span class="set-default-text">Set as Default</span></label>`}</td>
          <td class="act">${r.def ? "" : `<button class="btn-del" data-act="del" title="Delete" aria-label="Delete ${esc(r.field)}">${TRASH}</button>`}</td>
        </tr>`;
      }).join("");
    }
    $("#info").innerHTML = total
      ? `Showing <b>${start+1}</b> to <b>${start+slice.length}</b> of <b>${total}</b> entries` + (state.q ? ` (filtered from ${data.length} total entries)` : "")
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
      th.querySelector(".arr").textContent = on ? (state.dir===1?"⌃":"⌄") : "⇅";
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
    if (el.dataset.act==="edit") { e.preventDefault(); nav.edit(rec.id); }
    else if (el.dataset.act==="make") {
      if (rec.def) return;   // radio already on: nothing to change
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
  $("#len").addEventListener("click", e => {   // segmented 10 / 25 / 50 / 100: one click, no dropdown
    const b = e.target.closest("button[data-len]"); if (!b) return;
    state.len = +b.dataset.len; state.page = 1;
    root.querySelectorAll("#len button").forEach(x => { const on = x===b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
    render();
  });
  $("#q").addEventListener("input", e => { state.q = e.target.value; state.page = 1; render(); });

  /* a scorecard just created/updated on the form page: show it, then offer Undo */
  if (store.pending) {
    const p = store.pending; store.pending = null;
    if (p.focusId) {
      state.key = "mod"; state.dir = 1;
      state.page = Math.floor(view().findIndex(r => r.id===p.focusId) / state.len) + 1;
    }
    render();
    if (p.focusId) $("#rows tr[data-id='"+p.focusId+"']")?.scrollIntoView({block:"nearest"});
    toast(p.msg, p.undo);
  } else render();

  return () => clearTimeout(tTimer);
}
