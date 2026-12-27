// GAME 4: LỬA VÀ NƯỚC (qua hang, gặp dấu ? phải trả lời)
{
  const T = 40, OY = 20;
  // # đá, L dung nham, W nước, G bùn độc, a-f cổng ?, r/b đá quý, F/D cửa ra, 1/2 điểm xuất phát
  const MAPS = [[
    '########################',
    '#......................#',
    '#..........r..b....F.D.#',
    '#......................#',
    '#...####################',
    '#......................#',
    '###....r.......b.......#',
    '#......................#',
    '#####WW#####LL######...#',
    '#......................#',
    '#........b....r......###',
    '#.12...................#',
    '#########LL###WW########'], [
    '########################',
    '#......................#',
    '#.......b......r...F.D.#',
    '#......................#',
    '#...######GG############',
    '#......................#',
    '###......r...b.........#',
    '#......................#',
    '######LL###GG###WW##...#',
    '#......................#',
    '#.......r.......b....###',
    '#.12.......##..........#',
    '######WW##GGGG##LL######'], [
    '########################',
    '#......................#',
    '#........r.....b...F.D.#',
    '#...........#..........#',
    '#...###LL#######WW######',
    '#......................#',
    '###.....b......r.......#',
    '#.........##...........#',
    '#####LL##GGGG##WW###...#',
    '#......................#',
    '#......b...r...b.....###',
    '#.12.......##..........#',
    '####GG###WWWW####LL#####']];
  const GATES = [[[6, 9], [17, 9], [16, 5], [9, 5], [9, 1]], [[8, 9], [19, 9], [14, 5], [8, 5], [13, 1]], [[7, 9], [15, 9], [18, 5], [8, 5], [14, 1]]];
  function load(n) {
    const m = MAPS[n], w = { n, m, gems: [], doors: {}, start: {}, gates: GATES[n].map(([x, y]) => ({ x, y, h: 3, open: 0, ok: false })) };
    m.forEach((r, y) => [...r].forEach((ch, x) => { const p = { x: x * T + 20, y: y * T + 20 }; if (ch === 'r' || ch === 'b') w.gems.push({ ...p, k: ch === 'r' ? 0 : 1 }); if (ch === 'F') w.doors[0] = p; if (ch === 'D') w.doors[1] = p; if (ch === '1') w.start[0] = p; if (ch === '2') w.start[1] = p; }));
    return w;
  }
  const at = (w, x, y) => w.m[Math.floor(y / T)]?.[Math.floor(x / T)] ?? '#';
  const solid = (w, x, y) => '#LWG'.includes(at(w, x, y)) || w.gates.some(g => !g.ok && x >= g.x * T && x < g.x * T + T && y >= g.y * T && y < (g.y + g.h) * T);
  const hits = (w, x, y) => [[-13, -31], [13, -31], [-13, -16], [13, -16], [-13, -1], [13, -1]].some(([a, b]) => solid(w, x + a, y + b));
  const mk = (i, p) => ({ i, x: p.x, y: p.y + 20, vx: 0, vy: 0, g: true, face: 1, back: { x: p.x, y: p.y + 20 } });
  // Một bước vật lý. y là vị trí bàn chân. Trả về true nếu chạm bẫy.
  function step(w, p, l, r, j, dt) {
    const v = (r ? 205 : 0) - (l ? 205 : 0); p.vx += (v - p.vx) * Math.min(1, dt * 14); if (v) p.face = Math.sign(v);
    if (j && p.g) { p.vy = -625; p.g = false; p.jumped = true; }
    let nx = p.x + p.vx * dt; if (hits(w, nx, p.y)) { p.vx = 0; } else p.x = nx;
    p.vy = Math.min(700, p.vy + 1800 * dt); let ny = p.y + p.vy * dt; p.g = false;
    if (hits(w, p.x, ny)) { if (p.vy > 0) { p.y = Math.floor((ny - 1) / T) * T; p.g = true; } p.vy = 0; } else p.y = ny;
    if (p.g) { const f = at(w, p.x, p.y + 4); return f === 'G' || (f === 'W' && p.i === 0) || (f === 'L' && p.i === 1); } return false;
  }
  window.CAVE = { MAPS, load, mk, step, T };
  function gem(c, x, y, k, t) { const b = Math.sin(t * 3 + x) * 3; y += b; poly(c, [[x, y - 13], [x + 12, y - 2], [x, y + 13], [x - 12, y - 2]], k ? '#2f9de0' : '#ef4a30'); poly(c, [[x, y - 13], [x, y + 13], [x - 12, y - 2]], k ? '#8bd6ff' : '#ff9a78'); }
  const mark = (c, p, col, t) => { const y = p.y - 82 + Math.sin(t * 6) * 3; poly(c, [[p.x - 8, y], [p.x + 8, y], [p.x, y + 10]], col); };
  function draw(c, w, ps, t, act) {
    c.fillStyle = grad(c, 0, 540, '#5a4a63', '#2f2a3f'); c.fillRect(0, 0, 960, 540); c.save(); c.translate(0, OY);
    for (let y = 0; y < 13; y++) for (let x = 0; x < 24; x++) if ((x * 7 + y * 13) % 5 === 0) box(c, x * T + 5, y * T + 8, 58, 24, 5, 'rgba(255,255,255,.045)');
    [[4, 10], [12, 10], [12, 6], [19, 6], [6, 2], [17, 2]].forEach(([x, y]) => { const X = x * T, Y = y * T, f = Math.sin(t * 9 + x) * 3; c.globalAlpha = .13; oval(c, X, Y, 66 + f, 60 + f, '#ffb84d'); c.globalAlpha = 1; box(c, X - 4, Y, 8, 20, 2, '#7d5230'); shape(c, `M${X - 8} ${Y + 2}Q${X - 8} ${Y - 10} ${X} ${Y - 19 - f}Q${X + 8} ${Y - 9} ${X + 8} ${Y + 2}Z`, '#ff9a2b'); oval(c, X, Y - 2, 4, 6, '#ffe89a'); });
    w.m.forEach((r, y) => [...r].forEach((ch, x) => { const X = x * T, Y = y * T; if (!'#LWG'.includes(ch)) return; box(c, X, Y, T, T, 0, (x + y) % 2 ? '#a88a62' : '#b39469'); box(c, X, Y + 34, T, 6, 0, '#836846'); box(c, X + 36, Y, 4, T, 0, '#8f7350');
      if (ch === '#' && w.m[y - 1] && !'#LWG'.includes(w.m[y - 1][x])) { box(c, X, Y, T, 8, 0, '#8fae4a'); if ((x * 3 + y) % 4 === 0) oval(c, X + 14, Y + 9, 9, 6, '#8fae4a'); }
      if (ch !== '#') { const q = { L: ['#ff5a1f', '#ffc53d'], W: ['#1f86cf', '#9fe0ff'], G: ['#5b9a1d', '#c8ee5a'] }[ch]; box(c, X, Y + 5, T, 26, 0, q[0]); const o = Math.sin(t * 2.6 + x) * 2.5; shape(c, `M${X} ${Y + 8 + o}Q${X + 10} ${Y + 1 + o} ${X + 20} ${Y + 7}T${X + 40} ${Y + 7 - o}V${Y + 13}H${X}Z`, q[1]); } }));
    [0, 1].forEach(k => { const d = w.doors[k], x = d.x, y = d.y + 60; box(c, x - 23, y - 66, 46, 66, 14, '#6d5639'); box(c, x - 17, y - 59, 34, 59, 11, k ? '#1c78b8' : '#c8391d'); const on = ps && Math.abs(ps[k].x - x) < 20 && Math.abs(ps[k].y - y) < 6; if (on) box(c, x - 17, y - 59, 34, 59, 11, k ? '#9fe0ff' : '#ffc53d'); k ? shape(c, `M${x} ${y - 46}q11 13 11 19a11 10 0 0 1-22 0q0-6 11-19Z`, '#fff') : shape(c, `M${x - 9} ${y - 18}q-5-12 5-26q2 8 6 7q3-6 1-12q12 14 7 31Z`, '#fff'); });
    w.gems.forEach(q => gem(c, q.x, q.y, q.k, t));
    w.gates.forEach(g => { if (g.open >= 1) return; const X = g.x * T, h = g.h * T * (1 - g.open), Y = g.y * T; box(c, X + 5, Y, 30, h, 4, '#e9b730'); box(c, X + 25, Y, 10, h, 4, '#c08d14'); if (h > 60) { const cy = Y + h - 60; oval(c, X + 20, cy, 25, 25, '#1d2433'); oval(c, X + 20, cy, 21, 21, '#fff'); text(c, '?', X + 20, cy + 2, 30, '#c8321f', 'center', 800); } });
    if (ps) { Art.than(c, ps[0], t); Art.giot(c, ps[1], t); if (act >= 0) mark(c, ps[act], act ? '#8bd6ff' : '#ff8a1f', t); } c.restore();
  }
  GAMES.push({
    id: 'cave', name: 'Lửa và Nước', tag: 'Gặp cổng dấu ? phải trả lời đúng mới đi tiếp', art: 'small',
    rules: ['Đưa cả hai về đúng cửa của mình: Lửa vào cửa đỏ, Nước vào cửa xanh. Có ba hang.', 'Gặp cổng dấu ? thì trả lời. Đúng cổng mới mở, sai phải trả lời câu khác.', 'Lửa đi được trên dung nham nhưng không được chạm hồ nước. Nước đi được trên hồ nước nhưng không được chạm dung nham. Cả hai tránh bùn xanh lá.', 'Chạm bẫy thì quay về cổng vừa mở, không thua.'],
    wide: 'row', touch: 'Dùng các nút trên màn hình. Xoay ngang điện thoại để khung hình lớn hơn.', keys: 'Lửa: A, D, W. Nước: mũi tên. Chơi một mình: phím nào cũng được, X đổi nhân vật.',
    modes: [['1', 'Một người, đổi nhân vật'], ['2', 'Hai người cùng máy']],
    poster(c) { const w = load(1); w.gates[0].ok = true; w.gates[0].open = 1; const a = mk(0, { x: 560, y: 420 }), b = mk(1, { x: 690, y: 460 }); a.g = false; b.vx = 50; draw(c, w, [a, b], 1.2); },
    start(g) {
      const two = g.opt.mode === '2'; let lv = 0, w = load(0), ps = [mk(0, w.start[0]), mk(1, w.start[1])], act = 0, falls = 0, gems = 0, t = 0, asking = false, moving = false, msg = 'Hang 1', msgT = 2, acc = 0;
      const total = MAPS.join('').replace(/[^rb]/g, '').length, home0 = () => g.idle((two ? '<p class="kb"><b>Lửa</b> dùng A, D, W. <b>Nước</b> dùng phím mũi tên.</p><p class="tc">Người chơi <b>Lửa</b> dùng nút bên trái, <b>Nước</b> dùng nút bên phải.</p>' : '<p class="kb">Đi bằng phím mũi tên hoặc A, D, W. Bấm <b>X</b> để đổi giữa Lửa và Nước.</p><p class="tc">Nút hai mũi tên ngược chiều để đổi giữa <b>Lửa</b> và <b>Nước</b>.</p>') + '<p>Tới cổng dấu ? câu hỏi sẽ hiện ở đây.</p><p class="turn">Xoay ngang điện thoại để khung hình lớn hơn.</p>'); home0();
      const swap = () => { act = 1 - act; tone(500, .08); }; g.key = k => { if (!two && (k === 'KeyX' || k === 'Tab')) swap(); };
      const mv = (l, r, n) => [[l, ICON.left, n + ' sang trái'], [r, ICON.right, n + ' sang phải']]; $('#extra').className = 'keys'; $('#extra').innerHTML = two ? '' : '<button id="swap">Đổi nhân vật (X)</button>'; if (!two) $('#swap').onclick = e => { e.currentTarget.blur(); swap(); };
      touchPad(g, two ? [['Lửa', [...mv('KeyA', 'KeyD', 'Lửa'), ['KeyW', ICON.up, 'Lửa nhảy']]], ['Nước', [...mv('ArrowLeft', 'ArrowRight', 'Nước'), ['ArrowUp', ICON.up, 'Nước nhảy']]]] : [['', mv('ArrowLeft', 'ArrowRight', 'Đi')], ['', [['Swap', ICON.swap, 'Đổi nhân vật'], ['ArrowUp', ICON.up, 'Nhảy']]]]); g.tap = k => { if (k === 'Swap') swap(); };
      async function gate(q, who) { asking = true; const n = w.gates.indexOf(q) + 1; while (!q.ok) { const ok = await g.ask({ label: `Cổng ${n}/${w.gates.length}: trả lời để mở` }); if (g.dead) return; if (ok) { q.ok = true; tone(300, .4, 'triangle', .12, 0, 700); who.back = { x: q.x * T + 20, y: who.y }; } } g.keys = {}; asking = false; home0(); }
      const D = 1 / 120;
      g.loop((dt, c) => {
        t += dt; msgT -= dt; w.gates.forEach(q => { if (q.ok) q.open = Math.min(1, q.open + dt * 2.2); });
        acc = asking || g.frozen || g.over || moving ? 0 : Math.min(.1, acc + dt);
        while (acc >= D) { acc -= D; const K = g.keys;
          for (const p of ps) { const any = !two && act === p.i, a = p.i === 0; const L = any ? K.ArrowLeft || K.KeyA : two && (a ? K.KeyA : K.ArrowLeft), R = any ? K.ArrowRight || K.KeyD : two && (a ? K.KeyD : K.ArrowRight), J = any ? K.ArrowUp || K.KeyW || K.Space : two && (a ? K.KeyW : K.ArrowUp);
            const was = p.g; if (step(w, p, L, R, J, D)) { falls++; Object.assign(p, { x: p.back.x, y: p.back.y, vx: 0, vy: 0, g: true }); sfx.bad(); msg = (a ? 'Lửa' : 'Nước') + ' chạm bẫy, làm lại từ cổng gần nhất'; msgT = 1.8; } if (p.jumped) { p.jumped = false; sfx.jump(); }
            w.gates.forEach(q => { if (q.ok && p.g && Math.abs(p.x - q.x * T - 20) < 12 && p.y > q.y * T && p.y <= (q.y + q.h) * T) p.back = { x: q.x * T + 20, y: p.y }; });
            w.gems = w.gems.filter(q => { if (q.k === p.i && Math.hypot(q.x - p.x, q.y - p.y + 18) < 32) { gems++; sfx.gem(); return false; } return true; });
            const q = w.gates.find(q => !q.ok && Math.abs(p.x - q.x * T - 20) < 38 && p.y > q.y * T && p.y - 30 < (q.y + q.h) * T); if (q && !asking) { gate(q, p); acc = 0; break; } } 
        }
        if (!moving && !g.over && [0, 1].every(k => Math.abs(ps[k].x - w.doors[k].x) < 20 && Math.abs(ps[k].y - w.doors[k].y - 60) < 6)) { moving = true; sfx.win(); msg = lv < 2 ? `Qua hang ${lv + 1}` : 'Ra khỏi hang'; msgT = 1.5; setTimeout(() => { if (g.dead) return; if (lv === 2) return g.finish({ win: true, title: 'Lửa và Nước đã ra khỏi hang', lines: [`Nhặt ${gems}/${total} viên đá quý, chạm bẫy ${falls} lần.`], score: Math.max(50, 300 + gems * 20 - falls * 10) }); lv++; w = load(lv); ps = [mk(0, w.start[0]), mk(1, w.start[1])]; act = 0; moving = false; msg = 'Hang ' + (lv + 1); msgT = 2; }, 1500); }
        draw(c, w, ps, t, two ? -1 : act); if (msgT > 0) { c.font = '800 24px "Be Vietnam Pro",sans-serif'; const W = c.measureText(msg).width + 44; box(c, 480 - W / 2, 62, W, 48, 24, '#fff'); text(c, msg, 480, 87, 24, '#1d2433', 'center', 800); }
        g.hud([['Hang', lv + 1 + '/3'], ['Cổng', w.gates.filter(q => q.ok).length + '/' + w.gates.length], ['Đá quý', gems + '/' + total], ['Chạm bẫy', falls]]);
      }); g._cave = () => ({ w, ps, done: () => { ps[0].x = w.doors[0].x; ps[1].x = w.doors[1].x; ps.forEach((p, k) => p.y = w.doors[k].y + 60); } });
    }
  });
}
