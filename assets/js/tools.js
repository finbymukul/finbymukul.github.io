(function () {
  const { $, $$, num, rupee, words } = Fin, root = $("[data-tool]"), key = root.dataset.tool, form = $("form", root);
  const boxes = $$(".num input", form), whole = { years: 1, y: 1 };
  const range = (id) => $(`[data-for="${id}"]`, form), set = (id, t) => { $("#" + id).textContent = t; };
  const cr = (n, d = 1) => rupee(n, d) + " crore";
  const parse = (s) => { const t = s.replace(/[,\s₹%]/g, "").replace("−", "-"); return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? +t : NaN; };
  const pretty = (i, v) => i.id === "p" || i.id === "m" || Math.abs(v) >= 1000 ? new Intl.NumberFormat("en-IN", { maximumFractionDigits: 4 }).format(v) : String(v);

  function fail(i, msg) {
    const f = i.closest(".field"); f.classList.toggle("bad-f", !!msg); $(".err", f).textContent = msg || "";
    msg ? i.setAttribute("aria-invalid", "true") : i.removeAttribute("aria-invalid"); return !msg;
  }
  function read() {
    const v = {}; let ok = true;
    boxes.forEach((i) => {
      const n = parse(i.value), lo = +i.dataset.min, hi = +i.dataset.max, f = (x) => new Intl.NumberFormat("en-IN", { maximumFractionDigits: 4 }).format(x);
      let m = "";
      if (!i.value.trim()) m = "Enter a number."; else if (Number.isNaN(n)) m = "Use digits only, for example 12.5."; else if (n < lo || n > hi) m = `Enter a number from ${f(lo)} to ${f(hi)}.`; else if (whole[i.id] && n % 1) m = "Enter a whole number of years.";
      ok = fail(i, m) && ok; v[i.id] = n;
    });
    if (key === "dcf" && ok && v.tg >= v.wacc) ok = fail($("#tg"), `This has to be lower than the ${v.wacc}% discount rate, or the formula has no answer.`);
    return ok ? v : null;
  }
  const row = (cells, tag = "td") => "<tr>" + cells.map((c, i) => tag === "td" && !i ? `<th scope="row">${c}</th>` : `<${tag}${tag === "th" ? ' scope="col"' : ""}>${c}</${tag}>`).join("") + "</tr>";
  const fillTable = (id, head, rows) => { $("#" + id).innerHTML = `<thead>${row(head, "th")}</thead><tbody>${rows.map((r) => row(r)).join("")}</tbody>`; };

  let drawn = false;
  function bars(rows, a, b, label) { // a sits on the baseline, b on top
    const W = 760, H = 250, max = Math.max(...rows.map((r) => r[a] + r[b])) || 1, w = W / rows.length, gap = Math.min(8, w * .22), every = Math.ceil(rows.length / 10);
    $("#r-chart").innerHTML = `<svg viewBox="0 0 ${W} ${H + 32}" aria-hidden="true">` + rows.map((r, i) => {
      const p = H * r[a] / max, q = H * r[b] / max, x = i * w, tx = i === 0 || (i + 1) % every === 0 ? `<text x="${x + (w - gap) / 2}" y="${H + 25}" text-anchor="middle">${i + 1}</text>` : "";
      return `<rect class="k" x="${x}" y="${H - p}" width="${w - gap}" height="${p}"/><rect class="r" x="${x}" y="${H - p - q}" width="${w - gap}" height="${Math.max(0, q - 1.5)}"/>${tx}`;
    }).join("") + "</svg>";
    $("#r-chart").classList.toggle("grow", !drawn); drawn = true; $("#r-chart").setAttribute("aria-label", label);
  }
  const show = {
    dcf(v) {
      const d = Calc.dcf(v), share = d.pvTv / d.ev;
      set("r-main", rupee(d.perShare, 2));
      set("r-say", d.equity < 0 ? "Debt is larger than the value of the business on these inputs, so nothing is left for shareholders." : `${Math.round(share * 100)}% of the business value comes from the years after your forecast ends.`);
      $("#r-split").innerHTML = [...d.rows.map((r) => r.pv), d.pvTv].map((p) => `<i style="flex-grow:${Math.max(0, p / d.ev * 100).toFixed(3)}"></i>`).join("");
      $("#r-split").setAttribute("aria-label", `Forecast years ${Math.round((1 - share) * 100)}%, everything after ${Math.round(share * 100)}%`);
      set("r-pv", cr(d.sum)); set("r-tv", cr(d.pvTv)); set("r-ev", cr(d.ev)); set("r-debt", cr(v.debt)); set("r-eq", cr(d.equity));
      const ws = [-1, -.5, 0, .5, 1].map((x) => v.wacc + x), gs = [-1, 0, 1].map((x) => v.tg + x), pc = (x) => +x.toFixed(2) + "%";
      $("#r-grid").innerHTML = `<thead>${row(['<span class="vh">Long-term growth</span>', ...ws.map(pc)], "th")}</thead><tbody>` + gs.map((g) => `<tr><th scope="row">${pc(g)}</th>` + ws.map((w) => { const c = w > 0 ? Calc.dcf({ ...v, wacc: w, tg: g }) : null, me = w === v.wacc && g === v.tg; return `<td${me ? ' class="on"' : ""}>${c ? rupee(c.perShare, c.perShare >= 1000 ? 0 : 1) : "n/a"}</td>`; }).join("") + "</tr>").join("") + "</tbody>";
      fillTable("r-table", ["Year", "Free cash flow (₹ crore)", "Discount factor", "Present value (₹ crore)"], d.rows.map((r) => [r.year, num(r.fcf, 2), r.factor.toFixed(4), num(r.pv, 2)]));
    },
    emi(v) {
      const e = Calc.emi(v.p, v.r, v.y);
      set("r-main", rupee(e.emi)); set("r-p", rupee(v.p)); set("r-i", rupee(e.interest)); set("r-t", rupee(e.total));
      set("r-say", v.r ? `For every ₹100 you borrow, you pay back ₹${num(e.total / v.p * 100)}. In the first year, ${Math.round(e.rows[0].interest / (e.emi * 12) * 100)}% of what you pay is interest.` : "At 0% there is no interest. You pay back exactly what you borrowed.");
      bars(e.rows, "principal", "interest", `Yearly payments. Interest falls from ${words(e.rows[0].interest)} in year 1 to ${words(e.rows.at(-1).interest)} in year ${v.y}.`);
      fillTable("r-table", ["Year", "Interest", "Principal", "Still owed"], e.rows.map((r) => [r.year, rupee(r.interest), rupee(r.principal), rupee(r.balance)]));
    },
    sip(v) {
      const s = Calc.sip(v.m, v.r, v.y, v.s), rows = s.rows.map((r) => ({ ...r, growth: r.value - r.invested }));
      set("r-main", words(s.value)); set("r-p", rupee(s.invested)); set("r-i", rupee(s.growth)); set("r-t", rupee(s.value));
      set("r-say", v.r ? `You would put in ${words(s.invested)}. The other ${words(s.growth)} depends entirely on the ${v.r}% you assumed.` : "With no return, you end up with exactly what you put in.");
      bars(rows, "invested", "growth", `Value by year, reaching ${words(s.value)} in year ${v.y}, of which ${words(s.invested)} was put in.`);
      fillTable("r-table", ["Year", "Monthly amount", "Put in so far", "Value"], rows.map((r) => [r.year, rupee(r.monthly), rupee(r.invested), rupee(r.value)]));
    }
  };
  function update() {
    const v = read(); $(".res-live", root).classList.toggle("stale", !v); $(".res-live", root).inert = !v; $(".bad", root).hidden = !!v;
    if (v) show[key](v);
    $("strong", mini).textContent = v ? $("#r-main").textContent : "Check inputs";
  }
  // On phones the inputs push the answer off screen, so keep it in a bar until the result is visible.
  const mini = document.createElement("a"), res = $(".results", root); res.id = "result";
  mini.className = "mini"; mini.href = "#result"; mini.innerHTML = `<span>${$(".res-l", root).textContent.split(",")[0]}</span><strong></strong>`; root.append(mini);
  const place = () => { const r = res.getBoundingClientRect(); mini.classList.toggle("away", r.top < innerHeight - 120); };
  addEventListener("scroll", place, { passive: true }); addEventListener("resize", place); place();
  let wait;
  boxes.forEach((i) => {
    const r = range(i.id);
    i.addEventListener("input", () => { const n = parse(i.value); if (!Number.isNaN(n)) r.value = n; clearTimeout(wait); wait = setTimeout(update, 120); });
    i.addEventListener("blur", () => { const n = parse(i.value); if (!Number.isNaN(n)) i.value = pretty(i, n); });
    r.addEventListener("input", () => { i.value = pretty(i, +r.value); update(); });
  });
  const start = () => boxes.forEach((i) => { i.value = pretty(i, +i.dataset.default); range(i.id).value = i.dataset.default; });
  form.addEventListener("reset", (e) => { e.preventDefault(); start(); update(); });
  form.addEventListener("submit", (e) => e.preventDefault());
  start(); update();
})();
