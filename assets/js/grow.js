/* Give it time: thirty bars, one for each year. */
(function () {
  const box = document.getElementById("g-bars"), y = document.getElementById("g-y"); if (!box) return;
  const bars = [...box.children], $ = (i) => document.getElementById(i);
  const money = (n) => n >= 1e7 ? "₹" + +(n / 1e7).toFixed(2) + " crore" : n >= 1e5 ? "₹" + +(n / 1e5).toFixed(1) + " lakh" : "₹" + n.toLocaleString("en-IN");
  function draw() {
    const n = +y.value, b = bars[n - 1].dataset; bars.forEach((el, i) => el.classList.toggle("off", i >= n));
    $("g-n").textContent = n + (n === 1 ? " year" : " years"); $("g-p").textContent = money(+b.p); $("g-v").textContent = money(+b.v);
    y.style.setProperty("--at", (n - 1) / 29 * 100 + "%"); y.setAttribute("aria-valuetext", `${n} years: put in ${money(+b.p)}, could become ${money(+b.v)}`);
  }
  y.addEventListener("input", draw); y.value = 20; draw();
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { box.classList.add("up"); o.disconnect(); } }, { threshold: .25 }).observe(box);
})();
