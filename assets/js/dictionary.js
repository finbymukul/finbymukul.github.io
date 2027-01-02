/* Money dictionary: search, topics, letter jumps, and a word picked at random. */
(function () {
  const { $, $$, calm } = Fin, q = $("#q"), groups = $$("#index > section"), letters = $$(".az a"), ask = $("#ask-it");
  const items = $$("#index li");
  const bar = $("#bar"), body = bar.parentNode, name = new Map(items.map((li) => [li, " " + li.dataset.name.replace(/['’]/g, "")]));
  let ready = false;
  Fin.finder("word", () => {
    // Words whose own name matches come first, above words that only mention it.
    const s = q.value.trim().toLowerCase().replace(/['’]/g, ""), rank = (li) => (s && !name.get(li).includes(" " + s) ? 1 : 0);
    items.forEach((li) => { li.style.order = rank(li); });
    groups.forEach((g) => { g.style.order = Math.min(...$$("li:not([hidden])", g).map(rank), 1); });
    if (ready && scrollY > body.offsetTop) scrollTo({ top: body.getBoundingClientRect().top + scrollY - 76, behavior: "instant" });
    ready = true;
    groups.forEach((g) => { g.hidden = !g.querySelector("li:not([hidden])"); });
    letters.forEach((a) => { a.classList.toggle("off", $(a.getAttribute("href")).hidden); });
    const t = q.value.trim(); ask.href = "ask.html" + (t ? "#word=" + encodeURIComponent(t) : "");
  }, "#index li");

  const box = $("#pick"), again = $("#again"), w = $(".t-ask b", box), m = $(".t-say b", box); let last = -1;
  const pop = (el, d) => calm.matches || el.animate([{ opacity: 0, transform: "translateY(14px) scale(.95)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: d, easing: "cubic-bezier(.2,.9,.25,1.15)", fill: "backwards" });
  const pick = () => {
    let i; do i = Math.floor(Math.random() * items.length); while (i === last); last = i;
    w.textContent = $("h3", items[i]).textContent; m.textContent = $(".means", items[i]).textContent; $("#more").href = "#" + items[i].id;
    pop(w.parentNode, 0); pop(m.parentNode, 260);
  };
  box.setAttribute("aria-live", "polite"); again.hidden = false; again.addEventListener("click", pick);

  // Mark the letter being read.
  let tick = false;
  const mark = () => {
    tick = false; let cur = null;
    if (!q.value.trim()) groups.forEach((g, i) => { if (!g.hidden && g.getBoundingClientRect().top < bar.getBoundingClientRect().bottom + 40) cur = i; });
    letters.forEach((a, i) => { const on = i === cur; if (on && !a.classList.contains("now")) { const n = a.parentNode; n.scrollTo({ left: a.offsetLeft - n.offsetLeft - n.clientWidth / 2 + 20 }); } a.classList.toggle("now", on); });
  };
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(mark); } }, { passive: true });
  // A "see also" word may be hidden by a search or a topic, so show everything first.
  $("#index").addEventListener("click", (e) => { const a = e.target.closest(".see a"), to = a && document.getElementById(a.hash.slice(1)); if (to && to.hidden) { $("#clear").click(); q.blur(); } });

  // dictionary.html#q=loan (from Home) searches; dictionary.html#emi goes to that word.
  const open = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith("q=")) { q.value = h.slice(2); q.dispatchEvent(new Event("input")); scrollTo({ top: $(".find").getBoundingClientRect().top + scrollY - 110, behavior: "instant" }); q.focus({ preventScroll: true }); }
    else if (h && document.getElementById(h) && document.getElementById(h).closest("[hidden]")) { $("#clear").click(); document.getElementById(h).scrollIntoView(); }
  };
  addEventListener("hashchange", open); open();
})();
