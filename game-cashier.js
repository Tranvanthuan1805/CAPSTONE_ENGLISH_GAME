// GAME 1: CA THU NGÂN (góc nhìn thu ngân)
{
  const ITEMS = [
    ['Sữa tươi', 32, c => { poly(c, [[-26,-70],[26,-70],[14,-94],[-14,-94]], '#dfe9f2'); box(c, -26, -72, 52, 72, 3, '#fff'); box(c, 12, -72, 14, 72, 2, '#d5e0ea'); box(c, -26, -50, 52, 26, 0, '#2f7fd0'); oval(c, -4, -37, 9, 9, '#fff'); }],
    ['Bánh mì', 18, c => { oval(c, 0, -20, 58, 21, '#b96a24'); oval(c, -2, -24, 54, 16, '#e39a45'); [-28,-6,16].forEach(x => line(c, [[x,-32],[x+12,-18]], '#ffd792', 5)); }],
    ['Táo', 45, c => { oval(c, -11, -30, 25, 28, '#d8342b'); oval(c, 12, -30, 24, 28, '#b9241f'); oval(c, -18, -40, 6, 9, '#ff8a78', .5); line(c, [[0,-54],[4,-70]], '#5b3a1c', 5); oval(c, 16, -67, 13, 6, '#4c9a3c', -.4); }],
    ['Nước cam', 28, c => { box(c, -9, -98, 18, 14, 3, '#2c8a4b'); box(c, -20, -84, 40, 84, 12, '#ff9d2b'); box(c, 8, -80, 12, 78, 8, '#e67d10'); box(c, -20, -56, 40, 28, 0, '#fff3d6'); oval(c, 0, -42, 9, 9, '#ff8a00'); }],
    ['Cá hộp', 39, c => { box(c, -34, -44, 68, 44, 6, '#cf3f34'); oval(c, 0, -44, 34, 10, '#cfd6da'); oval(c, 0, -44, 26, 6, '#eef2f4'); oval(c, -4, -19, 18, 8, '#fff'); poly(c, [[10,-19],[24,-28],[24,-10]], '#fff'); }],
    ['Phô mai', 64, c => { poly(c, [[-44,0],[44,0],[44,-26],[-44,-26]], '#f7b92f'); poly(c, [[-44,-26],[44,-26],[30,-56]], '#ffd765'); oval(c, -14, -13, 8, 7, '#d9951a'); oval(c, 20, -11, 6, 5, '#d9951a'); }],
    ['Trứng gà', 36, c => { [-32,-11,11,32].forEach(x => oval(c, x, -30, 12, 17, x > 0 ? '#e9c6a0' : '#f6dcbd')); box(c, -50, -28, 100, 28, 7, '#8d9ba6'); [-32,-11,11,32].forEach(x => oval(c, x, -10, 8, 8, '#73828e')); }],
    ['Chuối', 25, c => { shape(c, 'M-40-58Q-34-4 34-8Q46-10 44-20Q-6-18-28-62Z', '#e0a90f'); shape(c, 'M-34-62Q-20-16 40-22Q46-26 42-34Q0-34-22-66Z', '#ffd83d'); box(c, -38, -72, 14, 14, 3, '#6b4a1d'); }],
    ['Ngũ cốc', 72, c => { box(c, -34, -98, 68, 98, 3, '#7b3fa0'); box(c, 22, -98, 12, 98, 2, '#5d2c7d'); oval(c, -4, -36, 24, 14, '#fff'); [-14,-2,8].forEach((x, i) => arc(c, x, -40 + i % 2 * 4, 5, 0, 7, '#f2b134', 4)); box(c, -26, -86, 42, 16, 8, '#ffd53f'); }],
    ['Dưa hấu', 55, c => { shape(c, 'M-52-52A52 52 0 0 0 52-52Z', '#2d7b3d'); shape(c, 'M-45-52A45 45 0 0 0 45-52Z', '#f3f0c9'); shape(c, 'M-40-52A40 40 0 0 0 40-52Z', '#ee4552'); [[-18,-40],[0,-30],[18,-40],[-6,-44]].forEach(p => oval(c, p[0], p[1], 2.5, 4, '#3a1518')); }]
  ];
  const PEOPLE = [0, 1, 2, 3, 4, 5]; // thứ tự khách trong Art.guest
  function shop(c, t) {
    c.fillStyle = grad(c, 0, 340, '#ffe9bd', '#f9cf8a'); c.fillRect(0, 0, 960, 360);
    const col = ['#e4572e','#2a7f9e','#f2b134','#6a994e','#8e4a9e','#fff6e2'];
    for (let r = 0; r < 3; r++) { for (let i = 0; i < 30; i++) { const h = 40 + (i * 7 + r * 5) % 24; c.globalAlpha = .55; i % 5 === 3 ? oval(c, 20 + i * 33, 90 + r * 98 - 22, 14, 22, col[(i + r) % 6]) : box(c, 6 + i * 33, 90 + r * 98 - h, 27, h, 4, col[(i * 2 + r) % 6]); c.globalAlpha = 1; } box(c, 0, 90 + r * 98, 960, 12, 0, '#b9783c'); box(c, 0, 102 + r * 98, 960, 5, 0, '#8f5727'); }
    box(c, 360, 0, 6, 34, 0, '#5b3a1c'); box(c, 594, 0, 6, 34, 0, '#5b3a1c'); box(c, 330, 26, 300, 44, 8, '#c8321f'); text(c, 'Quầy số 9', 480, 49, 24, '#fff', 'center', 800);
  }
  function draw(c, s) {
    shop(c, s.t); if (s.person !== null) Art.guest(c, s.person, s.px, s.mood, s.t, { wow: s.err > .55, nod: s.flash, walk: Math.abs(s.px - 480) > 1 });
    box(c, 0, 322, 960, 218, 0, '#d9a066'); box(c, 0, 322, 960, 14, 0, '#f3c48b'); box(c, 0, 344, 640, 100, 0, '#3a3f49'); box(c, 0, 344, 640, 8, 0, '#262a32');
    for (let x = -60 + s.belt % 60; x < 640; x += 60) box(c, Math.max(0, x), 352, 4, 92, 0, '#4b515d'); box(c, 0, 444, 640, 12, 0, '#a8b0ba');
    box(c, 402, 356, 156, 80, 10, '#a8b0ba'); box(c, 412, 364, 136, 64, 6, '#17262d'); box(c, 412, 392 + Math.sin(s.t * 5) * 14, 136, 3, 0, s.flash > 0 ? '#5dff9b' : '#ff4a3d');
    s.items.forEach(it => { if (it.x < -80 || it.x > 900) return; c.save(); c.translate(it.x, it.y); oval(c, 6, 0, 46, 9, 'rgba(0,0,0,.28)'); c.scale(it.s, it.s); ITEMS[it.k][2](c); c.restore(); });
    poly(c, [[660,344],[792,344],[780,470],[672,470]], '#c58a4a'); poly(c, [[660,344],[792,344],[786,356],[666,356]], '#8c5a27'); arc(c, 726, 344, 26, 3.14, 6.28, '#8c5a27', 6); text(c, 'IELTS Mart', 726, 412, 16, '#6d421a');
    // màn hình nhân viên bên trái
    box(c, 102, 292, 24, 54, 0, '#2b2f38'); box(c, 14, 96, 200, 206, 14, '#2b2f38'); c.save(); c.beginPath(); c.roundRect(24, 106, 180, 186, 6); c.clip(); c.fillStyle = grad(c, 106, 292, s.err > 0 ? '#ffd2c2' : s.flash > 0 ? '#fff0a8' : '#d3efe6', s.err > 0 ? '#f0917a' : s.flash > 0 ? '#ffc94a' : '#8fcdbd'); c.fillRect(24, 106, 180, 186); c.translate(108, 192); Art.otter(c, { t: s.t, happy: s.flash, err: s.err, streak: s.streak }); c.restore();
    box(c, 858, 300, 24, 70, 0, '#2b2f38'); box(c, 760, 96, 190, 216, 14, '#2b2f38'); box(c, 770, 106, 170, 196, 6, '#dff5e6');
    text(c, s.flash > 0 ? 'Đã quét' : s.err > 0 ? 'Lỗi mã' : 'Hoá đơn', 782, 126, 17, s.err > 0 ? '#c8321f' : '#1f6f5c', 'left', 800);
    s.bill.slice(-5).forEach((b, i) => { text(c, b[0], 782, 154 + i * 22, 14, '#26323a', 'left', 500); text(c, b[1] + 'k', 928, 154 + i * 22, 14, '#26323a', 'right'); });
    line(c, [[782, 266], [928, 266]], '#8fb39c', 2); text(c, s.total + '.000đ', 928, 284, 20, '#26323a', 'right', 800);
    if (s.beam > 0) { c.globalAlpha = .45; poly(c, [[566,422],[588,436],[s.items[0] ? s.items[0].x + 34 : 520, 412],[s.items[0] ? s.items[0].x + 6 : 480, 350]], '#ff3b2f'); c.globalAlpha = 1; }
    Art.handOpen(c, 190, 640, 286, 492, s.t); const hx = 640 - s.reach * 34, hy = 494 - s.reach * 26; Art.handGun(c, 770, 650, hx, hy, s.beam > 0);
  }
  const fresh = () => ({ t: 0, belt: 0, items: [], bill: [], total: 0, mood: 1, px: 480, person: null, flash: 0, err: 0, beam: 0, reach: 0 });
  GAMES.push({
    id: 'cashier', name: 'Ca thu ngân', tag: 'Trả lời đúng để quét được món hàng', art: 'big',
    rules: ['Mỗi món trên băng chuyền là một câu hỏi. Đúng thì máy quét kêu "bíp" và món hàng vào hoá đơn.', 'Trả lời sai làm khách mất kiên nhẫn và món đó phải quét lại bằng câu khác.', 'Khách hết kiên nhẫn sẽ bỏ đi, hoá đơn đó không được tính. Đúng liên tiếp được thưởng tiền tip.'],
    keys: 'Phím 1–4 chọn đáp án, Enter để tiếp tục.',
    modes: [['4', 'Ca ngắn, 4 khách'], ['6', 'Ca dài, 6 khách']],
    poster(c) { const s = fresh(); Object.assign(s, { t: 1.7, person: 5, beam: 1, reach: 1, total: 105, bill: [['Sữa tươi', 32], ['Táo', 45], ['Nước cam', 28]] }); s.items = [[480, 9], [335, 2], [205, 0], [70, 8]].map(([x, k]) => ({ x, y: 424, k, s: .95 })); draw(c, s); },
    async start(g) {
      const s = fresh(), N = +g.opt.mode; let served = 0, revenue = 0, tips = 0, waiting = false; const drain = 1 / 75;
      const tween = (d, f) => new Promise(r => { let k = 0; anim.push(dt => { k = Math.min(1, k + dt / d); f(k * k * (3 - 2 * k)); if (k === 1) { r(); return true; } }); }), anim = [];
      g.loop((dt, c) => {
        s.t += dt; s.streak = g.streak; s.flash -= dt; s.err -= dt; for (let i = anim.length - 1; i >= 0; i--) if (anim[i](dt)) anim.splice(i, 1);
        if (waiting && !g.frozen) { s.mood = Math.max(0, s.mood - dt * drain); if (s.mood <= 0 && g.cur && !g.cur.done) g.answer(-1); }
        draw(c, s);
        if (s.person !== null) { box(c, 390, 82, 180, 16, 8, '#fff'); box(c, 393, 85, 174 * s.mood, 10, 5, s.mood > .65 ? '#2c8a4b' : s.mood > .35 ? '#e89a16' : '#c8321f'); }
        g.hud([['Khách', Math.min(N, served + 1) + '/' + N], ['Doanh thu', revenue + 'k'], ['Tip', tips + 'k'], ['Liên tiếp', g.streak]]);
      });
      const people = shuffle(PEOPLE);
      for (; served < N; served++) {
        s.person = people[served % people.length]; s.mood = 1; s.bill = []; s.total = 0; s.items = shuffle(ITEMS.map((_, i) => i)).slice(0, 3).map((k, i) => ({ k, x: -100 - i * 150, y: 424, s: .95 }));
        g.idle('<p>Khách mới đang tới quầy.</p>'); const at = s.items.map(i => i.x);
        await tween(1.1, k => { s.px = 1100 - 620 * k; s.items.forEach((it, i) => { it.x = at[i] + 580 * k; }); s.belt = k * 580; });
        while (s.items.length && s.mood > 0) {
          const it = s.items[0], [name, price] = ITEMS[it.k]; waiting = true;
          const ok = await g.ask({ label: 'Quét món: ' + name }); waiting = false;
          if (!ok) { s.err = 1; s.mood = Math.max(0, s.mood - .22); await tween(.35, k => { it.x = 480 + Math.sin(k * 18) * 6; }); it.x = 480; continue; }
          await tween(.22, k => { s.reach = k; }); s.beam = 1; sfx.beep(); s.flash = .8; await tween(.25, () => {}); s.beam = 0;
          s.bill.push([name, price]); s.total += price; s.mood = Math.min(1, s.mood + .06); if (g.streak >= 3) { tips += 5; }
          const xs = s.items.map(i => i.x), b0 = s.belt;
          await tween(.55, k => { s.reach = 1 - k; it.x = 480 + 246 * k; it.y = 424 - Math.sin(k * 3.14) * 90 - 30 * k; it.s = .95 - .4 * k; s.items.slice(1).forEach((o, i) => { o.x = xs[i + 1] + 150 * k; }); s.belt = b0 + 150 * k; });
          s.items.shift();
        }
        const paid = s.mood > 0; if (paid) { revenue += s.total; tone(900, .08); tone(1200, .2, 'triangle', .14, .09); }
        g.idle(paid ? `<p>Khách thanh toán ${s.total}.000đ. Cảm ơn và hẹn gặp lại.</p>` : '<p>Khách đã bỏ đi vì chờ quá lâu.</p>');
        if (!paid) s.items = []; await tween(1.4, k => { s.px = 480 + (paid ? 1 : -1) * 700 * Math.max(0, k * 1.4 - .4); }); s.person = null; if (paid) s.paid = (s.paid || 0) + 1;
      }
      const p = s.paid || 0; g.finish({ win: p >= N * .75, title: p === N ? 'Ca làm hoàn hảo' : p >= N * .75 ? 'Ca làm tốt' : 'Hết ca rồi', lines: [`Phục vụ xong ${p}/${N} khách. Doanh thu ${revenue}.000đ, tip ${tips}.000đ.`], score: revenue + tips });
    }
  });
}
