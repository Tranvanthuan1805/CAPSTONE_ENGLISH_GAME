// GAME 5: 15 BẬC TỚI BAND 9 (luật kiểu "Ai là triệu phú")
{
  const RUNG = Array.from({ length: 15 }, (_, i) => (2 + i * .5).toFixed(1)), SAFE = [4, 9, 14];
  const SX = i => 96 + i * 53, SY = i => 480 - i * 27;
  function draw(c, s) {
    c.fillStyle = grad(c, 0, 540, '#7a1230', '#c02a3c'); c.fillRect(0, 0, 960, 540);
    for (let i = 0; i < 16; i++) box(c, i * 62, 0, 26, 540, 0, 'rgba(60,0,20,.16)');
    c.globalAlpha = .16; [[180, 1], [480, -1], [800, 1]].forEach(([x, d], i) => { const a = Math.sin(s.t * .6 + i * 2) * 70 * d; poly(c, [[x - 14, 0], [x + 14, 0], [x + a + 130, 540], [x + a - 130, 540]], '#ffe9a8'); }); c.globalAlpha = 1;
    box(c, 0, 0, 960, 18, 0, '#4d0a1e'); [180, 480, 800].forEach(x => { box(c, x - 22, 8, 44, 26, 8, '#2a0611'); oval(c, x, 34, 17, 6, '#fff3c4'); });
    for (let i = 14; i >= 0; i--) { const x = SX(i), y = SY(i), done = i < s.at, safe = SAFE.includes(i); box(c, x - 27, y, 960 - x + 27, 540 - y, 0, done ? '#f3b72f' : safe ? '#fff1d2' : i % 2 ? '#e2566a' : '#ea6a7a'); box(c, x - 27, y, 960 - x + 27, 7, 0, done ? '#ffe08a' : '#ffffff'); }
    for (let i = 0; i < 15; i++) text(c, RUNG[i], SX(i), SY(i) + 18, i === 14 ? 19 : 17, i < s.at || SAFE.includes(i) ? '#4d0a1e' : '#fff', 'center', 800);
    // cúp ở bậc 9.0
    const tx = SX(14) + 16, ty = SY(14); if (s.at < 15) { c.save(); c.translate(tx, ty); arc(c, -22, -52, 13, 1.2, 5, '#d9971c', 6); arc(c, 22, -52, 13, -1.9, 1.9, '#d9971c', 6); shape(c, 'M-24-74H24Q24-30 0-26Q-24-30-24-74Z', '#ffcf45'); shape(c, 'M6-74H24Q24-30 0-26Q12-40 6-74Z', '#e5a526'); box(c, -5, -28, 10, 16, 0, '#d9971c'); box(c, -19, -13, 38, 13, 3, '#8a4b12'); c.restore(); }
    const p = s.pos, i0 = Math.floor(p), k = p - i0, X = i => i < 0 ? 40 : SX(i), Y = i => i < 0 ? 512 : SY(i), x = X(i0) + (X(Math.min(14, i0 + 1)) - X(i0)) * k, y = Y(i0) + (Y(Math.min(14, i0 + 1)) - Y(i0)) * k - Math.sin(k * 3.14) * 34;
    c.save(); c.translate(x, y + (s.fall || 0)); if (s.fall) c.rotate(s.fall / 200); const z = clamp((y - 8) / 98, .95, 1.5); c.scale(z, z); Art.student(c, { t: s.t, step: k, move: k > .01, win: s.at >= 15 && k < .01, fall: s.fall, worry: s.worry }); c.restore();
    s.fx.forEach(f => box(c, f.x, f.y, 9, 14, 2, f.c));
  }
  const fresh = () => ({ t: 0, at: 0, pos: -1, fall: 0, fx: [] });
  GAMES.push({
    id: 'ladder', name: '15 bậc tới Band 9', tag: 'Luật kiểu Ai là triệu phú, có ba quyền trợ giúp', art: 'small',
    rules: ['15 câu khó dần, mỗi câu đúng leo nửa band, từ 2.0 lên 9.0.', 'Sai một câu là dừng và rơi về mốc an toàn gần nhất: 4.0 hoặc 6.5.', 'Có ba quyền trợ giúp, mỗi quyền dùng một lần: 50:50, hỏi khán giả, gọi chuyên gia.', 'Được dừng cuộc chơi bất cứ lúc nào để giữ band đang có.'],
    keys: 'Phím 1–4 chọn, Enter để chốt đáp án.', fixedLevel: true,
    modes: [['45', '45 giây mỗi câu'], ['90', '90 giây mỗi câu'], ['0', 'Không giới hạn giờ']],
    poster(c) { const s = fresh(); s.t = 1; s.at = 7; s.pos = 6; draw(c, s); },
    async start(g) {
      const s = fresh(), life = { half: 1, crowd: 1, call: 1 }; let goal = -1, quit = false, fallV = 0;
      $('#extra').innerHTML = '<button data-l="half" class="nw">50:50</button><button data-l="crowd">Hỏi khán giả</button><button data-l="call">Gọi chuyên gia</button><button id="stop" class="alt">Dừng cuộc chơi</button>'; const bs = [...$('#extra').querySelectorAll('[data-l]')], stop = $('#stop');
      const help = k => { const q = g.cur; if (!q || q.done || !life[k] || g.hold) return; life[k] = 0; bs.find(b => b.dataset.l === k).disabled = true; const B = g.btns(), okI = q.opts.findIndex(o => o.ok), live = B.map((_, i) => i).filter(i => !B[i].disabled); tone(700, .15);
        if (k === 'half') { shuffle(live.filter(i => i !== okI)).slice(0, Math.max(0, live.length - 2)).forEach(i => { B[i].disabled = true; B[i].classList.add('gone'); B[i].classList.remove('sel'); }); if (q.sel >= 0 && B[q.sel].disabled) { q.sel = -1; $('#after').innerHTML = ''; } }
        if (k === 'crowd') { const top = Math.round(rnd(46, 78) - s.at * 1.4); let rest = 100 - top; const o = live.filter(i => i !== okI), v = {}; o.forEach((i, n) => { v[i] = n === o.length - 1 ? rest : Math.round(rest * rnd(.2, .6)); rest -= v[i]; }); v[okI] = top; live.forEach(i => { B[i].insertAdjacentHTML('beforeend', `<em>${v[i]}%</em>`); B[i].style.setProperty('--v', v[i] + '%'); B[i].classList.add('poll'); }); }
        if (k === 'call') { const sure = Math.random() < .88 - s.at * .015, i = sure ? okI : live.filter(i => i !== okI)[0]; $('#q .opts').insertAdjacentHTML('beforebegin', `<p class="tip"><b>Chuyên gia:</b> Tôi nghiêng về "${esc(q.opts[i].x)}", chắc khoảng ${sure ? Math.round(rnd(75, 95)) : Math.round(rnd(50, 65))}%.</p>`); } };
      bs.forEach(b => b.onclick = () => { b.blur(); help(b.dataset.l); }); stop.onclick = () => { if (!g.cur || g.cur.done || g.hold) return; quit = true; g.cur.done = true; g.cur.res(null); };
      const waits = [], wait = d => new Promise(r => waits.push([d, r]));
      g.loop((dt, c) => { s.t += dt; s.worry = !!(g.cur && !g.cur.done && g.cur.time && g.cur.left < g.cur.time * .35); for (let i = waits.length - 1; i >= 0; i--) if ((waits[i][0] -= dt) <= 0) waits.splice(i, 1)[0][1](); s.pos = Math.min(goal, s.pos + dt * 1.8); if (fallV) { fallV += 900 * dt; s.fall += fallV * dt; } s.fx.forEach(f => { f.y += f.v * dt; f.x += Math.sin(s.t * 4 + f.v) * 1.2; if (f.y > 560) f.y = -20; }); draw(c, s);
        const last = SAFE.filter(i => i < s.at).pop(); g.hud([['Đang có', s.at ? 'Band ' + RUNG[s.at - 1] : 'Chưa có'], ['Câu', Math.min(15, s.at + 1) + '/15'], ['Mốc an toàn', last === undefined ? 'Chưa có' : RUNG[last]]]); });
      while (s.at < 15) {
        const ok = await g.ask({ level: 1 + Math.floor(s.at / 5), confirm: true, time: +g.opt.mode, label: `Câu ${s.at + 1}, lên band ${RUNG[s.at]}` });
        if (quit) return g.finish({ win: s.at > 0, title: s.at ? 'Dừng ở band ' + RUNG[s.at - 1] : 'Bạn đã dừng cuộc chơi', lines: ['Dừng đúng lúc cũng là một chiến thuật.'], score: s.at * 100 });
        if (!ok) { const b = SAFE.filter(i => i < s.at).pop(); g.idle('<p>Rất tiếc, cuộc chơi dừng lại ở đây.</p>'); fallV = 1; await wait(1.1); return g.finish({ win: false, title: b === undefined ? 'Chưa tới mốc an toàn' : 'Ra về với band ' + RUNG[b], lines: [`Dừng ở câu ${s.at + 1}/15.`], score: b === undefined ? 0 : (b + 1) * 100 }); }
        goal = s.at; s.at++; if (SAFE.includes(s.at - 1)) sfx.win(); g.idle(`<p><b>Band ${RUNG[s.at - 1]}</b>${SAFE.includes(s.at - 1) && s.at < 15 ? ', đã tới mốc an toàn.' : '.'}</p>`); await wait(.8);
      }
      for (let i = 0; i < 70; i++) s.fx.push({ x: rnd(0, 960), y: rnd(-540, 0), v: rnd(90, 220), c: ['#ffcf45', '#fff', '#4fc3c0', '#ff8a5c'][i % 4] }); g.idle('<p><b>Band 9.0. Chinh phục cả 15 bậc.</b></p>'); sfx.win(); await wait(2.4); g.finish({ win: true, title: 'Đạt band 9.0', lines: ['Trả lời đúng cả 15 câu.'], score: 1500 });
    }
  });
}
