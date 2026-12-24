/* ObliOne's pixel world: a station where every agent has a room. Everything is drawn from code
   on a small canvas and scaled up whole, so a pixel is a pixel at any size. */
(() => {
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const noise = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

  const NIGHT = {
    sky: "#000000", star: ["#5b5b66", "#9a9aa6", "#f4f4f5"], planet: ["#1d1230", "#3c2470", "#6b43bd", "#9362f4"], rim: ["#00dbe4", "#8ff3f7"], dust: "#6f6f7c",
    ground: ["#26262c", "#1c1c21", "#141418", "#3a3a43"], hull: "#34343c", hullHi: "#5c5c68", hullLo: "#212127", ink: "#0b0b0e", floor: "#4a4a55", floorLo: "#2d2d35",
    wall: { claude: ["#3b2722", "#472f28"], codex: ["#22303b", "#293b49"], omp: ["#2b2145", "#352955"], browser: ["#16333a", "#1b4048"], git: ["#20352a", "#284335"], rest: ["#24243c", "#2c2c4a"] },
    wood: ["#8a5a3c", "#6a432c", "#a97450"], metal: ["#8d8d9a", "#62626e", "#b9b9c4"], glass: "#06060a", leaf: ["#5fd38a", "#3a9a61"], lamp: "#ffd98a", shade: 0.66, white: "#f4f4f5", paper: "#d8d8df",
  };
  const DAY = {
    sky: "#fffcf3", star: ["#e4dac6", "#d8ccb3", "#c9b896"], planet: ["#f6dccb", "#efc3a8", "#e4a07c", "#d9805a"], rim: ["#a8432f", "#7f2f20"], dust: "#d9c6ab",
    ground: ["#d9cfbb", "#cbbfa8", "#b9ab91", "#ece4d3"], hull: "#c9bfad", hullHi: "#efe8d9", hullLo: "#a3977f", ink: "#4a4136", floor: "#a08d72", floorLo: "#84735a",
    wall: { claude: ["#f0d3c2", "#f5dfd1"], codex: ["#cfdde2", "#dbe7ea"], omp: ["#dccfea", "#e6dcf1"], browser: ["#c3e0dd", "#d1e9e6"], git: ["#cfe0c5", "#dbe9d2"], rest: ["#d5d3e6", "#e0deee"] },
    wood: ["#a8734d", "#865738", "#c89467"], metal: ["#8f897d", "#6b655a", "#bdb6a7"], glass: "#2b2a33", leaf: ["#4d9a5c", "#33713f"], lamp: "#ffe3a1", shade: 0.42, white: "#ffffff", paper: "#fffaf0",
  };
  const BOTS = {
    claude: { b: "#e08a63", s: "#b9643f", l: "#f4b192", e: "#ffe9d6" },
    codex: { b: "#d6dbe2", s: "#9aa3b0", l: "#ffffff", e: "#8fe9ff" },
    omp: { b: "#a27bf0", s: "#7450c2", l: "#c9b0ff", e: "#ffb3ec" },
    browser: { b: "#3fc7c9", s: "#23898f", l: "#93ecec", e: "#fff6c9" },
    git: { b: "#74cf8d", s: "#46975f", l: "#b4f0c4", e: "#fff6c9" },
    rest: { b: "#f0c05a", s: "#bd8a2c", l: "#ffe2a0", e: "#fff6dd" },
  };
  // k outline, b body, s its shade, l its light, d visor, e eye, r antenna light, m metal
  const SIT = [
    ".....r.......", ".....k.......", "..kkkkkkkk...", ".klllbbbbbk..", ".kbbbddddddk.", ".kbbbdeddedk.", ".kbbbddddddk.", ".ksbbbbbbsk..", "..kkkkkkkk...", "...klbbbk....", "..klbbbbbkkk.", "..kbbbbbbbbbk", "..ksbbbbskkk.", "..ksssssskk..", "...kkkkkkkk..", "......kmk.kmk", "......kkkkkkk",
  ];
  const STAND = [
    "......r......", "......k......", "..kkkkkkkkk..", ".klllbbbbbbk.", ".kbdddddddbk.", ".kbddeddedbk.", ".kbdddddddbk.", ".ksbbbbbbbsk.", "..kkkkkkkkk..", "..klbbbbbbk..", ".kbbbbbbbbbk.", ".kbkbbbbbkbk.", ".kkkbbbbbkkk.", "...ksssssk...", "...kmk.kmk...", "...kkk.kkk...",
  ];

  function painter(ctx, pal) {
    const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
    const box = (x, y, w, h, fill, line) => { R(x, y, w, h, line); R(x + 1, y + 1, w - 2, h - 2, fill); };
    const sprite = (rows, map, x, y) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = map[row[i]]; if (c) R(x + i, y + j, 1, 1, c); } });
    /** Ordered dither: `at(i, j)` gives how much of `c` covers each pixel, 0 to 1. */
    const dither = (x, y, w, h, c, at) => { ctx.fillStyle = c; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (at(i, j) > BAYER[((y + j) & 3) * 4 + ((x + i) & 3)]) ctx.fillRect(x + i, y + j, 1, 1); };
    const bot = (kind, x, y, { stand, asleep, blink, bright } = {}) => {
      const c = BOTS[kind];
      const map = { k: pal.ink, b: c.b, s: c.s, l: c.l, d: "#15151b", e: asleep || blink ? "#15151b" : c.e, r: asleep ? c.s : bright ? c.e : c.l, m: pal.metal[1] };
      const rows = stand ? STAND : SIT;
      sprite(rows, map, x, y);
      if (asleep || blink) { const ry = y + 5; for (const i of [5, 8]) R(x + i, ry, 2, 1, c.s); }
    };
    return { ctx, pal, R, box, sprite, dither, bot };
  }

  // ---------- furniture ----------
  const desk = (p, x, y, w) => { const [a, b, l] = p.pal.wood; p.R(x, y, w, 1, l); p.R(x, y + 1, w, 2, a); p.R(x, y + 3, w, 1, p.pal.ink); for (const i of [x + 2, x + w - 4]) { p.R(i, y + 4, 2, 8, b); } };
  const monitor = (p, x, y, w, h, on, ink, t, seed) => {
    p.box(x, y, w, h, on ? p.pal.glass : "#15151b", p.pal.ink);
    p.R(x + w / 2 - 1, y + h, 3, 2, p.pal.metal[1]); p.R(x + w / 2 - 3, y + h + 2, 7, 1, p.pal.metal[0]);
    if (!on) return;
    const rows = Math.floor((h - 3) / 2); const step = Math.floor(t / 420);
    for (let i = 0; i < rows; i++) { const n = noise(seed, step + i); const indent = 1 + Math.floor(noise(seed + 7, step + i) * 3); const len = Math.min(w - 4 - indent, 2 + Math.floor(n * (w - 6)));
      const last = i === rows - 1; const show = last ? Math.floor(len * ((t % 420) / 420)) : len;
      p.R(x + 1 + indent, y + 2 + i * 2, show, 1, n > 0.72 ? ink[1] : n > 0.3 ? ink[0] : ink[2]); }
  };
  const windowPane = (p, x, y, w, h) => { p.box(x, y, w, h, p.pal.sky, p.pal.hullHi); p.R(x + Math.floor(w / 2), y, 1, h, p.pal.hullHi); for (let i = 0; i < 4; i++) p.R(x + 2 + Math.floor(noise(x, i) * (w - 4)), y + 2 + Math.floor(noise(i, y) * (h - 4)), 1, 1, p.pal.star[2 - (i & 1)]); };
  const plant = (p, x, y) => { const [a, b] = p.pal.leaf; p.sprite(["..a.b..", "a.ab.a.", ".aabab.", "..aba..", "...b...", ".ooooo.", ".owwwo.", "..www.."], { a, b, o: p.pal.wood[2], w: p.pal.wood[0] }, x, y); };
  const lampOn = (p, x, y, w, h) => { p.R(x - 3, y, 7, 1, p.pal.metal[0]); p.R(x - 2, y + 1, 5, 1, p.pal.lamp); for (const [k, a] of [[1, 0.09], [0.62, 0.1]]) { p.ctx.globalAlpha = a; for (let j = 0; j < h; j++) { const half = Math.round((3 + j * 0.55) * k); p.R(x - half, y + 2 + j, half * 2 + 1, 1, p.pal.lamp); } } p.ctx.globalAlpha = 1; };
  const mug = (p, x, y, c) => { p.R(x, y, 3, 3, c); p.R(x + 3, y + 1, 1, 1, c); };
  const shelf = (p, x, y, w, rows) => { const cols = ["#d9805a", "#6b8fd6", "#e8c25a", "#74b98a", "#a27bf0", "#d6dbe2"]; for (let r = 0; r < rows; r++) { const yy = y + r * 10; p.R(x, yy + 9, w, 1, p.pal.wood[0]); let i = 1; let k = 0; while (i < w - 2) { const n = noise(x + k, yy); const bw = n > 0.7 ? 2 : 1; const bh = 5 + Math.floor(n * 4); if (n > 0.12) p.R(x + i, yy + 9 - bh, bw, bh, cols[Math.floor(noise(k, x + r) * cols.length)]); i += bw + (n > 0.5 ? 0 : 1); k++; } } };

  // ---------- rooms: each 84 × 44 inside, the floor its last 4 rows ----------
  const RW = 84, RH = 44;
  function shell(p, x, y, kind) { const [a, b] = p.pal.wall[kind]; p.R(x, y, RW, RH, a); p.dither(x, y, RW, RH - 4, b, (i, j) => 0.9 - j / 30); p.R(x, y + 33, RW, 1, a); p.R(x, y + RH - 5, RW, 1, p.pal.floorLo); p.R(x, y + RH - 4, RW, 4, p.pal.floor); for (let i = (x * 3) % 9; i < RW; i += 9) p.R(x + i, y + RH - 3, 1, 3, p.pal.floorLo); }
  const chair = (p, x, y) => { p.R(x, y, 2, 9, p.pal.metal[1]); p.R(x, y + 8, 9, 2, p.pal.metal[1]); p.R(x + 4, y + 10, 1, 4, p.pal.metal[0]); p.R(x + 1, y + 14, 7, 1, p.pal.metal[1]); };

  const ROOMS = {
    claude(p, x, y, t, s) {
      shelf(p, x + 5, y + 6, 20, 2); plant(p, x + 6, y + 31); windowPane(p, x + 30, y + 7, 15, 12);
      if (s.on) lampOn(p, x + 62, y, 40, 26);
      chair(p, x + 38, y + 25); monitor(p, x + 59, y + 11, 20, 13, s.on, ["#e08a63", "#ffe0cd", "#8a5a48"], t, 11); desk(p, x + 50, y + 27, 31); mug(p, x + 54, y + 24, "#f4f4f5"); p.R(x + 71, y + 26, 7, 1, p.pal.metal[2]);
    },
    codex(p, x, y, t, s) {
      p.box(x + 6, y + 6, 30, 19, p.pal.white, p.pal.metal[1]); const k = "#5b6573";
      p.box(x + 9, y + 9, 7, 5, p.pal.white, k); p.box(x + 23, y + 9, 9, 5, p.pal.white, "#d9805a"); p.box(x + 16, y + 17, 8, 5, p.pal.white, "#3f8fd0"); p.R(x + 17, y + 11, 5, 1, k); p.R(x + 27, y + 14, 1, 5, k); p.R(x + 25, y + 19, 2, 1, k); p.R(x + 12, y + 14, 1, 6, k); p.R(x + 12, y + 19, 3, 1, k);
      if (s.on) lampOn(p, x + 60, y, 44, 26);
      chair(p, x + 36, y + 25); monitor(p, x + 52, y + 13, 14, 11, s.on, ["#d6dbe2", "#8fe9ff", "#68717e"], t, 23); monitor(p, x + 67, y + 10, 14, 14, s.on, ["#8fe9ff", "#d6dbe2", "#3f7d8d"], t + 300, 31); desk(p, x + 48, y + 27, 34);
      p.R(x + 8, y + 34, 12, 6, p.pal.wood[0]); p.R(x + 8, y + 34, 12, 1, p.pal.wood[2]); p.R(x + 13, y + 34, 2, 6, p.pal.paper);
    },
    omp(p, x, y, t, s) {
      for (let r = 0; r < 2; r++) { const rx = x + 4 + r * 14; p.box(rx, y + 9, 13, 31, "#1a1a22", p.pal.ink); for (let i = 0; i < 6; i++) { p.R(rx + 2, y + 12 + i * 4, 9, 2, "#2c2c38"); const live = s.on && noise(r * 9 + i, Math.floor(t / 260)) > 0.35; p.R(rx + 3, y + 12 + i * 4, 1, 1, live ? "#5fd38a" : "#3b3b48"); p.R(rx + 5, y + 12 + i * 4, 1, 1, live && i & 1 ? "#f84fcc" : "#3b3b48"); } }
      p.sprite(["...ppppp....", "..pvvvvvp.cc", ".pvvvvvvcc..", ".vvvvvccvp..", ".vvvccvvvv..", ".vccvvvvvp..", "cc.vvvvvp...", "c...ppp....."], { p: "#f84fcc", v: "#9362f4", c: "#00dbe4" }, x + 36, y + 6);
      if (s.on) lampOn(p, x + 66, y, 34, 26);
      chair(p, x + 40, y + 25); monitor(p, x + 58, y + 9, 23, 15, s.on, ["#c9b0ff", "#ffb3ec", "#6b4fb0"], t, 47); desk(p, x + 52, y + 27, 30); mug(p, x + 54, y + 24, "#f84fcc");
    },
    browser(p, x, y, t, s) {
      p.box(x + 34, y + 5, 46, 27, s.on ? p.pal.white : "#15151b", p.pal.ink);
      if (s.on) { p.R(x + 35, y + 6, 44, 4, "#cfd6dc"); for (let i = 0; i < 3; i++) p.R(x + 37 + i * 3, y + 7, 2, 2, ["#ff6b6b", "#e8c25a", "#5fd38a"][i]); p.R(x + 48, y + 7, 24, 2, "#ffffff"); const step = Math.floor(t / 900) % 4; p.R(x + 38, y + 13, 18, 11, ["#3fc7c9", "#e08a63", "#a27bf0", "#74cf8d"][step]); p.R(x + 40, y + 19, 6, 5, "#ffffff66"); p.R(x + 47, y + 16, 7, 8, "#ffffff44"); for (let i = 0; i < 5; i++) p.R(x + 60, y + 13 + i * 3, i % 2 ? 11 : 15, 1, "#7d8791"); p.R(x + 60, y + 27, 9, 3, "#23898f"); p.R(x + 38, y + 27, 14, 1, "#b4bcc4"); const cx = x + 62 + Math.round(Math.sin(t / 700) * 6), cy = y + 22 + Math.round(Math.cos(t / 900) * 4); p.sprite(["k..", "kk.", "kwk", "kkk"], { k: "#15151b", w: "#fff" }, cx, cy); }
      plant(p, x + 4, y + 31); p.R(x + 4, y + 8, 12, 9, p.pal.metal[1]); p.R(x + 5, y + 9, 10, 7, "#3fc7c9"); p.R(x + 7, y + 11, 3, 3, p.pal.leaf[0]); p.R(x + 11, y + 10, 2, 2, p.pal.leaf[1]); if (s.on) { p.ctx.globalAlpha = 0.07; for (let j = 0; j < 4; j++) p.R(x + 34 - j * 2, y + 32, 46 + j * 3, 8 - j * 2, "#ffffff"); p.ctx.globalAlpha = 1; }
      p.R(x + 76, y + 34, 3, 6, p.pal.metal[1]); p.R(x + 72, y + 33, 11, 1, p.pal.metal[0]);
    },
    git(p, x, y, t, s) {
      // Branches on the wall: commits travel along the pipes.
      const pipe = "#5fd38a", dim = p.pal.metal[1]; p.R(x + 5, y + 13, 52, 2, dim); p.R(x + 16, y + 7, 2, 7, dim); p.R(x + 16, y + 6, 26, 2, dim); p.R(x + 40, y + 7, 2, 7, dim);
      for (const [cx, cy] of [[8, 12], [21, 5], [32, 5], [28, 12], [50, 12]]) p.box(x + cx, y + cy, 4, 4, s.on ? pipe : dim, p.pal.ink);
      if (s.on) { const u = (t / 40) % 52; p.R(x + 5 + u, y + 13, 3, 2, "#fff6c9"); }
      p.box(x + 65, y, 13, 26, p.pal.wall.git[0], p.pal.metal[0]); p.ctx.globalAlpha = 0.3; p.R(x + 67, y + 1, 2, 24, "#ffffff"); p.ctx.globalAlpha = 0.12; p.R(x + 74, y + 1, 1, 24, "#ffffff"); p.ctx.globalAlpha = 1;
      p.R(x + 24, y + 31, 56, 3, "#2c2c34"); for (let i = 0; i < 8; i++) p.R(x + 25 + i * 7 + (s.on ? Math.floor(t / 90) % 7 : 0), y + 32, 3, 1, p.pal.metal[0]); for (const i of [27, 50, 75]) p.R(x + i, y + 34, 2, 6, p.pal.metal[1]);
      const box = (bx, by, c) => { p.box(x + bx, y + by, 9, 8, c, p.pal.ink); p.R(x + bx + 4, y + by + 1, 1, 6, "#fff6c9"); };
      if (s.on) { const q = (t / 55) % 90; const c = ["#d9a066", "#c98a52"][Math.floor(t / (55 * 90)) & 1]; if (q < 42) box(25 + q, 23, c); else if (q < 66) box(67, 23 - (q - 42) * 1.1 > 0 ? 23 - (q - 42) * 1.1 : 0, c); if (q > 24) box(25 + (q - 24) * 0.0 , 23, "#d9a066"); } else { box(30, 23, "#d9a066"); box(46, 23, "#c98a52"); }
      p.box(x + 4, y + 31, 10, 9, "#c98a52", p.pal.ink); p.R(x + 8, y + 32, 1, 7, "#fff6c9");
    },
    rest(p, x, y, t, s) {
      windowPane(p, x + 6, y + 6, 20, 14); p.sprite([".ww.", "ww..", "ww..", ".ww."], { w: p.pal.lamp }, x + 18, y + 9);
      // Bunks: the lower one belongs to whoever is resting.
      const [a, b, l] = p.pal.wood; for (const by of [18, 34]) { p.R(x + 42, y + by, 38, 2, a); p.R(x + 42, y + by, 38, 1, l); p.R(x + 43, y + by - 4, 36, 4, "#e6e6ee"); p.R(x + 54, y + by - 5, 25, 5, by === 18 ? "#6b8fd6" : "#d9805a"); p.R(x + 54, y + by - 5, 25, 1, by === 18 ? "#93b0ea" : "#eda283"); } p.R(x + 41, y + 8, 2, 32, b); p.R(x + 79, y + 8, 2, 32, b); for (let i = 0; i < 4; i++) p.R(x + 35, y + 16 + i * 6, 6, 1, l); p.R(x + 35, y + 14, 1, 26, b);
      p.R(x + 7, y + 32, 13, 8, p.pal.wood[0]); p.R(x + 7, y + 32, 13, 1, p.pal.wood[2]); p.R(x + 13, y + 35, 1, 2, p.pal.lamp); p.R(x + 11, y + 26, 5, 1, p.pal.lamp); p.R(x + 13, y + 27, 1, 5, p.pal.metal[0]); if (s.on) lampOn(p, x + 13, y + 24, 30, 14);
    },
  };
  const SEAT = { claude: [38, 23], codex: [36, 23], omp: [40, 23], browser: [22, 24], git: [13, 24], rest: [24, 23] };
  const headInBed = (p, x, y, kind) => { const c = BOTS[kind]; p.sprite([".kkkkkk.", "klllbbbk", "kbddddbk", "kbddddbk", "ksbbbbsk"], { k: p.pal.ink, b: c.b, s: c.s, l: c.l, d: "#15151b" }, x, y); p.R(x + 3, y + 3, 1, 1, c.s); p.R(x + 5, y + 3, 1, 1, c.s); };
  const zzz = (p, x, y, t, c) => { for (let i = 0; i < 3; i++) { const u = (t / 3200 + i / 3) % 1; if (u > 0.92) continue; const big = u > 0.45; const zx = x + Math.round(u * 9), zy = y - Math.round(u * 17); p.sprite(big ? ["zzzz", "..z.", ".z..", "zzzz"] : ["zzz", ".z.", "zzz"], { z: c }, zx, zy); } };

  function room(p, kind, x, y, t, s, hot) {
    shell(p, x, y, kind); ROOMS[kind](p, x, y, t, s);
    const [bx, by] = SEAT[kind]; const seed = kind.length * 911; const blink = (t + seed) % 3400 < 130;
    if (kind === "rest") { headInBed(p, x + 44, y + 11, "codex"); if (s.on) p.bot("rest", x + bx - 3, y + 24, { stand: true, blink }); else headInBed(p, x + 44, y + 27, "rest"); }
    else if (kind === "browser" || kind === "git") p.bot(kind, x + bx, y + by + (s.on && Math.floor(t / 500) & 1 ? 0 : 0), { stand: true, asleep: !s.on, blink });
    else { const bob = s.on ? Math.floor((t + seed) / 240) % 4 === 0 ? 1 : 0 : 1; p.bot(kind, x + bx, y + by - 1 + bob, { asleep: !s.on, blink, bright: s.on && Math.floor(t / 600) & 1 });
      if (s.on) { const h = Math.floor(t / 130) & 1; p.R(x + bx + 12, y + by + 10 + h, 2, 1, BOTS[kind].b); } }
    if (!s.on) { p.ctx.globalAlpha = p.pal.shade; p.R(x, y, RW, RH, "#06060f"); p.ctx.globalAlpha = 1; zzz(p, x + (kind === "rest" ? 54 : bx + 10), y + (kind === "rest" ? 26 : by + 1), t + seed, "#c9c9ff"); if (kind === "rest") zzz(p, x + 54, y + 12, t, "#c9c9ff"); }
    if (hot) { p.R(x, y, RW, 1, p.pal.white); p.R(x, y + RH - 1, RW, 1, p.pal.white); p.R(x, y, 1, RH, p.pal.white); p.R(x + RW - 1, y, 1, RH, p.pal.white); }
  }

  // ---------- the outside ----------
  function sky(p, W, H, t, stars) { const { pal } = p; p.R(0, 0, W, H, pal.sky); for (const s of stars) { const tw = Math.sin(t / 900 + s.p); p.R(s.x, s.y, 1, 1, pal.star[s.k === 2 && tw < 0 ? 1 : s.k]); if (s.k === 2 && s.p > 5.6 && tw > 0.5) { p.R(s.x - 1, s.y, 3, 1, pal.star[1]); p.R(s.x, s.y - 1, 1, 3, pal.star[1]); p.R(s.x, s.y, 1, 1, pal.star[2]); } } }
  /** A great planet rising behind the station, lit along its upper edge. */
  function planet(p, cx, cy, r, W, H) {
    const { pal } = p; for (let y = Math.max(0, cy - r - 26); y < Math.min(H, cy + r); y++) for (let x = Math.max(0, cx - r - 30); x < Math.min(W, cx + r + 30); x++) {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy); if (d > r) { const out = (d - r) / 26; if (out < 1 && dy < 0 && noise(x, y) < 0.2 * (1 - out) ** 2.4) p.R(x, y, 1, 1, out < 0.25 ? pal.rim[0] : pal.dust); continue; }
      const edge = r - d; const lit = (-dy * 0.86 - dx * 0.34) / r;
      if (edge < 2.4 && lit > 0.1) { p.R(x, y, 1, 1, pal.rim[edge < 1 ? 1 : 0]); continue; }
      const depth = edge / r; let v = 0.96 + lit * 0.2 - depth * (r < 40 ? 0.7 : pal === NIGHT ? 4.1 : 2.6) + Math.sin(dy / 6 + Math.sin(dx / 17) * 1.6) * 0.09;
      v = v * 3 + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * 1.1 + (noise(x, y) - 0.5) * 0.7; const k = Math.max(-1, Math.min(3, Math.round(v))); if (k >= 0) p.R(x, y, 1, 1, pal.planet[k]); }
  }
  function ground(p, W, y, H) { const { pal } = p; const top = (x) => y + Math.round(Math.sin(x / 31) * 1.6 + Math.sin(x / 11 + 2) * 0.8); for (let x = 0; x < W; x++) { const h = top(x); p.R(x, h, 1, H - h, pal.ground[1]); p.R(x, h, 1, 1, pal.ground[3]); p.R(x, h + 1, 1, 2, pal.ground[0]); } p.dither(0, y + 6, W, H - y - 6, pal.ground[2], (i, j) => 0.15 + j / 22); for (let i = 0; i < W / 26; i++) { const cx = Math.floor(noise(i, 3) * W), cy = y + 8 + Math.floor(noise(i, 9) * (H - y - 12)), w = 5 + Math.floor(noise(i, 5) * 10); p.R(cx, cy, w, 1, pal.ground[2]); p.R(cx + 1, cy + 1, w - 2, 1, pal.ground[2]); p.R(cx + 1, cy + 2, w - 2, 1, pal.ground[0]); } }
  function hills(p, W, y, seed, h, c) { for (let x = 0; x < W; x++) { const k = Math.round((Math.sin(x / 47 + seed) * 0.5 + 0.5) * h * 0.7 + (Math.sin(x / 17 + seed * 3) * 0.5 + 0.5) * h * 0.3); p.R(x, y - k, 1, k + 4, c); } }
  function dish(p, x, y, t) { const m = p.pal.metal; p.R(x + 13, y - 20, 2, 20, m[1]); p.R(x + 8, y - 1, 12, 2, m[1]); p.R(x + 10, y - 8, 1, 7, m[1]); p.R(x + 17, y - 8, 1, 7, m[1]); p.sprite(["l...........", "lm..........", "llm.......r.", ".lmm.....m..", ".llmm...m...", "..llmm.m....", "..lllmmm....", "...llllmmm..", "....lllllmmm", "......lllll."], { l: m[2], m: m[0], r: Math.floor(t / 700) & 1 ? "#ff6b6b" : m[1] }, x + 6, y - 30); }
  function rocket(p, x, y, t, lift) { const m = p.pal.metal; const yy = y - lift; if (lift > 0) { for (let i = 0; i < 46; i++) { const n = noise(i, Math.floor(t / 60)); p.R(x + 7 + (n - 0.5) * (4 + i * 0.5), yy + 1 + i * 0.7, 2, 2, i < 12 ? "#fff6c9" : i < 24 ? "#ffb45a" : p.pal.ground[3]); } }
    p.sprite(["......kk......", ".....kwwk.....", "....kwwwwk....", "....kwwwmk....", "...kwwwwmmk...", "...kwkkkkmk...", "...kwkcckmk...", "...kwkcckmk...", "...kwkkkkmk...", "...kwwwwmmk...", "...kpppppqk...", "...kwwwwmmk...", "...kwwwwmmk...", "...kwwwwmmk...", "..kkwwwwmmkk..", ".kpkwwwwmmkqk.", "kppkwwwwmmkqqk", "kppkwwwwmmkqqk", "kpkkkkkkkkkkqk", "kk..kmmmmk..kk", ".....kkkk....."], { k: p.pal.ink, w: "#f1f1f4", m: "#bcbcc8", c: "#00dbe4", p: "#f84fcc", q: "#b52f94" }, x, yy - 21);
    p.R(x - 4, y, 23, 2, m[1]); p.R(x - 2, y + 2, 2, 3, m[1]); p.R(x + 15, y + 2, 2, 3, m[1]); p.R(x + 19, y - 24, 2, 24, m[1]); for (let i = 0; i < 6; i++) p.R(x + 17, y - 22 + i * 4, 4, 1, m[0]); }
  const crate = (p, x, y, c = "#c98a52") => { p.box(x, y - 10, 11, 10, c, p.pal.ink); p.R(x + 1, y - 6, 9, 1, "#00000033"); p.R(x + 5, y - 9, 1, 8, "#fff6c955"); };
  const rover = (p, x, y, t) => { const m = p.pal.metal; p.box(x, y - 12, 22, 7, "#e8e8ee", p.pal.ink); p.R(x + 2, y - 10, 5, 3, "#00dbe4"); p.R(x + 15, y - 18, 1, 6, m[1]); p.box(x + 12, y - 21, 7, 4, m[0], p.pal.ink); p.R(x + 17, y - 20, 1, 2, "#00dbe4"); for (const i of [1, 8, 15]) { p.box(x + i, y - 6, 6, 6, "#2c2c34", p.pal.ink); p.R(x + i + 2, y - 4, 2, 2, m[0]); } if (Math.floor(t / 900) & 1) p.R(x + 20, y - 9, 1, 1, "#5fd38a"); };

  const ORDER = ["claude", "codex", "omp", "browser", "git", "rest"];
  const GAP = 3, SHAFT = 17, SW = RW * 3 + GAP * 4 + SHAFT, ROOF = 20, SH = RH * 2 + GAP * 3;
  /** Where the rooms sit once the station stands at (x, y) = its top-left. */
  const placeRooms = (x, y) => ORDER.map((kind, i) => { const c = i % 3, r = Math.floor(i / 3); return { kind, x: x + GAP + c * (RW + GAP) + (c > 0 ? SHAFT : 0), y: y + GAP + r * (RH + GAP) }; });

  function hull(p, x, y, t) {
    const { pal } = p, m = pal.metal;
    // On the roof: panels, a mast, a tank, the hatch.
    for (const sx of [x + 14, x + 46]) { p.R(sx + 13, y - 6, 2, 6, m[1]); for (let j = 0; j < 8; j++) { const off = 8 - j; p.R(sx + off, y - 14 + j, 24, 1, j % 3 === 0 ? "#7aa0ea" : "#3a5fb0"); for (const k of [6, 12, 18]) p.R(sx + off + k, y - 14 + j, 1, 1, "#22407f"); } }
    const mx = x + GAP * 2 + RW + 7; p.R(mx, y - 34, 1, 34, m[0]); p.R(mx - 4, y - 24, 9, 1, m[1]); p.R(mx - 2, y - 29, 5, 1, m[1]); const beat = (t % 2000) < 320; p.R(mx - 1, y - 36, 3, 2, beat ? "#ff6b6b" : "#7a3434"); if (beat) { p.R(mx - 3, y - 35, 1, 1, "#ff6b6b"); p.R(mx + 3, y - 35, 1, 1, "#ff6b6b"); }
    p.box(x + 158, y - 13, 26, 13, m[0], pal.ink); p.R(x + 159, y - 12, 24, 3, m[2]); p.R(x + 166, y - 13, 1, 13, m[1]); p.R(x + 175, y - 13, 1, 13, m[1]); p.R(x + 190, y - 6, 20, 6, pal.hullLo); p.R(x + 190, y - 7, 20, 1, pal.hullHi); for (let i = 0; i < 3; i++) p.R(x + 193 + i * 5, y - 4, 3, 1, pal.ink);
    p.box(x + 232, y - 9, 18, 9, pal.hull, pal.ink); p.R(x + 234, y - 7, 14, 1, pal.hullHi); p.R(x + 238, y - 14, 1, 5, m[0]); p.R(x + 243, y - 17, 1, 8, m[0]);
    p.R(x - 1, y - 1, SW + 2, SH + 2, pal.ink); p.R(x, y, SW, SH, pal.hull); p.R(x, y, SW, 1, pal.hullHi); p.R(x, y + SH - 1, SW, 1, pal.hullLo); for (let i = 4; i < SW; i += 13) p.R(x + i, y + 1, 1, 1, pal.hullLo);
    // The shaft with its ladder joins the floors.
    const lx = x + GAP * 2 + RW - 1, ly = y + GAP; p.R(lx, ly, SHAFT - 1, SH - GAP * 2, pal.hullLo); p.dither(lx, ly, SHAFT - 1, SH - GAP * 2, pal.ink, (i) => (i < 2 || i > SHAFT - 5 ? 0.5 : 0.12)); p.R(lx + 4, ly, 1, SH - GAP * 2, m[0]); p.R(lx + 11, ly, 1, SH - GAP * 2, m[0]); for (let i = 2; i < SH - 8; i += 4) p.R(lx + 5, ly + i, 6, 1, m[1]);
    for (const i of [8, 78, 200, SW - 18]) { p.R(x + i, y + SH + 1, 8, 4, pal.hullLo); p.R(x + i - 2, y + SH + 5, 12, 2, m[1]); }
  }

  function mount(canvas, setup, { fps = 12 } = {}) {
    const ctx = canvas.getContext("2d"); const still = matchMedia("(prefers-reduced-motion: reduce)").matches; let api, seen = false, last = 0;
    const frame = (now) => { if (!seen) return; if (now - last > 1000 / fps) { last = now; api.draw(still ? 1500 : now); } if (!still) requestAnimationFrame(frame); };
    const build = () => { const r = canvas.getBoundingClientRect(); if (!r.width) return; api = setup(ctx, canvas, r); api.draw(still ? 1500 : performance.now()); };
    new ResizeObserver(build).observe(canvas); new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && api) requestAnimationFrame(frame); }).observe(canvas);
    addEventListener("oblione:theme", build); build(); return { redraw: () => api?.draw(performance.now()) };
  }
  const palette = () => (document.documentElement.dataset.theme === "paper" ? DAY : NIGHT);
  const makeStars = (W, H, n) => Array.from({ length: n }, (_, i) => ({ x: Math.floor(noise(i, 1) * W), y: Math.floor(noise(i, 2) * H), k: noise(i, 4) > 0.86 ? 2 : noise(i, 4) > 0.5 ? 1 : 0, p: noise(i, 6) * 6.28 }));

  /** The station. `state` maps a room to whether its agent is awake; `onPlace` hears where the rooms are, in CSS px. */
  function station(canvas, state, onPlace) {
    const world = { hot: null, launch: 0 };
    const m = mount(canvas, (ctx, el, r) => {
      const scale = r.width < 900 ? r.width / 300 : Math.max(3, Math.round(r.width / 520)); const W = Math.ceil(r.width / scale), H = Math.round(r.height / scale); el.width = W; el.height = H; const pal = palette(); const p = painter(ctx, pal);
      const gy = H - 17, sx = Math.round((W - SW) / 2), sy = gy - SH - 5; const rooms = placeRooms(sx, sy); const stars = makeStars(W, gy, Math.round(W * 0.34));
      onPlace?.(rooms.map((q) => ({ kind: q.kind, x: q.x * scale, y: q.y * scale, w: RW * scale, h: RH * scale })));
      const back = document.createElement("canvas"); back.width = W; back.height = H; const bp = painter(back.getContext("2d"), pal); planet(bp, Math.round(W / 2), gy + 62, Math.min(215, Math.round(W * 0.47)), W, H); hills(bp, W, gy, 1, 15, pal.ground[2]); hills(bp, W, gy + 2, 4, 8, pal.ground[1]); ground(bp, W, gy, H);
      const side = sx - 8;
      return { draw(t) { sky(p, W, H, t, stars); ctx.drawImage(back, 0, 0);
        if (side > 34) { dish(p, sx - 44, gy + 1, t); crate(p, sx - 14, gy + 1); if (side > 74) { rover(p, sx - 82, gy + 3, t); } if (side > 110) crate(p, sx - 104, gy + 2, "#8d8d9a"); const dt = world.launch ? t - world.launch : 0; const lift = world.launch ? Math.max(0, (dt / 26) ** 1.35 - 6) : 0; if (lift < 420) rocket(p, sx + SW + 24, gy + 1, t, lift); else if (dt > 5200) world.launch = 0; world.rocket = { x: (sx + SW + 18) * scale, y: (gy - 24) * scale, w: 30 * scale, h: 28 * scale }; if (side > 78) { crate(p, sx + SW + 56, gy + 1); crate(p, sx + SW + 68, gy + 2, "#d9a066"); crate(p, sx + SW + 61, gy - 9, "#c98a52"); } }
        hull(p, sx, sy, t); for (const q of rooms) room(p, q.kind, q.x, q.y, t, { on: state[q.kind] }, world.hot === q.kind); } };
    });
    return { redraw: m.redraw, hover: (k) => { world.hot = k; m.redraw(); }, launch: () => { if (!world.launch) world.launch = performance.now(); }, rocket: () => world.rocket };
  }

  window.Pixel = { mount, painter, palette, noise, makeStars, sky, planet, ground, hills, room, dish, rocket, crate, rover, headInBed, zzz, desk, monitor, plant, windowPane, lampOn, chair, mug, shelf, station, BOTS, RW, RH, BAYER };
})();
