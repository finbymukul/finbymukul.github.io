/* Writes a question as an email for the visitor to send from their own email app.
   Nothing here makes a network request or touches storage. */
(function () {
  const { $, $$, calm } = Fin, form = $("#ask"), steps = $$("[data-step]", form), q = $("#a-q"), name = $("#a-name"), ok = $("#a-ok"), see = $("#a-see"), said = $("#a-said");
  const blank = see.textContent;
  form.reset();
  const word = location.hash.match(/^#word=(.+)/);
  if (word) { let t = ""; try { t = decodeURIComponent(word[1]).slice(0, 60); } catch (e) { /* not a real word */ } if (t) q.value = `What does “${t}” mean?`; }
  const draw = () => { const t = q.value.trim(); see.textContent = t ? (t.length > 110 ? t.slice(0, 108).trim() + "…" : t) : blank; };
  const check = () => { const m = q.value.trim().length > 4 ? "" : "Write your question first."; $("#a-q-e").textContent = m; q.closest(".field").classList.toggle("bad-f", !!m); m ? q.setAttribute("aria-invalid", "true") : q.removeAttribute("aria-invalid"); return !m; };
  const go = (n) => { steps.forEach((s, i) => { s.hidden = i !== n; }); $("h2", steps[n]).focus({ preventScroll: true }); if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ block: "start" }); if (!calm.matches) steps[n].animate([{ opacity: 0, transform: "translateX(14px)" }, {}], { duration: 260, easing: "ease-out" }); };
  const message = () => { const n = name.value.trim(); return `Hi Mukul,\n\nMy question:\n${q.value.trim()}\n\n${n ? "First name: " + n + "\n" : ""}${n && ok.checked ? "You can mention my first name if you answer this in public." : "Please keep my name private if you answer this in public."}\n`; };
  form.addEventListener("submit", (e) => {
    e.preventDefault(); if (!check()) return q.focus();
    said.textContent = ""; go(1);
    const a = document.createElement("a"); a.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent("A money question")}&body=${encodeURIComponent(message().replace(/\n/g, "\r\n"))}`; a.click();
  });
  q.addEventListener("input", () => { draw(); if (q.getAttribute("aria-invalid")) check(); });
  $$(".ideas button").forEach((b) => b.addEventListener("click", () => { q.value = b.textContent; draw(); check(); q.focus(); }));
  $("[data-back]", form).addEventListener("click", () => go(0));
  $("[data-copy]", form).addEventListener("click", async () => { try { await navigator.clipboard.writeText(message()); said.textContent = "Copied. Paste it into a new email."; } catch (e) { said.textContent = "Your browser blocked copying. Go back to copy your question by hand."; } });
  draw();
})();
