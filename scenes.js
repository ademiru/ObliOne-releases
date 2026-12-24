/* The small scenes: the same station, one moment each. */
(() => {
  const { mount, painter, palette, makeStars, sky, planet, ground, hills } = Pixel;
  const SCALE = 3;
  const interior = (p, W, H, kind, fy) => { const [a, b] = p.pal.wall[kind]; p.R(0, 0, W, H, a); p.dither(0, 0, W, fy, b, (i, j) => 0.95 - j / (fy * 0.75)); p.R(0, fy - 1, W, 1, p.pal.floorLo); p.R(0, fy, W, H - fy, p.pal.floor); for (let i = 5; i < W; i += 14) p.R(i, fy + 1, 1, H - fy, p.pal.floorLo); };
  const crate = Pixel.crate;
  const bubble = (p, x, y, w, h, c) => { p.R(x + 1, y, w - 2, h, c); p.R(x, y + 1, w, h - 2, c); p.R(x + 3, y + h, 3, 1, c); p.R(x + 3, y + h + 1, 1, 1, c); };

  const SCENES = {
    sleep(p, W, H) {
      const c = Math.round(W / 2), fy = H - 10;
      return (t) => {
        interior(p, W, H, "rest", fy); Pixel.windowPane(p, c - 14, 9, 34, 21); p.sprite(["..www..", ".www...", "www....", "www....", "www....", ".www...", "..www.."], { w: p.pal.lamp }, c + 6, 14);
        const beds = [["claude", "#6b8fd6", "#93b0ea"], ["omp", "#d9805a", "#eda283"], ["codex", "#74b98a", "#a2d9b4"]]; const [a, b, l] = p.pal.wood;
        beds.forEach(([kind, q, ql], i) => { const x = c - 63 + i * 44, y = fy - 9; p.R(x, y - 9, 2, 18, b); p.R(x + 37, y - 3, 2, 12, b); p.R(x, y + 2, 39, 3, a); p.R(x, y + 2, 39, 1, l); p.R(x + 2, y - 2, 35, 4, "#e6e6ee"); p.R(x + 14, y - 4, 23, 6, q); p.R(x + 14, y - 4, 23, 1, ql); p.R(x + 14, y - 3, 3, 5, "#f4f4f5"); const breathe = Math.floor(t / 1300 + i) & 1; if (breathe) p.R(x + 18, y - 5, 14, 1, ql); Pixel.headInBed(p, x + 4, y - 7, kind); });
        p.ctx.globalAlpha = p.pal.shade * 0.72; p.R(0, 0, W, H, "#06060f"); p.ctx.globalAlpha = 1;
        beds.forEach((_, i) => Pixel.zzz(p, c - 50 + i * 44, fy - 21, t + i * 1100, "#d4d4ff"));
        // The memory meter on the wall runs down as they drop off.
        const mx = c + 36, left = 1 + Math.floor((1 + Math.cos(t / 2600)) * 1.6); p.box(mx, 11, 28, 9, "#15151b", p.pal.metal[1]); for (let i = 0; i < 6; i++) p.R(mx + 3 + i * 4, 14, 3, 3, i < left ? "#5fd38a" : "#2c2c38");
      };
    },
    notice(p, W, H) {
      const c = Math.round(W / 2), fy = H - 10;
      return (t) => {
        interior(p, W, H, "codex", fy); Pixel.shelf(p, c - 62, 10, 24, 2); Pixel.lampOn(p, c - 6, 0, 50, 40);
        Pixel.chair(p, c - 34, fy - 15); Pixel.monitor(p, c - 11, fy - 31, 25, 15, true, ["#d6dbe2", "#8fe9ff", "#68717e"], t, 61); p.bot("rest", c - 34, fy - 17 + (Math.floor(t / 260) % 5 ? 0 : 1), { blink: t % 3100 < 130 }); p.desk; Pixel.desk(p, c - 20, fy - 13, 40); Pixel.mug(p, c - 16, fy - 16, "#e08a63");
        // A courier hovers in with the card.
        const u = (t % 7000) / 7000; const dx = u < 0.25 ? (1 - u / 0.25) ** 2 * 70 : u > 0.85 ? ((u - 0.85) / 0.15) ** 2 * 70 : 0; const x = Math.round(c + 30 + dx), y = 15 + Math.round(Math.sin(t / 420) * 1.4); const m = p.pal.metal, spin = Math.floor(t / 90) & 1;
        p.R(x + (spin ? 0 : 3), y, spin ? 9 : 3, 1, m[2]); p.R(x + (spin ? 19 : 22), y, spin ? 9 : 3, 1, m[2]); p.R(x + 4, y + 1, 1, 3, m[0]); p.R(x + 23, y + 1, 1, 3, m[0]); p.box(x + 3, y + 4, 22, 6, "#f1f1f4", p.pal.ink); p.R(x + 5, y + 6, 2, 2, "#00dbe4"); p.R(x + 21, y + 6, 1, 1, Math.floor(t / 400) & 1 ? "#ff6b6b" : "#7a3434"); p.R(x + 8, y + 10, 1, 4, m[1]); p.R(x + 19, y + 10, 1, 4, m[1]);
        p.box(x - 1, y + 14, 31, 16, p.pal.white, p.pal.ink); p.sprite(["......a", ".....aa", "a...aa.", "aa.aa..", ".aaa...", "..a...."], { a: "#2f9e5b" }, x + 2, y + 18); p.R(x + 12, y + 18, 14, 2, "#3a3a43"); p.R(x + 12, y + 22, 10, 1, "#9a9aa6"); p.R(x + 12, y + 25, 13, 1, "#9a9aa6");
      };
    },
    camp(p, W, H) {
      const c = Math.round(W / 2), gy = H - 17, stars = makeStars(W, gy, Math.round(W * 0.5)); const back = still(W, H, (b) => { planet(b, c + 44, 20, 13, W, 34); hills(b, W, gy, 2.4, 12, p.pal.ground[2]); ground(b, W, gy, H); });
      return (t) => {
        sky(p, W, H, t, stars); p.ctx.drawImage(back, 0, 0); const f = Math.floor(t / 130), x = c - 8, y = gy + 5;
        for (let r = 0; r < 3; r++) { p.ctx.globalAlpha = 0.06; const w = 62 - r * 16 + (f & 1); p.R(x + 5 - w / 2, y - 6 + r, Math.round(w), 9 - r * 2, "#ffb45a"); } p.ctx.globalAlpha = 1;
        p.R(x - 1, y, 12, 2, p.pal.wood[0]); p.R(x + 1, y - 1, 8, 1, p.pal.wood[2]); const flames = [["..r...", ".ro.r.", ".royr.", "royyor", "roywyr"], ["...r..", ".r.or.", ".ryor.", "royyor", "rywyor"], [".r....", ".or.r.", "royor.", "royyor", "roywyr"]][f % 3]; p.sprite(flames, { r: "#ff6b4a", o: "#ffa03c", y: "#ffd98a", w: "#fff6dd" }, x + 2, y - 6); for (let i = 0; i < 3; i++) { const u = (t / 1600 + i / 3) % 1; p.R(x + 4 + Math.sin(u * 8 + i) * 3, y - 8 - u * 16, 1, 1, u < 0.6 ? "#ffa03c" : "#7a4a34"); }
        const log = (lx) => { p.R(lx, y - 3, 16, 4, p.pal.wood[1]); p.R(lx, y - 3, 16, 1, p.pal.wood[2]); p.R(lx + 14, y - 3, 2, 4, p.pal.wood[2]); }; log(c - 41); log(c + 20);
        p.bot("omp", c - 38, y - 17, { stand: true, blink: t % 3700 < 140 }); p.bot("rest", c + 21, y - 17, { stand: true, blink: t % 2900 < 140 });
        const say = Math.floor(t / 1500) % 4; if (say === 0 || say === 1) { bubble(p, c - 27, y - 34, 25, 11, p.pal.white); if (say) { p.R(c - 23, y - 31, 16, 1, "#3a3a43"); p.R(c - 23, y - 28, 11, 1, "#9a9aa6"); } else for (let i = 0; i < 3; i++) p.R(c - 20 + i * 5, y - 29 - (f % 3 === i ? 1 : 0), 2, 2, "#6b6b76"); } if (say >= 2) { bubble(p, c + 8, y - 34, 19, 11, "#ffe2a0"); p.R(c + 12, y - 31, 11, 1, "#5a4620"); p.R(c + 12, y - 28, 7, 1, "#a78a4a"); }
        crate(p, c + 48, gy + 3); crate(p, c - 60, gy + 2, "#8d8d9a");
      };
    },
    handoff(p, W, H) {
      const c = Math.round(W / 2), fy = H - 10;
      return (t) => {
        interior(p, W, H, "omp", fy); const u = (t % 5200) / 5200; const go = Math.min(1, Math.max(0, (u - 0.25) / 0.35)); const done = u > 0.62;
        for (const [x, on, ink, s] of [[c - 62, !done && u > 0.02, "claude", 5], [c + 38, done, "codex", 9]]) { Pixel.monitor(p, x, 14, 24, 16, on, ink === "claude" ? ["#e08a63", "#ffe0cd", "#8a5a48"] : ["#d6dbe2", "#8fe9ff", "#68717e"], t, s); }
        // The one on the left is running dry; the bar over its head says so.
        const bar = (x, v, col) => { p.box(x, fy - 25, 17, 5, "#15151b", p.pal.metal[1]); p.R(x + 1, fy - 24, Math.round(15 * v), 3, col); }; bar(c - 45, Math.max(0.07, 0.4 - u * 0.6), "#ff6b6b"); bar(c + 27, 0.9, "#5fd38a");
        p.R(c - 27, fy - 6, 54, 2, "#2c2c34"); for (let i = 0; i < 8; i++) p.R(c - 26 + ((i * 7 + (go > 0 && go < 1 ? Math.floor(t / 70) : 0)) % 53), fy - 5, 3, 1, p.pal.metal[0]); p.R(c - 24, fy - 4, 2, 4, p.pal.metal[1]); p.R(c + 22, fy - 4, 2, 4, p.pal.metal[1]);
        p.bot("claude", c - 43, fy - 16, { stand: true, asleep: done, blink: t % 3000 < 130 }); p.bot("codex", c + 29, fy - 16, { stand: true, blink: t % 3600 < 130 });
        if (u < 0.96) { const x = Math.round(c - 27 + go * 43); p.box(x, fy - 17, 12, 11, p.pal.white, p.pal.ink); p.R(x + 2, fy - 14, 8, 1, "#a27bf0"); p.R(x + 2, fy - 12, 6, 1, "#9a9aa6"); p.R(x + 2, fy - 10, 7, 1, "#9a9aa6"); }
      };
    },
    push(p, W, H) {
      const c = Math.round(W / 2), gy = H - 17, stars = makeStars(W, gy, Math.round(W * 0.45)); const back = still(W, H, (b) => { hills(b, W, gy, 5, 16, p.pal.ground[2]); ground(b, W, gy, H); });
      return (t) => {
        sky(p, W, H, t, stars); p.ctx.drawImage(back, 0, 0); const u = t % 9000; const lift = u > 5200 ? ((u - 5200) / 26) ** 1.35 : 0;
        const q = Math.min(1, u / 3600); if (q < 1) { const x = Math.round(c - 46 + q * 52); crate(p, x, gy + 1, "#d9a066"); p.bot("git", x - 13, gy - 15 + (Math.floor(t / 180) & 1), { stand: true }); } else p.bot("git", c - 40, gy - 15, { stand: true, blink: t % 2700 < 130 });
        if (u > 4300 && u < 5200) for (let i = 0; i < 3; i++) p.R(c - 26 + i * 5, gy - 28, 3, 3, i < Math.floor((u - 4300) / 300) + 1 ? "#5fd38a" : p.pal.metal[1]);
        if (lift < 130) Pixel.rocket(p, c + 21, gy + 1, t, Math.round(lift)); else { const m = p.pal.metal; p.R(c + 17, gy + 1, 23, 2, m[1]); p.R(c + 40, gy - 23, 2, 24, m[1]); }
        crate(p, c - 62, gy + 2, "#8d8d9a");
      };
    },
    screen(p, W, H) {
      const c = Math.round(W / 2), fy = H - 10;
      return (t) => {
        interior(p, W, H, "browser", fy); const x = c - 30, y = 6, w = 88, h = 45; p.box(x, y, w, h, "#f4f6f8", p.pal.ink); p.R(x + 1, y + 1, w - 2, 6, "#cfd6dc"); for (let i = 0; i < 3; i++) p.R(x + 4 + i * 4, y + 3, 2, 2, ["#ff6b6b", "#e8c25a", "#5fd38a"][i]); p.R(x + 20, y + 2, 50, 4, "#fff"); p.R(x + 22, y + 4, 23, 1, "#9aa3ad");
        p.R(x + 6, y + 12, 30, 3, "#2b2f36"); p.R(x + 6, y + 17, 26, 1, "#9aa3ad"); p.R(x + 6, y + 19, 21, 1, "#9aa3ad"); const step = Math.floor(t / 1700) % 3; const press = t % 1700 < 260; const spots = [[13, 27], [54, 20], [73, 34]]; const from = spots[(step + 2) % 3], to = spots[step]; const e = Math.min(1, (t % 1700) / 700); const cx = x + Math.round(from[0] + (to[0] - from[0]) * e), cy = y + Math.round(from[1] + (to[1] - from[1]) * e);
        p.R(x + 6, y + 25, 17, 6, step === 1 && press ? "#1b6d72" : "#23898f"); p.R(x + 9, y + 28, 10, 1, "#fff"); const tint = ["#e08a63", "#a27bf0", "#74cf8d"]; for (let i = 0; i < 2; i++) { p.R(x + 44 + i * 20, y + 11, 17, 14, tint[(i + step) % 3]); p.R(x + 46 + i * 20, y + 19, 6, 6, "#ffffff66"); p.R(x + 44 + i * 20, y + 27, 13, 1, "#2b2f36"); p.R(x + 44 + i * 20, y + 29, 9, 1, "#9aa3ad"); } p.R(x + 6, y + 36, 76, 1, "#dfe4e8"); for (let i = 0; i < 4; i++) p.R(x + 6 + i * 20, y + 39, 13, 1, "#b4bcc4");
        p.sprite(["k.....", "kk....", "kwk...", "kwwk..", "kwwwk.", "kwkkk.", "kk.k..", "...k.."], { k: "#15151b", w: "#fff" }, cx, cy);
        Pixel.plant(p, c - 62, fy - 8); p.bot("browser", c - 49, fy - 16, { stand: true, blink: t % 3300 < 130 }); p.R(c - 36, fy - 8 - (Math.floor(t / 300) & 1), 3, 2, Pixel.BOTS.browser.b);
      };
    },
    /** The docs' long shelf, and the ones reading along it. */
    library(p, W, H) {
      const fy = H - 10, c = Math.round(W / 2); const cols = ["#d9805a", "#6b8fd6", "#e8c25a", "#74b98a", "#a27bf0", "#d6dbe2", "#b9643f", "#3fc7c9"]; const N = Pixel.noise;
      const back = still(W, H, (b) => { interior(b, W, H, "claude", fy); const [a, d, l] = b.pal.wood; const bay = 66, first = (c % bay) - bay; for (let x = first; x < W; x += bay) { b.R(x, 0, 3, fy, d); b.R(x, 0, 1, fy, l); for (let r = 0; r < 4; r++) { const y = 3 + r * 15 + 13; b.R(x + 3, y, bay - 3, 2, a); b.R(x + 3, y, bay - 3, 1, l); let i = x + 4, k = 0; while (i < x + bay - 3) { const n = N(i, r * 7 + 1); const w = n > 0.75 ? 4 : n > 0.4 ? 3 : 2, h = 7 + Math.floor(N(k, i) * 5); if (n > 0.1) { const col = cols[Math.floor(N(i * 3, r) * cols.length)]; b.R(i, y - h, w, h, col); b.R(i, y - h, 1, h, "#ffffff33"); if (w > 2) b.R(i + 1, y - h + 2, w - 2, 1, "#00000044"); } i += w + (n > 0.85 ? 4 : n > 0.8 ? 1 : 0); k++; } } } });
      return (t) => {
        p.ctx.drawImage(back, 0, 0); if (p.pal.sky === "#000000") { p.ctx.globalAlpha = 0.42; p.R(0, 0, W, fy, "#0a0610"); p.ctx.globalAlpha = 1; } const book = (x, y, col, open) => { if (open) { p.R(x, y, 4, 5, "#f4f4f5"); p.R(x + 5, y, 4, 5, "#f4f4f5"); p.R(x + 4, y + 1, 1, 5, col); p.R(x, y + 5, 9, 1, col); p.R(x + 1, y + 2, 2, 1, "#9a9aa6"); p.R(x + 6, y + 2, 2, 1, "#9a9aa6"); } else p.box(x, y, 8, 10, col, p.pal.ink); };
        const m = p.pal.metal, lx = c + 74 + Math.round(Math.sin(t / 4200) * 16); if (W > 240) { p.R(lx, 2, 2, fy - 2, m[1]); p.R(lx + 11, 2, 2, fy - 2, m[1]); for (let y = 6; y < fy; y += 6) p.R(lx + 2, y, 9, 1, m[0]); p.bot("omp", lx, 21, { stand: true, blink: t % 3300 < 130 }); book(lx - 6, 24, "#f84fcc"); }
        for (const [k, dx, col] of [["claude", -112, "#6b8fd6"], ["codex", -26, "#d9805a"], ["rest", 26, "#74b98a"]]) { const x = c + dx; if (x < 4) continue; p.R(x - 4, fy - 5, 22, 5, p.pal.wood[1]); p.R(x - 4, fy - 5, 22, 1, p.pal.wood[2]); p.bot(k, x, fy - 21, { stand: true, blink: (t + dx * 37) % 3000 < 130 }); book(x + 2, fy - 11, col, true); }
        Pixel.lampOn(p, c + 6, 0, 80, 60);
      };
    },
    /** The last look: the planet's edge, the pad, an empty room waiting. */
    dock(p, W, H) {
      const gy = H - 24, wide = W > 250, stars = makeStars(W, gy, Math.round(W * 0.4)).filter((s) => (wide ? s.x > W * 0.46 || s.y < 14 : s.y > 88 || s.y < 10)); const px = wide ? Math.round(W * 0.74) : Math.round(W / 2); const back = still(W, H, (b) => { planet(b, px, gy + 34, wide ? 108 : 66, W, H); hills(b, W, gy, 0.6, 14, p.pal.ground[2]); hills(b, W, gy + 2, 3, 7, p.pal.ground[1]); ground(b, W, gy, H); });
      return (t) => {
        sky(p, W, H, t, stars); p.ctx.drawImage(back, 0, 0); const x = px - 60, y = gy - 50;
        p.R(x - 4, y - 4, Pixel.RW + 8, Pixel.RH + 9, p.pal.ink); p.R(x - 3, y - 3, Pixel.RW + 6, Pixel.RH + 7, p.pal.hull); p.R(x - 3, y - 3, Pixel.RW + 6, 1, p.pal.hullHi); for (const i of [4, Pixel.RW - 12]) p.R(x + i, y + Pixel.RH + 5, 8, 4, p.pal.hullLo);
        Pixel.room(p, "omp", x, y, t, { on: true }, false); const mx = x + 14; p.R(mx, y - 18, 1, 15, p.pal.metal[0]); p.R(mx - 3, y - 12, 7, 1, p.pal.metal[1]); p.R(mx - 1, y - 20, 3, 2, t % 2000 < 320 ? "#ff6b6b" : "#7a3434");
        ["claude", "codex", "rest"].forEach((k, i) => { if (!wide && i) return; const w = Math.floor(t / 210 + i) & 1; const bx = x + Pixel.RW + 14 + i * 21; p.bot(k, bx, gy - 13 - w, { stand: true, blink: (t + i * 900) % 3100 < 130 }); crate(p, bx + 1, gy - 14 - w, ["#d9a066", "#8d8d9a", "#c98a52"][i]); });
      };
    },
  };
  function still(W, H, draw) { const c = document.createElement("canvas"); c.width = W; c.height = H; draw(painter(c.getContext("2d"), palette())); return c; }
  for (const el of document.querySelectorAll("canvas[data-scene]")) mount(el, (ctx, canvas, r) => { const W = Math.ceil(r.width / SCALE), H = Math.round(r.height / SCALE); canvas.width = W; canvas.height = H; const draw = SCENES[el.dataset.scene](painter(ctx, palette()), W, H); return { draw }; });
})();
