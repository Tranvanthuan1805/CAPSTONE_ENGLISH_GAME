// TRANG CHỦ, HỘP THIẾT LẬP, NGÂN HÀNG CÂU HỎI
function play(game, opt) {
  S?.end(); $('#hub').hidden = true; $('#play').hidden = false; $('#held').hidden = true; $('#pause').textContent = 'Tạm dừng'; $('#gname').textContent = game.name; $('#cv').style.touchAction = 'manipulation'; scrollTo(0, 0);
  S = new Session(game, opt); game.start(S);
}
function home() { S?.end(); S = null; $('#play').hidden = true; $('#hub').hidden = false; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); tiles(); }
function poster(cv, g) { g.poster(fit(cv, 960, 540)); }
function tiles() {
  $('#tiles').innerHTML = GAMES.map((g, i) => { const b = store.get('best.' + g.id, 0); return `<button class="tile ${g.art}" data-i="${i}"><canvas></canvas><span><b>${g.name}</b><small>${g.tag}</small>${b ? `<i>Kỷ lục ${b.toLocaleString('vi-VN')} điểm</i>` : ''}</span></button>`; }).join('');
  document.querySelectorAll('.tile').forEach(b => { const g = GAMES[b.dataset.i]; poster(b.firstChild, g); b.onclick = () => setup(g); });
}
const options = (list, v) => list.map(([k, n]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${n}</option>`).join('');
const TO = [['', 'Mọi chủ điểm'], ...Object.entries(TOPIC)], LO = [['0', 'Mọi mức'], ...Object.entries(LEVEL)];
function setup(g) {
  const o = store.get('opt.' + g.id, { mode: g.modes[0][0], topic: '', level: '0', time: '30' }), d = $('#dlg'), timed = g.id !== 'garden' && g.id !== 'ladder';
  d.innerHTML = `<canvas></canvas><form class="in"><h2 class="t" id="dt">${g.name}</h2><ul>${g.rules.map(r => `<li>${r}</li>`).join('')}</ul><p>${g.keys}</p><div class="set">
    <div><label for="o-mode">Chế độ</label><select id="o-mode">${options(g.modes, o.mode)}</select></div><div><label for="o-topic">Chủ điểm</label><select id="o-topic">${options(TO, o.topic)}</select></div>
    ${g.fixedLevel ? '' : `<div><label for="o-level">Mức câu hỏi</label><select id="o-level">${options(LO, o.level)}</select></div>`}
    ${timed ? `<div><label for="o-time">Thời gian mỗi câu</label><select id="o-time">${options([['0', 'Không giới hạn'], ['20', '20 giây'], ['30', '30 giây'], ['60', '60 giây']], o.time)}</select></div>` : ''}</div>
    <div class="row"><button class="go" id="o-start">Bắt đầu chơi</button><button class="alt" type="button" id="o-close">Đóng</button></div></form>`;
  d.showModal(); d.scrollTop = 0; $('#o-start').focus({ preventScroll: true }); poster(d.querySelector('canvas'), g); $('#o-close').onclick = () => d.close(); d.onclick = e => { if (e.target === d) d.close(); };
  d.querySelector('form').onsubmit = e => { e.preventDefault(); const v = { mode: $('#o-mode').value, topic: $('#o-topic').value, level: $('#o-level')?.value ?? '0', time: $('#o-time')?.value ?? '0' }; store.set('opt.' + g.id, v); d.close(); document.activeElement?.blur(); play(g, v); };
}
$('#quit').onclick = home;
$('#pause').onclick = e => { e.currentTarget.blur(); if (!S || S.over) return; S.hold = !S.hold; S.keys = {}; $('#held').hidden = !S.hold; $('#pause').textContent = S.hold ? 'Chơi tiếp' : 'Tạm dừng'; };
$('#full').onclick = async e => { e.currentTarget.blur(); try { document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen(); } catch { $('#full').hidden = true; } };
const snd = () => { $('#snd').textContent = store.get('sound', true) ? 'Tắt tiếng' : 'Bật tiếng'; }; $('#snd').onclick = e => { e.currentTarget.blur(); store.set('sound', !store.get('sound', true)); snd(); }; snd();

const center = $('#center'), paste = $('#paste'), msg = $('#msg');
const brand = () => { $('#cname').textContent = center.value; $('#cname').hidden = !center.value.trim(); };
center.value = store.get('center', ''); center.oninput = () => { store.set('center', center.value); brand(); }; brand();
paste.placeholder = 'V1|A place where you borrow books is a ______.|library|bookshop|museum|bakery|Library: thư viện. Bookshop là hiệu sách.'; paste.value = store.get('draft', store.get('custom', '')); paste.oninput = () => store.set('draft', paste.value);
$('#only').checked = store.get('only', false); $('#only').onchange = e => { store.set('only', e.target.checked); list(); };
$('#save').onclick = () => { const t = paste.value.replace(/\t/g, '|'), r = parseBank(t); custom = r.ok; store.set('custom', t); store.set('draft', t); paste.value = t; list(); msg.textContent = `Đã lưu ${r.ok.length} câu hỏi riêng.` + (r.bad.length ? ` Bỏ qua dòng ${r.bad.join(', ')} vì thiếu cột, sai mã hoặc trùng đáp án.` : ''); };
$('#copy').onclick = async () => { try { await navigator.clipboard.writeText(bank().map(q => [q.t + q.l, q.q, ...q.a, q.e].join('|')).join('\n')); msg.textContent = 'Đã copy toàn bộ ngân hàng.'; } catch { msg.textContent = 'Trình duyệt chặn copy ở đây.'; } };
$('#ft').innerHTML = options(TO); $('#fl').innerHTML = options(LO); $('#ft').onchange = $('#fl').onchange = () => list();
function list() { const t = $('#ft').value, l = +$('#fl').value, a = bank(), r = a.filter(q => (!t || q.t === t) && (!l || q.l === l)); $('#cnt').textContent = `${r.length} câu trong ngân hàng`; $('#list').innerHTML = r.map(q => `<article><small>${TOPIC[q.t]} · ${LEVEL[q.l]}</small><p>${esc(q.q)}</p><p><em>${esc(q.a[0])}</em></p></article>`).join('') || '<p>Chưa có câu nào ở mục này.</p>'; }
list(); tiles(); document.fonts?.ready.then(() => { if (!S) document.querySelectorAll('.tile').forEach(b => poster(b.firstChild, GAMES[b.dataset.i])); });
addEventListener('sprite', () => { if (S) return; const t = document.querySelector('.tile'); if (t) poster(t.firstChild, GAMES[0]); });
addEventListener('resize', () => { if (!S) document.querySelectorAll('.tile').forEach(b => poster(b.firstChild, GAMES[b.dataset.i])); });
