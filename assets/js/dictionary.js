/* Money dictionary: search, topics, letter jumps, and a word picked at random. */
(function () {
  const { $, $$, calm } = Fin, q = $("#q"), groups = $$("#index > section"), letters = $$(".az a"), ask = $("#ask-it");
  const items = $$("#index li");
  Fin.finder("word", () => {
    groups.forEach((g) => { g.hidden = !g.querySelector("li:not([hidden])"); });
    letters.forEach((a) => { a.classList.toggle("off", $(a.getAttribute("href")).hidden); });
    const t = q.value.trim(); ask.href = "ask.html" + (t ? "#word=" + encodeURIComponent(t) : "");
  }, "#index li");

  const box = $("#pick"), again = $("#again"), w = $(".t-ask b", box), m = $(".t-say b", box); let last = -1;
  const pop = (el, d) => calm.matches || el.animate([{ opacity: 0, transform: "translateY(14px) scale(.95)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: d, easing: "cubic-bezier(.2,.9,.25,1.15)", fill: "backwards" });
  const pick = () => {
    let i; do i = Math.floor(Math.random() * items.length); while (i === last); last = i;
    w.textContent = $("h3", items[i]).textContent; m.textContent = $(".means", items[i]).textContent;
    pop(w.parentNode, 0); pop(m.parentNode, 260);
  };
  box.setAttribute("aria-live", "polite"); again.hidden = false; again.addEventListener("click", pick);

  // dictionary.html#q=loan (from Home) searches; dictionary.html#emi goes to that word.
  const open = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith("q=")) { q.value = h.slice(2); q.dispatchEvent(new Event("input")); scrollTo({ top: $(".find").getBoundingClientRect().top + scrollY - 110, behavior: "instant" }); q.focus({ preventScroll: true }); }
    else if (h && document.getElementById(h) && document.getElementById(h).closest("[hidden]")) { $("#clear").click(); document.getElementById(h).scrollIntoView(); }
  };
  addEventListener("hashchange", open); open();
})();
