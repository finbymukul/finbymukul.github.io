/* File details open in a dialog; a link such as resources.html#loan-schedule opens one directly. */
(function () {
  const { $, $$ } = Fin, data = JSON.parse($("#res-data").textContent), byId = Object.fromEntries(data.map((d) => [d.id, d])), dlg = $("#peek");
  const el = (t, text, cls) => { const n = document.createElement(t); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  function show(id) {
    const r = byId[id]; if (!r) return;
    const d = el("div"); d.append(el("h2", r.title), el("p", r.description));
    if (r.inside.length) { const u = el("ul"); r.inside.forEach((i) => u.append(el("li", i))); d.append(el("h3", "What’s inside"), u); }
    if (r.ready) { const a = el("a", `Download ${r.format}, ${r.size}`, "btn"); a.href = "assets/downloads/" + r.file; a.download = ""; d.append(a, el("p", "For learning. Updated " + r.updated_label + ".", "fine")); }
    else d.append(el("p", "This file isn’t here yet.", "fine"));
    $("div", dlg).replaceChildren(d); if (!dlg.open) Fin.openDialog(dlg); history.replaceState(null, "", "#" + id);
  }
  $$("[data-open]").forEach((b) => b.addEventListener("click", () => show(b.dataset.open)));
  dlg.addEventListener("close", () => history.replaceState(null, "", location.pathname));
  addEventListener("hashchange", () => show(location.hash.slice(1)));
  Fin.finder("file"); show(location.hash.slice(1));
})();
