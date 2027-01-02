/* Shared behaviour: menu, dialogs, reveals, number formatting, reading progress. */
(function () {
  const $ = (s, c) => (c || document).querySelector(s), $$ = (s, c) => [...(c || document).querySelectorAll(s)];
  const html = document.documentElement;
  const calm = { get matches() { return html.classList.contains("calm"); } };
  const nf = (d) => new Intl.NumberFormat("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });
  const sign = (n, s) => (n < 0 ? "−" : "") + s;
  const num = (n, d = 0) => sign(n, nf(d).format(Math.abs(n)));
  const rupee = (n, d = 0) => sign(n, "₹" + nf(d).format(Math.abs(n)));
  const words = (n) => {
    const a = Math.abs(n);
    if (a >= 1e7) return sign(n, "₹" + nf(2).format(a / 1e7) + " crore");
    if (a >= 1e5) return sign(n, "₹" + nf(2).format(a / 1e5) + " lakh");
    return rupee(n);
  };
  window.Fin = { $, $$, calm, num, rupee, words };
  Fin.opened = new Promise((r) => { Fin.open = r; }); // resolves when the opening animation ends
  if (!$("#intro")) Fin.open();
  // Links inside the site skip the opening animation; opening or reloading the site plays it.
  document.addEventListener("click", (e) => { const a = e.target.closest("a[href]"); if (a && a.hash && a.pathname.replace("index.html", "") === location.pathname.replace("index.html", "")) { const m = a.closest("dialog"); if (m) m.close(); } else if (a && a.origin === location.origin && !a.target) try { sessionStorage.setItem("fin-inside", "1"); } catch (x) { /* private mode */ } });

  // Email buttons. A phone opens its own email app. A computer often has none, so Gmail opens in a new tab with the
  // same message filled in, and a small note offers the other ways.
  Fin.mail = (to, subject, body) => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\r?\n/g, "\r\n"))}`;
  let note = null, timer = 0;
  const hush = () => { clearTimeout(timer); if (note) note.hidden = true; };
  const later = () => { clearTimeout(timer); timer = setTimeout(() => { if (note && !note.matches(":hover,:focus-within")) hush(); else later(); }, 15000); };
  const tell = (link, to, opened) => {
    if (!note) { note = document.createElement("div"); note.className = "mail-note"; note.innerHTML = '<p role="status"></p><a class="txt" data-app>Use my email app</a><button type="button" class="txt" data-addr>Copy the address</button><button type="button" class="mail-x" aria-label="Close">×</button>'; document.body.append(note); $(".mail-x", note).addEventListener("click", hush); }
    note.hidden = false; const p = $("p", note);
    p.textContent = opened ? "Gmail opened in a new tab." : "Your browser blocked the new tab.";
    $("[data-app]", note).href = link;
    $("[data-addr]", note).onclick = async () => { try { await navigator.clipboard.writeText(to); p.textContent = "Address copied."; } catch (e) { p.textContent = to; } };
    later();
  };
  Fin.write = (link) => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) { location.href = link; return; }
    const [to, rest = ""] = link.slice(7).split("?"), q = {};
    rest.split("&").forEach((x) => { const i = x.indexOf("="); if (i > 0) q[x.slice(0, i)] = decodeURIComponent(x.slice(i + 1)).replace(/\r\n/g, "\n"); });
    const tab = window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(q.subject || "")}&body=${encodeURIComponent(q.body || "")}`, "_blank");
    if (tab) tab.opener = null;
    tell(link, to, !!tab);
  };
  document.addEventListener("visibilitychange", () => { if (!document.hidden && note && !note.hidden) later(); });
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="mailto:"]'); if (!a || a.hasAttribute("data-app") || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); const d = a.closest("dialog"); if (d) d.close(); Fin.write(a.href);
  });

  // Dialogs: the browser handles focus and Escape; we add the close buttons and backdrop.
  Fin.openDialog = (d) => { d.showModal(); document.documentElement.style.overflow = "hidden"; };
  $$("dialog").forEach((d) => {
    const shut = () => {
      if (calm.matches || !d.classList.contains("menu")) return d.close();
      d.classList.add("shut");
      setTimeout(() => { d.classList.remove("shut"); d.close(); }, 190);
    };
    $$("[data-close]", d).forEach((b) => b.addEventListener("click", shut));
    d.addEventListener("click", (e) => { if (e.target === d && !d.classList.contains("menu")) d.close(); });
    d.addEventListener("close", () => { document.documentElement.style.overflow = ""; });
  });
  // Home: the menu bar turns white once the moving picture has scrolled away from under it.
  if (html.contains($(".p-home"))) { const st = $("#stage"), top = () => html.classList.toggle("scrolled", scrollY > st.offsetHeight - 80); addEventListener("scroll", top, { passive: true }); top(); }

  const menu = $("#menu"), mb = $(".head .menu-btn");
  mb.addEventListener("click", () => Fin.openDialog(menu));
  matchMedia("(min-width: 1061px)").addEventListener("change", (e) => { if (e.matches && menu.open) menu.close(); });
  addEventListener("pagehide", () => { if (menu.open) menu.close(); });

  // Blocks further down the page rise in once as they arrive.
  if (!calm.matches && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add("in"); setTimeout(() => { e.target.removeAttribute("data-rise"); e.target.classList.remove("in"); }, 900); }), { rootMargin: "0px 0px -6% 0px" });
    $$(".posts > li, .files > li, .prose .fig, .prose .formula, .prose .table, .more a, .how-in > *").forEach((el) => { if (el.getBoundingClientRect().top > innerHeight) { el.setAttribute("data-rise", ""); io.observe(el); } });
  }

  // Search + category filter, shared by Resources, Blog and the dictionary.
  Fin.finder = (noun, onChange, sel = "#index > li") => {
    const q = $("#q"), items = $$(sel), count = $("#count"), none = $("#none"), list = $("#index");
    const plain = (s) => s.toLowerCase().replace(/['’]/g, ""), text = new Map(items.map((li) => [li, plain(li.dataset.text)]));
    // A search matches the start of a word, so "EMI" does not find "premium".
    const has = (s, t) => { for (let i = s.indexOf(t); i >= 0; i = s.indexOf(t, i + 1)) if (!i || !/[a-z0-9]/.test(s[i - 1])) return true; return false; };
    const run = () => {
      const terms = plain(q.value).trim().split(/\s+/).filter(Boolean), cat = $("input[name=cat]:checked").value;
      const shown = items.filter((li) => {
        const ok = (cat === "All" || li.dataset.cat === cat) && terms.every((t) => has(text.get(li), t));
        if (ok && li.hidden && !calm.matches) li.animate([{ opacity: 0, transform: "translateY(8px)" }, {}], { duration: 220, easing: "ease-out" });
        li.hidden = !ok; return ok;
      });
      list.hidden = !shown.length; none.hidden = !!shown.length;
      count.textContent = shown.length === items.length ? `${items.length} ${noun}s` : `${shown.length} of ${items.length} ${noun}s`;
      onChange && onChange(shown);
    };
    q.addEventListener("input", run);
    $$("input[name=cat]").forEach((r) => r.addEventListener("change", run));
    $("#clear").addEventListener("click", () => { q.value = ""; $("input[name=cat][value=All]").checked = true; run(); q.focus(); });
    run();
  };

  // Article: reading progress and current section.
  const bar = $(".prog i");
  if (bar) {
    const prose = $(".prose"), heads = $$("h2[id]", prose), links = $$(".toc a");
    let tick = false;
    const draw = () => {
      tick = false;
      const r = prose.getBoundingClientRect();
      bar.style.setProperty("--p", Math.min(1, Math.max(0, (innerHeight * .4 - r.top) / (r.height - innerHeight * .3))).toFixed(3));
      let cur = "";
      heads.forEach((h) => { if (h.getBoundingClientRect().top < innerHeight * .35) cur = h.id; });
      links.forEach((a) => { const on = a.hash === "#" + cur; a.classList.toggle("now", on); on ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"); });
    };
    addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(draw); } }, { passive: true });
    draw();
  }
})();
