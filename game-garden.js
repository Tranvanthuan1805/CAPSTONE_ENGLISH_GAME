// GAME 2: GIỮ VƯỜN (trả lời để có đạn)
{
  const LY = [172, 268, 364, 460], KIND = { bo: { hp: 2, v: 20 }, kien: { hp: 1, v: 32 }, oc: { hp: 5, v: 12 } };
  function garden(c, t) {
    c.fillStyle = grad(c, 0, 130, '#7fd0ee', '#d9f3ee'); c.fillRect(0, 0, 960, 130); oval(c, 800, 48, 30, 30, '#fff3b0');
    [[60,130,150],[300,140,190],[610,136,210],[880,142,170]].forEach(([x, y, r], i) => oval(c, x, y, r, 56, i % 2 ? '#7dbb74' : '#93c983'));
    for (let x = 0; x < 960; x += 30) { box(c, x + 3, 84, 22, 48, 4, '#fff8e8'); poly(c, [[x + 3, 88], [x + 14, 74], [x + 25, 88]], '#fff8e8'); } box(c, 0, 104, 960, 8, 0, '#e8d9b8');
    LY.forEach((y, i) => { box(c, 0, y - 48, 960, 96, 0, i % 2 ? '#8ac24a' : '#79b53c'); for (let x = 0; x < 960; x += 96) if ((x / 96 + i) % 2 === 0) box(c, x, y - 48, 96, 96, 0, 'rgba(255,255,255,.08)'); for (let x = 210 + i * 37; x < 960; x += 143) line(c, [[x, y + 36], [x - 4, y + 26], [x, y + 36], [x + 5, y + 24]], '#5d9a2c', 3); });
    box(c, 0, 508, 960, 32, 0, '#7a4a25'); box(c, 0, 508, 960, 7, 0, '#955f33');
  }
  function durian(c, x, y, r) { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; poly(c, [[x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35], [x + Math.cos(a + .3) * r, y + Math.sin(a + .3) * r], [x + Math.cos(a - .3) * r, y + Math.sin(a - .3) * r]], '#7c8f1e'); } oval(c, x, y, r, r, '#a5b82e'); oval(c, x - r * .3, y - r * .3, r * .4, r * .4, '#c9d95a'); }
  function draw(c, s) {
    garden(c, s.t); s.veg.forEach((v, i) => Art.cabbage(c, 48, LY[i], v, s.t)); LY.forEach((y, i) => Art.cactus(c, 128, y, s.lane === i, s.kick[i], s.t));
    s.bugs.slice().sort((a, b) => a.y - b.y).forEach(b => { Art.bug(c, b, s.t); const m = KIND[b.k].hp; if (b.hp < m) { const h = b.k === 'oc' ? 90 : 66; box(c, b.x - 24, b.y - h, 48, 7, 3, 'rgba(0,0,0,.4)'); box(c, b.x - 23, b.y - h + 1, 46 * Math.max(0, b.hp) / m, 5, 2, '#ffe066'); } }); s.shots.forEach(p => { p.big ? durian(c, p.x, p.y - 12, 24) : (oval(c, p.x, p.y - 12, 11, 8, '#5b2d0e'), oval(c, p.x - 2, p.y - 14, 6, 4, '#c97b3b')); });
    [['#ff9a2b', '#ffe08a', 0], ['#4aa3ff', '#d5efff', 4]].forEach(([a, b, k]) => Art.butterfly(c, 560 + Math.sin(s.t * .31 + k) * 330, 92 + Math.sin(s.t * 1.3 + k) * 26, s.t + k, a, b));
    s.fx.forEach(f => { c.globalAlpha = clamp(f.l * 2, 0, 1); oval(c, f.x, f.y, f.r, f.r, f.c); c.globalAlpha = 1; });
  }
  const fresh = () => ({ t: 0, veg: [1, 1, 1, 1], lane: 1, kick: [0, 0, 0, 0], bugs: [], shots: [], fx: [] });
  GAMES.push({
    id: 'garden', name: 'Giữ vườn', tag: 'Trả lời đúng để nạp đạn hạt giống', art: 'big',
    rules: ['Mỗi câu đúng nạp 4 hạt giống cho cả bốn cây xương rồng.', 'Chạm vào một luống để bắn. Ma nhí đi nhanh, cần 1 hạt. Quái bí ngô cần 2 hạt. Xác ướp đi chậm, cần 5 hạt.', 'Ba câu đúng liên tiếp được một quả sầu riêng, lăn dọc luống và quét sạch quái.', 'Quái ăn hết bốn cây bắp cải là thua. Qua ba đợt là thắng.'],
    touch: 'Chạm vào một luống để bắn. Nút Thả sầu riêng thả vào luống đang chọn.', keys: 'Phím 1–4 trả lời. Mũi tên lên/xuống chọn luống, Space bắn, S thả sầu riêng.',
    modes: [['0.7', 'Quái đi chậm'], ['1', 'Tốc độ vừa'], ['1.35', 'Quái đi nhanh']],
    poster(c) { const s = fresh(); s.t = 1; s.lane = 2; s.bugs = [['bo', 560, 0], ['kien', 430, 1], ['oc', 700, 1], ['bo', 640, 2], ['bo', 850, 2], ['kien', 760, 3], ['oc', 520, 3]].map(([k, x, l], i) => ({ k, x, y: LY[l], hp: KIND[k].hp, id: i })); s.shots = [{ x: 260, y: LY[2] }, { x: 350, y: LY[2] }, { x: 300, y: LY[0], big: 1 }]; draw(c, s); },
    start(g) {
      const s = fresh(), sp = +g.opt.mode, WAVES = [7, 9, 12]; let ammo = 4, bombs = 0, wave = 0, left = WAVES[0], next = 1, kills = 0, id = 0, note = 'Đợt 1', noteT = 2.5;
      $('#extra').innerHTML = '<button id="fire">Bắn</button><button id="bomb">Thả sầu riêng <b>0</b></button>';
      const shoot = (big) => {
        if (g.frozen || g.over) return; const l = s.lane;
        if (big ? bombs < 1 : ammo < 1) { note = big ? 'Đúng 3 câu liên tiếp để có sầu riêng' : 'Hết đạn, trả lời để nạp'; noteT = 1.4; return tone(150, .08); }
        big ? bombs-- : ammo--; s.kick[l] = 1; s.shots.push({ x: 178, y: LY[l], l, big, hit: new Set() }); sfx.shoot();
      };
      $('#fire').onclick = e => { e.currentTarget.blur(); shoot(); }; $('#bomb').onclick = e => { e.currentTarget.blur(); shoot(true); };
      g.on(g.cv, 'pointerdown', e => { const p = g.pt(e), l = clamp(Math.floor((p.y - 124) / 96), 0, 3); s.lane = l; shoot(); });
      g.key = k => { if (k === 'ArrowUp') s.lane = Math.max(0, s.lane - 1); if (k === 'ArrowDown') s.lane = Math.min(3, s.lane + 1); if (k === 'Space') shoot(); if (k === 'KeyS') shoot(true); };
      const puff = (x, y, col, n = 7) => { for (let i = 0; i < n; i++) s.fx.push({ x, y, r: rnd(3, 9), c: col, l: rnd(.3, .7), vx: rnd(-120, 120), vy: rnd(-140, 30) }); };
      const end = win => g.finish({ win, title: win ? 'Khu vườn an toàn' : 'Vườn bị ăn mất rồi', lines: [`Hạ ${kills} con quái, còn ${s.veg.filter(Boolean).length}/4 cây bắp cải, tới đợt ${wave + 1}/3.`], score: kills * 10 + s.veg.filter(Boolean).length * 50 * (win ? 1 : 0) });
      g.loop((dt, c) => {
        s.t += dt; if (!g.frozen) {
          next -= dt; noteT -= dt; s.kick = s.kick.map(k => Math.max(0, k - dt * 6));
          if (left && next <= 0) { left--; const r = Math.random(), k = r < .22 + wave * .03 ? 'kien' : r > .92 - wave * .08 ? 'oc' : 'bo', l = Math.random() * 4 | 0; s.bugs.push({ k, l, x: 1000, y: LY[l], hp: KIND[k].hp, id: id++, hurt: 0 }); next = (8 - wave) / sp * rnd(.8, 1.2); }
          for (const b of s.bugs) { b.x -= KIND[b.k].v * sp * dt; b.hurt -= dt;
            if (b.x < 78) { b.hp = 0; const at = s.veg[b.l] ? b.l : s.veg.findIndex(Boolean); if (at >= 0) { s.veg[at] = 0; puff(48, LY[at], '#7fd184', 12); sfx.hit(); note = 'Mất một cây bắp cải'; noteT = 1.6; } if (!s.veg.some(Boolean)) { s.bugs = []; end(false); break; } } }
          for (const p of s.shots) { p.x += (p.big ? 380 : 620) * dt; for (const b of s.bugs) if (b.hp > 0 && b.l === p.l && !p.hit.has(b) && Math.abs(b.x - p.x) < 34) { p.hit.add(b); b.hp -= p.big ? 9 : 1; b.hurt = .12; sfx.hit(); puff(b.x, b.y, p.big ? '#c9d95a' : '#c97b3b'); if (b.hp <= 0) { kills++; puff(b.x, b.y, '#fff'); } if (!p.big) { p.x = 9999; break; } } }
          s.shots = s.shots.filter(p => p.x < 1010); s.bugs = s.bugs.filter(b => b.hp > 0); s.fx.forEach(f => { f.l -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 400 * dt; }); s.fx = s.fx.filter(f => f.l > 0);
          if (!left && !s.bugs.length && !g.over) { if (wave === 2) end(true); else { wave++; left = WAVES[wave]; next = 3; note = 'Đợt ' + (wave + 1); noteT = 2.5; ammo += 2; } }
        }
        draw(c, s); if (noteT > 0) { c.font = '800 26px "Be Vietnam Pro",sans-serif'; const w = c.measureText(note).width + 48; box(c, 480 - w / 2, 22, w, 50, 25, '#1d2433'); text(c, note, 480, 48, 26, '#fff', 'center', 800); }
        g.hud([['Đạn', ammo], ['Sầu riêng', bombs], ['Bắp cải', s.veg.filter(Boolean).length + '/4'], ['Đợt', wave + 1 + '/3'], ['Đã hạ', kills]]); const b = $('#bomb b'); if (b && b.textContent != bombs) b.textContent = bombs;
      });
      (async () => { while (!g.over && !g.dead) { const ok = await g.ask({ label: 'Trả lời để nạp 4 hạt giống', time: 0 }); if (g.over) return; if (ok) { ammo += 4; if (g.streak % 3 === 0) { bombs++; note = 'Nhận một quả sầu riêng'; noteT = 1.8; } } } })();
    }
  });
}
