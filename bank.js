// NGÂN HÀNG CÂU HỎI: nhập từ file, xem trước, lưu, tìm và lọc
{
  const T = Object.entries(TOPIC), L = Object.entries(LEVEL), key = q => (q.q + '|' + q.a[0]).toLowerCase().replace(/[\s_]+/g, ' ');
  const opt = (list, v) => list.map(([k, n]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(n)}</option>`).join('');
  const toLine = q => [q.t + q.l, q.q, ...[0, 1, 2, 3].map(i => q.a[i] || ''), q.e, ...[0, 1, 2].map(i => q.w?.[i] || '')].join('|').replace(/\|+$/, m => m.slice(0, 1));
  const say = (s, undo) => { $('#msg').innerHTML = esc(s) + (undo ? ' <button id="undo">Hoàn tác</button>' : ''); if (undo) $('#undo').onclick = () => { commit(undo); say('Đã hoàn tác.'); }; };
  // lưu và kiểm tra lại, vì trình duyệt có thể từ chối khi đầy bộ nhớ
  function commit(list) { const text = list.map(toLine).join('\n'); store.set('custom', text); custom = list; const ok = store.get('custom', null) === text; render(); return ok; }

  const center = $('#center'), brand = () => { $('#cname').textContent = center.value; $('#cname').hidden = !center.value.trim(); };
  center.value = store.get('center', ''); center.oninput = () => { store.set('center', center.value); brand(); }; brand();

  // ---- danh sách ----
  const F = { src: 'all', t: '', l: '', s: '', max: 40, ans: false };
  function render() {
    const own = new Set(custom), all = BASE.concat(custom), only = store.get('only', false), n = custom.length;
    $('#sum').innerHTML = `<b>${all.length}</b> câu hỏi, gồm ${BASE.length} câu có sẵn và ${n} câu của trung tâm`;
    $('#only').checked = only; $('#onlynote').textContent = only && n < 4 ? `Cần ít nhất 4 câu của trung tâm mới có tác dụng, hiện có ${n}.` : only ? `Game chỉ hỏi ${n} câu của trung tâm.` : 'Game đang dùng cả câu có sẵn và câu của trung tâm.';
    const src = F.src === 'own' ? custom : F.src === 'base' ? BASE : all, top = Math.max(1, ...T.flatMap(([t]) => L.map(([l]) => src.filter(q => q.t === t && q.l == l).length)));
    $('#grid').innerHTML = '<i></i>' + L.map(([, v]) => `<span>${v}</span>`).join('') + T.map(([t, v]) => `<span class="rowh">${v}</span>` + L.map(([l, lv]) => { const k = src.filter(q => q.t === t && q.l == l).length; return `<button data-t="${t}" data-l="${l}" aria-pressed="${F.t === t && F.l === l}" aria-label="${v}, ${lv}: ${k} câu" style="--k:${Math.round(k / top * 100)}%">${k}</button>`; }).join('')).join('');
    $('#grid').querySelectorAll('button').forEach(b => b.onclick = () => { const same = F.t === b.dataset.t && F.l === b.dataset.l; F.t = same ? '' : b.dataset.t; F.l = same ? '' : b.dataset.l; F.max = 40; render(); $(`#grid [data-t="${b.dataset.t}"][data-l="${b.dataset.l}"]`).focus(); });
    $('#ft').value = F.t; $('#fl').value = F.l; document.querySelectorAll('#src button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === F.src));
    const s = F.s.toLowerCase(), r = src.filter(q => (!F.t || q.t === F.t) && (!F.l || q.l == F.l) && (!s || [q.q, ...q.a, q.e, ...(q.w || [])].join(' ').toLowerCase().includes(s))); $('#cnt').textContent = `${r.length} câu`; $('#clear').hidden = !n;
    $('#list').innerHTML = r.slice(0, F.max).map(q => `<li><p><small class="tag ${q.t}">${TOPIC[q.t]}</small><small>${LEVEL[q.l]}</small>${own.has(q) ? '<small class="own">Của trung tâm</small>' : ''}</p><h4>${esc(q.q)}</h4>${F.ans ? `<div class="ans"><b>${esc(q.a[0])}</b>${q.a.slice(1).map(a => `<span>${esc(a)}</span>`).join('')}</div>${q.e || q.w?.some(Boolean) ? `<dl>${q.a.map((a, i) => [a, i ? q.w?.[i - 1] : q.e]).filter(x => x[1]).map(([a, e], i) => `<div><dt>${esc(a)}</dt><dd>${esc(e)}</dd></div>`).join('')}</dl>` : ''}` : ''}${own.has(q) ? `<button class="del" data-i="${custom.indexOf(q)}" aria-label="Xoá câu: ${esc(q.q)}">Xoá</button>` : ''}</li>`).join('') || `<li class="none">${F.src === 'own' && !n ? 'Chưa có câu nào của trung tâm. Thả file ở trên để thêm.' : 'Không có câu nào khớp bộ lọc.'}</li>`;
    if (r.length > F.max) { $('#list').insertAdjacentHTML('beforeend', `<li class="none"><button id="more">Xem thêm ${Math.min(40, r.length - F.max)} câu</button></li>`); $('#more').onclick = () => { F.max += 40; render(); }; }
    $('#list').querySelectorAll('.del').forEach(b => b.onclick = () => { const old = custom.slice(); commit(custom.filter((_, i) => i !== +b.dataset.i)); say('Đã xoá 1 câu.', old); });
  }
  $('#ft').innerHTML = opt([['', 'Mọi chủ điểm'], ...T]); $('#fl').innerHTML = opt([['', 'Mọi mức'], ...L]);
  $('#ft').onchange = e => { F.t = e.target.value; F.max = 40; render(); }; $('#fl').onchange = e => { F.l = e.target.value; F.max = 40; render(); }; $('#find').oninput = e => { F.s = e.target.value.trim(); F.max = 40; render(); }; $('#show').onchange = e => { F.ans = e.target.checked; render(); };
  document.querySelectorAll('#src button').forEach(b => b.onclick = () => { F.src = b.dataset.s; F.max = 40; render(); });
  $('#only').onchange = e => { store.set('only', e.target.checked); render(); };
  $('#clear').onclick = () => { const old = custom.slice(); commit([]); say(`Đã xoá ${old.length} câu của trung tâm.`, old); };
  const copy = async (t, ok) => { try { await navigator.clipboard.writeText(t); say(ok); } catch { say('Trình duyệt chặn copy ở đây.'); } };
  const HEAD = ['Chủ điểm', 'Mức', 'Câu hỏi', 'Đáp án đúng', 'Sai 1', 'Sai 2', 'Sai 3', 'Vì sao đúng', 'Vì sao sai 1', 'Vì sao sai 2', 'Vì sao sai 3'], tsv = rows => rows.map(r => r.map(x => /["\t\n]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x).join('\t')).join('\n'), row = q => [TOPIC[q.t], LEVEL[q.l], q.q, ...[0, 1, 2, 3].map(i => q.a[i] || ''), q.e, ...[0, 1, 2].map(i => q.w?.[i] || '')];
  $('#copy').onclick = () => copy(tsv([HEAD, ...BASE.concat(custom).map(row)]), 'Đã copy cả ngân hàng. Dán vào Excel hoặc Google Sheets là ra bảng.');
  $('#tpl').onclick = () => copy(tsv([HEAD, ...['V', 'G', 'R'].map(t => row(BASE.find(q => q.t === t)))]), 'Đã copy bảng mẫu. Dán vào ô A1 của một trang tính trống.');

  // ---- nhập file ----
  let imp = null; const def = store.get('def', { t: 'V', l: 2 });
  const NAME = { q: 'Câu hỏi', ans: 'Đáp án đúng', o0: 'Lựa chọn 1', o1: 'Lựa chọn 2', o2: 'Lựa chọn 3', o3: 'Lựa chọn 4', exp: 'Vì sao đúng', w0: 'Vì sao sai 1', w1: 'Vì sao sai 2', w2: 'Vì sao sai 3', top: 'Chủ điểm', lvl: 'Mức' };
  const colName = n => { let s = ''; for (n++; n; n = (n - 1) / 26 | 0) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; };
  function open(name, sheets) { imp = { name, cur: 0, show: 'ok', max: 30, mapOpen: false, sheets: sheets.map(s => ({ ...s, ...Sheet.detect(s.rows), on: true, fix: {} })) }; run(); const good = imp.sheets.findIndex(s => s.items.some(q => !q.err)); imp.sheets.forEach(s => { if (!s.items.some(q => !q.err)) s.on = false; }); imp.cur = Math.max(0, good); if (good < 0) { imp.mapOpen = true; imp.sheets[0].on = true; } run(); panel(); $('#import').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); $('#import h3').focus({ preventScroll: true }); }
  function run() {
    const have = new Set(BASE.concat(custom).map(key)); imp.sheets.forEach(s => { s.items = Sheet.extract(s.rows, s.head, s.map, def); s.items.forEach(q => { const f = s.fix[q.row]; if (f) Object.assign(q, f); if (!q.err && s.on) { q.dup = have.has(key(q)); have.add(key(q)); } }); });
  }
  const pick = f => imp.sheets.filter(s => s.on).flatMap(s => s.items.filter(f));
  const ST = { ok: ['Sẵn sàng', q => !q.err && !q.dup && !q.off], dup: ['Trùng, bỏ qua', q => !q.err && q.dup], err: ['Lỗi, bỏ qua', q => q.err] };
  function panel() {
    const s = imp.sheets[imp.cur], P = $('#import'), n = pick(ST.ok[1]).length, guess = pick(q => ST.ok[1](q) && q.guess).length; P.hidden = false; $('#drop').classList.add('has');
    const w = Math.max(0, ...s.rows.slice(0, 80).map(r => r.length)), cols = [['-1', 'Không có'], ...Array.from({ length: w }, (_, c) => [c, `Cột ${colName(c)}: ${(s.rows[s.head >= 0 ? s.head : s.rows.findIndex(r => r[c])]?.[c] || 'trống').slice(0, 26)}`])], val = k => /^w\d/.test(k) ? s.map.why?.[k[1]] ?? -1 : k[0] === 'o' ? s.map.opts[k[1]] ?? -1 : s.map[k];
    let v = s.items.filter(ST[imp.show][1]); if (!v.length && imp.show !== 'ok') { imp.show = 'ok'; v = s.items.filter(ST.ok[1]); } if (!v.length) { const k = ['err', 'dup'].find(k => s.items.some(ST[k][1])); if (k) { imp.show = k; v = s.items.filter(ST[k][1]); } }
    P.innerHTML = `<header><div><h3 tabindex="-1">${n ? `Đọc được ${n} câu hỏi mới` : 'Chưa lấy được câu hỏi nào'}</h3><p>Từ ${esc(imp.name)}${n ? '. Kiểm tra lại rồi bấm thêm vào ngân hàng.' : '. Kiểm tra các cột bên dưới, hoặc xem lý do ở từng dòng.'}</p></div><div class="row"><button class="go" id="add" ${n ? '' : 'disabled'}>Thêm ${n} câu</button>${custom.length ? `<button class="alt" id="swap2" ${n ? '' : 'disabled'}>Thay ${custom.length} câu cũ</button>` : ''}<button class="alt" id="cancel">Bỏ</button></div></header>
      ${imp.sheets.length > 1 ? `<div class="tabs">${imp.sheets.map((x, i) => `<div class="${i === imp.cur ? 'on' : ''}"><input type="checkbox" id="sh${i}" data-on="${i}" ${x.on ? 'checked' : ''} aria-label="Lấy trang ${esc(x.name)}"><button data-sh="${i}">${esc(x.name)} <b>${x.items.filter(q => !q.err).length}</b></button></div>`).join('')}</div>` : ''}
      <details ${imp.mapOpen ? 'open' : ''} id="mapbox"><summary>${s.head >= 0 ? `Đã nhận tiêu đề ở dòng ${s.head + 1}` : 'File không có dòng tiêu đề, cột được đoán theo nội dung'}. Chỉnh cột</summary><div class="map">${Object.entries(NAME).map(([k, nm]) => `<label for="m-${k}">${nm}<select id="m-${k}" data-m="${k}">${opt(cols, val(k))}</select></label>`).join('')}</div></details>
      ${guess ? `<div class="def"><p>${guess} câu chưa rõ chủ điểm hoặc mức. Gán chung:</p><select id="d-t" aria-label="Chủ điểm mặc định">${opt(T, def.t)}</select><select id="d-l" aria-label="Mức mặc định">${opt(L, def.l)}</select></div>` : ''}
      <div class="seg" id="st">${Object.entries(ST).map(([k, [nm, f]]) => { const c = s.items.filter(f).length; return c || k === 'ok' ? `<button data-k="${k}" aria-pressed="${imp.show === k}">${nm} <b>${c}</b></button>` : ''; }).join('')}</div>
      <ol>${v.slice(0, imp.max).map(q => `<li class="${imp.show}"><span class="no">${q.row}</span><div><h4>${esc(q.q || '(trống)')}</h4>${q.err ? `<p class="why">${esc(q.err)}</p>` : `<div class="ans"><b>${esc(q.a[0])}</b>${q.a.slice(1).map(a => `<span>${esc(a)}</span>`).join('')}</div>${q.e && q.w.every(Boolean) ? '' : `<p class="lack">Thiếu lời giải cho ${[!q.e && 'đáp án đúng', q.w.some(x => !x) && 'đáp án sai'].filter(Boolean).join(' và ')}. Vẫn dùng được.</p>`}`}</div>${imp.show === 'ok' ? `<div class="set2"><select data-f="t" data-r="${q.row}" id="t${q.row}" aria-label="Chủ điểm dòng ${q.row}">${opt(T, q.t)}</select><select data-f="l" data-r="${q.row}" id="l${q.row}" aria-label="Mức dòng ${q.row}">${opt(L, q.l)}</select><button class="del" data-r="${q.row}" aria-label="Bỏ dòng ${q.row}">Bỏ</button></div>` : ''}</li>`).join('') || '<li class="none">Trang này chưa có câu nào hợp lệ.</li>'}</ol>${v.length > imp.max ? `<button class="alt" id="more2">Xem thêm, còn ${v.length - imp.max} dòng</button>` : ''}`;
    const all = (q, f) => P.querySelectorAll(q).forEach(f), again = id => { const y = P.querySelector('ol').scrollTop; run(); panel(); $('#import ol').scrollTop = y; if (id) $('#' + id)?.focus({ preventScroll: true }); };
    $('#cancel').onclick = close; $('#add').onclick = () => save(custom); if ($('#swap2')) $('#swap2').onclick = () => { custom = custom.slice(); save([]); }; $('#mapbox').ontoggle = e => { imp.mapOpen = e.target.open; };
    all('[data-sh]', b => b.onclick = () => { imp.cur = +b.dataset.sh; imp.show = 'ok'; imp.max = 30; panel(); }); all('[data-on]', b => b.onchange = () => { imp.sheets[b.dataset.on].on = b.checked; again(b.id); });
    all('[data-m]', b => b.onchange = () => { const k = b.dataset.m, c = +b.value; if (k[0] === 'o') { const o = [0, 1, 2, 3].map(i => s.map.opts[i] ?? -1); o[k[1]] = c; s.map.opts = o; } else if (/^w\d/.test(k)) { const o = [0, 1, 2].map(i => s.map.why?.[i] ?? -1); o[k[1]] = c; s.map.why = o; } else s.map[k] = c; s.on = true; imp.show = 'ok'; again(b.id); });
    all('#d-t,#d-l', b => b.onchange = () => { def[b.id[2]] = b.id === 'd-l' ? +b.value : b.value; store.set('def', def); again(b.id); }); all('#st button', b => b.onclick = () => { imp.show = b.dataset.k; imp.max = 30; panel(); });
    all('[data-f]', b => b.onchange = () => { s.fix[b.dataset.r] = { ...s.fix[b.dataset.r], [b.dataset.f]: b.dataset.f === 'l' ? +b.value : b.value }; again(b.id); }); all('ol .del', b => b.onclick = () => { s.fix[b.dataset.r] = { ...s.fix[b.dataset.r], off: true }; again(); }); if ($('#more2')) $('#more2').onclick = () => { imp.max += 60; panel(); };
  }
  function close() { imp = null; $('#import').hidden = true; $('#import').innerHTML = ''; $('#drop').classList.remove('has'); $('#file').value = ''; $('#paste').value = ''; }
  function save(keep) {
    const old = custom.slice(); let add = pick(q => !q.err && !q.off && (!q.dup || !keep.length && !BASE.some(b => key(b) === key(q)))); const seen = new Set(); add = add.filter(q => !seen.has(key(q)) && seen.add(key(q))).map(q => ({ t: q.t, l: +q.l, q: q.q, a: q.a, e: q.e, w: q.w }));
    const ok = commit(keep.concat(add)); if (!ok) { commit(old); return say('Trình duyệt không lưu được vì hết bộ nhớ hoặc đang ở chế độ ẩn danh. Câu cũ vẫn còn nguyên.'); }
    close(); F.src = 'own'; F.t = F.l = F.s = ''; $('#find').value = ''; render(); say(`Đã lưu ${add.length} câu của trung tâm.`, old); $('#msg').scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  const bad = e => { $('#derr').textContent = e.message || 'Không đọc được file này.'; };
  async function take(files) {
    if (!files.length) return; $('#derr').textContent = 'Đang đọc file...'; const sheets = [], errs = [];
    for (const f of files) { try { const r = await Sheet.readFile(f); r.forEach(s => sheets.push(files.length > 1 ? { ...s, name: `${f.name}: ${s.name}` } : s)); } catch (e) { errs.push(files.length > 1 ? `${f.name}: ${e.message}` : e.message); } }
    $('#derr').textContent = errs.join(' '); $('#file').value = ''; if (sheets.length) open(files.length > 1 ? `${files.length - errs.length} file` : files[0].name, sheets);
  }
  const drop = $('#drop'); let depth = 0; $('#file').onchange = e => take([...e.target.files]);
  const hasFile = e => !$('#hub').hidden && [...(e.dataTransfer?.types || [])].includes('Files');
  addEventListener('dragenter', e => { if (hasFile(e)) { depth++; drop.classList.add('over'); } }); addEventListener('dragleave', e => { if (hasFile(e) && --depth <= 0) { depth = 0; drop.classList.remove('over'); } }); addEventListener('dragover', e => { if (hasFile(e)) e.preventDefault(); });
  addEventListener('drop', e => { if (!hasFile(e)) return; e.preventDefault(); depth = 0; drop.classList.remove('over'); take([...e.dataTransfer.files]); });
  $('#paste').oninput = e => { const t = e.target.value; clearTimeout(open.t); open.t = setTimeout(() => { if (!t.trim()) return; const rows = Sheet.delim(t); if (rows.some(r => r.length > 2)) { $('#derr').textContent = ''; open('nội dung vừa dán', [{ name: 'Đã dán', rows }]); } else bad(Error('Nội dung dán chưa có cột. Hãy copy cả vùng ô trong Excel hoặc Google Sheets.')); }, 350); };
  addEventListener('paste', e => { if (S || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const f = [...(e.clipboardData?.files || [])], t = e.clipboardData?.getData('text/plain') || ''; if (t.includes('\t')) open('nội dung vừa dán', [{ name: 'Đã dán', rows: Sheet.delim(t) }]); else if (f.length) take(f); });
  render();
}
