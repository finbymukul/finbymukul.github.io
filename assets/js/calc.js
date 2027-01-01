/* Pure finance functions. No page code here, so they can be checked on their own. */
(function (g) {
  const presentValue = (fv, rate, n) => fv / Math.pow(1 + rate / 100, n);

  function emi(principal, annualRate, years) {
    const n = years * 12, r = annualRate / 1200;
    const pay = r === 0 ? principal / n : principal * r / (1 - Math.pow(1 + r, -n));
    const rows = [];
    let bal = principal;
    for (let y = 1; y <= years; y++) {
      let interest = 0, paid = 0;
      for (let m = 0; m < 12; m++) { const i = bal * r, p = pay - i; interest += i; paid += p; bal -= p; }
      rows.push({ year: y, interest, principal: paid, balance: Math.abs(bal) < 0.005 ? 0 : bal });
    }
    return { emi: pay, total: pay * n, interest: pay * n - principal, rows };
  }

  /* Money goes in at the start of each month; the amount rises every 12 months. */
  function sip(monthly, annualRate, years, stepUp) {
    const r = annualRate / 1200, rows = [];
    let value = 0, invested = 0, amount = monthly;
    for (let y = 1; y <= years; y++) {
      for (let m = 0; m < 12; m++) { value = (value + amount) * (1 + r); invested += amount; }
      rows.push({ year: y, invested, value, monthly: amount });
      amount *= 1 + (stepUp || 0) / 100;
    }
    return { value, invested, growth: value - invested, rows };
  }

  function dcf(o) {
    if (!(o.wacc > o.tg)) return null;
    const w = o.wacc / 100, rows = [];
    let f = o.fcf, sum = 0;
    for (let t = 1; t <= o.years; t++) {
      f *= 1 + o.g / 100;
      const factor = 1 / Math.pow(1 + w, t);
      rows.push({ year: t, fcf: f, factor, pv: f * factor });
      sum += f * factor;
    }
    const tv = f * (1 + o.tg / 100) / (w - o.tg / 100), pvTv = tv / Math.pow(1 + w, o.years);
    const ev = sum + pvTv, equity = ev - o.debt;
    return { rows, sum, tv, pvTv, ev, equity, perShare: equity / o.shares };
  }
  g.Calc = { presentValue, emi, sip, dcf };
})(typeof window === "undefined" ? globalThis : window);
