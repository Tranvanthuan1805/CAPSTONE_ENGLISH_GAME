// GAME 3: ĐẠI CHIẾN NÉM ĐÁ (hai đội hoặc đấu với máy)
{
  const GR = 420, POS = [130, 830], ground = x => 440 - 95 * Math.exp(-(((x - 480) / 95) ** 2)) - 24 * Math.exp(-(((x - 130) / 90) ** 2)) - 24 * Math.exp(-(((x - 830) / 90) ** 2));
  const from = i => ({ x: POS[i] + (i ? -26 : 26), y: ground(POS[i]) - 92 });
  function fly(i, ang, pow, wind, cb) { const p = from(i), v = 300 + pow * 4.4, a = ang * Math.PI / 180, d = i ? -1 : 1; let vx = Math.cos(a) * v * d, vy = -Math.sin(a) * v; for (let k = 0; k < 420; k++) { vx += wind * .016; vy += GR * .016; p.x += vx * .016; p.y += vy * .016; if (cb && cb(p, k)) return p; const o = POS[1 - i]; if (Math.hypot(p.x - o, p.y - (ground(o) - 42)) < 42 || p.y >= ground(p.x) || p.x < -200 || p.x > 1160) return p; } return p; }
  function kid(c, i, s) { c.save(); c.translate(POS[i], ground(POS[i])); c.scale(i ? -1 : 1, 1); Art.thrower(c, i, s); c.restore(); }
  function draw(c, s) {
    c.fillStyle = grad(c, 0, 420, '#f78f5c', '#ffe0a3'); c.fillRect(0, 0, 960, 540); oval(c, 480, 250, 84, 84, '#fff1c4');
    shape(c, 'M0 330Q90 200 190 300Q260 170 390 310Q500 220 600 320Q700 180 800 300Q880 220 960 310V540H0Z', '#e0785a'); shape(c, 'M0 390Q140 290 280 380Q420 310 560 390Q720 290 960 380V540H0Z', '#b9534a');
    s.clouds.forEach(k => { oval(c, k.x, k.y, 46, 15, '#fff6df'); oval(c, k.x + 18, k.y - 11, 26, 16, '#fff6df'); });
    c.beginPath(); c.moveTo(0, 540); for (let x = 0; x <= 960; x += 8) c.lineTo(x, ground(x)); c.lineTo(960, 540); c.fillStyle = '#6d8f3a'; c.fill(); c.beginPath(); c.moveTo(0, 540); for (let x = 0; x <= 960; x += 8) c.lineTo(x, ground(x) + 16); c.lineTo(960, 540); c.fillStyle = '#7a4a2c'; c.fill();
    [[60,490],[250,505],[410,470],[560,480],[700,500],[900,488]].forEach(([x, y]) => oval(c, x, y, 22, 8, '#8f5b39'));
    const ty = ground(480); line(c, [[480, ty + 6], [480, ty - 40]], '#5b3420', 14); oval(c, 480, ty - 58, 40, 30, '#4a7431'); oval(c, 468, ty - 68, 26, 20, '#6b9a3f');
    [0, 1, 2].forEach(i => Art.bird(c, (s.t * 26 + i * 44) % 1100 - 70, 150 + i % 2 * 20 + Math.sin(s.t + i) * 8, s.t + i * .4));
    [0, 1].forEach(i => { kid(c, i, s); const x = POS[i]; box(c, x - 58, 22, 116, 18, 9, '#1d2433'); box(c, x - 55, 25, 110 * s.hp[i] / 100, 12, 6, s.hp[i] > 35 ? (i ? '#4fa8f0' : '#ff7a55') : '#ffd13f'); text(c, s.names[i], x, 56, 18, '#3b1a14', 'center', 800); });
    if (s.turn >= 0 && !s.rock) { const x = POS[s.turn], y = ground(x) - 168 + Math.sin(s.t * 5) * 5; poly(c, [[x - 13, y], [x + 13, y], [x, y + 16]], '#1d2433'); }
    box(c, 412, 18, 136, 44, 12, '#1d2433'); const w = s.wind / 40; text(c, 'Gió ' + Math.abs(Math.round(s.wind / 4)), 446, 41, 15, '#fff'); if (Math.abs(w) > .05) { line(c, [[508 - w * 26, 40], [508 + w * 26, 40]], '#ffd13f', 4); const e = 508 + w * 26, d = Math.sign(w); poly(c, [[e + d * 9, 40], [e, 32], [e, 48]], '#ffd13f'); }
    if (s.armed) { let n = 0; fly(s.turn, s.ang, s.pow, s.wind, (p, k) => { if (k % 5 === 0 && k) oval(c, p.x, p.y, Math.max(2, 6 - n * .3), Math.max(2, 6 - n * .3), 'rgba(255,255,255,.95)'), n++; return n > 9; }); }
    if (s.rock) Art.stone(c, s.rock.x, s.rock.y, 14, s.t * 9); s.fx.forEach(f => { c.globalAlpha = clamp(f.l * 2, 0, 1); oval(c, f.x, f.y, f.r, f.r, f.c); c.globalAlpha = 1; }); s.pop.forEach(p => text(c, p.s, p.x, p.y, 30, '#fff', 'center', 800));
  }
  const fresh = () => ({ t: 0, hurt: [0, 0], hp: [100, 100], turn: 0, swing: 0, armed: false, ang: 48, pow: 55, wind: 0, rock: null, fx: [], pop: [], names: ['Đội Đỏ', 'Đội Xanh'], clouds: [{ x: 240, y: 110 }, { x: 640, y: 140 }] });
  GAMES.push({
    id: 'rocks', name: 'Đại chiến ném đá', tag: 'Trả lời đúng mới được ném', art: 'small',
    rules: ['Hai bên thay phiên trả lời. Đúng thì được ném một viên đá, sai thì mất lượt.', 'Kéo trên màn hình ngược hướng muốn ném rồi thả tay, hoặc chỉnh góc và lực bằng thanh trượt.', 'Trúng thẳng trừ 34 máu, rơi gần trừ 18. Gió đổi sau mỗi lượt.'],
    touch: 'Đặt ngón tay lên khung hình, kéo ngược hướng muốn ném rồi thả. Hoặc chỉnh hai thanh trượt rồi bấm Ném.', keys: 'Phím 1–4 trả lời. Mũi tên chỉnh góc và lực, Space ném.',
    modes: [['may', 'Một người, đấu với máy'], ['doi', 'Hai đội trong lớp']],
    poster(c) { const s = fresh(); s.t = 1; s.armed = true; s.hp = [100, 66]; s.wind = 22; s.pow = 62; draw(c, s); Art.stone(c, 520, 150, 20, .4); },
    async start(g) {
      const s = fresh(), ai = g.opt.mode === 'may'; if (ai) s.names = ['Bạn', 'Máy']; let hits = 0, res = null, drag = null, trail = 0;
      $('#extra').innerHTML = '<label>Góc <input type="range" id="ang" min="15" max="80" value="48"></label><label>Lực <input type="range" id="pow" min="5" max="100" value="55"></label><button id="throw" disabled>Ném</button>';
      const A = $('#ang'), P = $('#pow'), T = $('#throw'), sync = () => { A.value = s.ang; P.value = s.pow; }; A.oninput = () => s.ang = +A.value; P.oninput = () => s.pow = +P.value;
      const throwIt = () => { if (!s.armed || !res || g.frozen) return; const r = res; res = null; s.armed = false; T.disabled = true; r(); }; T.onclick = () => { T.blur(); throwIt(); };
      g.cv.style.touchAction = 'none';
      g.on(g.cv, 'pointerdown', e => { if (s.armed && res) { drag = g.pt(e); try { g.cv.setPointerCapture(e.pointerId); } catch {} } });
      g.on(g.cv, 'pointermove', e => { if (!drag) return; const p = g.pt(e), f = s.turn ? -1 : 1, dx = (drag.x - p.x) * f, dy = p.y - drag.y, d = Math.hypot(dx, dy); if (d < 8) return; drag.on = true; s.ang = clamp(Math.atan2(dy, Math.max(1, dx)) * 57.3, 15, 80); s.pow = clamp(d / 2.6, 5, 100); sync(); });
      g.on(g.cv, 'pointerup', () => { const d = drag; drag = null; if (d?.on) throwIt(); }); g.on(g.cv, 'pointercancel', () => { drag = null; });
      g.key = k => { if (!s.armed || !res) return; if (k === 'Space') throwIt(); };
      const waits = [], wait = d => new Promise(r => waits.push([d, r])); let sim = null;
      g.loop((dt, c) => {
        s.t += dt; for (let i = waits.length - 1; i >= 0; i--) if ((waits[i][0] -= dt) <= 0) waits.splice(i, 1)[0][1]();
        s.clouds.forEach(k => { k.x += (s.wind * .5 + 4) * dt; if (k.x > 1030) k.x = -70; if (k.x < -70) k.x = 1030; }); s.swing = Math.max(0, s.swing - dt * 1.8); s.hurt = s.hurt.map(h => Math.max(0, h - dt * 1.1));
        if (s.armed && res) { const K = g.keys, d = 32 * dt; if (K.ArrowUp) s.ang = clamp(s.ang + d, 15, 80); if (K.ArrowDown) s.ang = clamp(s.ang - d, 15, 80); if (K.ArrowRight) s.pow = clamp(s.pow + d, 5, 100); if (K.ArrowLeft) s.pow = clamp(s.pow - d, 5, 100); if (K.ArrowUp || K.ArrowDown || K.ArrowLeft || K.ArrowRight) sync(); }
        if (sim) { sim.n += dt / .016; const i = Math.min(sim.path.length - 1, sim.n | 0); s.rock = sim.path[i]; if (i === sim.path.length - 1) { const r = sim.r; sim = null; r(); } }
        s.fx.forEach(f => { f.l -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 500 * dt; }); s.fx = s.fx.filter(f => f.l > 0); s.pop.forEach(p => { p.l -= dt; p.y -= 34 * dt; }); s.pop = s.pop.filter(p => p.l > 0);
        draw(c, s); g.hud([[s.names[0], s.hp[0]], [s.names[1], s.hp[1]], ['Góc', Math.round(s.ang) + '°'], ['Lực', Math.round(s.pow)], ['Gió', (s.wind > 0 ? '→ ' : '← ') + Math.abs(Math.round(s.wind / 4))]]);
      });
      while (s.hp[0] > 0 && s.hp[1] > 0) {
        s.wind = rnd(-36, 36); const me = s.turn, foe = 1 - me, bot = ai && me === 1; let ok;
        if (bot) { g.idle('<p>Máy đang suy nghĩ...</p>'); await wait(1.3); ok = Math.random() < .62; if (!ok) { g.idle('<p>Máy trả lời sai và mất lượt.</p>'); await wait(1.2); } }
        else ok = await g.ask({ label: 'Lượt của ' + s.names[me] });
        if (ok) {
          s.armed = true;
          if (bot) { let best = [1e9]; for (let p = 5; p <= 100; p++) { const q = fly(1, 52, p, s.wind), d = Math.abs(q.x - POS[0]); if (d < best[0]) best = [d, p]; } s.ang = 52; s.pow = clamp(best[1] + rnd(-6, 6), 5, 100); sync(); g.idle('<p>Máy trả lời đúng và đang ngắm.</p>'); await wait(1); s.armed = false; }
          else { g.idle(`<p><b>${esc(s.names[me])}, mời ném.</b></p><p>Kéo ngược hướng đối thủ rồi thả tay, hoặc chỉnh góc và lực rồi bấm Ném.</p>`); T.disabled = false; await new Promise(r => res = r); }
          s.swing = 1; sfx.shoot(); const path = []; const end = fly(me, s.ang, s.pow, s.wind, p => { path.push({ x: p.x, y: p.y }); }); path.push({ x: end.x, y: end.y });
          await new Promise(r => sim = { path, n: 0, r }); s.rock = null; sfx.hit();
          const o = POS[foe], dx = Math.hypot(end.x - o, end.y - (ground(o) - 42)), dmg = dx < 44 ? 34 : dx < 105 ? 18 : 0;
          for (let i = 0; i < 14; i++) s.fx.push({ x: end.x, y: end.y, r: rnd(3, 10), c: i % 2 ? '#d9b48a' : '#8b8f98', l: rnd(.3, .8), vx: rnd(-160, 160), vy: rnd(-220, -20) });
          if (dmg) { s.hurt[foe] = 1; s.hp[foe] = Math.max(0, s.hp[foe] - dmg); if (!me) hits++; s.pop.push({ s: '-' + dmg, x: o, y: ground(o) - 150, l: 1.2 }); } else s.pop.push({ s: 'Trượt', x: clamp(end.x, 60, 900), y: Math.min(400, end.y) - 40, l: 1.1 });
          await wait(1.3);
        }
        s.turn = foe;
      }
      const w = s.hp[0] > 0 ? 0 : 1; g.finish({ win: !ai || !w, title: s.names[w] + ' thắng', lines: [`${s.names[w]} còn ${s.hp[w]} máu.`], score: w && ai ? hits * 20 : 100 + s.hp[w] });
    }
  });
}
