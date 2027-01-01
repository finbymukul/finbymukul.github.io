/* Opening animation: a market chart draws itself, a rupee coin rolls up it and lands as the dot on the "i" in Fin. */
(function () {
  const html = document.documentElement, box = document.getElementById("intro"); if (!box) return;
  if (!html.classList.contains("intro")) { box.hidden = true; return Fin.open(); }
  play();

  function play() {
    const cv = box.querySelector("canvas"), g = cv.getContext("2d"), logo = box.querySelector(".in-logo"), dot = logo.querySelector(".wm-dot"), d = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
    cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    box.classList.remove("named", "leave"); dot.style.opacity = 0;
    const clamp = (v) => Math.min(1, Math.max(0, v)), io = (t) => { t = clamp(t); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }, back = (t) => { t = clamp(t); return t ? 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2) : 0; };
    const small = W < 700, n = small ? 12 : 24, step = W / (n - 1), base = H * .82, rise = H * (small ? .42 : .56);
    const wob = [0, .05, -.03, .04, .09, 0, -.04, .06, .1, .02, .07, -.02, .03, .08, 0, -.05, .05, .09, .02, -.03, .06, .03, .08, .04];
    const Y = (i) => base - rise * (i / (n - 1)) - wob[i % 24] * H, pts = Array.from({ length: n }, (_, i) => [i * step, Y(i)]);
    const at = (u) => { u = clamp(u) * (n - 1); const i = Math.min(n - 2, Math.floor(u)), f = u - i, s = f * f * (3 - 2 * f); return [pts[i][0] + step * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * s]; };
    const r0 = small ? 20 : 30, t0 = performance.now(); let done = false, raf;
    function coin(x, y, r, rot, sq) {
      g.save(); g.translate(x, y); g.scale(1 + sq, 1 - sq); g.shadowColor = "rgba(6,24,58,.35)"; g.shadowBlur = r * .8; g.shadowOffsetY = r * .35 * d; g.fillStyle = "#4DB2F3"; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.shadowColor = "transparent";
      g.rotate(rot); g.strokeStyle = "#D6EEFD"; g.lineWidth = r * .075; g.beginPath(); g.arc(0, 0, r * .78, 0, 7); g.stroke(); g.fillStyle = "#fff"; g.font = `650 ${r * 1.08}px "Anek Latin"`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("₹", 0, r * .1); g.restore();
    }
    function frame(now) {
      if (done) return; const t = (now - t0) / 1000; g.clearRect(0, 0, W, H);
      const fade = 1 - io((t - 1.95) / .55), p = io((t - .25) / 1.55);
      g.globalAlpha = fade * .5; g.strokeStyle = "#3D69A8"; g.lineWidth = 1; for (let i = 1; i < 7; i++) { const y = H * i / 7; g.beginPath(); g.moveTo(0, y); g.lineTo(W * clamp(t * 2.2 - i * .06), y); g.stroke(); }
      pts.forEach(([x, y], i) => { // candlesticks, each popping as the line arrives
        const k = back((t - .12 - i / n * 1.45) / .4); if (!k) return; const up = wob[i % 24] >= (wob[(i + 23) % 24] || 0), h = (26 + (i * 37 % 46)) * (small ? .8 : 1.25) * k, w = Math.min(step * .42, 24), cy = y + h * .9 + (small ? 30 : 46) + (1 - fade) * 90;
        g.globalAlpha = fade; g.fillStyle = g.strokeStyle = up ? "#A3D6F8" : "#3F74BE"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, cy - h * .95); g.lineTo(x, cy + h * .95); g.stroke(); g.beginPath(); g.roundRect(x - w / 2, cy - h / 2, w, h, 4); g.fill();
      });
      g.globalAlpha = fade; g.strokeStyle = "#fff"; g.lineWidth = small ? 4 : 6; g.lineJoin = g.lineCap = "round"; g.beginPath(); for (let i = 0; i <= 160; i++) { const u = p * i / 160, q = at(u); i ? g.lineTo(...q) : g.moveTo(...q); } g.stroke(); g.globalAlpha = 1;
      const L = dot.getBoundingClientRect(), tx = L.left + L.width / 2, ty = L.top + L.height / 2, tr = L.width / 2, stop = .9, q = at(Math.min(p, stop)), from = at(stop);
      const leap = 1.45, fl = .62, f = clamp((t - leap) / fl);
      if (p < .0001) { /* not started */ }
      else if (f <= 0) coin(q[0], q[1] - r0 - 3, r0, q[0] / r0, 0);
      else if (f < 1) { const e = f * f * (3 - 2 * f), y0 = from[1] - r0 - 3; coin(from[0] + (tx - from[0]) * e, y0 + (ty - y0) * e - Math.sin(f * Math.PI) * H * .17, r0 + (tr - r0) * e, from[0] / r0 * (1 - e) - 6.283 * Math.round(0), 0); }
      else { const a = t - leap - fl; coin(tx, ty, tr, 0, Math.sin(a * 22) * .2 * Math.exp(-a * 7)); const rr = clamp(a / .7); if (rr < 1) { g.globalAlpha = (1 - rr) * .7; g.strokeStyle = "#8CD0FA"; g.lineWidth = 3; g.beginPath(); g.arc(tx, ty, tr * (1 + rr * 4.5), 0, 7); g.stroke(); g.globalAlpha = 1; } }
      if (t > 1.6) box.classList.add("named");
      if (t > 3.35) return leave(); raf = requestAnimationFrame(frame);
    }
    function leave() {
      if (done) return; done = true; cancelAnimationFrame(raf); off(); dot.style.opacity = 1; g.clearRect(0, 0, W, H);
      box.classList.add("named", "leave"); Fin.open(); html.classList.add("landed");
      setTimeout(() => { box.hidden = true; html.classList.remove("intro"); box.classList.remove("leave", "named"); }, 1050);
    }
    const keys = ["pointerdown", "keydown", "wheel"], off = () => keys.forEach((k) => removeEventListener(k, leave)); setTimeout(() => done || keys.forEach((k) => addEventListener(k, leave, { passive: true })), 50);
    setTimeout(leave, 4200); // safety: never leave the curtain down
    raf = requestAnimationFrame(frame);
  }
})();
