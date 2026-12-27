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
  // ---------- QUÁI HALLOWEEN: quay mặt sang trái, chân ở y = 34. ph: nhịp bước theo quãng đường ----------
  const LINE = '#241722', line2 = (c, d, fill, w = 2.2) => { const p = d instanceof Path2D ? d : P2(d); c.fillStyle = fill; c.fill(p); c.lineWidth = w; c.strokeStyle = LINE; c.lineJoin = c.lineCap = 'round'; c.stroke(p); return p; };
  const oval2 = (x, y, rx, ry, a = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, a, 0, 7); return p; };
  // Ma nhí cầm đèn lồng: nhanh, 1 hạt
  function ghost(c, ph, t, mad) {
    const y = -6 + S(t * 3.2) * 5, w = q => S(t * 5 + q) * 3; c.save(); c.translate(0, y); c.rotate(-.1 + S(t * 2) * .04);
    c.fillStyle = rad(c, -36, 6, 2, -36, 6, 40, ['rgba(255,214,90,.55)', 'rgba(255,214,90,0)']); c.fillRect(-78, -36, 84, 84);
    const b = line2(c, `M-20 6C-27-34-14-54 4-54C26-54 28-24 34-4C39 12 ${50 + w(0)} 14 ${58 + w(1)} ${8 + w(2)}C${54 + w(1)} 26 40 32 30 ${24 + w(1)}Q22 ${36 + w(2)} 12 ${25 + w(3)}Q2 ${37 + w(4)} -7 ${25 + w(5)}Q-22 32-20 6Z`, rad(c, -4, -38, 4, 6, -12, 60, ['#ffffff', '#ece6ff', '#b9a9ec', '#8271c4']));
    inside(c, b, () => { curve(c, `M14 24Q20 0 14-14M30 22Q28 4 26-6`, 'rgba(90,70,160,.28)', 4); }); curve(c, 'M-15-24Q-12-44 0-48', 'rgba(255,255,255,.95)', 4);
    const o = blink(t, 1); [[-13, 5], [5, 6]].forEach(([x, r]) => { c.save(); c.translate(x, -27); c.scale(1, o); oval(c, 0, 0, r, r * 1.5, LINE); oval(c, -1.6, -3.4, 1.9, 2.4, '#fff'); c.restore(); });
    if (mad) curve(c, 'M-20-41L-9-37M0-37L12-42', LINE, 2.8); line2(c, mad ? 'M-12-14Q-3-19 5-14Q4-3-4-3Q-12-3-12-14Z' : 'M-9-14Q-4-11 2-14Q1-6-4-6Q-8-6-9-14Z', '#7a2b57', 1.8); [-19, 13].forEach(x => { c.fillStyle = rad(c, x, -17, 1, x, -17, 7, ['rgba(255,120,170,.6)', 'rgba(255,120,170,0)']); c.fillRect(x - 8, -25, 16, 16); });
    line2(c, `M-16-6C-26-8-34-8-37-12Q-41-6-34-1C-28 4-20 6-13 5Z`, '#f3efff');
    c.save(); c.translate(-37, -8); c.rotate(S(t * 3.2 + 1) * .22); curve(c, 'M0 0V6', LINE, 2); line2(c, 'M-7 6H7L9 22Q0 27-9 22Z', rad(c, 0, 15, 1, 0, 15, 12, ['#fffbd0', '#ffd23f', '#f08a1a']), 2); curve(c, 'M-3 7L-4 23M3 7L4 23', LINE, 1.6); c.restore(); c.restore();
  }
  // Quái bí ngô đi bằng dây leo: vừa, 2 hạt
  function pumpkin(c, ph, t, mad) {
    const V = ['#a9d86a', '#5b9a33', '#2c5a1b'], bob = Math.abs(S(ph)) * -4;
    const foot = (h, q, far) => { const s = S(ph + q), F = [h + C(ph + q) * 11, 30 - Math.max(0, s) * 9], k = joint([h, 14], F, 12, 12, 1); line(c, [[h, 14], k, F], LINE, 9); limb(c, [[h, 14], k, F], 5.6, far ? V.map((x, z) => ['#6fa347', '#3f7526', '#234915'][z]) : V); line2(c, `M${F[0] + 7} ${F[1] + 4}Q${F[0] + 5} ${F[1] - 5} ${F[0] - 4} ${F[1] - 4}Q${F[0] - 13} ${F[1] - 1} ${F[0] - 15} ${F[1] + 5}Z`, far ? '#3f7526' : '#6fb23f', 1.8); }; foot(12, 3.14, 1);
    c.save(); c.translate(0, bob); c.rotate(S(ph) * .05); const ax = S(ph) * 5; line(c, [[26, -2], [40, 6 + ax], [44, -6 + ax]], LINE, 7.5); limb(c, [[26, -2], [40, 6 + ax], [44, -6 + ax]], 4.4, V);
    const O = ['#ffc56b', '#f58a1f', '#c4560a', '#7a2f04']; [[22, 16], [-22, 16]].forEach(([x, r]) => line2(c, oval2(x, -10, r, 25), rad(c, x - 5, -24, 2, x, -10, 27, O))); [[12, 17], [-12, 17]].forEach(([x, r]) => line2(c, oval2(x, -10, r, 28), rad(c, x - 5, -26, 2, x, -10, 30, O), 1.6)); line2(c, oval2(0, -10, 15, 29), rad(c, -5, -28, 2, 0, -10, 32, O), 1.6); curve(c, 'M-29-18Q-28-28-21-32', 'rgba(255,255,255,.7)', 4);
    line2(c, `M-5-36Q-4-46 ${4 + S(t * 2)}-52L${12 + S(t * 2)}-49Q6-44 7-36Z`, lin(c, -5, 0, 10, 0, V)); curve(c, `M4-40C16-50 24-46 21-40C18-36 14-40 18-43`, LINE, 4); curve(c, `M4-40C16-50 24-46 21-40C18-36 14-40 18-43`, V[1], 2); line2(c, 'M-2-38C-14-50-26-46-28-40C-18-34-8-33-2-38Z', lin(c, -28, -46, 0, -34, V), 1.8);
    const g = .82 + S(t * 9) * .1 + S(t * 14) * .08, Y = rad(c, -9, -6, 2, -9, -6, 26, ['#fffbd6', '#ffe14d', '#ffab1f']); c.globalAlpha = .4 * g; c.fillStyle = rad(c, -9, -7, 4, -9, -7, 36, ['rgba(255,225,90,.9)', 'rgba(255,180,30,0)']); c.fillRect(-46, -44, 74, 74); c.globalAlpha = 1;
    line2(c, mad ? 'M-28-23L-13-15L-25-11Z' : 'M-21-25L-13-13L-28-13Z', Y, 2); line2(c, mad ? 'M10-23L-5-15L7-11Z' : 'M3-25L11-13L-5-13Z', Y, 2); line2(c, 'M-11-10L-8-4H-14Z', Y, 1.6); line2(c, 'M-31-3L-25 1L-22-3L-17 3L-12-1L-7 3L-2-3L3 1L11-4Q8 13-10 14Q-27 13-31-3Z', Y, 2);
    line(c, [[-28, 2], [-42, 4 - ax], [-47, -9 - ax]], LINE, 7.5); limb(c, [[-28, 2], [-42, 4 - ax], [-47, -9 - ax]], 4.4, V); [-.6, .1, .8].forEach(a => curve(c, `M-47 ${-9 - ax}l${S(a) * 8 - 3} ${-C(a) * 7}`, LINE, 3.6)); c.restore(); foot(-10, 0);
  }
  // Xác ướp: chậm và lì, 5 hạt
  function mummy(c, ph, t, mad) {
    const B = ['#fffaf0', '#e9dcbd', '#b39c6e'], D = ['#d9cba8', '#b9a677', '#7f6d45'], q = ph * .9, tilt = S(q) * .07, L = 'rgba(105,80,40,.62)';
    const wrap = (p, y0, y1, st, sk) => inside(c, p, () => { for (let y = y0, n = 0; y < y1; y += st, n++) curve(c, `M-60 ${y + (n % 2 ? sk : -sk)}Q0 ${y + 4} 60 ${y - (n % 2 ? sk : -sk)}`, L, 1.6); });
    const lg = (h, z, C1) => { const s = Math.max(0, S(q + z)) * 7, X = h + C(q + z) * 7, p = line2(c, `M${h - 9} 2L${X - 10} ${30 - s}Q${X - 19} ${31 - s} ${X - 18} ${36 - s}H${X + 9}L${h + 10} 2Z`, lin(c, h - 10, 0, h + 12, 0, C1)); wrap(p, 8 - s, 40, 6.5, 2.5); }; lg(12, 3.14, D);
    c.save(); c.rotate(tilt); const st = S(t * 2.2) * 3; const far = line2(c, `M-8-32L-44 ${-37 + st}Q-52 ${-36 + st}-50 ${-29 + st}L-46 ${-25 + st}L-8-20Z`, lin(c, 0, -38, 0, -22, D)); inside(c, far, () => { for (let x = -46; x < 0; x += 7) curve(c, `M${x}-44l3 26`, L, 1.6); });
    const w = S(t * 4) * 5; line2(c, `M20-30Q34 ${-30 + w} 40 ${-20 + w}T58 ${-14 - w}L56 ${-8 - w}Q44 ${-8 - w} 36 ${-13 + w}T18-23Z`, '#efe3c6', 1.8);
    const b = line2(c, 'M-20-38Q0-46 21-38Q27-14 22 10Q0 17-20 10Q-25-14-20-38Z', rad(c, -8, -28, 3, 2, -12, 38, B)); wrap(b, -34, 16, 7.5, 5);
    line2(c, 'M-17-33Q0-17 18-34L15-40Q0-28-14-39Z', lin(c, -16, -40, 16, -24, ['#ffe48a', '#e2a526', '#94650c']), 1.8); line2(c, oval2(-1, -24, 5, 6), rad(c, -3, -26, 1, -1, -24, 7, ['#9ff3e6', '#1f9c93', '#0c4f54']), 1.8);
    c.save(); c.translate(-1, -39); c.rotate(-tilt * 1.6 + S(t * 1.6) * .05); const h = line2(c, 'M-24-12C-25-34-10-40 2-40C20-40 26-26 24-12C22 2 10 6 0 6C-12 6-22 0-24-12Z', rad(c, -8, -28, 3, 0, -16, 32, B)); wrap(h, -36, 10, 7, 5);
    line2(c, `M-24-20Q-4-${mad ? 20 : 25} 21-19Q24-12 20-8Q-2-${mad ? 7 : 3}-23-8Q-26-14-24-20Z`, '#231a2c', 1.8); const g = blink(t, 3); [[-15, 5], [4, 5.4]].forEach(([x, r]) => { c.fillStyle = rad(c, x, -14, 1, x, -14, 12, ['rgba(90,255,225,.75)', 'rgba(90,255,225,0)']); c.fillRect(x - 12, -26, 24, 24); c.save(); c.translate(x, -14); c.scale(1, g); oval(c, 0, 0, r, mad ? r * .72 : r, '#5dffe0'); oval(c, -1, 0, r * .5, r * .5, '#f4fffb'); c.restore(); });
    curve(c, 'M-14-34Q-6-38 2-37', 'rgba(255,255,255,.9)', 3); line2(c, `M22-22Q32 ${-26 + w * .6} 36 ${-16 + w}L31 ${-13 + w}Q28 ${-18 + w * .5} 23-16Z`, '#efe3c6', 1.6); c.restore();
    c.restore(); lg(-9, 0, B); c.save(); c.rotate(tilt); const near = line2(c, `M6-34L-40 ${-27 - st}Q-55 ${-27 - st}-54 ${-19 - st}Q-53 ${-12 - st}-40 ${-14 - st}L4-16Q12-24 6-34Z`, lin(c, 0, -36, 0, -12, B)); inside(c, near, () => { for (let x = -44; x < 8; x += 8) curve(c, `M${x}-46l5 40`, L, 1.7); }); [-23, -18].forEach(y => curve(c, `M-53 ${y - st}h6`, LINE, 1.6)); c.restore();
  }
  function bug(c, b, t) {
    c.save(); c.translate(b.x + (b.hurt > 0 ? 5 : 0), b.y); oval(c, 2, 35, b.k === 'kien' ? 24 : 36, 6.5, 'rgba(20,40,0,.3)'); const ph = -b.x / 7; if (b.hurt > 0) c.rotate(.09); ({ bo: pumpkin, kien: ghost, oc: mummy })[b.k](c, ph, t + b.id * .7, b.x < 420 || b.hurt > 0);
    if (b.hurt > 0) { c.globalAlpha = .5; oval(c, 0, -10, 32, 36, '#fff'); c.globalAlpha = 1; } c.restore();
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
  // Học sinh leo bậc: ảnh img/hoc-sinh.webp (217x502, có viền trắng), gốc ở giữa hai chân
  const PUPIL = new Image(); PUPIL.onload = () => window.dispatchEvent(new Event('sprite')); PUPIL.src = 'img/hoc-sinh.webp';
  function student(c, o) {
    if (!PUPIL.complete || !PUPIL.naturalWidth) return; const t = o.t, W = PUPIL.naturalWidth, H = PUPIL.naturalHeight, k = 98 / H, air = o.move ? S(o.step * 3.14) : 0;
    const jump = o.win ? Math.abs(S(t * 7)) * 9 : 0, sq = o.move ? air * .07 - (1 - air) * .05 : o.win ? .03 * S(t * 14) : S(t * 2.4) * .012, tilt = o.fall ? S(t * 16) * .2 : o.move ? .13 * C(o.step * 3.14) : o.win ? S(t * 7) * .1 : o.worry ? S(t * 26) * .02 : S(t * 1.5) * .025;
    if (!o.fall) { c.globalAlpha = 1 - air * .5; oval(c, 0, 0, 23 - air * 6, 4.5, 'rgba(50,0,12,.4)'); c.globalAlpha = 1; }
    c.save(); c.translate(0, 2 - jump); c.rotate(tilt); c.scale(k * (1 - sq), k * (1 + sq)); c.translate(-W / 2, -H); c.imageSmoothingQuality = 'high'; c.drawImage(PUPIL, 0, 0);
    if (!o.fall && (o.win || blink(t, 2) < .6)) [[88.8, 127], [125.6, 124]].forEach(([x, y]) => { oval(c, x, y, 8, 11, '#ffd6c4'); curve(c, o.win ? `M${x - 8} ${y + 4}Q${x} ${y - 10} ${x + 8} ${y + 4}` : `M${x - 7} ${y + 1}Q${x} ${y + 6} ${x + 7} ${y + 1}`, '#3a2a26', 4); }); c.restore();
    if (o.worry) for (let q = 0; q < 2; q++) { const p = (t * 1.1 + q * .5) % 1; c.globalAlpha = 1 - p; shape(c, `M${q ? 25 : -25} ${-88 + p * 16}q5 8 0 11q-5-3 0-11Z`, '#a9e2ff'); c.globalAlpha = 1; }
    if (o.fall) { oval(c, 28, -92, 11, 11, '#fff'); text(c, '!', 28, -91, 17, '#c8321f', 'center', 800); }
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
