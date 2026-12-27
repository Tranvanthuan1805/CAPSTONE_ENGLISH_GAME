// NHÂN VẬT VÀ CON VẬT. Mọi hình đều vẽ bằng canvas, game chỉ gọi Art.*
const Art = (() => {
  const P2 = d => new Path2D(d), S = Math.sin, C = Math.cos;
  const rad = (c, x, y, r0, x1, y1, r, st) => { const g = c.createRadialGradient(x, y, r0, x1, y1, r); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
  const lin = (c, x, y, x1, y1, st) => { const g = c.createLinearGradient(x, y, x1, y1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
  const ball = (c, x, y, rx, ry, st, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(rx, ry); c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fillStyle = rad(c, -.35, -.45, .05, 0, 0, 1.05, st); c.fill(); c.restore(); };
  const curve = (c, d, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(P2(d)); };
  const inside = (c, path, fn) => { c.save(); c.clip(path); fn(); c.restore(); };
  const blink = (t, seed = 0) => { const k = (t + seed * 1.37) % 3.9; return k < .16 ? Math.abs(k - .08) / .08 * .9 + .1 : 1; };
  // tay chân hai khớp: a -> khuỷu -> b
  function joint(a, b, l1, l2, bend) { const dx = b[0] - a[0], dy = b[1] - a[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - .1), k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)) * bend, u = [dx / Math.hypot(dx, dy || .001), dy / Math.hypot(dx || .001, dy)]; return [a[0] + u[0] * k - u[1] * h, a[1] + u[1] * k + u[0] * h]; }
  function limb(c, pts, w, [hi, mid, lo]) { line(c, pts, lo, w); line(c, pts.map(p => [p[0] - w * .1, p[1] - w * .05]), mid, w * .74); line(c, pts.map(p => [p[0] - w * .2, p[1] - w * .08]), hi, w * .2); }

  // ---------- NGƯỜI ----------
  const SK = { sang: ['#ffe3cb', '#f3c3a0', '#c98760'], vua: ['#f7cfa8', '#dfa577', '#a86a43'], ngam: ['#e2ac7e', '#bd7f52', '#7f4c2c'] };
  const LOOK = {
    thi:  { sk: 'vua', hair: ['#5a4238', '#241815', '#0e0908'], st: 'ngan' }
  };
  const FACE = P2('M-44-16C-47-60-25-76 0-76C25-76 47-60 44-16C44 12 37 34 21 49C11 58-11 58-21 49C-37 34-44 12-44-16Z');
  function strands(c, path, h, fx, fy, spread, len, n = 26) { c.fillStyle = lin(c, -30, -90, 40, 60, h); c.fill(path); inside(c, path, () => { for (let i = 0; i < n; i++) { const k = i / (n - 1) * 2 - 1, x = fx + k * spread; c.globalAlpha = i % 3 ? .28 : .5; curve(c, `M${fx + k * 8} ${fy}Q${x * 1.05} ${fy + len * .25} ${x + S(i * 5) * 4} ${fy + len}`, i % 2 ? h[0] : h[2], 1.3 + (i % 3) * .7); } c.globalAlpha = 1; }); }
  function eye(c, x, side, o, gaze, fem, col, w = 12) {
    c.save(); c.translate(x, -7); c.scale(side, 1); const h = 14.5 * o, d = P2(`M${-w} 1.5Q-3 ${-h} ${w - 1} -1.5Q4 ${h * .62} ${-w} 1.5Z`); // -w là khoé trong
    c.fillStyle = lin(c, 0, -7, 0, 6, ['#cfd6dc', '#ffffff', '#eef0f0']); c.fill(d);
    inside(c, d, () => { const gx = gaze[0] * side, gy = gaze[1] - .6; oval(c, gx, gy, 6.6, 6.8, '#1b0f0a'); c.beginPath(); c.arc(gx, gy, 5.8, 0, 7); c.fillStyle = rad(c, gx, gy + 2.5, .5, gx, gy, 5.9, col); c.fill(); oval(c, gx, gy, 2.7, 2.7, '#050303'); oval(c, gx + 1.9 * side, gy - 2.1, 1.6, 1.6, '#fff'); oval(c, gx - 1.8 * side, gy + 2, .8, .8, 'rgba(255,255,255,.7)'); box(c, -14, -10, 28, 5, 0, 'rgba(40,15,5,.22)'); });
    curve(c, `M${-w} 1.5Q-3 ${-h} ${w - 1} -1.5`, '#241410', fem ? 2.7 : 2); if (fem) { curve(c, `M${w - 2} -1.8L${w + 3.5} -5.5`, '#241410', 1.8); curve(c, `M${w - 5} ${-h * .5}L${w - 1} ${-h * .5 - 4}`, '#241410', 1.2); }
    curve(c, `M${-w + 2} ${-h * .2 - 4}Q-1 ${-h * .4 - 7} ${w - 1} -6`, 'rgba(90,40,20,.4)', 1.2); curve(c, `M${-w + 2} 3.5Q2 ${h * .35 + 3} ${w - 2} .6`, 'rgba(110,55,35,.35)', 1); c.restore();
  }
  // Đầu người. m: tâm trạng 0..1, o: {t, seed, turn, wow, look}
  function head(c, L, m, o) {
    const t = o.t, sk = SK[L.sk], h = L.hair, T = o.turn || 0, fem = L.fem, sd = o.seed || 0, sm = clamp(m * 2 - .85, -1, 1), wow = o.wow || 0;
    [-1, 1].forEach(s => { const x = s * 45 - T * .5; ball(c, x, 0, 8.5, 14, [sk[0], sk[1], sk[2]], s * .15); curve(c, `M${x + s * 3}-7Q${x - s * 5} 0 ${x + s * 1} 8`, 'rgba(120,55,30,.5)', 2); if (fem && !L.old && L.st !== 'mu') oval(c, x + s, 15, 2.6, 2.6, '#fff4c8'); });
    c.fillStyle = rad(c, -14, -28, 6, 4, -6, 74, [sk[0], sk[1], sk[1], sk[2]]); c.fill(FACE);
    inside(c, FACE, () => {
      c.fillStyle = lin(c, 6, 0, 48, 6, ['rgba(110,45,20,0)', 'rgba(110,45,20,.34)']); c.fillRect(0, -80, 60, 150);
      c.fillStyle = rad(c, 0, -80, 20, 0, -70, 56, ['rgba(70,25,10,.4)', 'rgba(70,25,10,0)']); c.fillRect(-50, -80, 100, 80);
      const a = m < .4 ? .42 : fem ? .34 : .2; [-26, 26].forEach(x => { c.fillStyle = rad(c, x + T, 14, 1, x + T, 14, 17, [`rgba(226,72,58,${a})`, 'rgba(226,72,58,0)']); c.fillRect(-60, -10, 120, 50); });
      [-18, 18].forEach(x => { c.fillStyle = rad(c, x + T, -8, 2, x + T, -8, 18, ['rgba(110,48,28,.3)', 'rgba(110,48,28,0)']); c.fillRect(x + T - 20, -28, 40, 40); });
      if (L.stub) { c.fillStyle = rad(c, T, 40, 8, T, 36, 38, ['rgba(35,30,35,.36)', 'rgba(35,30,35,.18)', 'rgba(35,30,35,0)']); c.fillRect(-50, 6, 100, 60); }
      if (L.old) { ['M-24-50Q0-56 24-50', 'M-20-42Q0-47 20-42', 'M-15 14Q-24 24-24 34', 'M15 14Q24 24 24 34', 'M-36-4L-43-9', 'M-36 0L-43 1', 'M36-4L43-9', 'M36 0L43 1', 'M-27 6Q-18 11-10 6', 'M27 6Q18 11 10 6'].forEach(d => curve(c, d, 'rgba(120,60,35,.38)', 1.4)); }
    });
    c.save(); c.translate(T, 0);
    const g = o.look || [S(t * .7 + sd) > .55 ? 2.4 : S(t * .7 + sd) < -.6 ? -2.6 : .4, S(t * .43 + sd) > .3 ? 1.4 : 0], op = blink(t, sd) * (wow ? 1.25 : m < .4 ? .78 : L.old ? .82 : 1), ic = ['#a5683a', '#5d3319', '#2c1509'];
    eye(c, -18, -1, op, g, fem, ic); eye(c, 18, 1, op, g, fem, ic);
    const an = m < .45 ? (.45 - m) * 18 : 0, up = wow * 6 + (sm > .5 ? 1.5 : 0); [-1, 1].forEach(s => { c.save(); c.translate(s * 18, -25 - up); c.scale(s, 1); shape(c, `M-10 ${-1 + an}Q1 ${-6 + an * .2} 13 2Q2 ${-2 + an * .3}-10 ${(fem ? 1.8 : 4) + an}Z`, h[1] === '#c9ccd0' || h[1] === '#d5d3d6' ? '#a7a5a6' : h[1]); c.restore(); });
    // mũi
    c.fillStyle = lin(c, -4, 0, 9, 0, ['rgba(255,240,225,0)', 'rgba(130,60,35,.38)']); c.fill(P2('M3-12Q5 4 10 13Q9 19 1 19L1-10Z')); curve(c, 'M-1-10Q-3 4-2 11', 'rgba(255,248,238,.28)', 4); ball(c, 0, 13, 6.5, 5.5, [sk[0], sk[1], sk[1]]); curve(c, 'M-9 15Q-8 20-3.5 18.6M9 15Q8 20 3.5 18.6', 'rgba(110,45,25,.65)', 1.8); oval(c, -4, 18, 2, 1.1, 'rgba(70,20,10,.6)'); oval(c, 4, 18, 2, 1.1, 'rgba(70,20,10,.6)'); oval(c, -1.5, 11, 1.8, 1.5, 'rgba(255,255,255,.65)');
    curve(c, 'M-1.5 22L-1.5 26M1.5 22L1.5 26', 'rgba(130,60,40,.25)', 1.2);
    // miệng
    const lip = fem ? ['#e0685f', '#b8433f'] : ['#cf8570', '#a35a48'], cy = 34 - sm * 4.5, mid = 34 + sm * 2.4, wd = 15 + sm * 2;
    if (wow) { ball(c, 0, 37, 7, 9, ['#3a0c0c', '#5c1716', '#8c2f2a']); c.beginPath(); c.ellipse(0, 37, 7, 9, 0, 0, 7); c.strokeStyle = lip[1]; c.lineWidth = 2.6; c.stroke(); }
    else if (sm > .45) { const d = P2(`M${-wd} ${cy}Q0 ${mid} ${wd} ${cy}Q9 ${mid + 13 * sm} 0 ${mid + 13 * sm}Q-9 ${mid + 13 * sm} ${-wd} ${cy}Z`); c.fillStyle = '#5a1414'; c.fill(d); inside(c, d, () => { shape(c, `M${-wd} ${cy - 2}Q0 ${mid - 2} ${wd} ${cy - 2}L${wd - 2} ${cy + 4}Q0 ${mid + 8} ${-wd + 2} ${cy + 4}Z`, '#fffdf6'); for (let i = -2; i < 3; i++) curve(c, `M${i * 4.6 + 2.3} ${mid - 4}V${mid + 6}`, 'rgba(120,90,80,.22)', .8); oval(c, 0, mid + 13, 8, 4, '#d5605a'); }); curve(c, `M${-wd} ${cy}Q-6 ${mid - 3.5} 0 ${mid - 1.6}Q6 ${mid - 3.5} ${wd} ${cy}`, lip[1], 2.6); curve(c, `M${-wd + 3} ${cy + 5}Q0 ${mid + 17 * sm} ${wd - 3} ${cy + 5}`, lip[0], 3.4); }
    else { shape(c, `M${-wd} ${cy}Q-6 ${mid - 5} 0 ${mid - 3.2}Q6 ${mid - 5} ${wd} ${cy}Q0 ${mid + 2} ${-wd} ${cy}Z`, lip[1]); shape(c, `M${-wd + 2} ${cy}Q0 ${mid + 1} ${wd - 2} ${cy}Q0 ${mid + 10} ${-wd + 2} ${cy}Z`, lip[0]); curve(c, `M${-wd} ${cy}Q0 ${mid + .5} ${wd} ${cy}`, '#5e2320', 1.6); curve(c, `M-4 ${mid + 3}H3`, 'rgba(255,255,255,.45)', 1.6); }
    curve(c, `M${-wd - 3} ${cy - 3}Q${-wd - 5} ${cy} ${-wd - 3} ${cy + 3}M${wd + 3} ${cy - 3}Q${wd + 5} ${cy} ${wd + 3} ${cy + 3}`, 'rgba(120,55,35,.35)', 1.4);
    if (L.ria) for (let i = -9; i < 10; i++) curve(c, `M${i * .8} 23Q${i * 1.6} 25 ${i * 2} ${30 + Math.abs(i) * .35}`, i % 2 ? '#f4f4f4' : '#a9adb2', 2.3);
    if (L.glass) { c.lineWidth = 2.6; c.strokeStyle = '#33272a'; [-19, 19].forEach(x => { c.beginPath(); c.roundRect(x - 15, -20, 30, 25, 10); c.fillStyle = 'rgba(215,238,255,.16)'; c.fill(); c.stroke(); curve(c, `M${x - 8}-15L${x - 12}-6`, 'rgba(255,255,255,.75)', 2); }); curve(c, 'M-4-10Q0-14 4-10M-34-11L-45-8M34-11L45-8', '#33272a', 2.4); }
    c.restore();
    if (L.rau) { const d = P2('M-44-2C-46 34-34 66 0 80C34 66 46 34 44-2C36 20 26 20 14 23Q0 19-14 23C-26 20-36 20-44-2ZM-13 33Q0 27 13 33Q10 43 0 43Q-10 43-13 33Z'); c.fillStyle = lin(c, -30, 0, 30, 70, h); c.fill(d, 'evenodd'); c.save(); c.clip(d, 'evenodd'); for (let i = -14; i < 15; i++) curve(c, `M${i * 3} 14Q${i * 3.1} 40 ${i * 1.7} 82`, i % 2 ? h[0] : h[2], 1.3); c.restore(); }
    if (L.st === 'dai') { strands(c, P2('M-51 34C-60-30-52-86 0-88C52-86 60-30 51 34C47 6 45-26 22-54C2-30-34-34-42-10C-46 4-48 18-51 34Z'), h, 14, -88, 78, 120, 40); curve(c, 'M-36-52Q-14-72 12-70', 'rgba(255,255,255,.16)', 7); }
    if (L.st === 'ngan') { strands(c, P2('M-47-8C-58-60-40-92 4-92C48-92 58-58 47-8C45-22 44-34 38-44C20-40 6-46-6-54C-14-44-30-42-38-42C-43-32-45-22-47-8Z'), h, -10, -92, 66, 90, 40); curve(c, 'M-30-68Q-6-84 22-78', 'rgba(255,255,255,.14)', 6); }
    if (L.st === 'hoi') { strands(c, P2('M-48 4C-58-34-52-62-30-72C-38-56-40-34-44-12ZM48 4C58-34 52-62 30-72C38-56 40-34 44-12Z'), h, 0, -70, 58, 90, 24); strands(c, P2('M-34-68C-20-84 20-84 34-68C18-74-18-74-34-68Z'), h, 0, -84, 34, 20, 14); }
    if (L.st === 'mai') strands(c, P2('M-48 2C-60-56-34-90 0-90C38-90 58-58 47-6C44-20 42-30 36-38C24-30 12-32 8-34C-2-28-14-30-20-34C-30-28-38-26-42-18C-45-10-46-4-48 2Z'), h, 4, -90, 62, 92, 40);
    if (L.st === 'xoan') { strands(c, P2('M-49 0C-58-58-34-86 0-86C36-86 58-58 49 0C46-24 40-40 24-48Q0-56-24-48C-40-40-46-24-49 0Z'), h, 0, -84, 60, 90, 20); for (let i = 0; i < 48; i++) { const q = [0, .12, .32][i >> 4], a = 3.1 + q + (i % 16) / 15 * (3.22 - q * 2), r = [66, 57, 48][i >> 4] + S(i * 7) * 3, x = C(a) * r * .92, y = -16 + S(a) * r; ball(c, x, y, 13, 12, h); arc(c, x, y, 6.5, i, i + 3.6, h[0], 1.6); } }
    if (L.st === 'bui') strands(c, P2('M-48 0C-56-50-36-84 0-84C36-84 56-50 48 0C46-22 40-42 0-50C-40-42-46-22-48 0Z'), h, 0, -84, 60, 90, 36);
  }
  // ---------- KHÁCH MUA HÀNG: ảnh trong img/, cao 500px, cắt tới thắt lưng ----------
  // [tên file, rộng, mắt [x, y, rx, ry] để chớp, màu da che mắt]
  const GUEST = [
    ['anh-ria-den', 360, [], ''],
    ['anh-toc-vang', 411, [[183, 96, 12, 13], [228, 96, 12, 13]], '#fcb28d'],
    ['ban-ao-len', 250, [], ''],
    ['ban-ao-khoac', 291, [[95, 187, 20, 21], [195, 187, 20, 21]], '#eacab6'],
    ['ban-ao-xanh', 333, [[114, 231, 30, 28], [237, 231, 30, 28]], '#ebbf9c'],
    ['ban-gile', 334, [[117, 189, 20, 25], [219, 189, 20, 25]], '#eebe9b']
  ].map(([n, w, eyes, skin]) => { const im = new Image(); im.onload = () => window.dispatchEvent(new Event('sprite')); im.src = `img/${n}.webp`; return { im, w, eyes, skin }; });
  function guest(c, i, x, m, t, o = {}) {
    const g = GUEST[i]; if (!g.im.complete || !g.im.naturalWidth) return; const hp = o.nod > 0, k = .452;
    const walk = o.walk ? Math.abs(S(x / 26)) * 7 : 0, hop = hp ? Math.abs(S(o.nod * 9)) * 8 : 0, br = S(t * 2 + i) * .008, sway = o.walk ? S(x / 26) * .035 : m < .35 ? S(t * 9) * .012 : S(t * 1.1 + i) * .016;
    c.save(); c.translate(x + (o.wow ? S(t * 45) * 3 : 0), 344 - walk - hop); c.rotate(sway); c.scale(k * (1 - br), k * (1 + br + (o.wow ? .03 : 0))); c.translate(-g.w / 2, -500); c.imageSmoothingQuality = 'high'; c.drawImage(g.im, 0, 0);
    const b = blink(t, i); if ((hp || b < .6) && !o.wow) g.eyes.forEach(([X, Y, rx, ry]) => { oval(c, X, Y, rx + 2, ry + 2, g.skin); curve(c, hp ? `M${X - rx * .8} ${Y + 5}Q${X} ${Y - ry * .9} ${X + rx * .8} ${Y + 5}` : `M${X - rx * .8} ${Y + 2}Q${X} ${Y + ry * .5} ${X + rx * .8} ${Y + 2}`, '#2b2422', Math.max(4, rx * .28)); });
    c.restore(); const ex = x + g.w * k * .5, ey = 138;
    if (hp) for (let q = 0; q < 3; q++) { const p = (t * .9 + q * .33) % 1, X = ex + q * 13 - 6 + S(p * 6 + q) * 4, Y = ey - p * 34, r = 6 * (1 - p * .4); c.globalAlpha = 1 - p; shape(c, `M${X} ${Y + r}C${X - r * 2} ${Y - r * .4} ${X - r * .8} ${Y - r * 1.5} ${X} ${Y - r * .5}C${X + r * .8} ${Y - r * 1.5} ${X + r * 2} ${Y - r * .4} ${X} ${Y + r}Z`, '#e8384f'); c.globalAlpha = 1; }
    else if (o.wow) { c.save(); c.translate(ex + 14, ey - 4); oval(c, 0, 0, 16, 16, '#fff'); text(c, '!', 0, 1, 24, '#c8321f', 'center', 800); c.restore(); }
    else if (m < .35) { const z = 1 + S(t * 8) * .1; c.save(); c.translate(ex + 10, ey); c.scale(z, z); [0, 1, 2, 3].forEach(q => { c.save(); c.rotate(q * 1.57); curve(c, 'M3-11Q3-3 11-3', '#d3271c', 4); c.restore(); }); c.restore(); }
    else if (m < .65) { const p = t * .8 % 1; c.globalAlpha = 1 - p; shape(c, `M${ex + 4} ${ey + p * 20}q9 13 0 17q-9-4 0-17Z`, '#5bb8f0'); c.globalAlpha = 1; }
  }
  // ---------- BÀN TAY THU NGÂN ----------
  function sleeve(c, x0, y0, x1, y1) { const u = k => [x1 + (x0 - x1) * k, y1 + (y0 - y1) * k]; limb(c, [[x0, y0], u(.36)], 72, ['#4fa58d', '#2b7f6a', '#14493c']); limb(c, [u(.34), u(.27)], 76, ['#ffffff', '#f1ede4', '#b9b2a4']); limb(c, [u(.2), u(.04)], 46, SK.sang); }
  const NAIL = '#f9d5c8';
  function handOpen(c, x0, y0, x, y, t) {
    sleeve(c, x0, y0, x, y); c.save(); c.translate(x, y); c.rotate(Math.atan2(x - x0, y0 - y)); const sk = SK.sang; oval(c, 6, 10, 42, 30, 'rgba(60,25,5,.2)');
    limb(c, [[24, 8], [40, -12], [44, -27]], 17, sk); ball(c, 44.5, -30, 4.6, 6, ['#fff', NAIL, '#e0a08c'], .2);
    [[-22, -30, -27, -50], [-8, -36, -9, -63], [7, -36, 9, -61], [21, -30, 26, -51]].reverse().forEach(([a, b, d, e], i) => { const k = Math.max(0, S(t * 2.2 - i * .7)) * 4; limb(c, [[a * .9, -6], [a, b], [d, e + k]], 15.5, sk); ball(c, d, e + k - 1.5, 4.4, 6.2, ['#fff', NAIL, '#e0a08c'], d * .008); curve(c, `M${a - 5} ${b + 2}Q${a} ${b - 2} ${a + 5} ${b + 2}M${a - 4} ${b + 6}Q${a} ${b + 3} ${a + 4} ${b + 6}`, 'rgba(150,80,55,.4)', 1.2); });
    ball(c, 0, 3, 32, 28, [sk[0], sk[0], sk[1], sk[2]]); [-20, -7, 7, 19].forEach(X => { curve(c, `M${X}-14L${X * .6} 14`, 'rgba(170,95,65,.16)', 3.5); curve(c, `M${X - 5}-18Q${X}-23 ${X + 5}-18`, 'rgba(150,80,55,.35)', 1.5); }); c.restore();
  }
  function handGun(c, x0, y0, x, y, on) {
    sleeve(c, x0, y0, x + 4, y + 8); c.save(); c.translate(x, y); c.rotate(-.5); const sk = SK.sang; ball(c, 4, 8, 31, 29, [sk[0], sk[0], sk[1], sk[2]]);
    c.fillStyle = lin(c, -16, 0, 18, 0, ['#5d6675', '#343a46', '#15181f']); c.beginPath(); c.roundRect(-15, -34, 32, 74, 12); c.fill(); for (let i = 0; i < 5; i++) box(c, -11, 18 + i * 4, 24, 1.6, 0, 'rgba(0,0,0,.45)');
    c.fillStyle = lin(c, -30, -90, 32, -40, ['#8a94a6', '#4a5261', '#1d222c']); c.beginPath(); c.roundRect(-30, -86, 60, 58, [20, 20, 12, 12]); c.fill(); curve(c, 'M-22-70Q-20-80-8-81', 'rgba(255,255,255,.6)', 3.5); c.fillStyle = lin(c, 0, -94, 0, -82, on ? ['#ffb0a6', '#ff2a1c'] : ['#a94a43', '#5c110d']); c.beginPath(); c.roundRect(-25, -94, 50, 14, 5); c.fill(); oval(c, 0, -52, 5, 5, on ? '#6dffa5' : '#2c8a4b'); oval(c, -1.5, -53.5, 1.6, 1.6, '#fff');
    limb(c, [[24, 0], [12, -20], [-8, -22]], 13, sk); [-6, 7, 19].forEach((Y, i) => { limb(c, [[27, Y + 5], [8, Y], [-15, Y + 2]], 13.5, sk); ball(c, -17, Y + 1.5, 5, 4.2, ['#fff', NAIL, '#e0a08c']); curve(c, `M7 ${Y - 5}Q10 ${Y} 7 ${Y + 5}`, 'rgba(150,80,55,.4)', 1.3); }); c.restore();
  }
  // ---------- CÔN TRÙNG, ỐC ----------
  function leg(c, hx, hy, fx, ph, w, col, far) { const s = S(ph), x = fx + C(ph) * 7, y = 34 - Math.max(0, s) * 7 - (far ? 3 : 0), k = joint([hx, hy], [x, y], 21, 24, fx < hx ? 1 : -1); line(c, [[hx, hy], k], col[1], w); line(c, [k, [x, y]], col[1], w * .62); line(c, [[x, y], [x - 5, y + 1]], col[1], w * .42); if (!far) { line(c, [[hx, hy - 1], [k[0], k[1] - 1]], col[0], w * .28); for (let i = 1; i < 4; i++) { const q = i / 4, X = k[0] + (x - k[0]) * q, Y = k[1] + (y - k[1]) * q; line(c, [[X, Y], [X + 3, Y - 2]], col[1], .8); } } }
  const feeler = (c, x, y, t, col, l, n) => { let X = x, Y = y, a = -2.35 + S(t * 3) * .16; for (let i = 0; i < n; i++) { const nx = X + C(a) * l, ny = Y + S(a) * l; line(c, [[X, Y], [nx, ny]], col, 2.6 - i * .16); X = nx; Y = ny; a += -.17 + S(t * 5 + i) * .04; } oval(c, X, Y, 2.3, 2.3, col); };
  const bugEye = (c, x, y, r) => { ball(c, x, y, r, r * 1.15, ['#a07a6a', '#2b1512', '#050202']); oval(c, x - r * .35, y - r * .45, r * .28, r * .24, '#fff'); };
  function beetle(c, ph, t, mad) {
    const L = ['#b77434', '#3d2110'], D = ['#5b3216', '#241208']; [[-14, -20, 0], [4, 6, 2.1], [22, 34, 4.2]].forEach(([h, f, p]) => leg(c, h, 12, f, ph + p + 3.14, 5, D, 1));
    const d = P2('M-19 14C-26-22 0-39 18-38C42-36 56-8 50 15C34 24-6 25-19 14Z'); c.fillStyle = rad(c, 4, -26, 3, 14, -2, 50, ['#fff0b0', '#f7bd3c', '#d98412', '#7a3a05']); c.fill(d);
    inside(c, d, () => { ['M-8 22C-14-14 6-34 24-38', 'M4 24C-2-10 14-32 32-36', 'M17 24C12-6 24-28 40-30', 'M30 24C27-2 36-20 48-20', 'M42 22C40 6 46-6 54-8'].forEach((s, i) => curve(c, s, '#2a1206', 5.4 - i * .4)); c.fillStyle = lin(c, 0, 2, 0, 24, ['rgba(50,15,0,0)', 'rgba(50,15,0,.55)']); c.fillRect(-30, 0, 90, 30); for (let i = 0; i < 44; i++) oval(c, -20 + i * 17 % 70, -34 + i * 11 % 52, .8, .8, 'rgba(70,25,0,.35)'); }); curve(c, 'M-4-14Q4-29 19-31', 'rgba(255,255,255,.75)', 4.5); curve(c, 'M29-29Q38-25 42-17', 'rgba(255,255,255,.35)', 2.5);
    const p = P2('M-17 15C-33 13-36-4-28-15C-22-23-12-24-8-23C-17-8-20 4-17 15Z'); c.fillStyle = rad(c, -24, -12, 1, -20, 0, 24, ['#ffd98a', '#dd7d1b', '#6e2c04']); c.fill(p); [[-24, -9], [-25, 2], [-19, -15], [-21, 9]].forEach(q => oval(c, q[0], q[1], 2.4, 2.8, '#2a1206'));
    ball(c, -35, 4, 13, 13, ['#f4a04a', '#b4530f', '#4c1c04']); feeler(c, -38, -7, t, '#2a1206', 4.4, 6); feeler(c, -32, -8, t + .6, '#3d1c08', 4.4, 6); curve(c, `M-45 11Q-53 ${12 + S(t * 8) * 1.5}-52 18M-42 14Q-47 ${19 - S(t * 8) * 1.5}-49 21`, '#2a1206', 3); bugEye(c, -40, 1, 5.4); if (mad) curve(c, 'M-47-7L-35-5', '#2a1206', 2.6);
    [[-14, -24, 3.14], [4, 2, 5.2], [22, 32, 1]].forEach(([h, f, q]) => leg(c, h, 15, f, ph + q, 6, L));
  }
  function ant(c, ph, t, mad) {
    const L = ['#e08a52', '#5c1d0c'], D = ['#7d3a1c', '#36100a'], g = ['#ffc99a', '#c4501f', '#7a230c', '#2f0a04']; [[-8, -24, 0], [0, 4, 2.1], [6, 30, 4.2]].forEach(([h, f, p]) => leg(c, h, 8, f, ph + p + 3.14, 3.6, D, 1));
    const w = S(t * 4) * 1.5; ball(c, 32, -2 + w, 23, 16, g, -.12); inside(c, (() => { const p = new Path2D(); p.ellipse(32, -2 + w, 23, 16, -.12, 0, 7); return p; })(), () => { [22, 32, 42].forEach(x => { curve(c, `M${x}-22Q${x + 8} ${w} ${x - 1} 20`, 'rgba(40,8,0,.55)', 2.6); curve(c, `M${x + 3}-20Q${x + 11} ${w} ${x + 2} 18`, 'rgba(255,190,140,.3)', 1.4); }); }); curve(c, `M20 ${-11 + w}Q28 ${-16 + w} 38 ${-13 + w}`, 'rgba(255,255,255,.7)', 3);
    ball(c, 9, 3, 4.6, 6, g); ball(c, -4, 0, 13, 9.5, g, .1); ball(c, -11, -3, 8, 8, g); for (let i = 0; i < 9; i++) line(c, [[-12 + i * 7, -11 + (i > 4 ? -3 : 0)], [-11 + i * 7, -15 + (i > 4 ? -3 : 0)]], '#8a3a1c', .9);
    ball(c, -28, -4, 14, 12.5, g, .2); [0, .5].forEach((k, i) => { const s = S(t * 4 + k * 4) * 3; line(c, [[-33 + i * 6, -14], [-37 + i * 6 + s * .3, -29 + s * .4]], '#5c1d0c', 2.6); line(c, [[-37 + i * 6 + s * .3, -29 + s * .4], [-50 + i * 5 + s, -32 + s]], '#5c1d0c', 2.2); oval(c, -51 + i * 5 + s, -32 + s, 2.4, 2, '#7a230c'); }); const j = S(t * 7) * 2; curve(c, `M-37 4Q-47 ${3 - j}-48 ${9 - j}M-35 7Q-43 ${11 + j}-46 ${12 + j}`, '#36100a', 3.4); bugEye(c, -32, -6, 4.8); if (mad) curve(c, 'M-39-14L-27-11', '#36100a', 2.4);
    [[-9, -28, 3.14], [-1, 0, 5.2], [5, 28, 1]].forEach(([h, f, p]) => leg(c, h, 8, f, ph + p, 4.2, L));
  }
  function snail(c, ph, t, mad) {
    const w = S(ph * .8), e = w * 3; box(c, 34, 31, 70, 4, 2, 'rgba(235,250,255,.4)'); const sk = ['#fff0d2', '#d8ae7c', '#a1713f', '#5f3b1c'];
    [[-46, -20, 0], [-38, -23, .8]].forEach(([x, y, k], i) => { const X = x + S(t * 2 + k) * 3 - 3 + i * 5, Y = y + C(t * 1.7 + k) * 2.5; line(c, [[-41 + i * 6, 6], [X, Y]], i ? sk[1] : sk[2], 5.4); line(c, [[-42 + i * 6, 5], [X - 1, Y]], sk[0], 1.4); ball(c, X, Y - 2, 5.2, 5.2, [sk[0], sk[1], sk[2]]); oval(c, X - 1.5, Y - 2.5, 2.7, 2.9, '#1a0d06'); oval(c, X - 2.4, Y - 3.6, .9, .9, '#fff'); });
    const d = P2(`M-54 ${27}C-60 8-46-2-36 4C-28 9-26 18-8 18L34 20C46 22 ${58 + e} 30 ${62 + e} 34Q${40 + e} 36 20 34T-20 34T-50 34Q-55 33-54 27Z`); c.fillStyle = lin(c, 0, -2, 4, 36, sk); c.fill(d); inside(c, d, () => { for (let i = 0; i < 70; i++) oval(c, -56 + i * 29 % 116, 4 + i * 13 % 30, 1.6, 1, i % 2 ? 'rgba(90,50,20,.28)' : 'rgba(255,245,220,.5)'); for (let i = 0; i < 12; i++) { const x = -52 + ((i * 10 + ph * 4) % 118 + 118) % 118; curve(c, `M${x} 36Q${x + 3} 31 ${x + 6} 36`, 'rgba(70,35,10,.45)', 1.6); } }); curve(c, 'M-50 12Q-46 3-38 7', 'rgba(255,255,255,.6)', 2.4); curve(c, mad ? 'M-52 20Q-48 17-43 20' : 'M-52 18Q-48 22-43 18', '#5f3b1c', 1.8); line(c, [[-52, 24], [-57, 28]], sk[2], 2.6);
    c.save(); c.translate(10, -8 + w * .7); c.rotate(w * .02); const sh = ['#ffe4b0', '#d58d3f', '#8a4718', '#3c1a08']; ball(c, 0, 0, 34, 31, sh); const b = new Path2D(); b.ellipse(0, 0, 34, 31, 0, 0, 7); inside(c, b, () => { for (let i = 0; i < 22; i++) { const a = i / 22 * 6.28; curve(c, `M${C(a) * 11} ${S(a) * 10}Q${C(a + .25) * 24} ${S(a + .25) * 22} ${C(a + .2) * 36} ${S(a + .2) * 33}`, i % 2 ? 'rgba(80,32,8,.36)' : 'rgba(255,232,185,.26)', 2.4); } }); [['#4a200a', 4.6, 0], ['#f6cf8e', 1.8, -2.2]].forEach(([k, lw, off]) => { c.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * 15.2 + .7, r = 33 * Math.exp(-i / 90 * 2.5) + off * .6; c[i ? 'lineTo' : 'moveTo'](C(a) * r + 1, S(a) * r * .92); } c.strokeStyle = k; c.lineWidth = lw; c.lineCap = 'round'; c.stroke(); }); curve(c, 'M-22-12Q-15-24-3-25', 'rgba(255,255,255,.8)', 4.5); oval(c, 4, -24, 2.4, 1.6, 'rgba(255,255,255,.7)'); c.restore();
  }
  function bug(c, b, t) {
    c.save(); c.translate(b.x + (b.hurt > 0 ? 4 : 0), b.y); oval(c, 6, 35, 46, 7, 'rgba(20,40,0,.28)'); const ph = -b.x / 5; c.save(); if (b.k !== 'oc') c.translate(0, Math.abs(S(ph)) * -1.6); ({ bo: beetle, kien: ant, oc: snail })[b.k](c, ph, t + b.id * .7, b.x < 420 || b.hurt > 0); c.restore();
    if (b.hurt > 0) { c.globalAlpha = .55; oval(c, 2, 2, 42, 32, '#fff'); c.globalAlpha = 1; } c.restore();
  }
  // ---------- CÂY ----------
  function cabbage(c, x, y, live, t) {
    if (!live) { ball(c, x, y + 26, 26, 8, ['#a0683a', '#6b4021', '#43250f']); [[-14, 20, -.5], [10, 22, .6], [0, 16, 0]].forEach(([a, b, r]) => oval(c, x + a, y + b, 9, 4, '#7d9c3a', r)); return; }
    oval(c, x + 4, y + 32, 34, 8, 'rgba(20,40,0,.3)'); c.save(); c.translate(x, y + 5); c.rotate(S(t * 1.4 + y) * .02);
    if (!cab) { cab = document.createElement('canvas'); cab.width = cab.height = 320; const k = cab.getContext('2d'); k.scale(4, 4); k.translate(40, 40); leaves(k); }
    c.drawImage(cab, -40, -40, 80, 80); c.restore();
  }
  let cab;
  function leaves(c) {
    const lf = (ox, oy, r, rot, st, v) => { const p = new Path2D(); for (let i = 0; i <= 72; i++) { const a = i / 72 * 6.283, R = r * (1 + .05 * S(a * 11 + rot * 3) + .03 * S(a * 19)); p[i ? 'lineTo' : 'moveTo'](C(a) * R, S(a) * R * .94); } c.save(); c.translate(ox, oy); c.rotate(rot); c.fillStyle = rad(c, -r * .25, -r * .35, 1, 0, 0, r * 1.08, st); c.fill(p); inside(c, p, () => { curve(c, `M0 ${r}Q${r * .08} 0 0 ${-r * .9}`, v, 2.6); [-1, 1].forEach(s => [.55, .2, -.15, -.45].forEach(k => curve(c, `M0 ${r * k}Q${s * r * .4} ${r * (k - .15)} ${s * r * .85} ${r * (k - .5)}`, v, 1.3))); }); c.lineWidth = 1; c.strokeStyle = 'rgba(235,255,205,.55)'; c.stroke(p); c.restore(); };
    const A = ['#8fd07a', '#3f8f45', '#1c5a2a'], B = ['#b9e79a', '#66b159', '#2f7a3a'], D = ['#e6f9c6', '#a6d987', '#5aa352'], v = 'rgba(232,255,208,.5)'; lf(-17, 6, 21, -1, A, v); lf(18, 7, 21, 1, A, v); lf(0, -9, 24, 0, A, v); lf(-11, 5, 21, -.55, B, v); lf(12, 6, 20, .6, B, v); lf(0, 1, 20, .1, D, 'rgba(255,255,240,.75)'); curve(c, 'M-9-9Q0-1 9-10M-13 1Q-2 6 12 0', 'rgba(60,120,50,.35)', 1.6);
    [[-13, -6], [15, 9]].forEach(q => { oval(c, q[0], q[1], 2.4, 2.4, 'rgba(255,255,255,.55)'); oval(c, q[0] - .7, q[1] - .8, .8, .8, '#fff'); });
  }
  function cactus(c, x, y, sel, kick, t) {
    oval(c, x + 6, y + 41, 36, 8, 'rgba(20,40,0,.3)'); if (sel) { c.setLineDash([8, 7]); c.beginPath(); c.ellipse(x, y + 38, 46, 13, 0, 0, 7); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); c.setLineDash([]); }
    const pot = P2(`M${x - 27} ${y + 14}L${x + 27} ${y + 14}L${x + 19} ${y + 42}Q${x} ${y + 47} ${x - 19} ${y + 42}Z`); c.fillStyle = lin(c, x - 28, 0, x + 28, 0, ['#a8482a', '#eb8c5c', '#c65a2e', '#74290f']); c.fill(pot); inside(c, pot, () => { box(c, x - 30, y + 17, 60, 5, 0, 'rgba(70,15,0,.35)'); for (let i = 0; i < 14; i++) oval(c, x - 24 + i * 19 % 48, y + 22 + i * 7 % 20, 1.3, .9, 'rgba(255,225,200,.35)'); });
    c.save(); c.translate(x - kick * 7, y + 11); const sq = 1 + S(t * 2.4 + y) * .018; c.scale(1 + kick * .12, sq - kick * .1); c.rotate(S(t * 1.3 + y) * .025 - kick * .1); const G = ['#0d4a38', '#2f9c78', '#1a6e54', '#4dbb92', '#1e7a5d', '#2f9c78', '#0a3b2d'];
    const arm = P2('M-15-12Q-34-10-33-26Q-32-36-25-35Q-19-34-20-25Q-19-21-13-23Z'); c.fillStyle = lin(c, -34, 0, -14, 0, ['#0d4a38', '#4dbb92', '#1a6e54']); c.fill(arm);
    const b = P2('M-21 2C-25-24-21-55 0-56C21-55 25-24 21 2Z'); c.fillStyle = lin(c, -22, 0, 22, 0, G); c.fill(b);
    const gun = P2('M12-37Q32-43 45-41L46-13Q30-13 13-17Z'); c.fillStyle = lin(c, 0, -42, 0, -13, ['#56c49b', '#2f9c78', '#0d4a38']); c.fill(gun); curve(c, 'M16-31Q30-35 42-34M16-24Q30-26 42-25', 'rgba(5,50,35,.4)', 1.5); ball(c, 45, -27, 7, 14.5, ['#3b7d63', '#0a2b20', '#031610']); c.beginPath(); c.ellipse(45, -27, 7, 14.5, 0, 0, 7); c.strokeStyle = '#7fdcb8'; c.lineWidth = 2.4; c.stroke();
    if (kick > .5) { c.globalAlpha = kick; oval(c, 58, -27, 11, 8, '#fff6d8'); c.globalAlpha = 1; }
    [-14, -5, 5, 14].forEach((X, i) => { for (let k = 0; k < 4; k++) { const Y = -46 + k * 13 + i % 2 * 5; if (Math.abs(Y + 32) < 10 && i > 0) continue; oval(c, X, Y, 1.5, 1.5, '#f2e7b8'); [-2.4, -1.57, -.7].forEach(a => line(c, [[X, Y], [X + C(a) * 6, Y + S(a) * 6]], '#fffbe0', .9)); } });
    const o = blink(t, y); [-6, 9].forEach((X, i) => { c.save(); c.translate(X, -33); c.scale(1, o); ball(c, 0, 0, 6.2, 7.4, ['#fff', '#fff', '#c9dcd4']); oval(c, 1.9, .6, 3.6, 4.6, '#3b1d0c'); oval(c, 2.2, .7, 2, 2.8, '#080403'); oval(c, .9, -1.4, 1.4, 1.5, '#fff'); c.restore(); curve(c, i ? 'M4-42Q9-45 15-41' : 'M-12-40Q-7-45-1-42', '#07362a', 2.4); }); curve(c, kick > .2 ? 'M-3-19Q2-24 7-19Q2-13-3-19' : 'M-4-20Q2-14 8-20', '#07362a', 2.4);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + S(t) * .06; ball(c, C(a) * 7, -58 + S(a) * 4.6, 6, 3.6, ['#ffd3e2', '#ff6f9f', '#b8275c'], a); } ball(c, 0, -59, 4.4, 3.4, ['#fff6b0', '#ffc62e', '#c07a08']); c.restore();
    c.fillStyle = lin(c, x - 32, 0, x + 32, 0, ['#b6502e', '#ffab7c', '#d8683a', '#80300f']); c.beginPath(); c.roundRect(x - 31, y + 7, 62, 11, 4); c.fill(); curve(c, `M${x - 26} ${y + 10}H${x + 12}`, 'rgba(255,255,255,.4)', 1.6);
  }
  function butterfly(c, x, y, t, a, b) { const f = Math.abs(S(t * 9)) * .85 + .15; c.save(); c.translate(x, y); c.rotate(-.3); [-1, 1].forEach(s => { c.save(); c.scale(s * f, 1); const u = P2('M0 0C6-18 24-18 21-4C20 4 8 5 0 2Z'), l = P2('M0 1C8 2 17 8 13 15C8 20 1 10 0 3Z'); c.fillStyle = rad(c, 4, -3, 1, 8, -4, 18, [b, a, '#2a1408']); c.fill(u); c.fillStyle = rad(c, 3, 5, 1, 6, 8, 14, [b, a, '#2a1408']); c.fill(l); oval(c, 16, -8, 1.6, 1.6, '#fff'); c.restore(); }); line(c, [[0, -5], [0, 9]], '#2a1408', 2.6); curve(c, 'M0-5Q-3-11-5-12M0-5Q3-11 5-12', '#2a1408', 1); c.restore(); }
  function bird(c, x, y, t) { const w = S(t * 7) * 11; shape(c, `M${x} ${y}Q${x - 12} ${y - w - 5} ${x - 25} ${y - w * .8}Q${x - 12} ${y - w * .4 + 1} ${x - 3} ${y + 4}ZM${x} ${y}Q${x + 12} ${y - w - 5} ${x + 25} ${y - w * .8}Q${x + 12} ${y - w * .4 + 1} ${x + 3} ${y + 4}Z`, '#5a2f35'); oval(c, x, y + 2, 9, 3.4, '#472229'); poly(c, [[x + 8, y], [x + 15, y + 2], [x + 8, y + 4]], '#e79a3c'); }

  // ---------- NGƯỜI TOÀN THÂN ----------
  const face = (c, key, m, x, y, k, o) => { c.save(); c.translate(x, y); c.scale(k, k); c.rotate(o.tilt || 0); head(c, LOOK[key], m, o); o.over?.(); c.restore(); };
  // ---------- ĐẤU THỦ NÉM ĐÁ: gốc ở chân, mặt quay phải, viên đá rời tay ở (26, -92) ----------
  const OUT = '#2a1a1c';
  const ink = (c, d, fill, w = 2) => { const p = d instanceof Path2D ? d : P2(d); c.fillStyle = fill; c.fill(p); c.lineWidth = w; c.strokeStyle = OUT; c.lineJoin = c.lineCap = 'round'; c.stroke(p); return p; };
  const egg = (x, y, rx, ry, a = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, a, 0, 7); return p; };
  const mix = (a, b, k) => a.map((v, q) => v + (b[q] - v) * k);
  function mood(c, s, i) { const me = s.turn === i, hu = s.hurt?.[i] || 0; return { t: s.t + i * 1.7, arm: s.armed && me && !s.rock, sw: me ? s.swing : 0, hu, low: s.hp[i] <= 35, win: s.hp[1 - i] <= 0, wind: (s.wind || 0) * (i ? -1 : 1) }; }
  function eyeball(c, x, y, r, m, seed, look) { if (m.hu > .15) { curve(c, `M${x - r * .7} ${y - r * .7}L${x + r * .7} ${y + r * .7}M${x + r * .7} ${y - r * .7}L${x - r * .7} ${y + r * .7}`, OUT, 2.6); return; } const o = blink(m.t, seed); c.save(); c.translate(x, y); c.scale(1, o); ink(c, egg(0, 0, r, r * 1.1), '#fff', 1.6); oval(c, look, 0, r * .56, r * .66, '#1c1014'); oval(c, look - r * .2, -r * .28, r * .22, r * .22, '#fff'); c.restore(); }
  function extras(c, m, x, y) {
    if (m.hu > .1) for (let q = 0; q < 4; q++) { const a = m.t * 7 + q * 1.57, X = x + C(a) * 26, Y = y + S(a) * 7; poly(c, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => [X + C(k * .628 - 1.57) * (k % 2 ? 2.4 : 6), Y + S(k * .628 - 1.57) * (k % 2 ? 2.4 : 6)]), '#ffd83d'); }
    else if (m.low) { const k = m.t * .9 % 1; c.globalAlpha = 1 - k; shape(c, `M${x + 24} ${y + 4 + k * 16}q5 8 0 11q-5-3 0-11Z`, '#7fd0ff'); c.globalAlpha = 1; }
  }
  function claw(c, x, y, a, k, open, F) { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); ink(c, `M-6 6C-14 0-15-14-6-22C-3-14 0-11 3-10C6 0 3 8-6 6Z`, lin(c, -14, -20, 6, 6, F)); c.save(); c.rotate(open); ink(c, 'M-2 7C10 8 17-4 13-20C7-16 3-10 1-6Z', lin(c, 0, -16, 14, 8, F)); c.restore(); curve(c, 'M-10-4Q-11-10-8-14', 'rgba(255,255,255,.55)', 2.4); c.restore(); }
  function crab(c, s) {
    const m = mood(c, s, 0), t = m.t, F = ['#ff9d7a', '#e8492c', '#a3210f'], br = S(t * 2.4) * 1.2, bob = m.win ? Math.abs(S(t * 9)) * -9 : 0;
    oval(c, 0, 2, 46, 7, 'rgba(40,20,0,.3)'); c.translate(-m.hu * 8, bob); c.rotate(-m.hu * .2);
    [[-4, -30, 0], [8, -8, 1.3], [16, 16, 2.6], [22, 38, 3.9]].forEach(([h, f, q]) => { const F1 = [f + S(t * 2 + q) * 1.2, -1 - bob * .6], k = joint([h, -18], F1, 17, 17, f < h ? 1 : -1); line(c, [[h, -18], k, F1], OUT, 9); limb(c, [[h, -18], k, F1], 6, F); });
    // vỏ ốc và lá cờ
    const w = clamp(m.wind * .3, -10, 10), f = S(t * 6) * 3; line(c, [[-24, -78], [-30, -112]], '#5b3a22', 3.4); ink(c, `M-30-112Q${-18 + w} ${-116 + f} ${-4 + w}-${106 - f}Q${-18 + w} ${-98 + f} -27-95Z`, '#e8492c', 1.8);
    const sh = ink(c, 'M22-22C26-52 8-84-20-82C-46-80-54-52-46-34C-38-14-6-10 22-22Z', rad(c, -20, -66, 4, -12, -44, 46, ['#fff6df', '#f3cf97', '#c98d4e', '#8a5426']), 2.4);
    inside(c, sh, () => { for (let q = 0; q < 9; q++) curve(c, `M-14-44Q${-14 + C(q * .7) * 26} ${-44 + S(q * .7) * 20} ${-14 + C(q * .7 + .35) * 50} ${-44 + S(q * .7 + .35) * 46}`, q % 2 ? 'rgba(200,75,45,.5)' : 'rgba(255,250,230,.45)', 5); c.beginPath(); for (let q = 0; q <= 70; q++) { const a = q / 70 * 12 + .5, r = 34 * Math.exp(-q / 70 * 2.2); c[q ? 'lineTo' : 'moveTo'](-14 + C(a) * r, -45 + S(a) * r * .95); } c.strokeStyle = '#7a4420'; c.lineWidth = 3; c.stroke(); }); curve(c, 'M-40-56Q-35-70-22-74', 'rgba(255,255,255,.8)', 4);
    claw(c, 2, -20, -.5, .62, .15 + Math.abs(S(t * 2)) * .2, F);
    const b = ink(c, `M2-14C-4-32 4-${50 + br} 22-${50 + br}C40-${50 + br} 46-32 40-16C34-6 8-6 2-14Z`, rad(c, 14, -42, 2, 20, -26, 30, ['#ffb898', '#f0593a', '#b32a14'])); inside(c, b, () => { oval(c, 22, -10, 17, 8, 'rgba(255,225,190,.6)'); [[9, -36], [13, -41], [35, -38]].forEach(q => oval(c, q[0], q[1], 1.8, 1.8, 'rgba(140,25,8,.5)')); });
    const e = m.hu > .15 ? 6 : 0; [[15, 13], [30, 32]].forEach(([a, x], q) => { const X = x + S(t * 1.8 + q) * 1.5, Y = -68 + e - br; line(c, [[a, -47], [X, Y]], OUT, 7); line(c, [[a, -47], [X, Y]], '#f0593a', 4); eyeball(c, X, Y - 3, 8, m, q * .1, 2.4); if (!m.hu) curve(c, q ? `M${X - 6} ${Y - 14}L${X + 7} ${Y - (m.arm ? 11 : 16)}` : `M${X - 7} ${Y - (m.low ? 10 : 15)}L${X + 6} ${Y - 14}`, OUT, 2.6); });
    if (m.hu > .15) ink(c, egg(24, -23, 4, 5), '#6d1410', 1.8); else if (m.low) curve(c, 'M16-21Q24-28 32-21', OUT, 2.4); else ink(c, 'M14-27Q24-24 34-27Q32-15 24-15Q16-15 14-27Z', '#7d1812', 1.8);
    const H = m.arm ? [16, -99 + S(t * 9)] : m.win ? [44, -84] : m.sw > 0 ? mix([46, -46], [36, -88], m.sw) : [47, -44 + br], k = joint([36, -26], H, m.arm ? 46 : 30, m.arm ? 52 : 40, 1);
    line(c, [[36, -26], k, H], OUT, 12); limb(c, [[36, -26], k, H], 8.5, F); if (m.arm) stone(c, H[0] - 1, H[1] - 16, 13, 0); claw(c, H[0], H[1], m.arm ? -.1 : m.sw > 0 ? .9 : .3, 1.02, m.arm ? .28 : m.sw > 0 ? .6 : .1 + Math.max(0, S(t * 2.7)) * .22, F); extras(c, m, 20, -90);
  }
  function elephant(c, s) {
    const m = mood(c, s, 1), t = m.t, G = ['#c3def5', '#7fa9d1', '#456d9a'], D = ['#8fb3d6', '#5b84ae', '#345579'], br = S(t * 2) * 1.1, bob = m.win ? Math.abs(S(t * 8)) * -8 : 0;
    oval(c, 0, 2, 44, 7, 'rgba(40,20,0,.3)'); c.translate(-m.hu * 8, 0); c.rotate(-m.hu * .16);
    const leg = (x, col, l) => { ink(c, `M${x - 9}-30L${x - 8} ${-3 + l}Q${x} ${2 + l} ${x + 9} ${-3 + l}L${x + 9}-30Z`, lin(c, x - 9, 0, x + 10, 0, col)); [-4, 1, 6].forEach(d => curve(c, `M${x + d - 1.5} ${-2 + l}q1.8-4 3.6 0`, '#fff4e6', 1.8)); }; leg(-18, D, bob * .4); leg(10, D, bob * .4);
    c.translate(0, bob); const tl = S(t * 4) * 6; curve(c, `M-36-44Q${-48}-38 ${-46 + tl * .5} ${-26}`, OUT, 5); curve(c, `M-36-44Q-48-38 ${-46 + tl * .5}-26`, G[1], 2.6); ball(c, -46 + tl * .5, -23, 3.6, 5, D);
    const b = ink(c, egg(-8, -40, 32, 25 + br * .5), rad(c, -18, -56, 4, -8, -40, 38, G), 2.4); inside(c, b, () => { shape(c, 'M-30-72H8Q12-46 4-34Q-12-28-28-36Q-36-52-30-72Z', '#2a6fd0'); curve(c, 'M-30-68Q-34-48-27-36Q-12-28 3-35Q11-46 8-70', '#ffcf45', 4); [[-18, -52], [-6, -46], [-14, -40]].forEach(q => poly(c, [[q[0], q[1] - 4], [q[0] + 3.4, q[1]], [q[0], q[1] + 4], [q[0] - 3.4, q[1]]], '#fff3cf')); }); leg(-26, G, 0); leg(2, G, 0);
    const nod = m.arm ? -3 : 0; c.save(); c.translate(0, nod - br * .5);
    ink(c, 'M-10-88C-8-104 30-106 36-84C42-66 34-46 18-46C0-46-10-62-10-88Z', rad(c, 6, -90, 3, 14, -74, 34, G), 2.4); curve(c, 'M0-94Q8-101 18-99', 'rgba(255,255,255,.65)', 4); [2, 8, 13].forEach((x, q) => curve(c, `M${x}-99q${-3 + S(t * 3 + q) * 2}-7 1-11`, OUT, 1.8));
    // vòi
    const P = [32, -70], T = m.arm ? [-2, -112 + S(t * 9)] : m.win ? [40, -118] : m.sw > 0 ? mix([44, -34], [40, -96], m.sw) : [45 + S(t * 1.7) * 3, -34 + S(t * 2.1) * 2], K = m.arm ? [56, -128] : m.win ? [66, -92] : m.sw > 0 ? [58, -66] : [50, -66];
    const pt = q => [(1 - q) ** 2 * P[0] + 2 * q * (1 - q) * K[0] + q * q * T[0], (1 - q) ** 2 * P[1] + 2 * q * (1 - q) * K[1] + q * q * T[1]], tr = []; for (let q = 0; q <= 26; q++) tr.push(pt(q / 26));
    if (m.arm) stone(c, T[0] - 6, T[1] - 4, 13, 0);
    if (!m.arm && !m.win) ink(c, m.hu > .15 ? 'M22-56Q28-60 34-54Q30-44 24-48Z' : m.low ? 'M20-52Q26-57 32-52Q27-51 20-52Z' : 'M18-58Q26-52 36-58Q34-46 26-47Q19-48 18-58Z', '#7a2230', 1.8); else ink(c, 'M18-60Q26-55 36-61Q36-46 27-46Q19-47 18-60Z', '#7a2230', 1.8);
    tr.forEach((q, n) => oval(c, q[0], q[1], 11.6 - n * .2, 11.6 - n * .2, OUT)); tr.forEach((q, n) => oval(c, q[0], q[1], 9.6 - n * .2, 9.6 - n * .2, G[1])); tr.forEach((q, n) => oval(c, q[0] - 2, q[1] - 2.4, 4.8 - n * .1, 4.8 - n * .1, 'rgba(205,229,250,.35)'));
    for (let n = 6; n < 25; n += 4) { const [x, y] = tr[n], [u, v] = [tr[n + 1][0] - x, tr[n + 1][1] - y], l = Math.hypot(u, v) || 1, r = 7 - n * .15; curve(c, `M${x - v / l * r} ${y + u / l * r}Q${x + u / l * 3} ${y + v / l * 3} ${x + v / l * r} ${y - u / l * r}`, 'rgba(40,75,115,.5)', 1.6); } oval(c, T[0], T[1], 3, 2.4, '#345579');
    ink(c, 'M27-60Q30-50 40-50Q38-60 33-64Z', '#fffaf0', 1.6);
    eyeball(c, 21, -78, 7, m, 1, 2); if (!m.hu) curve(c, m.low ? 'M13-88L26-91' : m.arm ? 'M13-91L27-87' : 'M13-90Q20-94 27-90', OUT, 2.8); c.fillStyle = rad(c, 15, -64, 1, 15, -64, 8, ['rgba(255,120,130,.55)', 'rgba(255,120,130,0)']); c.fillRect(6, -73, 18, 18);
    // tai phe phẩy
    c.save(); c.translate(4, -80); c.rotate(S(t * 3) * .1 + (m.arm ? .16 : 0) + clamp(m.wind * .004, -.15, .15)); ink(c, 'M2-12C-14-26-40-18-38 6C-37 26-20 36-8 26C2 18 8 4 2-12Z', lin(c, -38, -16, 4, 26, G), 2.4); shape(c, 'M-3-7C-14-16-31-11-30 6C-29 19-18 26-10 19C-3 12 1 2-3-7Z', '#f3a9b4'); curve(c, 'M-25-3Q-27 8-20 16', 'rgba(255,255,255,.45)', 2.6); c.restore();
    if (m.low) { c.save(); c.translate(6, -92); c.rotate(.5); [0, 1.57].forEach(a => { c.save(); c.rotate(a); box(c, -8, -2.6, 16, 5.2, 2, '#f7dcb8'); c.restore(); }); c.restore(); }
    c.restore(); extras(c, m, 14, -110 + nod);
  }
  const thrower = (c, i, s) => i ? elephant(c, s) : crab(c, s);
  function stone(c, x, y, r, a) { c.save(); c.translate(x, y); c.rotate(a); const d = P2(`M${-r} ${-r * .3}L${-r * .4} ${-r}L${r * .55} ${-r * .85}L${r} ${r * .1}L${r * .5} ${r * .9}L${-r * .6} ${r * .8}Z`); c.fillStyle = rad(c, -r * .4, -r * .5, 1, 0, 0, r * 1.25, ['#e6e4dd', '#99968f', '#514e4c']); c.fill(d); inside(c, d, () => { poly(c, [[-r * .4, -r], [r * .55, -r * .85], [r * .1, -r * .1], [-r, -r * .3]], 'rgba(255,255,255,.22)'); curve(c, `M${r * .1} ${-r * .1}L${r * .3} ${r * .5}M${-r * .6} ${r * .1}L${-r * .2} ${r * .5}`, 'rgba(40,35,30,.5)', 1.2); for (let i = 0; i < 9; i++) oval(c, S(i * 7) * r * .7, C(i * 5) * r * .7, 1, 1, 'rgba(50,45,40,.45)'); }); c.restore(); }
  // o: {t, step 0..1 đang leo, move, win, fall, worry}
  function student(c, o) {
    const t = o.t, br = S(t * 2.1), sk = SK.vua, tr = ['#5f7196', '#2f3e60', '#141d33'], sh = ['#ffffff', '#eef1f5', '#aab4c2'], ph = o.step * 6.28, mv = o.move && !o.fall; c.scale(.84, .84); oval(c, 0, 0, 24, 5, 'rgba(40,0,10,.3)');
    [[-5, 3.14], [5, 0]].forEach(([h, p]) => { const F = o.fall ? [h * 3 + S(t * 14 + p) * 9, -12] : mv ? [h + C(ph + p) * -13, -5 - Math.max(0, S(ph + p)) * 15] : [h * 1.7, -5], k = joint([h, -44], F, 19.8, 20, -1); limb(c, [[h, -44], k, F], 12, tr); limb(c, [[F[0] - 1, F[1] + 2], [F[0] + 9, F[1] + 2]], 8, ['#ff9b80', '#d3422c', '#7d1d10']); curve(c, `M${F[0] - 4} ${F[1] + 6}H${F[0] + 12}`, '#fff', 2.2); });
    const hand = (s, up) => { const a = [s * 14, -79 + br * .6], b = o.fall ? [s * 32, -100 + S(t * 15 + s) * 10] : up ? [s * 23, -122 + S(t * 8 + s) * 3] : o.worry && s > 0 ? [9, -92] : mv ? [s * 17 + C(ph + (s > 0 ? 3.14 : 0)) * 14, -50] : [s * 20, -46 + br], k = joint(a, b, 18, 18, up || o.fall ? -s : s); limb(c, [a, k], 11, sh); limb(c, [k, b], 9, sh); ball(c, b[0], b[1], 5.4, 5.8, sk); };
    hand(-1, o.win); const d = P2(`M-18 ${-81 + br * .6}Q0-90 18 ${-81 + br * .6}Q19-60 15-42Q0-38-15-42Q-19-60-18 ${-81 + br * .6}Z`); c.fillStyle = lin(c, -18, -80, 20, -44, sh); c.fill(d); curve(c, 'M-9-74Q-12-58-8-44M12-72Q14-58 11-45', 'rgba(90,105,130,.35)', 2); limb(c, [[-14, -43], [14, -43]], 5, ['#6b4a2c', '#3b2513', '#1a0f06']); box(c, -3.5, -46, 7, 6, 1, '#e4b64a'); poly(c, [[-4, -83], [4, -83], [6 + br * .4, -56], [0, -50], [-5, -56]], '#c62c22'); poly(c, [[1, -83], [4, -83], [6 + br * .4, -56], [0, -50]], '#8d150f'); poly(c, [[-10, -86], [0, -82], [-7, -75]], '#fff'); poly(c, [[10, -86], [0, -82], [7, -75]], '#dfe5ec');
    face(c, 'thi', o.fall ? .1 : o.win ? 1 : o.worry ? .32 : .82, 0, -104 + br * .6, .34, { t, seed: 2, turn: 7, wow: o.fall ? 1 : 0, look: [2.2, -1.6] }); hand(1, o.win); if (o.worry) { const k = t % 1; c.globalAlpha = 1 - k; shape(c, `M-18 ${-116 + k * 16}q5 8 0 11q-5-3 0-11Z`, '#9fdcff'); c.globalAlpha = 1; }
  }
  // ---------- LỬA VÀ NƯỚC ----------
  const squash = (c, p) => { const v = clamp(p.vy / 700, -1, 1); if (!p.g) c.scale(1 - Math.abs(v) * .13, 1 + Math.abs(v) * .18); };
  const toy = (c, x, y, o, iris, look) => { c.save(); c.translate(x, y); c.scale(1, o); ball(c, 0, 0, 5.2, 6.3, ['#fff', '#fff', '#cfd4dc']); oval(c, 1.5 + look, .4, 3.4, 4.2, iris); oval(c, 1.8 + look, .5, 1.9, 2.6, '#070405'); oval(c, .7 + look, -1.4, 1.2, 1.3, '#fff'); c.restore(); };
  function than(c, p, t) {
    const run = p.g && Math.abs(p.vx) > 30, st = run ? t * 17 : 0, lk = run ? 1 : S(t * .9) * 1.5; c.save(); c.translate(p.x, p.y); c.fillStyle = rad(c, 0, -26, 4, 0, -26, 58, ['rgba(255,170,60,.42)', 'rgba(255,110,20,0)']); c.fillRect(-60, -86, 120, 120); oval(c, 0, 0, 16, 3, 'rgba(0,0,0,.35)'); c.scale(p.face * 1.12, 1.12); squash(c, p); c.rotate(run ? .08 : 0); const bob = run ? Math.abs(S(st)) * -2 : S(t * 3) * .5;
    [[-6, 3.14], [6, 0]].forEach(([h, q]) => { const F = p.g ? [h + (run ? C(st + q) * -8 : 0), -3 - (run ? Math.max(0, S(st + q)) * 6 : 0)] : [h + (p.vy < 0 ? -3 : 4), -1]; limb(c, [[h * .8, -10], F, [F[0] + 4, F[1]]], 6, ['#fff0a0', '#ff8a1f', '#c9310a']); }); c.translate(0, bob);
    const fl = (w, h, st, k) => { const a = S(t * 11 + k) * 3, b = S(t * 14 + k * 2) * 3, l = run ? -7 : 0; c.fillStyle = lin(c, 0, -24, 0, -24 - h, st); c.fill(P2(`M${-w}-24C${-w - 3} ${-26 - h * .4} ${-w * .6 + l} ${-24 - h * .55} ${-w * .55 + l + a} ${-24 - h * .82}C${-w * .15} ${-24 - h * .62} ${-w * .2 + l} ${-24 - h * .8} ${l + b} ${-26 - h}C${w * .35} ${-24 - h * .72} ${w * .3} ${-24 - h * .5} ${w * .6 + a * .4} ${-24 - h * .66}C${w + 2} ${-24 - h * .4} ${w + 3} ${-26 - h * .2} ${w}-24Z`)); }; fl(16, 36, ['#ff7a1a', '#f2430f', 'rgba(200,30,0,.55)'], 0); fl(11, 27, ['#ffd23f', '#ff9a1f', '#ff6a10'], 1); fl(6.5, 17, ['#ffffff', '#fff3a8', '#ffd23f'], 2);
    limb(c, [[-13, -17], [-19, run ? -14 + C(st) * 5 : p.g ? -9 : -24]], 5.5, ['#fff0a0', '#ff8a1f', '#c9310a']); const w = S(t * 6) * 1.1, b = P2(`M${-17 - w}-22C${-20 - w}-10-11-2 0-2C11-2 ${20 + w}-10 ${17 + w}-22C${15 + w}-32 8-36 0-36C-8-36 ${-15 - w}-32 ${-17 - w}-22Z`); c.fillStyle = rad(c, 0, -10, 2, 0, -17, 25, ['#fffbd0', '#ffd23f', '#ff8a1a', '#ee3f0c']); c.fill(b);
    inside(c, b, () => { [0, 1, 2].forEach(i => { const X = -10 + i * 10 + S(t * 5 + i * 2) * 2, H = 13 + S(t * 8 + i) * 3; shape(c, `M${X - 5}-1Q${X - 5} ${-H * .6} ${X + S(t * 9 + i) * 2} ${-H}Q${X + 5} ${-H * .5} ${X + 5}-1Z`, 'rgba(255,255,225,.5)'); }); }); curve(c, 'M-13-19Q-12-27-6-31', 'rgba(255,255,240,.75)', 2.6);
    const o = blink(t, 1); toy(c, -5, -19, o, '#8a2a08', lk); toy(c, 6, -19, o, '#8a2a08', lk); curve(c, 'M-11-28L-3-26.5M3-26.5L11-28', '#7a1a04', 2.2); shape(c, p.g ? 'M0-11Q4-9 9-11Q7-5 4-5Q1-5 0-11Z' : 'M1-11Q4-13 8-11Q9-4 4-4Q0-4 1-11Z', '#8a1c06'); limb(c, [[15, -13], [21, run ? -14 - C(st) * 5 : p.g ? -9 : -25]], 5.5, ['#fff0a0', '#ff8a1f', '#c9310a']);
    for (let i = 0; i < 5; i++) { const k = (t * .8 + i * .2) % 1; c.globalAlpha = 1 - k; oval(c, S(i * 9 + t * 2) * 13 - (run ? k * 16 : 0), -36 - k * 32, 1.7 * (1 - k) + .4, 1.7 * (1 - k) + .4, '#ffd35a'); } c.globalAlpha = 1; c.restore();
  }
  function giot(c, p, t) {
    const run = p.g && Math.abs(p.vx) > 30, st = run ? t * 17 : 0, lk = run ? 1 : S(t * .8 + 2) * 1.5, w = S(t * 5) * 1.1; c.save(); c.translate(p.x, p.y); oval(c, 0, 0, 16, 3, 'rgba(0,10,30,.35)'); c.scale(p.face * 1.12, 1.12); squash(c, p); c.rotate(run ? .08 : 0); const W = ['#c9f1ff', '#3aa7e6', '#0e4f8a'];
    [[-6, 3.14], [6, 0]].forEach(([h, q]) => { const F = p.g ? [h + (run ? C(st + q) * -8 : 0), -3 - (run ? Math.max(0, S(st + q)) * 6 : 0)] : [h + (p.vy < 0 ? -3 : 4), -1]; limb(c, [[h * .8, -9], F, [F[0] + 4, F[1]]], 6, W); }); c.translate(0, run ? Math.abs(S(st)) * -2 : 0); const ay = run ? C(st) * 5 : 0; limb(c, [[-14, -15], [-20, p.g ? -9 + ay : -24]], 5.5, W);
    const tip = run ? -8 : S(t * 2) * 2, b = P2(`M${tip}-49C${4 + w}-38 ${18 + w}-29 ${17 + w}-17C${17 + w}-7 9-3 0-3C-9-3 ${-17 - w}-7 ${-17 - w}-17C${-18 - w}-29 ${-6 - w}-37 ${tip}-49Z`); c.fillStyle = rad(c, -5, -26, 2, 0, -18, 31, ['#e4faff', '#6ccaf5', '#1f86cf', '#0b4a86']); c.fill(b);
    inside(c, b, () => { c.fillStyle = rad(c, 5, -7, 1, 5, -8, 15, ['rgba(190,250,255,.85)', 'rgba(190,250,255,0)']); c.fillRect(-20, -26, 42, 26); for (let i = 0; i < 4; i++) { const k = (t * .35 + i * .27) % 1, X = -10 + i * 7 + S(t * 3 + i) * 1.5, Y = -5 - k * 28; c.beginPath(); c.arc(X, Y, 1.4 + i % 2, 0, 7); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = .9; c.stroke(); } curve(c, `M-20 ${-8 + w}Q-8 ${-12 - w} 2 ${-7 + w}T22 ${-9 - w}`, 'rgba(255,255,255,.28)', 2); }); c.lineWidth = 1.3; c.strokeStyle = 'rgba(214,247,255,.8)'; c.stroke(b); curve(c, 'M-12-20Q-11-29-5-34', 'rgba(255,255,255,.9)', 3.2); oval(c, -12.5, -14.5, 1.4, 1.8, '#fff');
    c.save(); c.translate(tip, -47); c.rotate(S(t * 3) * .1 - (run ? .5 : .1)); const lf = P2('M0 0C4-13 20-15 28-6C20 4 8 5 0 0Z'); c.fillStyle = lin(c, 0, -10, 20, 5, ['#d3f08a', '#6cb83e', '#2b6b1e']); c.fill(lf); curve(c, 'M0 0Q12-6 26-6M8-3L12-9M14-5L18-10M10-3L14 1M16-5L20-1', 'rgba(235,255,200,.75)', 1); c.restore();
    const o = blink(t, 2); toy(c, -5, -18, o, '#0f5f9e', lk); toy(c, 6, -18, o, '#0f5f9e', lk); curve(c, 'M-10-26Q-6-29-2-27M3-27Q7-29 11-26', '#0b3a68', 1.8); shape(c, p.g ? 'M0-10Q4-8 9-10Q7-4 4-4Q1-4 0-10Z' : 'M1-10Q4-12 8-10Q9-4 4-4Q0-4 1-10Z', '#0a2f57'); oval(c, -8, -12, 2.6, 1.6, 'rgba(255,140,170,.55)'); limb(c, [[15, -12], [22, p.g ? -6 - ay : -25]], 5.5, W);
    if (run) for (let i = 0; i < 3; i++) { const k = (t * 1.6 + i * .33) % 1; c.globalAlpha = 1 - k; oval(c, -14 - k * 16, -5 - S(k * 3.14) * 11, 2 * (1 - k) + .5, 2.4 * (1 - k) + .5, '#8fdcff'); } c.globalAlpha = 1; c.restore();
  }
  // ---------- NHÂN VIÊN THU NGÂN: rái cá Tí Nâu, gốc toạ độ ở giữa cằm ----------
  // o: {t, happy 0..1, err 0..1, mood 0..1, streak}
  function otter(c, o) {
    const t = o.t, F = ['#c99a6b', '#8f5f38', '#50311b'], K = ['#fffaf0', '#f3dfc0', '#c9a77c'], AP = ['#35a38a', '#1f7f6c', '#0f4a3f'], hp = o.happy > 0, er = o.err > 0, br = S(t * 2.3), ty = S(t * 13) * (hp || er ? 0 : 1);
    c.save(); c.translate(er ? S(t * 40) * 1.5 : 0, br * .8 - (hp ? Math.abs(S(t * 10)) * 5 : 0));
    const b = P2('M-34 96C-46 58-36 18 0 14C36 18 46 58 34 96Z'); c.fillStyle = lin(c, -40, 10, 40, 90, F); c.fill(b); ball(c, 0, 42, 20, 26, K);
    const a = P2('M-27 40Q0 50 27 40L33 98H-33Z'); c.fillStyle = lin(c, -30, 40, 34, 98, AP); c.fill(a); curve(c, 'M-26 41L-17 18M26 41L17 18', AP[1], 5); box(c, -20, 56, 22, 12, 3, '#fffaf0'); text(c, 'Tí Nâu', -9, 62.5, 6, '#0f4a3f');
    c.save(); c.translate(0, -8); c.rotate(S(t * 1.2) * .04 + (hp ? S(t * 9) * .06 : 0)); const e = er ? 5 : 0;
    [-1, 1].forEach(q => { ball(c, q * 35, -20 + e, 9, 9, F); ball(c, q * 35, -19 + e, 5, 5, ['#f0b79a', '#cf8468', '#8f5038']); });
    const h = P2('M-41-4C-42-34-22-46 0-46C22-46 42-34 41-4C40 20 22 30 0 30C-22 30-40 20-41-4Z'); c.fillStyle = rad(c, -12, -26, 4, 0, -4, 52, F); c.fill(h); inside(c, h, () => { for (let i = 0; i < 40; i++) { const x = -40 + i * 31 % 80, y = -42 + i * 17 % 66; curve(c, `M${x} ${y}l${x * .06} 5`, i % 2 ? 'rgba(255,225,180,.25)' : 'rgba(50,25,8,.25)', 1); } });
    ball(c, -12, 12, 17, 13, K); ball(c, 12, 12, 17, 13, K); ball(c, 0, 21, 13, 9, K);
    [-1, 1].forEach(q => { c.save(); c.translate(q * 18, -9); if (hp) curve(c, 'M-6 2Q0-7 6 2', '#2a160b', 3.2); else { c.scale(1, blink(t, 3)); ball(c, 0, 0, er ? 7.5 : 6, er ? 8.5 : 7, ['#6b4630', '#1d0f08', '#060302']); oval(c, -2, -2.6, 2.2, 2.4, '#fff'); oval(c, 2, 2.4, 1, 1, 'rgba(255,255,255,.7)'); } c.restore(); [0, 1, 2].forEach(i => curve(c, `M${q * 20} ${10 + i * 4}Q${q * 34} ${7 + i * 5} ${q * 46} ${6 + i * 7 + br}`, 'rgba(255,250,240,.8)', 1)); c.fillStyle = rad(c, q * 29, 4, 1, q * 29, 4, 9, ['rgba(240,110,90,.5)', 'rgba(240,110,90,0)']); c.fillRect(q * 29 - 10, -6, 20, 20); });
    ball(c, 0, 3, 8, 5.6, ['#8a6a66', '#2c1a1a', '#0c0606']); oval(c, -2.4, 1, 2.2, 1.2, 'rgba(255,255,255,.75)');
    if (er) ball(c, 0, 19, 4.5, 5.5, ['#7a2a24', '#4a1210', '#2c0808']); else { if (hp) { const m = P2('M-9 13Q0 17 9 13Q8 27 0 27Q-8 27-9 13Z'); c.fillStyle = '#5a1a18'; c.fill(m); inside(c, m, () => oval(c, 0, 26, 6, 4, '#e0736c')); } curve(c, 'M0 8V13M0 13Q-6 18-11 13M0 13Q6 18 11 13', '#3a1f12', 1.8); }
    // mũ lưỡi trai của quầy
    c.fillStyle = lin(c, -30, -60, 34, -34, ['#ffd97a', '#f0a92a', '#a86a0a']); c.fill(P2('M-31-31C-30-60 30-60 31-31Q0-41-31-31Z')); c.fillStyle = lin(c, 0, -40, 0, -26, ['#1f7f6c', '#0f4a3f']); c.fill(P2('M-33-30Q0-44 33-30Q38-24 30-25Q0-35-30-25Q-38-24-33-30Z')); ball(c, 0, -55, 3, 2.4, ['#fff0c0', '#f0a92a', '#a86a0a']); c.restore();
    if (er) { const k = t * 1.4 % 1; shape(c, `M44 ${-40 + k * 14}q6 9 0 12q-6-3 0-12Z`, '#8fd4ff'); }
    const L = hp ? [-43, -18] : [-15, 74 + ty * 2.5], R = hp ? [43, -18] : [17, 74 - ty * 2.5]; [[-29, L, -1], [29, R, 1]].forEach(([x, p, q]) => { const k = joint([x, 40], p, 30, 30, hp ? q : -q); limb(c, [[x, 40], k, p], 14, F); ball(c, p[0], p[1], 8, 7, F); }); 
    c.restore();
    // máy tính tiền và xấp tiền trước mặt
    c.fillStyle = lin(c, 0, 76, 0, 100, ['#e9edf0', '#9aa4ae']); c.fill(P2('M-34 80H34L42 104H-42Z')); for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) box(c, -27 + i * 8 - r, 84 + r * 6, 6, 4, 1, i === 6 ? '#e4572e' : (Math.floor(t * 7) * 3 + i) % 7 === r && !hp && !er ? '#ffd04a' : '#4a5563');
    const n = Math.min(7, 2 + (o.streak || 0)); for (let i = 0; i < n; i++) { box(c, 50, 95 - i * 4.4, 30, 5, 1, i % 2 ? '#6fae8c' : '#93c9a8'); box(c, 61, 95 - i * 4.4, 7, 5, 0, '#fff3cf'); }
    if (hp) for (let i = 0; i < 5; i++) { const k = (o.t * 1.1 + i * .2) % 1; c.globalAlpha = 1 - k; ball(c, -60 + i * 30, 40 - k * 85, 6 * Math.abs(C(k * 9 + i)) + 1.5, 6, ['#fff3b8', '#f7c02e', '#b67a08']); } c.globalAlpha = 1;
  }
  return { otter, guest, handOpen, handGun, bug, cabbage, cactus, butterfly, bird, thrower, stone, student, than, giot };
})();
