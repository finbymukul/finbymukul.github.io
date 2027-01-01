/* One finance scene for Blog, Tools and Free Resources, built from simple parts. Each returns a function of time in seconds. */
(function () {
  const c = document.querySelector("canvas[data-scene]"); if (!c || !window.Scene3D) return;
  const WHITE = "#FFFFFF", PALE = "#DDEFFC", SKYL = "#A3D6F8", SKY = "#3BA6EE", MID = "#2A72C4", NAVY = "#24529A", DEEP = "#17396F";
  const PI = Math.PI, S = Math.sin, wide = (w, h) => () => ({ w, h });
  const font = (g, px, w = 600) => { g.font = `${w} ${px}px "Anek Latin"`; };
  const line = (g, x, y, w, h, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill(); };

  const scenes = {
    /* Blog: a notebook that writes itself. */
    blog: [{ target: [0, .55, 0], yaw: -.35, pitch: .72, size: 4.6, fov: 22, view: wide(3.5, 2.15) }, (a) => {
      const E = a.E, W = [.86, .95, .7, 0, .92, .8, .88, .5];
      const left = a.tex(512, 660, (g, w, h) => { g.fillStyle = "#1D4685"; font(g, 62, 650); g.fillText("Finance,", 54, 116); g.fillText("written down", 54, 182); [.8, .9, .6].forEach((k, i) => line(g, 54, 236 + i * 34, 400 * k, 12, "#C9E3F7")); const pts = [[54, 560], [140, 500], [230, 530], [330, 430], [450, 380]]; g.strokeStyle = "#3BA6EE"; g.lineWidth = 14; g.lineJoin = g.lineCap = "round"; g.beginPath(); pts.forEach((p) => g.lineTo(...p)); g.stroke(); });
      const right = a.tex(512, 660, (g, w, h, k = 1) => { W.forEach((v, i) => { const f = E.clamp(k * W.length - i); if (f && v) line(g, 54, 84 + i * 66, 404 * v * f + 14, 15, i === 0 ? "#1D4685" : "#9CC8EA"); }); });
      a.box({ p: [0, .07, 0], s: [4.5, .14, 3.1], r: .07, c: NAVY });
      a.box({ p: [-1.08, .24, 0], s: [2.1, .22, 2.8], r: .05, c: WHITE, tex: left, face: 2, rot: [0, 0, .035] });
      a.box({ p: [1.08, .24, 0], s: [2.1, .22, 2.8], r: .05, c: WHITE, tex: right, face: 2, rot: [0, 0, -.035] });
      for (let i = 0; i < 6; i++) a.rod({ a: [-.13, .4, -1.1 + i * .44], b: [.13, .4, -1.1 + i * .44], w: .07, c: SKYL });
      const pen = a.group(); a.cyl({ parent: pen, p: [0, 1.15, 0], rad: .115, len: 1.6, r: .03, c: SKY }); a.cyl({ parent: pen, p: [0, 2.02, 0], rad: .12, len: .2, r: .05, c: WHITE }); a.cyl({ parent: pen, p: [0, .2, 0], rad: .11, len: .34, r: .01, c: DEEP, taper: .0, rot: [PI, 0, 0] }).taper = .9;
      const coins = [0, 1, 2].map((i) => a.coin({ p: [-2.75, .1 + i * .165, 1], rad: .4, len: .16, c: i % 2 ? SKYL : SKY, tex: i === 2 ? a.coinTex() : null, rot: [0, i, 0] }));
      let last = -1;
      return (t) => {
        const cyc = t > 50 ? .99 : (t * .11) % 1.25, k = Math.min(1, cyc), step = Math.round(k * 300);
        if (step !== last) { right.draw(k); last = step; }
        const q = Math.min(7.999, k * 8), i = Math.floor(q), f = q - i, x = (54 + 404 * W[i] * f) / 512 * 2.1 - 1.05 + 1.08, z = (92 + i * 66) / 660 * 2.8 - 1.4, lift = cyc > 1 ? S((cyc - 1) / .25 * PI) * .5 : W[i] ? 0 : .3;
        pen.p = [x, .36 + lift, z]; pen.rot = [.5 + S(t * 9) * .03, -.5, -.55 + S(t * 11) * .03];
        coins.forEach((o, j) => { o.p[1] = .09 + j * .165 + (1 - E.out((t - .3 - j * .15) / .6)) * 2.5; });
      };
    }],

    /* Tools: a calculator working through real present-value sums. */
    tools: [{ target: [0, 1.28, 0], yaw: .42, pitch: .34, size: 4.8, fov: 22, view: wide(3.5, 2.05) }, (a) => {
      const E = a.E, sums = [["100 ÷ 1.10", "90.91"], ["100 ÷ 1.10²", "82.64"], ["100 ÷ 1.10³", "75.13"], ["100 ÷ 1.10⁴", "68.30"]];
      const scr = a.tex(640, 210, (g, w, h, n = 0, k = 1) => { g.textAlign = "right"; g.fillStyle = "#8CCBF5"; font(g, 52, 500); g.fillText(sums[n][0].slice(0, Math.ceil(k * 2 * sums[n][0].length)), w - 42, 74); if (k > .55) { g.fillStyle = "#fff"; font(g, 104, 650); g.fillText(sums[n][1], w - 42, 178); } });
      const body = a.group({ p: [-.35, 1.55, 0], rot: [-.24, 0, 0] });
      a.box({ parent: body, p: [0, 0, 0], s: [2.35, 3.1, .42], r: .19, c: WHITE }); a.box({ parent: body, p: [0, 1, .2], s: [1.98, .68, .12], r: .06, c: DEEP, tex: scr });
      const lab = ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "%", "="], keys = lab.map((s, i) => { const op = i % 4 === 3, last = i === 15, x = -.77 + (i % 4) * .513, y = .35 - Math.floor(i / 4) * .49; return a.box({ parent: body, p: [x, y, .24], s: [.42, .39, .2], r: .09, c: last ? SKY : op ? SKYL : PALE, tex: a.tex(128, 128, (g) => { g.fillStyle = last ? "#fff" : "#17396F"; font(g, 74, 600); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 64, 70); }) }); });
      const bars = [.6, 1, 1.5, 2.1].map((h, i) => ({ h, b: a.box({ p: [1.55 + i * .5, 0, -.2], s: [.38, h, .38], r: .07, c: [PALE, SKYL, SKY, NAVY][i] }) }));
      const coin = a.coin({ rad: .55, len: .18, c: SKY, rot: [PI / 2, 0, 0] }), st = [0, 1, 2].map((j) => a.coin({ p: [-2.35, .09 + j * .165, .9], rad: .42, len: .16, c: j % 2 ? SKYL : SKY, tex: j === 2 ? a.coinTex() : null }));
      const press = [[8, 12, 12, 3, 8, 13, 8, 15], [8, 12, 12, 3, 8, 13, 10, 15], [8, 12, 12, 3, 9, 13, 8, 15], [8, 12, 12, 3, 8, 14, 8, 15]]; let last = "";
      return (t) => {
        const T = t % 12, n = Math.floor(T / 3), f = (T % 3) / 2.1, key = n + ":" + Math.round(Math.min(f, 1) * 24);
        if (key !== last) { scr.draw(n, Math.min(1, f)); last = key; }
        keys.forEach((o) => { o.p[2] = .24; }); if (f < 1) { const q = f * 8, i = Math.floor(q); keys[press[n][i]].p[2] = .24 - S((q - i) * PI) * .09; }
        body.p[1] = 1.58 + S(t * 1.1) * .03; body.rot[1] = S(t * .6) * .05;
        bars.forEach(({ b, h }, i) => { const y = Math.max(.03, h * E.back((t - .3 - i * .13) / .9) + S(t * 1.3 + i) * .05 * (t > 2)); b.h = [.19, y / 2, .19]; b.r = Math.min(.07, y / 2); b.p[1] = y / 2; });
        coin.k = E.back((t - .9) / .8); coin.p = [-2.2, 2.3 + S(t * 1.3) * .1, .1]; coin.rot[1] = .2 + S(t * .8) * .7; st.forEach((o, j) => { o.p[1] = .09 + j * .165 + (1 - E.out((t - .5 - j * .12) / .6)) * 2.5; });
      };
    }],

    /* Free resources: files dropping into a tray. */
    resources: [{ target: [0, 1.35, 0], yaw: -.38, pitch: .3, size: 4.6, fov: 22, view: wide(3.5, 2.4) }, (a) => {
      const E = a.E, doc = (draw) => a.tex(400, 520, (g, w, h) => { g.fillStyle = "#fff"; draw(g, w, h); });
      const xls = doc((g) => { g.fillStyle = "#2A72C4"; g.fillRect(36, 40, 328, 46); g.fillStyle = "#fff"; font(g, 30); g.fillText("DCF model", 52, 74); for (let r = 0; r < 7; r++) for (let k = 0; k < 4; k++) { g.fillStyle = k === 0 ? "#A3CDED" : (r + k) % 4 === 0 ? "#3BA6EE" : "#DDEFFC"; g.fillRect(36 + k * 84, 104 + r * 54, 76, 44); } });
      const pdf = doc((g) => { g.fillStyle = "#17396F"; font(g, 44, 650); g.fillText("Formulas", 40, 86); font(g, 46, 500); g.fillText("PV =", 40, 200); g.textAlign = "center"; g.fillText("FV", 250, 172); g.fillText("(1 + r)ⁿ", 250, 232); g.fillRect(162, 186, 178, 4); [.9, .7, .85, .5].forEach((k, i) => line(g, 40, 300 + i * 46, 320 * k, 15, i === 0 ? "#3BA6EE" : "#C6E2F7")); });
      const chk = doc((g) => { g.fillStyle = "#17396F"; font(g, 44, 650); g.fillText("Loan plan", 40, 86); for (let i = 0; i < 9; i++) { const h = 320, y = h * (.75 - i * .075); g.fillStyle = "#A3D6F8"; g.fillRect(40 + i * 36, 130, 27, y); g.fillStyle = "#24529A"; g.fillRect(40 + i * 36, 134 + y, 27, h - y); } });
      a.box({ p: [0, .12, .1], s: [4.7, .24, 2], r: .11, c: NAVY }); a.box({ p: [0, .42, 1], s: [4.7, .84, .2], r: .09, c: MID }); a.box({ p: [-2.27, .42, .1], s: [.18, .84, 1.9], r: .08, c: NAVY }); a.box({ p: [2.27, .42, .1], s: [.18, .84, 1.9], r: .08, c: NAVY });
      const docs = [[-1.3, -.15, pdf, .1, WHITE], [0, .1, xls, 0, WHITE], [1.3, -.12, chk, -.1, WHITE]].map(([x, z, tex, rz, col], i) => ({ x, z, rz, i, o: a.box({ s: [1.62, 2.1, .09], r: .045, c: col, tex }) }));
      const coin = a.coin({ rad: .5, len: .17, c: SKY, rot: [PI / 2, 0, 0] });
      const ar = [0, 1, 2].map(() => a.rod({ w: .15, c: SKY }));
      return (t) => {
        docs.forEach(({ o, x, z, rz, i }) => { const g = E.out((t - .2 - i * .28) / 1); o.p = [x, 1.42 + [0, .28, .06][i] + (1 - g) * 3.4 + S(t * 1.2 + i * 1.7) * .05, z]; o.rot = [-.06, 0, rz + (1 - g) * .5 * (i - 1) + S(t * .9 + i) * .012]; });
        const y = 3.05 - Math.abs(S(t * 1.6)) * .2; ar[0].set([2.55, y + .5, .2], [2.55, y - .25, .2]); ar[1].set([2.27, y, .2], [2.55, y - .28, .2]); ar[2].set([2.83, y, .2], [2.55, y - .28, .2]); ar.forEach((r) => { r.on = t > 1.2; });
        coin.k = E.back((t - 1) / .8); coin.p = [-2.55, 2.55 + S(t * 1.3) * .1, .2]; coin.rot[1] = S(t * .8) * .7;
      };
    }]
  };
  const s = scenes[c.dataset.scene]; if (s) window.FinScene = Scene3D(c, s[0], s[1]);
})();
