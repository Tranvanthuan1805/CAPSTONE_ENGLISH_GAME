// TRANG CHỦ, HỘP THIẾT LẬP
function play(game, opt) {
  S?.end(); $('#hub').hidden = true; $('#play').hidden = false; $('#held').hidden = true; root.classList.add('playing'); face('pause', 'pause', 'Tạm dừng'); $('#gname').textContent = game.name; $('#cv').style.touchAction = 'manipulation'; scrollTo(0, 0);
  S = new Session(game, opt); game.start(S);
}
const face = (id, ic, label) => { const b = $('#' + id); b.innerHTML = ICON[ic] + `<span>${label}</span>`; b.setAttribute('aria-label', label); b.title = label; };
function home() { S?.end(); S = null; root.classList.remove('playing'); $('#play').hidden = true; $('#hub').hidden = false; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); tiles(); }
function poster(cv, g) { g.poster(fit(cv, 960, 540)); }
function tiles() {
  $('#tiles').innerHTML = GAMES.map((g, i) => { const b = store.get('best.' + g.id, 0); return `<button class="tile ${g.art}" data-i="${i}"><canvas></canvas><span><b>${g.name}</b><small>${g.tag}</small>${b ? `<i>Kỷ lục ${b.toLocaleString('vi-VN')} điểm</i>` : ''}</span></button>`; }).join('');
  document.querySelectorAll('.tile').forEach(b => { const g = GAMES[b.dataset.i]; poster(b.firstChild, g); b.onclick = () => setup(g); });
}
const options = (list, v) => list.map(([k, n]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${n}</option>`).join('');
const TO = [['', 'Mọi chủ điểm'], ...Object.entries(TOPIC)], LO = [['0', 'Mọi mức'], ...Object.entries(LEVEL)];
function setup(g) {
  const o = store.get('opt.' + g.id, { mode: g.modes[0][0], topic: '', level: '0', time: '30' }), d = $('#dlg'), timed = g.id !== 'garden' && g.id !== 'ladder';
  d.innerHTML = `<canvas></canvas><form class="in"><h2 class="t" id="dt">${g.name}</h2><ul>${g.rules.map(r => `<li>${r}</li>`).join('')}</ul><p class="kb">${g.keys}</p>${g.touch ? `<p class="tc">${g.touch}</p>` : ''}<div class="set">
    <div><label for="o-mode">Chế độ</label><select id="o-mode">${options(g.modes, o.mode)}</select></div><div><label for="o-topic">Chủ điểm</label><select id="o-topic">${options(TO, o.topic)}</select></div>
    ${g.fixedLevel ? '' : `<div><label for="o-level">Mức câu hỏi</label><select id="o-level">${options(LO, o.level)}</select></div>`}
    ${timed ? `<div><label for="o-time">Thời gian mỗi câu</label><select id="o-time">${options([['0', 'Không giới hạn'], ['20', '20 giây'], ['30', '30 giây'], ['60', '60 giây']], o.time)}</select></div>` : ''}</div>
    <div class="row"><button class="go" id="o-start">Bắt đầu chơi</button><button class="alt" type="button" id="o-close">Đóng</button></div></form>`;
  d.showModal(); d.scrollTop = 0; $('#o-start').focus({ preventScroll: true }); poster(d.querySelector('canvas'), g); $('#o-close').onclick = () => d.close(); d.onclick = e => { if (e.target === d) d.close(); };
  d.querySelector('form').onsubmit = e => { e.preventDefault(); const v = { mode: $('#o-mode').value, topic: $('#o-topic').value, level: $('#o-level')?.value ?? '0', time: $('#o-time')?.value ?? '0' }; store.set('opt.' + g.id, v); d.close(); document.activeElement?.blur(); play(g, v); };
}
face('quit', 'quit', 'Thoát'); face('full', 'full', 'Toàn màn hình'); if (!document.fullscreenEnabled) $('#full').hidden = true;
$('#quit').onclick = home;
$('#pause').onclick = e => { e.currentTarget.blur(); if (!S || S.over) return; S.hold = !S.hold; S.keys = {}; $('#held').hidden = !S.hold; S.hold ? face('pause', 'play', 'Chơi tiếp') : face('pause', 'pause', 'Tạm dừng'); };
$('#full').onclick = async e => { e.currentTarget.blur(); try { document.fullscreenElement ? await document.exitFullscreen() : (await document.documentElement.requestFullscreen(), root.classList.contains('touch') && S?.game.wide && screen.orientation?.lock?.('landscape').catch(() => {})); } catch { $('#full').hidden = true; } };
const snd = () => { store.get('sound', true) ? face('snd', 'on', 'Tắt tiếng') : face('snd', 'off', 'Bật tiếng'); }; $('#snd').onclick = e => { e.currentTarget.blur(); store.set('sound', !store.get('sound', true)); snd(); }; snd();

tiles(); document.fonts?.ready.then(() => { if (!S) document.querySelectorAll('.tile').forEach(b => poster(b.firstChild, GAMES[b.dataset.i])); });
addEventListener('sprite', () => { if (S) return; document.querySelectorAll('.tile').forEach(b => { if (/cashier|ladder|racing/.test(GAMES[b.dataset.i].id)) poster(b.firstChild, GAMES[b.dataset.i]); }); });
addEventListener('resize', () => { if (!S) document.querySelectorAll('.tile').forEach(b => poster(b.firstChild, GAMES[b.dataset.i])); });
