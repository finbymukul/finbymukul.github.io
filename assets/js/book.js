/* Writes an email for the visitor to send from their own email app.
   Nothing here makes a network request or touches storage. */
(function () {
  const { $, $$, calm } = Fin, form = $("#bk"), steps = $$("[data-step]", form), marks = $$(".steps li");
  const name = $("#b-name"), mail = $("#b-mail"), note = $("#b-note"); let at = 0;
  const topic = () => $("input[name=topic]:checked", form);
  const state = () => ({ topic: topic() ? topic().value : "", name: name.value.trim(), email: mail.value.trim(), note: note.value.trim() });
  function draw() { const s = state(); $$("[data-l]", form).forEach((el) => { el.textContent = s[el.dataset.l] || "Not added"; }); }
  function go(n) {
    at = n; steps.forEach((s, i) => { s.hidden = i !== n; }); marks.forEach((m, i) => { m.classList.toggle("done", i < n); i === n ? m.setAttribute("aria-current", "step") : m.removeAttribute("aria-current"); });
    const h = $("h2", steps[n]); h.focus({ preventScroll: true }); if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ block: "start" });
    if (!calm.matches) steps[n].animate([{ opacity: 0, transform: "translateX(14px)" }, {}], { duration: 260, easing: "ease-out" });
  }
  const err = (i, m) => { $("#" + i.id + "-e").textContent = m; i.closest(".field").classList.toggle("bad-f", !!m); m ? i.setAttribute("aria-invalid", "true") : i.removeAttribute("aria-invalid"); return !m; };
  const okName = () => err(name, name.value.trim() ? "" : "Enter your name.");
  const okMail = () => err(mail, /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(mail.value.trim()) ? "" : "Enter an email address like name@example.com.");
  const message = () => { const s = state(); return `Hi Mukul,\n\nI would like to book a call.\n\nTopic: ${s.topic}\n${s.note ? "Question: " + s.note + "\n" : ""}\nName: ${s.name}\nEmail: ${s.email}\n`; };
  function finish() {
    $("#bk-said").textContent = ""; go(3);
    const a = document.createElement("a"); a.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent("Call request: " + state().topic)}&body=${encodeURIComponent(message().replace(/\n/g, "\r\n"))}`; a.click();
  }
  function next() {
    draw();
    if (at === 0) { const t = topic(); $("#topic-e").textContent = t ? "" : "Choose a topic to continue."; return t ? go(1) : $("input[name=topic]").focus(); }
    if (at === 1) { const a = okName(), b = okMail(); return a && b ? go(2) : (a ? mail : name).focus(); }
    if (at === 2) finish();
  }
  $$("[data-next]", form).forEach((b) => b.addEventListener("click", next));
  $$("[data-back]", form).forEach((b) => b.addEventListener("click", () => go(at - 1)));
  $("[data-copy]", form).addEventListener("click", async () => { try { await navigator.clipboard.writeText(message()); $("#bk-said").textContent = "Copied. Paste it into a new email."; } catch (e) { $("#bk-said").textContent = "Your browser blocked copying. Go back to see your details."; } });
  form.addEventListener("submit", (e) => { e.preventDefault(); next(); });
  form.addEventListener("input", (e) => { draw(); if (e.target.name === "topic") $("#topic-e").textContent = ""; if (e.target.getAttribute("aria-invalid")) e.target === name ? okName() : okMail(); });
  form.reset(); draw(); marks[0].setAttribute("aria-current", "step");
})();
