/* Home: finance words turned into plain ones, over a moving Mumbai with a market chart. */
(function () {
  const calm = Fin.calm.matches;
  let held = false; // true after the visitor presses pause

  /* ---------- "I translate": a word comes in, its meaning is typed back ---------- */
  const box = document.querySelector(".talk"), ask = box && box.querySelector(".t-ask"), say = box && box.querySelector(".t-say");
  const words = box ? JSON.parse(box.querySelector("script").textContent) : [];
  if (box && !calm) {
    const nap = (ms) => new Promise((r) => setTimeout(r, ms)), wait = async (ms) => { await nap(ms); while (held) await nap(150); }, q = ask.querySelector("b"), a = say.querySelector("b");
    const pop = (el) => el.animate([{ opacity: 0, transform: "translateY(18px) scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 480, easing: "cubic-bezier(.2,.9,.25,1.15)", fill: "both" });
    const go = (el) => el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-14px)" }], { duration: 300, easing: "ease-in", fill: "both" }).finished;
    ask.style.opacity = say.style.opacity = 0;
    Fin.opened.then(async () => {
      await wait(700);
      for (let i = 0; ; i = (i + 1) % words.length) {
        while (document.hidden) await wait(400);
        const [term, plain] = words[i];
        q.textContent = term; a.textContent = ""; pop(ask); await wait(750);
        say.classList.add("typing"); pop(say); await wait(950); say.classList.remove("typing");
        // every word is laid out at once, so the bubble never jumps, then each one fades in
        a.replaceChildren(...plain.split(" ").flatMap((w, n) => { const s = document.createElement("span"); s.textContent = w; s.style.animationDelay = n * 70 + "ms"; return [s, " "]; }));
        await wait(3700 + plain.length * 22); await Promise.all([go(ask), go(say)]); await wait(180);
      }
    });
  }

  /* ---------- the moving background: bridge first, then the city rises from under a market line as you scroll ---------- */
  const stage = document.querySelector("#stage"), pin = stage.querySelector(".pin"), [A, B] = ["#sc-a", "#sc-b"].map((s) => stage.querySelector(s));
  const va = A.querySelector("video"), vb = B.querySelector("video"), ib = B.querySelector("img"), sa = stage.querySelector(".over-a"), sb = stage.querySelector(".over-b"), cue = stage.querySelector(".cue"), cv = stage.querySelector(".ticks"), g = cv.getContext("2d");
  const clamp = (v) => Math.min(1, Math.max(0, v)), ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  let W = 0, H = 0, p = 0, seen = true, ready = false, raf = 0, last = 0;
  // the market line: up overall, with falls on the way
  const path = [0, .1, .04, .16, .12, .3, .22, .4, .33, .5, .42, .63, .56, .78, .7, .86, 1];
  const line = (q) => path.map((v, i) => [W * i / (path.length - 1), H * (1.2 - q * 1.62) + (1 - v) * H * .34 * (1 - Math.max(0, q - .8))]);

  const run = (v, on) => { if (!v || calm) return; on = on && !held; if (on && v.paused) { const k = v.play(); if (k) k.catch(() => { /* the still picture stays */ }); } else if (!on && !v.paused) v.pause(); };
  [va, vb].forEach((v) => v && v.addEventListener("playing", () => v.classList.add("on"), { once: true }));
  function size() { const d = Math.min(devicePixelRatio || 1, 1.5); W = pin.clientWidth; H = pin.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); g.textBaseline = "middle"; room(); shades(); scroll(); }
  // On a narrow screen the candles sit in the space between the sentence and the chat bubbles.
  let small = false, mid = 0, gap = 0;
  function room() { const c = sa.querySelector(".hero-copy"), k = sa.querySelector(".talk"), a = c.offsetTop + c.offsetHeight; small = getComputedStyle(sa).flexDirection === "column"; gap = k.offsetTop - a; mid = a + gap / 2; }
  if (document.fonts) document.fonts.ready.then(room);
  function scroll() {
    const r = stage.getBoundingClientRect(), all = r.height - H; p = clamp(-r.top / all);
    const q = clamp((p - .2) / .5), t = ease(p / .34), u = ease((p - .56) / .2);
    B.style.visibility = q >= 1 ? "visible" : "hidden"; A.style.visibility = q < 1 ? "visible" : "hidden";
    sa.style.opacity = 1 - t; sa.style.transform = `translateY(${-t * 60}px)`; sa.style.visibility = t < 1 ? "" : "hidden";
    sb.style.opacity = u; sb.style.transform = `translateY(${(1 - u) * 50}px)`; sb.style.visibility = u > 0 ? "visible" : "hidden"; cue.style.opacity = 1 - clamp(p * 8);
    run(va, ready && seen && q < 1); run(vb, ready && seen && p > .1);
    if (calm || held) draw(held ? last : 0);
  }

  // Candles that form, close and move along. They are drawn by chance for the look: no real company, index or price.
  const rows = []; let price = 0, now = null;
  const open = () => ({ o: price, c: price, h: price, l: price, to: clamp((price + 1) / 2 + (Math.random() - .5) * .62 - price * .1) * 2 - 1, n: Math.random() });
  for (let i = 0; i < 90; i++) { const k = open(); k.c = k.to; k.h = Math.max(k.o, k.c) + Math.random() * .16; k.l = Math.min(k.o, k.c) - Math.random() * .16; price = k.c; rows.push(k); }
  now = open(); let born = 0;
  function candle(k, x, w, y0, amp, al, tag, near) {
    const up = k.c >= k.o, Y = (v) => y0 - v * amp, top = Y(Math.max(k.o, k.c)), bot = Y(Math.min(k.o, k.c));
    g.globalAlpha = al; g.strokeStyle = g.fillStyle = up ? "#FFFFFF" : "#0F3A78"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, Y(k.h)); g.lineTo(x, Y(k.l)); g.stroke(); g.beginPath(); g.roundRect(x - w / 2, top, w, Math.max(2, bot - top), 2); g.fill();
    if (tag && Math.abs(k.c - k.o) > .1) { const s = up ? -1 : 1, ty = up ? Y(Math.max(...near.map((n) => n.h))) - 18 : Y(Math.min(...near.map((n) => n.l))) + 18; g.fillStyle = "#fff"; g.globalAlpha = Math.min(1, al * 1.5); g.beginPath(); g.moveTo(x - 6, ty - s * 4); g.lineTo(x + 6, ty - s * 4); g.lineTo(x, ty + s * 5); g.fill(); g.font = '600 14px "Anek Latin"'; g.fillText((Math.abs(k.c - k.o) * 4).toFixed(1) + "%", x + 11, ty + 1); }
  }
  // While the city rises it is drawn here, cut along the line. Once it fills the screen the film itself takes over.
  function city(L, q) {
    const film = vb.readyState > 1, src = film ? vb : ib, w = film ? vb.videoWidth : ib.naturalWidth, h = film ? vb.videoHeight : ib.naturalHeight; if (!w) return;
    const k = Math.max(W / w, H / h) * (1.08 - q * .08); g.save(); g.beginPath(); L.forEach((a, i) => i ? g.lineTo(...a) : g.moveTo(...a)); g.lineTo(W, H + 2); g.lineTo(0, H + 2); g.clip();
    g.drawImage(src, (W - w * k) / 2, (H - h * k) / 2 * q + (H - h * k) * (1 - q), w * k, h * k); shade.forEach((s) => { g.fillStyle = s; g.fillRect(0, 0, W, H); }); g.restore();
  }
  // the same blue shading as .scene::after in site.css
  let shade = [];
  const shades = () => { const mk = (d, st) => { const s = d ? g.createLinearGradient(0, 0, 0, H) : g.createLinearGradient(0, 0, W, 0); st.forEach(([o, c]) => s.addColorStop(o, c)); return s; };
    shade = W <= 900 ? [mk(1, [[0, "#123468e0"], [.4, "#1234688c"], [.66, "#12346800"], [1, "#12346873"]])] : [mk(1, [[0, "#1B5FAE99"], [.26, "#1B5FAE00"]]), mk(0, [[0, "#123468cc"], [.36, "#12346885"], [.68, "#12346800"]])]; };
  function draw(ms) {
    g.clearRect(0, 0, W, H);
    const step = small ? 20 : 30, n = Math.ceil(W / step) + 2, life = 1500, f = calm ? .7 : clamp((ms - born) / life), e = ease(f);
    now.c = now.o + (now.to - now.o) * e + (calm ? 0 : Math.sin(ms / 130 + now.n * 9) * .05 * (1 - e)); now.h = Math.max(now.h, now.c); now.l = Math.min(now.l, now.c);
    const q = clamp((p - .2) / .5), tight = small && gap < 110, y0 = small ? mid : H * .27, amp = small ? Math.min(H * .06, Math.max(18, gap * .22)) : H * .105, fade = 1 - ease((q - .05) / .3) + ease((p - .74) / .14), list = [...rows.slice(-n), now];
    if (fade > 0) list.forEach((k, i) => { const x = W - step * (list.length - 1 - i) - step * (.6 + e), a = x / W; if (x > -step) candle(k, x, step * .5, y0, amp, fade * (small ? (tight ? .2 : .55) : .06 + .66 * clamp((a - .3) / .35)), i % 6 === (rows.length % 6) && (small ? !tight && a < .84 : a > .5 && a < .95), list.slice(Math.max(0, i - 1), i + 4)); });
    if (q > 0 && q < 1) { // the edge the city rises from
      const L = line(q); g.globalAlpha = 1; city(L, q); g.lineJoin = "round"; g.strokeStyle = "#ffffff55"; g.lineWidth = 12; g.beginPath(); L.forEach((a, i) => i ? g.lineTo(...a) : g.moveTo(...a)); g.stroke(); g.strokeStyle = "#fff"; g.lineWidth = small ? 3 : 4; g.stroke();
      const z = L[L.length - 3]; g.fillStyle = "#fff"; g.beginPath(); g.arc(z[0], z[1], small ? 7 : 10, 0, 7); g.fill(); g.fillStyle = "#3BA6EE"; g.beginPath(); g.arc(z[0], z[1], small ? 4 : 6, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    if (f >= 1) { rows.push(now); if (rows.length > 96) rows.splice(0, 6); price = now.c; now = open(); born = ms; }
  }
  const tick = (ms) => { raf = seen && !held && !document.hidden ? requestAnimationFrame(tick) : 0; if (ms - last < 15) return; last = ms; draw(ms); };
  const wake = (from = 0) => { if (!calm && !held && !raf) { born = performance.now() - from; raf = requestAnimationFrame(tick); } };
  addEventListener("scroll", scroll, { passive: true }); addEventListener("resize", size); document.addEventListener("visibilitychange", () => { if (!document.hidden) wake(); });
  new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; scroll(); if (seen) wake(); }).observe(stage);
  // Pause and play. The choice is remembered, so other pages stay still too.
  const btn = stage.querySelector(".still"), face = (off) => { btn.classList.toggle("off", off); btn.setAttribute("aria-label", off ? "Play the animation" : "Pause the animation"); };
  const keep = (off) => { try { off ? localStorage.setItem("fin-still", "1") : localStorage.removeItem("fin-still"); } catch (e) { /* private mode */ } };
  let at = 0;
  face(calm);
  btn.addEventListener("click", () => {
    if (calm) { keep(false); try { sessionStorage.setItem("fin-inside", "1"); } catch (e) { /* private mode */ } return location.reload(); }
    held = !held; keep(held); face(held); document.documentElement.classList.toggle("held", held);
    if (held) { cancelAnimationFrame(raf); raf = 0; at = Math.min(1499, Math.max(0, last - born)); } else wake(at);
    scroll();
  });
  size(); document.fonts.ready.then(() => calm && draw(0));
  Fin.opened.then(() => { ready = true; scroll(); wake(); });
})();
