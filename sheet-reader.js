// ĐỌC FILE BẢNG TÍNH ngay trong trình duyệt, file không gửi đi đâu.
// readFile(file) -> [{ name, rows: [[ô, ô, ...], ...] }]   detect(rows) -> { head, map }   extract(rows, head, map, macDinh) -> câu hỏi
const Sheet = (() => {
  const MAX = 15e6, ROWS = 5000;
  const plain = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const cell = v => String(v ?? '').replace(/\s+/g, ' ').trim();

  // ---- .xlsx là file zip chứa XML ----
  async function unzip(buf) {
    const v = new DataView(buf), u8 = new Uint8Array(buf), out = {}; let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (typeof DecompressionStream === 'undefined') throw Error('Trình duyệt này đời cũ, chưa đọc được .xlsx. Lưu file thành .csv rồi thả lại, hoặc cập nhật trình duyệt.');
    if (e < 0) throw Error('File .xlsx bị hỏng hoặc có đặt mật khẩu.');
    let p = v.getUint32(e + 16, true); const n = v.getUint16(e + 10, true), dec = new TextDecoder();
    for (let i = 0; i < n; i++) { const m = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), full = v.getUint32(p + 24, true), a = v.getUint16(p + 28, true), b = v.getUint16(p + 30, true), c = v.getUint16(p + 32, true), at = v.getUint32(p + 42, true); out[dec.decode(u8.subarray(p + 46, p + 46 + a))] = { m, size, full, at }; p += 46 + a + b + c; }
    return async name => { const f = out[name]; if (!f) return null; if (f.full > 8e7) throw Error('File quá lớn.'); const s = f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true), d = u8.subarray(s, s + f.size); const t = f.m === 0 ? dec.decode(d) : await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text(); return new DOMParser().parseFromString(t, 'application/xml'); };
  }
  const tags = (n, t) => n ? [...n.getElementsByTagNameNS('*', t)] : [];
  const rich = n => tags(n, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join('');
  async function xlsx(buf) {
    const get = await unzip(buf), wb = await get('xl/workbook.xml'); if (!wb) throw Error('Không đọc được nội dung file này.');
    const rel = {}; tags(await get('xl/_rels/workbook.xml.rels'), 'Relationship').forEach(r => { rel[r.getAttribute('Id')] = r.getAttribute('Target').replace(/^\/?(xl\/)?/, 'xl/'); });
    const strs = tags(await get('xl/sharedStrings.xml'), 'si').map(rich), st = await get('xl/styles.xml'), fmt = {}; tags(st, 'numFmt').forEach(f => { fmt[f.getAttribute('numFmtId')] = f.getAttribute('formatCode'); });
    const xf = tags(tags(st, 'cellXfs')[0], 'xf').map(x => { const id = +x.getAttribute('numFmtId'), f = (fmt[id] || '').replace(/"[^"]*"|\[[^\]]*\]/g, ''); return id === 9 || id === 10 || f.includes('%') ? '%' : (id >= 14 && id <= 17) || id === 22 || /[dy]/i.test(f) ? 'd' : ''; });
    const res = [];
    for (const s of tags(wb, 'sheet')) {
      if (/hidden/i.test(s.getAttribute('state') || '')) continue;
      const id = s.getAttribute('r:id') || s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'), doc = rel[id] && await get(rel[id]); if (!doc) continue; const rows = [];
      for (const r of tags(doc, 'row').slice(0, ROWS + 20)) { const row = []; let c = -1;
        for (const k of tags(r, 'c')) { const ref = (k.getAttribute('r') || '').replace(/\d/g, ''); c = ref ? [...ref].reduce((a, x) => a * 26 + x.charCodeAt(0) - 64, 0) - 1 : c + 1; if (c > 200) continue; const t = k.getAttribute('t'), v = tags(k, 'v')[0]?.textContent ?? '';
          let x = t === 's' ? strs[+v] ?? '' : t === 'inlineStr' ? rich(k) : t === 'b' ? (v === '1' ? 'TRUE' : 'FALSE') : t === 'e' ? '' : v;
          if ((!t || t === 'n') && v !== '') { const y = xf[+k.getAttribute('s')], num = +v; x = y === '%' ? +(num * 100).toFixed(2) + '%' : y === 'd' && num > 60 ? (d => `${d.getUTCDate()}/${d.getUTCMonth() + 1}/${d.getUTCFullYear()}`)(new Date(Math.round((num - 25569) * 864e5))) : String(+num.toPrecision(12)); }
          row[c] = cell(x); }
        rows[+(r.getAttribute('r') || rows.length + 1) - 1] = Array.from(row, x => x ?? ''); }
      res.push({ name: s.getAttribute('name') || 'Sheet', rows: Array.from(rows, r => r ?? []) });
    }
    return res;
  }
  // ---- csv, tsv, văn bản dán ----
  function delim(text) {
    text = text.replace(/^\ufeff/, ''); const head = text.split('\n').slice(0, 12).join('\n'), cnt = k => head.split(k).length - 1;
    const pipes = head.split('\n').filter(l => l.split('|').length >= 4).length; if (pipes && !head.includes('\t')) return text.split(/\r?\n/).map(l => l.split('|').map(cell));
    const sep = cnt('\t') ? '\t' : cnt(';') > cnt(',') ? ';' : ',', rows = [[]]; let s = '', q = false;
    for (let i = 0; i < text.length; i++) { const ch = text[i]; if (q) { if (ch === '"') { if (text[i + 1] === '"') { s += '"'; i++; } else q = false; } else s += ch; } else if (ch === '"' && !s.trim()) { q = true; s = ''; } else if (ch === sep) { rows.at(-1).push(cell(s)); s = ''; } else if (ch === '\n') { rows.at(-1).push(cell(s)); s = ''; rows.push([]); } else s += ch; }
    rows.at(-1).push(cell(s)); return rows;
  }
  async function readFile(f) {
    if (f.size > MAX) throw Error('File lớn hơn 15 MB, bạn tách nhỏ ra giúp.');
    const ext = f.name.split('.').pop().toLowerCase(), buf = await f.arrayBuffer(), zip = new Uint8Array(buf.slice(0, 2)).join() === '80,75';
    if (ext === 'ods' || ext === 'xls' && !zip || ext === 'numbers') throw Error(`Chưa đọc được đuôi .${ext}. Mở file, chọn Lưu thành .xlsx hoặc .csv rồi thả lại.`);
    let sheets; if (zip && !['docx', 'pptx', 'zip'].includes(ext)) sheets = await xlsx(buf);
    else if (['csv', 'tsv', 'txt'].includes(ext)) { let t = new TextDecoder().decode(buf); if (new Uint8Array(buf.slice(0, 2)).join() === '255,254') t = new TextDecoder('utf-16le').decode(buf); else if (t.includes('\ufffd')) t = new TextDecoder('windows-1258').decode(buf).normalize('NFC'); sheets = [{ name: f.name.replace(/\.[^.]+$/, ''), rows: delim(t) }]; }
    else throw Error('Chỉ nhận file .xlsx, .csv hoặc .tsv.');
    sheets = sheets.filter(s => s.rows.some(r => r.some(Boolean))); if (!sheets.length) throw Error('File này không có dữ liệu.'); return sheets;
  }
  // ---- nhận diện cột ----
  function role(h) {
    const s = plain(h); if (!s || s.length > 40 || /^(stt|no|id|tt|so thu tu|so cau)$|number/.test(s)) return null; let m;
    if (/^(ma|ma cau|ma cau hoi|code)$/.test(s)) return 'code';
    if (/giai thich|vi sao|tai sao|ly do|loi giai|expla|reason|why/.test(s) && /sai|wrong|incorrect|nhieu|(?:^| )(?:[a-d]|[1-4])$/.test(s)) return 'why';
    if (/^(?:vi sao|tai sao|ly do|why)/.test(s)) return 'exp';
    if (/sai|wrong|incorrect|distract|nhieu/.test(s)) return 'opt';
    if ((m = /^(?:dap an|lua chon|phuong an|option|choice|answer|pa|cau)? ?([a-d]|[1-4])$/.exec(s))) return 'opt';
    if (/giai thich|expla|ghi chu|note|reason|loi giai|huong dan/.test(s)) return 'exp';
    if (/dap an|correct|answer|^key$|^dung$|ket qua|tra loi/.test(s)) return 'ans';
    if (/muc|level|band|do kho|difficult|trinh do/.test(s)) return 'lvl';
    if (/chu diem|chu de|topic|skill|ky nang|categor|dang|type|loai|phan/.test(s)) return 'top';
    if (/cau hoi|question|noi dung|de bai|prompt|stem|^cau$|^de$/.test(s)) return 'q'; return null;
  }
  const isCode = v => /^[VGPR][123]$/i.test(v || '');
  function detect(rows) {
    const map = { q: -1, ans: -1, opts: [], why: [], exp: -1, top: -1, lvl: -1, code: -1 }; let best = null;
    rows.slice(0, 12).forEach((r, i) => { const a = r.map(role), n = a.filter(Boolean).length; if (a.includes('q') && n >= 2 && (a.includes('ans') || a.includes('opt')) && (!best || n > best.n)) best = { i, a, n }; });
    if (best) { best.a.forEach((k, c) => { if (k === 'opt') { if (map.opts.length < 4) map.opts.push(c); } else if (k === 'why') { if (map.why.length < 4) map.why.push(c); } else if (k && map[k] < 0) map[k] = c; }); return { head: best.i, map }; }
    // không có tiêu đề: đoán theo nội dung
    const data = rows.filter(r => r.filter(Boolean).length > 1).slice(0, 60), w = Math.max(0, ...data.map(r => r.length)), col = c => data.map(r => r[c] || '').filter(Boolean), most = (c, f) => col(c).length > data.length * .6 && col(c).filter(f).length > col(c).length * .8, len = c => col(c).reduce((a, x) => a + x.length, 0) / (col(c).length || 1), C = Array.from({ length: w }, (_, i) => i);
    map.code = C.find(c => most(c, isCode)) ?? -1; const from = map.code + 1; map.q = C.find(c => c >= from && len(c) >= 14 && col(c).length > data.length * .6) ?? C.slice(from).sort((a, b) => len(b) - len(a))[0] ?? -1;
    const rest = C.filter(c => c > map.q), key = rest.find(c => most(c, x => /^\(?[a-d]\)?\.?$/i.test(x))) ?? -1; map.ans = key;
    const o = rest.filter(c => c !== key); if (key < 0) { map.ans = o.shift() ?? -1; map.opts = o.splice(0, 3); } else map.opts = o.filter(c => c < key || o.length <= 5).slice(0, 4); map.exp = C.filter(c => c > Math.max(map.q, map.ans, ...map.opts))[0] ?? -1; if (key < 0 && map.exp >= 0) map.why = C.filter(c => c > map.exp).slice(0, 3); return { head: -1, map };
  }
  function topic(v) { const s = plain(v); return !s ? '' : /^[vgpr]$/.test(s) ? s.toUpperCase() : /tu vung|vocab|word|collocat/.test(s) ? 'V' : /ngu phap|gramm/.test(s) ? 'G' : /paraphras|viet lai|dong nghia|synonym/.test(s) ? 'P' : /read|doc/.test(s) ? 'R' : ''; }
  function level(v) { const s = plain(v), n = parseFloat((String(v ?? '').replace(',', '.').match(/\d+(\.\d+)?/) || [])[0]); if (!s) return 0; if (/^a[12]|^b1|de|easy|co ban|basic|beginner/.test(s)) return 1; if (/^b2|trung binh|vua|medium|intermediate/.test(s)) return 2; if (/^c[12]|kho|hard|nang cao|advanced/.test(s)) return 3; if (!n) return 0; if (/^(muc |level )?[123]$/.test(s)) return n; return n < 5.5 ? 1 : n < 7 ? 2 : 3; }
  const low = s => cell(s).toLowerCase().replace(/[.\s]+$/, '');
  function extract(rows, head, map, def) {
    const out = [];
    rows.forEach((r, i) => {
      if (i <= head || !r.some(Boolean) || out.length >= ROWS) return; const at = c => c >= 0 ? cell(r[c]) : ''; let q = at(map.q), opts = map.opts.map(at), ans = at(map.ans); const code = at(map.code);
      if (!q && !opts.some(Boolean) && !ans) return;
      if (!opts.some(Boolean)) { const m = /^(.*?)\s*\bA\s*[.)]\s*(.+?)\s*\bB\s*[.)]\s*(.+?)(?:\s*\bC\s*[.)]\s*(.+?))?(?:\s*\bD\s*[.)]\s*(.+?))?$/.exec(q); if (m) { q = m[1]; opts = m.slice(2).map(x => x || ''); } }
      if (opts.filter(Boolean).every((o, k) => new RegExp(`^\\(?${'ABCD'[k]}\\s*[.):]`, 'i').test(o))) opts = opts.map(o => o.replace(/^\(?[A-D]\s*[.):]\s*/i, ''));
      const k = /^(?:đáp án|answer|câu)?\s*\(?([A-D]|[1-4])\)?[.:]?$/i.exec(ans), hit = opts.findIndex(o => o && low(o) === low(ans)); let right = '';
      if (hit >= 0) right = opts[hit]; else if (k && opts.filter(Boolean).length > 1) right = opts[isNaN(k[1]) ? k[1].toUpperCase().charCodeAt(0) - 65 : k[1] - 1] || ''; else { const m = /^\(?([A-D])\s*[.):]\s*(.+)$/i.exec(ans), h = m ? opts.findIndex(o => o && low(o) === low(m[2])) : -1; if (h >= 0) right = opts[h]; else if (ans && opts.filter(Boolean).length < 4) right = ans; }
      const seen = new Set([low(right)]), a = [right], full = opts.filter(Boolean); let twin = 0; full.forEach(o => { if (low(o) === low(right)) { if (o !== right || twin++) return; return; } if (!seen.has(low(o))) { seen.add(low(o)); a.push(o); } });
      const c = isCode(code) ? code.toUpperCase() : '', t = c[0] || topic(at(map.top)), l = +c[1] || level(at(map.lvl)), safe = s => s.replace(/\|/g, '/');
      const err = !q ? 'Thiếu câu hỏi' : !ans ? 'Thiếu đáp án đúng' : !right ? `Đáp án "${ans.slice(0, 30)}" không khớp lựa chọn nào` : a.length < 2 ? 'Cần ít nhất 2 lựa chọn' : '';
      // lời giải của từng đáp án sai: theo đúng thứ tự cột lựa chọn, hoặc lần lượt theo các đáp án sai
      const ws = (map.why || []).map(at), wrong = opts.filter(o => o && low(o) !== low(right)), w = a.slice(1, 4).map(o => safe(ws[ws.length === opts.length ? opts.indexOf(o) : wrong.indexOf(o)] || ''));
      const whole = ws.length === opts.length && ws[opts.indexOf(right)]; // cột lời giải của chính đáp án đúng
      out.push({ row: i + 1, q: safe(q), a: a.map(safe).slice(0, 4), e: safe(at(map.exp) || whole || ''), w, t: t || def.t, l: l || def.l, guess: !t || !l, err });
    });
    return out;
  }
  return { readFile, delim, detect, extract };
})();
