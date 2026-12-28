// KHUNG CHUNG: câu hỏi, âm thanh, canvas, HUD, kết quả
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const store = { get(k, d) { try { const v = localStorage.getItem('ielts5.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('ielts5.' + k, JSON.stringify(v)); } catch {} } };
const TOPIC = { V: 'Từ vựng', G: 'Ngữ pháp', P: 'Paraphrase', R: 'Reading' }, LEVEL = { 1: 'Band 4–5', 2: 'Band 5.5–6.5', 3: 'Band 7+' };
const GAMES = [];
// trình duyệt đời cũ chưa có roundRect
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { const q = [].concat(r); while (q.length < 4) q.push(q[q.length === 3 ? 1 : 0]); const [a, b, c, d] = q.map(v => Math.max(0, Math.min(v || 0, w / 2, h / 2))); this.moveTo(x + a, y); this.arcTo(x + w, y, x + w, y + h, b); this.arcTo(x + w, y + h, x, y + h, c); this.arcTo(x, y + h, x, y, d); this.arcTo(x, y, x + w, y, a); this.closePath(); };
// máy cảm ứng: hiện nút lái trên màn hình; máy tính có màn cảm ứng thì bật khi chạm lần đầu
const root = document.documentElement; if (matchMedia('(pointer:coarse)').matches) root.classList.add('touch'); addEventListener('pointerdown', e => { if (e.pointerType === 'touch') root.classList.add('touch'); }, true);
const LOW = matchMedia('(max-height:560px) and (orientation:landscape)');
const mode = (name, on) => $('#play').classList.toggle(name, on);
const ICON = Object.fromEntries(Object.entries({ left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', up: 'M5 15l7-7 7 7', swap: 'M4 8h13l-4-4M20 16H7l4 4', on: 'M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11', off: 'M4 10v4h4l5 4V6L8 10zM17 9.500l5 5M22 9.500l-5 5', pause: 'M8 5v14M16 5v14', play: 'M8 5l11 7-11 7z', full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', quit: 'M6 6l12 12M18 6L6 18' }).map(([k, d]) => [k, `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`]));
// nút giữ trên màn hình cảm ứng: groups = [[nhãn, [[mã phím, nội dung, tên đọc], ...]], ...]
function touchPad(g, groups) { $('#pad').innerHTML = groups.map(([n, l]) => `<div class="g">${n ? `<i>${n}</i>` : ''}${l.map(([k, s, a]) => `<button data-k="${k}" class="${k === 'Nitro' ? 'nosb' : ''}" aria-label="${a}">${s}</button>`).join('')}</div>`).join(''); $('#pad').querySelectorAll('button').forEach(b => { const k = b.dataset.k, up = () => { g.keys[k] = false; }; b.onpointerdown = e => { e.preventDefault(); if (g.hold) return; g.keys[k] = true; g.tap?.(k); }; b.onpointerup = b.onpointerleave = b.onpointercancel = up; b.oncontextmenu = e => e.preventDefault(); }); }
// chừa chỗ cho hàng nút dưới khung hình khi tính cỡ khung
const under = () => { const f = e => { const s = getComputedStyle(e); return s.display === 'none' || s.position === 'absolute' ? 0 : e.offsetHeight; }; $('#play').style.setProperty('--under', f($('#extra')) + f($('#pad')) + 'px'); };

function parseBank(text) {
  const ok = [], bad = [];
  text.split('\n').forEach((line, i) => {
    if (!line.trim()) return;
    const p = line.split('|').map(s => s.trim()), m = /^([VGPR])([123])$/i.exec(p[0] || '');
    const keep = [2, 3, 4, 5].filter(k => p[k] || k === 2), opts = keep.map(k => p[k] || ''); // 2 đến 4 lựa chọn
    if (!m || p.length < 6 || !p[1] || !opts[0] || opts.length < 2 || new Set(opts).size < opts.length) return bad.push(i + 1);
    ok.push({ t: m[1].toUpperCase(), l: +m[2], q: p[1], a: opts, e: p[6] || '', w: keep.slice(1).map(k => p[k + 4] || '') });
  });
  return { ok, bad };
}
// lời giải sau khi trả lời: đáp án đúng, và đáp án đã chọn nếu chọn sai
function explain(src, chose) {
  const k = src.a.indexOf(chose), why = k > 0 && src.w?.[k - 1], part = (c, h, a, e) => `<div class="ex ${c}"><p><small>${h}:</small> <b>${esc(a)}</b>${e ? `<br>${esc(e)}` : ''}</p></div>`;
  return (k > 0 ? part('no', 'Bạn chọn', chose, why || 'Đáp án này không đúng.') : '') + part('ok', k ? 'Đáp án đúng' : 'Vì sao đúng', src.a[0], src.e);
}
const BASE = parseBank(window.BANK_TEXT).ok;
let custom = parseBank(store.get('custom', '')).ok;
const bank = () => store.get('only', false) && custom.length >= 4 ? custom : BASE.concat(custom);

let audio;
function tone(f, d = .12, type = 'triangle', v = .14, at = 0, to) {
  if (!store.get('sound', true)) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const t = audio.currentTime + at, o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d);
  } catch {}
}
const sfx = {
  good() { tone(660, .1); tone(990, .18, 'triangle', .14, .09); }, bad() { tone(190, .28, 'sawtooth', .07, 0, 90); },
  beep() { tone(1500, .1, 'square', .05); }, shoot() { tone(420, .1, 'square', .05, 0, 170); }, hit() { tone(130, .16, 'sawtooth', .1, 0, 55); },
  jump() { tone(280, .12, 'sine', .1, 0, 520); }, gem() { tone(1050, .09, 'sine', .1); tone(1400, .1, 'sine', .1, .06); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, .24, 'triangle', .14, i * .12)); }, lose() { [392, 330, 262].forEach((f, i) => tone(f, .3, 'triangle', .12, i * .18)); }
};

// ---- vẽ ----
function box(c, x, y, w, h, r, f) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); }
function oval(c, x, y, rx, ry, f, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, 7); c.fillStyle = f; c.fill(); }
function poly(c, pts, f) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = f; c.fill(); }
function shape(c, d, f) { c.fillStyle = f; c.fill(new Path2D(d)); }
function line(c, pts, col, w) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); }
function arc(c, x, y, r, a, b, col, w) { c.beginPath(); c.arc(x, y, r, a, b); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }
function text(c, s, x, y, size, col, align = 'center', w = 700) { c.font = `${w} ${size}px "Be Vietnam Pro",system-ui,sans-serif`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function grad(c, y0, y1, a, b) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
function fit(cv, W, H) { const w = cv.clientWidth || 480, d = Math.min(2, devicePixelRatio || 1); const pw = Math.round(w * d), ph = Math.round(pw * H / W); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; } const c = cv.getContext('2d'); c.setTransform(pw / W, 0, 0, pw / W, 0, 0); return c; }

// ---- phiên chơi ----
let S = null;
class Session {
  constructor(game, opt) {
    Object.assign(this, { game, opt, log: [], used: new Set(), dead: false, paused: false, hold: false, cur: null, streak: 0, keys: {}, W: 960, H: 540 });
    this.cv = $('#cv'); this.hudKey = ''; $('#hud').innerHTML = ''; $('#extra').className = ''; mode('wide', !!game.wide); mode('row', game.wide === 'row'); this.idle(''); $('#pad').innerHTML = ''; $('#result').hidden = true; $('#extra').innerHTML = '';
  }
  get frozen() { return this.paused || this.hold; }
  loop(fn) {
    let last = performance.now();
    const step = now => {
      if (this.dead) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      under(); const c = fit(this.cv, this.W, this.H);
      if (!this.hold) this.tick(dt);
      fn(this.hold ? 0 : dt, c); requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  tick(dt) {
    const q = this.cur; if (!q || q.done || !q.time) return;
    q.left -= dt; $('#timer i').style.width = clamp(q.left / q.time * 100, 0, 100) + '%';
    if (q.left <= 0) this.answer(-1);
  }
  hud(items) { const k = JSON.stringify(items); if (k === this.hudKey) return; this.hudKey = k; $('#hud').innerHTML = items.map(([l, v]) => `<div><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join(''); }
  idle(html) { this.cur = null; mode('asking', false); mode('choosing', false); $('#q').innerHTML = html ? `<div class="idle">${html}</div>` : ''; }
  pick(level) {
    const all = bank(), t = this.opt.topic, l = level || +this.opt.level;
    let pool = all.filter(q => (!t || q.t === t) && (!l || q.l === l));
    if (!pool.length) pool = all.filter(q => !l || q.l === l); if (!pool.length) pool = all;
    let fresh = pool.filter(q => !this.used.has(q));
    if (!fresh.length) { pool.forEach(q => this.used.delete(q)); const last = this.log.at(-1)?.src; fresh = pool.filter(q => q !== last); if (!fresh.length) fresh = pool; }
    const q = fresh[Math.random() * fresh.length | 0]; this.used.add(q); return q;
  }
  ask(o = {}) {
    const src = this.pick(o.level), opts = shuffle(src.a.map((x, i) => ({ x, ok: i === 0 })));
    const T = o.time ?? +this.opt.time;
    return new Promise(res => {
      this.cur = { src, opts, res, o, time: T, left: T, done: false, sel: -1 }; mode('choosing', false); mode('asking', true); const short = opts.every(p => p.x.length < 19);
      $('#q').innerHTML = `<p class="who">${esc(o.label || '')}<small>${TOPIC[src.t]} · ${LEVEL[src.l]}</small></p>
        <div id="timer" ${T ? '' : 'hidden'}><i></i></div><h2>${esc(src.q).replace(/_{3,}/g, '<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>')}</h2>
        <div class="opts${short ? ' short' : ''}">${opts.map((p, i) => `<button data-i="${i}"><kbd>${i + 1}</kbd><span>${esc(p.x)}</span></button>`).join('')}</div><div id="after" aria-live="polite"></div>`;
      $('#q').querySelectorAll('.opts button').forEach(b => b.onclick = () => { b.blur(); this.choose(+b.dataset.i); });
      $('#q').scrollTop = 0; o.ready?.(this.cur);
    });
  }
  btns() { return [...document.querySelectorAll('#q .opts button')]; }
  choose(i) {
    const q = this.cur; if (!q || q.done || this.hold || !this.btns()[i] || this.btns()[i].disabled) return;
    if (!q.o.confirm) return this.answer(i);
    q.sel = i; this.btns().forEach((b, j) => b.classList.toggle('sel', j === i));
    $('#after').innerHTML = '<button class="go" id="lock">Chốt đáp án</button>'; $('#lock').onclick = () => this.answer(i); $('#lock').scrollIntoView({ block: 'nearest' });
  }
  answer(i) {
    const q = this.cur; if (!q || q.done) return; q.done = true;
    const ok = i >= 0 && q.opts[i].ok, right = q.opts.find(p => p.ok).x;
    this.log.push({ src: q.src, ok, chose: i < 0 ? 'Hết giờ' : q.opts[i].x, right });
    this.streak = ok ? this.streak + 1 : 0;
    this.btns().forEach((b, j) => { b.disabled = true; b.classList.remove('sel'); if (q.opts[j].ok) b.classList.add('ok'); else if (j === i) b.classList.add('no'); });
    ok ? sfx.good() : sfx.bad(); this.paused = true;
    let fin = false; const next = () => { if (fin || this.dead) return; fin = true; this.paused = false; this.next = null; q.res(ok); };
    this.next = next;
    $('#after').innerHTML = `<p class="exp ${ok ? 'ok' : 'no'}"><b>${ok ? 'Chính xác' : i < 0 ? 'Hết giờ' : 'Chưa đúng'}</b></p>${explain(q.src, i < 0 ? null : q.opts[i].x)}<button class="go" id="next">Tiếp tục</button>`;
    $('#next').onclick = next;
    const box = $('#q'), up = $('#after').getBoundingClientRect(), r = box.getBoundingClientRect(); if (up.bottom > r.bottom) box.scrollTop += Math.min(up.bottom - r.bottom + 12, up.top - r.top - 6); // thấy lời giải từ dòng đầu
  }
  pt(e) { const r = this.cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * this.W, y: (e.clientY - r.top) / r.height * this.H }; }
  on(t, ev, fn) { t.addEventListener(ev, fn); (this.offs ||= []).push(() => t.removeEventListener(ev, fn)); }
  finish({ win, title, lines, score }) {
    if (this.over) return; this.over = true; this.paused = true; this.idle(''); win ? sfx.win() : sfx.lose();
    const n = this.log.length, k = this.log.filter(l => l.ok).length, miss = this.log.filter(l => !l.ok), id = 'best.' + this.game.id;
    const old = store.get(id, 0), rec = score > old; if (rec) store.set(id, score);
    $('#result').innerHTML = `<div class="sheet"><h2 tabindex="-1">${esc(title)}</h2><p>${lines.map(esc).join('<br>')}</p>
      <div class="nums"><div><b>${k}/${n}</b>câu đúng</div><div><b>${n ? Math.round(k / n * 100) : 0}%</b>độ chính xác</div><div><b>${score.toLocaleString('vi-VN')}</b>${rec ? 'kỷ lục mới' : 'điểm'}</div></div>
      ${miss.length ? `<h3>Ôn lại ${miss.length} câu sai</h3><ol>${miss.map(m => `<li><b>${esc(m.src.q)}</b>${m.chose === 'Hết giờ' ? '<br><small>Hết giờ, chưa chọn đáp án.</small>' : ''}${explain(m.src, m.chose)}</li>`).join('')}</ol>` : n ? '<p>Không sai câu nào.</p>' : ''}
      <div class="row"><button class="go" id="again">Chơi lại</button><button class="alt" id="home2">Về phòng game</button></div></div>`;
    $('#result').hidden = false; $('#result').scrollTop = 0; $('#result h2').focus({ preventScroll: true }); $('#again').onclick = () => play(this.game, this.opt); $('#home2').onclick = home;
  }
  end() { this.dead = true; (this.offs || []).forEach(f => f()); }
}
addEventListener('keydown', e => {
  if (!S || S.dead || S.over || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (/^[1-4]$/.test(e.key) && S.cur && !S.cur.done) return S.choose(e.key - 1);
  const free = e.target === document.body || e.target.closest?.('#q');
  if (e.key === 'Enter' && free && (S.next || S.cur?.sel >= 0)) { e.preventDefault(); if (e.repeat || S.hold) return; return S.next ? S.next() : S.answer(S.cur.sel); }
  if (/^Arrow/.test(e.key) || (e.key === ' ' && free)) e.preventDefault();
  if (e.key === ' ' && !free) return;
  if (!e.repeat) { S.keys[e.code] = true; S.key?.(e.code); }
});
addEventListener('keyup', e => { if (S) S.keys[e.code] = false; });
addEventListener('blur', () => { if (S) S.keys = {}; });
