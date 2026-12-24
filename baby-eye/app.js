'use strict';
{
const $ = id => document.getElementById(id);
// 요소 생성기: 글자는 항상 textContent로 넣는다 (AI·저장 데이터가 HTML로 해석되지 않도록)
const el = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'on') n.addEventListener('click', v);
    else if (k === 'cls') n.className = v;
    else if (k in n) n[k] = v;
    else n.setAttribute(k, v);
  }
  n.append(...kids.filter(x => x != null && x !== false));
  return n;
};
const icon = name => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  u.setAttribute('href', '#i-' + name); s.append(u); return s;
};
// 그림은 앱에 든 상수(PEACH, FACE)만 넣는다
const pal = mood => { const n = el('div', { cls: 'pal ' + mood }); n.innerHTML = PEACH(mood); return n; };
const batchim = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 > 0; };
const josa = (w, a, b) => w + (batchim(w) ? a : b);
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
let toastT; const toast = m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 3200); };

/* ───────── 사물 사전 ───────── */
const TIERS = [[10, '흔해요'], [20, '가끔 보여요'], [40, '드물어요'], [70, '아주 드물어요'], [100, '보물이에요']];
// 인식 번호 → 낱말, 이름 → 낱말
const byId = new Map(), byName = new Map();
for (const line of WORDS_RAW.trim().split('\n')) {
  const [ids, name, eng, cat, tags, warn, say, ask] = line.split('|'), w = { name, eng, cat: CATS[cat], tags, warn: warn === 'w', say, ask };
  // 인식 번호는 실제 사진에 자주 나오는 순서와 거의 같다. 번호 73개마다 한 단계, 다칠 수 있는 물건은 0점
  w.no = Math.min(...ids.split(',').map(Number)); w.key = 'k' + w.no; w.tier = w.warn ? -1 : w.no > 1000 ? +tags.match(/\d/)[0] : Math.floor((w.no - 1) / 73);
  byName.set(name, w); ids.split(',').forEach(i => byId.set(+i, w));
}
for (const r of ROOM_ITEMS) STORIES[r.n] = MODES.map(([k]) => r.stories[k]);

/* ───────── 설정 저장 ───────── */
const KEY = 'babyeye.v8';
const S = { name: '', age: 3, ready: false, sayName: true, limit: 20, day: '', used: 0, extra: 0, found: [], stars: 0, saved: 0, told: false, rank: null, queue: [] };
try {
  const o = JSON.parse(localStorage.getItem(KEY) || '{}');
  if (o.rank && typeof o.rank === 'object' && !Array.isArray(o.rank)) S.rank = o.rank;
  for (const k in S) if (k !== 'rank' && typeof o[k] === typeof S[k]) S[k] = Array.isArray(S[k]) ? (Array.isArray(o[k]) ? o[k] : S[k]) : o[k];
} catch {}
if (![3, 5, 7].includes(S.age)) S.age = 3;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const rollDay = () => { if (S.day !== today()) { S.day = today(); S.used = 0; S.extra = 0; S.found = []; save(); } };
rollDay();
const AGES = [[3, '2~3살'], [5, '4~5살'], [7, '6~7살']];
const mission = () => { const d = new Date(); return MISSIONS[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % MISSIONS.length]; };

/* ───────── 카드 저장 (모두 이 휴대폰 안에만) ───────── */
const cards = new Map(); let praise = null, idb = null;
const urls = new Map();
const photoUrl = c => { if (!c.photo) return ''; if (!urls.has(c.id)) urls.set(c.id, URL.createObjectURL(c.photo)); return urls.get(c.id); };
const dropUrl = id => { if (urls.has(id)) { URL.revokeObjectURL(urls.get(id)); urls.delete(id); } };
const openDb = () => new Promise(res => {
  try {
    const r = indexedDB.open('babyeye', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('cards', { keyPath: 'id' }); r.result.createObjectStore('kv'); };
    r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); res(r.result); };
    r.onerror = r.onblocked = () => res(null);
  } catch { res(null); }
});
const tx = (store, mode, fn) => new Promise(res => {
  if (!idb) return res(null);
  try { const t = idb.transaction(store, mode), q = fn(t.objectStore(store)); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => res(null); }
  catch { res(null); }
});
const idOf = name => { let h = 0x811c9dc5, g = 5381; for (const ch of name) { const c = ch.codePointAt(0); h = Math.imul(h ^ c, 0x01000193) >>> 0; g = (Math.imul(g, 33) + c) >>> 0; } return 'c' + h.toString(36) + g.toString(36); };

const putCard = c => { cards.set(c.id, c); return tx('cards', 'readwrite', s => s.put(c)); };
const delCard = c => { cards.delete(c.id); dropUrl(c.id); return tx('cards', 'readwrite', s => s.delete(c.id)); };
const str = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';

/* ───────── 사물 인식기 ───────── */
// 라벨이 달린 사진 128장으로 재서 정한 값: 이름표는 SHOW, 소리로 말하는 것은 더 확실한 SURE부터
const SHOW = .5, SURE = .65, SIZE = 416, DET = { state: 'off', v: 0, worker: null, id: 0, wait: null, now: null, two: false };
const probe = el('canvas', { width: SIZE, height: SIZE }), pctx = probe.getContext('2d', { willReadFrequently: true });
const wait = (p, ms) => { let t; return Promise.race([p, new Promise(r => t = setTimeout(r, ms))]).finally(() => clearTimeout(t)); };
function loadDet() {
  if (DET.state === 'load' || DET.state === 'ready') return;
  DET.state = 'load'; DET.v = 0; DET.worker?.terminate(); DET.two = false;
  const fail = () => { DET.state = 'fail'; DET.wait?.(null); DET.wait = null; detNote(); };
  try { DET.worker = new Worker('detector.js?v=7', { type: 'module' }); } catch { return fail(); }
  DET.worker.onerror = fail;
  DET.worker.onmessage = ({ data: d }) => {
    if (d.t === 'load') { DET.v = d.v; detNote(); }
    else if (d.t === 'ready') { DET.state = 'ready'; DET.threads = d.threads; detNote(); }
    else if (d.t === 'check') DET.two = true;
    else if (d.t === 'fail') fail();
    else if (d.t === 'out' && d.id === DET.id) { DET.wait?.(d.list); DET.wait = null; }
  };
}
function detNote() {
  const pct = Math.round(DET.v * 100), t = DET.state === 'load' ? `사물 이름을 배우는 중이야 ${pct}%` : DET.state === 'fail' ? '사물 이름을 다 배우지 못했어요. 인터넷을 확인하고 눌러 주세요.' : '';
  $('learn').textContent = t; $('learn').hidden = !t; $('learn').disabled = DET.state !== 'fail';
  if (mode === 'live' && DET.state !== 'ready') { hint(t); ring(pct); }
}
// 그림 한 장 → 사물 목록. 세로로 긴 화면은 옆을 채워서 찌그러지지 않게 넣는다
async function detect(src) {
  while (DET.now) await DET.now; // 앞의 장면이 끝난 뒤에 차례로
  if (DET.state !== 'ready') return null;
  const w = src.width, h = src.height, vw = Math.max(w, h * .72), off = (vw - w) / 2, k = SIZE / vw;
  pctx.fillStyle = '#727272'; pctx.fillRect(0, 0, SIZE, SIZE); pctx.drawImage(src, 0, 0, w, h, off * k, 0, w * k, SIZE);
  const px = pctx.getImageData(0, 0, SIZE, SIZE).data; let sum = 0, n = 0;
  for (let y = 8; y < SIZE; y += 16) for (let x = 200; x < 216; x += 4) { const i = (y * SIZE + x) * 4; sum += px[i] + px[i + 1] + px[i + 2]; n += 3; }
  const id = ++DET.id, p = DET.now = new Promise(r => DET.wait = r); DET.worker.postMessage({ id, px: px.buffer }, [px.buffer]);
  const list = await p; if (DET.now === p) DET.now = null; if (!list) return null;
  const c = v => Math.min(1, Math.max(0, v));
  const all = list.map(d => ({ p: d.p, w: byId.get(d.c), b: [c((d.b[0] * vw - off) / w), c(d.b[1]), c((d.b[2] * vw - off) / w), c(d.b[3])] })).filter(d => d.w && d.b[2] - d.b[0] > .03 && d.b[3] - d.b[1] > .02);
  return Object.assign(all, { dark: sum / n < 24 });
}
// 두 번째 확인: 이름표가 붙은 곳만 잘라 다른 모델에게 다시 묻는다. 결과는 가장 그럴듯한 낱말과 확률
const small = el('canvas', { width: 192, height: 192 }), mctx = small.getContext('2d', { willReadFrequently: true });
const alike = (a, b) => a === b || ALIKE.some(g => g.includes(a) && g.includes(b));
async function recheck(src, b) {
  while (DET.now) await DET.now;
  if (!DET.two) return null;
  const W = src.width, H = src.height, dx = (b[2] - b[0]) * .12, dy = (b[3] - b[1]) * .12, x = Math.max(0, b[0] - dx) * W, y = Math.max(0, b[1] - dy) * H, w = Math.min(1, b[2] + dx) * W - x, h = Math.min(1, b[3] + dy) * H - y;
  mctx.drawImage(src, x, y, Math.max(2, w), Math.max(2, h), 0, 0, 192, 192); const px = mctx.getImageData(0, 0, 192, 192).data;
  const id = ++DET.id, p = DET.now = new Promise(r => DET.wait = r); DET.worker.postMessage({ id, two: true, px: px.buffer }, [px.buffer]);
  const list = await p; if (DET.now === p) DET.now = null; if (!list) return null;
  const sum = new Float32Array(CHECK_WORDS.length); for (let i = 0; i < 1000; i++) if (CHECK_MAP[i] >= 0) sum[CHECK_MAP[i]] += list[i];
  let k = 0; for (let i = 1; i < sum.length; i++) if (sum[i] > sum[k]) k = i; return { n: CHECK_WORDS[k], c: sum[k] };
}
const MID = r => { const m = Math.min(1, r) * .9 / 2, n = Math.min(1, 1 / r) * .9 / 2; return [.5 - n, .5 - m, .5 + n, .5 + m]; }; // 화면 가운데 네모 (r = 가로/세로)
const iou = (a, b) => { const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); if (w <= 0 || h <= 0) return 0; const i = w * h; return i / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - i); };
const toObj = (d, all) => ({ n: d.w.name, w: d.w, dw: d.w, b: d.b.slice(), a: [...new Set(all.filter(x => x.w !== d.w && iou(x.b, d.b) > .5).map(x => x.w.name))].slice(0, 3) });

/* ───────── 목소리 ───────── */
const V = {
  tok: 0, state: 'off', via: '', audio: null, url: '', onset: null,
  set(s) { this.state = s; this.onset?.(s); },
  stop() {
    this.tok++; const via = this.via; this.via = '';
    if (via === 'web') speechSynthesis.cancel();
    if (this.audio) { this.audio.pause(); this.audio.src = ''; this.audio = null; }
    if (this.url) { URL.revokeObjectURL(this.url); this.url = ''; }
    this.set('off');
  },
  say(text, lang = 'ko') {
    this.stop(); if (!text || !('speechSynthesis' in window)) return Promise.resolve();
    const tok = this.tok;
    return new Promise(done => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === 'ko' ? 'ko-KR' : 'en-US'; u.rate = S.age === 3 ? .88 : .96; u.pitch = 1.08;
      const v = speechSynthesis.getVoices().filter(x => x.lang.replace('_', '-').startsWith(lang)); if (v.length) u.voice = v.find(x => /Natural|Neural|Premium|Enhanced|Google|Yuna|Samantha/i.test(x.name)) || v[0];
      u.onend = u.onerror = () => { if (tok === this.tok) { this.via = ''; this.set('off'); } done(); };
      this.via = 'web'; this.set('on'); this.keep = u; speechSynthesis.speak(u);
    });
  },
  play(blob) {
    this.stop(); const tok = this.tok;
    return new Promise(done => {
      this.url = URL.createObjectURL(blob); const a = this.audio = new Audio(this.url); this.via = 'audio'; this.set('on');
      a.onended = a.onerror = () => { if (tok === this.tok) this.stop(); done(); };
      a.onpause = () => { if (tok !== this.tok) done(); };
      a.play().catch(() => { if (tok === this.tok) this.stop(); done(); });
    });
  },
  toggle() {
    if (this.state === 'on') { if (this.via === 'web') speechSynthesis.pause(); if (this.via === 'audio') this.audio.pause(); this.set('paused'); }
    else if (this.state === 'paused') { if (this.via === 'web') speechSynthesis.resume(); if (this.via === 'audio') this.audio.play().catch(() => {}); this.set('on'); }
  }
};
let ac; const chime = notes => {
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    notes.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .11; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .32); o.onended = () => { o.disconnect(); g.disconnect(); }; });
  } catch {}
};
const YAY = [523, 659, 784, 1047], POP = [660, 880];

// 녹음: 최대 12초. 끝나면 마이크를 바로 끈다
let rec = null;
async function record(btn, done) {
  if (rec) { rec.stop(); return; }
  if (btn.dataset.wait) return;
  V.stop(); let stream; btn.dataset.wait = 1;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch { toast('마이크를 허용해야 녹음할 수 있어요. 브라우저의 사이트 설정에서 마이크를 허용해 주세요.'); return; }
  finally { delete btn.dataset.wait; }
  const off = () => stream.getTracks().forEach(t => t.stop());
  if (!btn.isConnected || typeof MediaRecorder === 'undefined') { off(); return; }
  const parts = [], old = btn.lastChild.textContent; let t, r;
  try { r = new MediaRecorder(stream); } catch { off(); toast('이 브라우저는 녹음을 지원하지 않아요.'); return; }
  rec = r; r.ondataavailable = e => e.data.size && parts.push(e.data);
  r.onstop = () => { clearTimeout(t); off(); rec = null; btn.classList.remove('rec'); btn.lastChild.textContent = old; if (parts.length) done(new Blob(parts, { type: r.mimeType })); };
  btn.classList.add('rec'); btn.lastChild.textContent = '녹음 중, 누르면 끝나요'; r.start(); t = setTimeout(() => rec === r && r.stop(), 12000);
}

/* ───────── 화면 이동 ───────── */
let tab = '';
const SCREENS = ['hello', 'find', 'dex', 'play', 'rank', 'parent'];
function go(name) {
  if (tab === 'find' && name !== 'find') leave();
  if (rec) rec.stop();
  V.stop(); tab = name; SCREENS.forEach(s => $('s-' + s).hidden = s !== name);
  $('nav').hidden = name === 'hello' || name === 'parent';
  document.querySelectorAll('#nav button').forEach(b => b.dataset.tab === name ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('s-' + name).scrollTop = 0;
  ({ hello, find: home, dex, play, rank: rankPage, parent })[name]();
}

/* ───────── 첫 설정 ───────── */
const ageButtons = (box, after) => box.replaceChildren(...AGES.map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(S.age === v), on: () => { S.age = v; save(); ageButtons(box, after); after?.(); } }, t)));
function hello() { $('kidName').value = S.name; ageButtons($('helloAge')); }
$('kidName').oninput = e => { S.name = e.target.value.trim().slice(0, 10); save(); };
$('helloForm').onsubmit = e => { e.preventDefault(); S.ready = true; save(); go('find'); startCam(); };
$('helloTry').onclick = () => { S.ready = true; save(); go('find'); startRoom(); };

/* ───────── 찾기 홈 ───────── */
const stars = (n, max) => el('span', { cls: 'stars', role: 'img', 'aria-label': `${max}개 중 ${n}개` }, ...Array.from({ length: max }, (_, i) => { const s = icon('star'); if (i < n) s.classList.add('on'); return s; }));
function home() {
  rollDay(); const m = mission(), n = Math.min(3, S.found.length);
  $('greet').textContent = (S.name ? josa(S.name, '아', '야') + ', ' : '') + (n >= 3 ? '오늘 찾기를 다 했어!' : '오늘은 뭘 찾아볼까?');
  $('keep').hidden = cards.size < 5 || Date.now() - S.saved < 12096e5;
  $('mission').replaceChildren(el('div', {}, '오늘의 찾기', el('b', {}, m.t + ' 3개')), stars(n, 3)); detNote();
}

/* ───────── 카메라 ───────── */
const video = $('video'), shot = $('shot'), sctx = shot.getContext('2d', { alpha: false });
let mode = 'idle', stream = null, loopId = 0, objs = [], sel = null, source = '', camReq = 0, said = new Map(), sayAt = 0;
const hint = t => { if ($('hint').textContent !== t) $('hint').textContent = t; };
const ring = p => { $('eye').style.setProperty('--p', p); $('eye').style.setProperty('--i', .8 + p / 330); };

// idle 홈 · live 실시간 · hold 멈춘 장면에서 확인 중 · result 사진이나 연습 방
function stage(m) {
  mode = m; $('home').hidden = m !== 'idle'; $('stage').hidden = m === 'idle'; $('nav').hidden = m !== 'idle';
  video.hidden = m !== 'live' && m !== 'hold'; shot.style.visibility = m === 'live' ? 'hidden' : ''; $('pins').classList.toggle('flow', m === 'live');
  $('eye').hidden = m !== 'live'; $('again').hidden = m !== 'result'; $('confirm').hidden = true; $('plate').style.transform = '';
}
const clearPins = () => { objs = []; sel = null; $('pins').replaceChildren(); };
function stopCam() { camReq++; loopId++; stream?.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; }
function leave() { stopCam(); clearPins(); shot.width = shot.height = 1; if (mode !== 'idle') { stage('idle'); V.stop(); } }

const UA = navigator.userAgent, IOS = /iPhone|iPad|iPod/.test(UA) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(UA)), KAKAO = /KAKAOTALK/i.test(UA), INAPP = KAKAO || /NAVER\(|Instagram|FBAN|FBAV|Line\/|DaumApps/i.test(UA);
function camHelp(name) {
  const box = $('homeNote'), copy = el('button', { cls: 'mid', on: async () => { try { await navigator.clipboard.writeText(location.href); toast('주소를 복사했어요. 크롬이나 사파리에 붙여 넣어 주세요.'); } catch { toast(location.href); } } }, '주소 복사하기');
  if (KAKAO) return box.replaceChildren('카카오톡 안에서는 카메라가 막힐 수 있어요.', el('button', { cls: 'mid', on: () => { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href); } }, IOS ? '사파리로 열기' : '크롬으로 열기'));
  if (INAPP || name === 'none') return box.replaceChildren('이 앱 안에서는 카메라를 쓸 수 없어요. ' + (IOS ? '사파리' : '크롬') + '에서 열어 주세요.', copy);
  if (name === 'NotFoundError') return box.replaceChildren('카메라를 찾지 못했어요. "사진으로 찾기"를 눌러 주세요.');
  if (name === 'NotReadableError') return box.replaceChildren('다른 앱이 카메라를 쓰고 있어요. 그 앱을 닫고 다시 눌러 주세요.');
  box.replaceChildren(IOS ? '카메라가 꺼져 있어요. 주소창 옆 버튼 → 웹사이트 설정 → 카메라를 "허용"으로 바꾸고 다시 눌러 주세요.' : '카메라가 꺼져 있어요. 주소창 왼쪽 아이콘 → 권한 → 카메라를 "허용"으로 바꾸고 다시 눌러 주세요.');
}
async function startCam() {
  $('homeNote').replaceChildren(); loadDet();
  if (!navigator.mediaDevices?.getUserMedia) return camHelp('none');
  const req = ++camReq;
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    if (req !== camReq || tab !== 'find') { s.getTracks().forEach(t => t.stop()); return; }
    stream = s; video.srcObject = s; await video.play().catch(() => {});
    s.getVideoTracks()[0]?.addEventListener('ended', () => { if (stream === s) { leave(); home(); } });
    said.clear(); live(); if (!S.told) { S.told = true; save(); sayAt = Date.now() + 2500; V.say('궁금한 걸 비춰 봐. 이름표가 나오면 눌러 봐!'); }
  } catch (e) { if (req === camReq && tab === 'find') { stage('idle'); camHelp(e?.name); } }
}
function live() { source = 'cam'; clearPins(); stage('live'); ring(0); hint('궁금한 걸 비춰 봐'); detNote(); look(++loopId); }

// 16x16 작은 그림으로 장면이 확 바뀌었는지 본다
const thumb = el('canvas', { width: 16, height: 16 }), tctx = thumb.getContext('2d', { willReadFrequently: true });
const look16 = () => { tctx.drawImage(video, 0, 0, 16, 16); return tctx.getImageData(0, 0, 16, 16).data; };
const jump = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return s / 768 > 34; };

// 실시간 인식: 한 장이 끝나면 다음 장. 느린 휴대폰에서는 저절로 천천히 돌고, 1초에 7장을 넘지 않아 덜 뜨거워진다
async function look(my) {
  let none = 0, last = null, eye = null;
  // 인식과 따로 0.2초마다 장면만 살펴서, 확 바뀌면 이름표를 바로 지운다
  const guard = setInterval(() => { if (my !== loopId) return clearInterval(guard); if (video.readyState < 2 || document.hidden) return; const t = look16(); if (eye && jump(eye, t)) { objs.forEach(unpin); objs = []; seenMid = null; } eye = t; }, 200);
  while (my === loopId && mode === 'live') {
    const t0 = performance.now();
    if (DET.state === 'ready' && video.readyState >= 2 && !document.hidden) {
      const W = video.videoWidth, H = video.videoHeight, r = $('stage').clientWidth / $('stage').clientHeight, w = Math.min(W, H * r), h = Math.min(H, W / r);
      freeze(video, (W - w) / 2, (H - h) / 2, w, h);
      const was = look16(); if (last && jump(last, was)) { objs.forEach(unpin); objs = []; seenMid = null; } last = was;
      const list = await detect(shot); if (my !== loopId || mode !== 'live') return;
      if (list && jump(was, look16())) { objs.forEach(unpin); objs = []; ring(30); hint('천천히 움직여 봐'); }
      else if (list) {
        await verify(my); if (my !== loopId || mode !== 'live') return;
        if (jump(was, look16())) { objs.forEach(unpin); objs = []; continue; }
        track(list); const any = objs.some(o => o.on); none = any ? 0 : none + 1; ring(any ? 100 : 30);
        hint(list.dark ? '너무 어두워. 밝은 곳으로 가 볼까?' : any ? '이름표를 눌러 봐!' : none > 12 ? '더 가까이 비춰 볼까?' : '궁금한 걸 비춰 봐');
      }
    }
    await new Promise(r => setTimeout(r, Math.max(20, 140 - (performance.now() - t0))));
  }
}
// 한 장마다 하나씩 확인한다: 아직 확인하지 않은 이름표가 먼저, 없으면 화면 가운데를 본다
let turn = 0, seenMid = null;
async function verify(my) {
  if (!DET.two) return; turn++;
  const o = objs.filter(o => !o.mid && o.hit > 1 && !o.miss && (o.tries || 0) < 3).sort((a, b) => (a.tries || 0) - (b.tries || 0) || b.p - a.p)[0];
  if (o && (turn % 3 || !objs.length)) {
    const r = await recheck(shot, o.b); if (!r || my !== loopId) return; o.tries = (o.tries || 0) + 1;
    if (r.c >= .6 && !alike(o.dw.name, r.n)) rewrite(o, r); else if (r.c > .3 && alike(o.dw.name, r.n)) { o.good = true; o.tries = 3; if (o.w !== o.dw) { o.w = o.dw; o.n = o.dw.name; } }
    return;
  }
  const b = MID(shot.width / shot.height), r = await recheck(shot, b); if (!r || my !== loopId) return;
  const m = objs.find(o => o.mid), hit = r.c >= .7;
  if (m) { if (hit && m.n === r.n) { m.hit++; m.miss = 0; m.p = r.c; } else m.miss += 2; }
  else if (hit && seenMid === r.n && !objs.some(o => o.on && alike(o.n, r.n))) objs.push({ n: r.n, w: byName.get(r.n), dw: null, mid: true, b, a: [], p: r.c, hit: 2, miss: 0, good: true });
  seenMid = hit ? r.n : null;
}
function rewrite(o, r) { if (o.n !== r.n) o.a = [o.n, ...o.a].slice(0, 3); o.n = r.n; o.w = byName.get(r.n); o.good = true; o.c = r.c; }

// 흔들림 없이 따라가기: 두 번 이어서 보이면 이름표를 붙이고, 세 번 안 보이면 뗀다
function track(list) {
  const top = S.age === 3 ? 4 : 6, left = new Set(list);
  for (const o of objs) {
    if (o.mid) { if (objs.some(x => !x.mid && x.on && alike(x.n, o.n))) o.miss = 9; continue; }
    let best = null, v = .15; for (const d of left) if (d.w === o.dw && d.p > .25) { const s = iou(d.b, o.b); if (s > v) { v = s; best = d; } }
    if (best) { left.delete(best); o.miss = 0; o.hit++; o.p = o.p * .6 + best.p * .4; if (o.w === o.dw) o.a = toObj(best, list).a; const k = v > .8 ? .35 : .75; o.b = o.b.map((x, i) => x + (best.b[i] - x) * k); } else o.miss++;
  }
  for (const d of left) if (d.p > (DET.two ? .3 : SHOW) && !objs.some(o => o.dw === d.w || iou(o.b, d.b) > .7) ) objs.push(Object.assign(toObj(d, list), { p: d.p, hit: 1, miss: 0 }));
  const gone = objs.filter(o => o.miss > 2); objs = objs.filter(o => o.miss <= 2).sort((a, b) => b.hit - a.hit || b.p - a.p);
  objs.slice(12).forEach(o => gone.push(o)); objs.length = Math.min(objs.length, 12);
  const names = new Set(), show = objs.filter(o => o.hit > 1 && (o.good || o.p > SHOW) && !names.has(o.n) && names.add(o.n)).slice(0, top); objs.forEach(o => o.on = show.includes(o)); gone.forEach(unpin); drawPins();
  // 글을 못 읽는 아이를 위해 새로 나타난 이름을 말해 준다
  const now = Date.now(); if (!S.sayName || V.state !== 'off' || now - sayAt < 2200) return;
  const fresh = show.filter(o => o.hit > 3 && firm(o) && now - (said.get(o.n) || 0) > 45e3).sort((a, b) => (b.b[2] - b.b[0]) * (b.b[3] - b.b[1]) - (a.b[2] - a.b[0]) * (a.b[3] - a.b[1]))[0];
  if (fresh) { said.set(fresh.n, now); sayAt = now; V.say(fresh.n + '!'); }
}
function freeze(src, x, y, w, h) {
  const k = Math.min(1, 960 / Math.max(w, h)), W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k));
  if (shot.width !== W || shot.height !== H) { shot.width = W; shot.height = H; fit(); }
  sctx.drawImage(src, x, y, w, h, 0, 0, W, H);
}
function fit() {
  const W = $('app').clientWidth, H = $('app').clientHeight, k = Math.min(W / shot.width, H / shot.height), w = shot.width * k, h = shot.height * k;
  Object.assign($('plate').style, { width: w + 'px', height: h + 'px', left: (W - w) / 2 + 'px', top: (H - h) / 2 + 'px' });
}
const ro = new ResizeObserver(() => { if (mode !== 'idle') { fit(); drawPins(); } }); ro.observe($('app'));

// 화면 아래 눈 버튼: 가장 크게 보이는 것을 고르고, 이름을 모르면 직접 써 준다
$('eye').onclick = () => {
  if (mode !== 'live' || shot.width < 2) return;
  const o = objs.filter(o => o.on).sort((a, b) => (b.b[2] - b.b[0]) * (b.b[3] - b.b[1]) - (a.b[2] - a.b[0]) * (a.b[3] - a.b[1]))[0];
  if (o) return choose(o);
  const x = { n: '', w: null, b: [.12, .28, .88, .72], a: [], on: true }; clearPins(); objs = [x]; hold(); sel = x; drawPins(); rename(x, '이건 뭘까?');
};
function hold() { loopId++; stage('hold'); }

$('file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' }); if (tab !== 'find') { bmp.close(); return; }
    source = 'photo'; clearPins(); stage('result'); freeze(bmp, 0, 0, bmp.width, bmp.height); fit(); bmp.close(); hint('뭐가 있나 보는 중이야'); loadDet();
    for (let i = 0; i < 600 && DET.state === 'load'; i++) { hint($('learn').textContent); await new Promise(r => setTimeout(r, 200)); if (mode !== 'result' || source !== 'photo') return; }
    const list = await detect(shot); if (mode !== 'result' || source !== 'photo') return;
    const seen = [], r0 = await photoCheck(list || [], seen); if (mode !== 'result' || source !== 'photo') return;
    if (!r0) for (const d of list || []) if (d.p > SHOW && seen.length < 8 && !seen.some(o => o.w === d.w || iou(o.b, d.b) > .7)) seen.push(Object.assign(toObj(d, list), { on: true }));
    objs = seen; drawPins(); hint(objs.length ? '이름표를 눌러 봐!' : list ? '아는 게 안 보여. 다른 사진을 골라 볼까?' : '지금은 볼 수 없어. 잠시 뒤에 다시 해 볼까?');
  } catch { stage('idle'); $('homeNote').replaceChildren('이 사진은 열 수 없어요. 다른 사진을 골라 주세요.'); }
};

// 사진: 후보를 모두 다시 확인하고, 화면 전체에서도 한 번 더 찾는다
async function photoCheck(list, seen) {
  for (let i = 0; i < 40 && !DET.two && DET.state === 'ready'; i++) await new Promise(r => setTimeout(r, 200));
  if (!DET.two) return false;
  const add = o => { if (seen.length < 8 && !seen.some(x => x.n === o.n || iou(x.b, o.b) > .7)) seen.push(Object.assign(o, { on: true })); }, cand = [];
  for (const d of list) if (d.p > .3 && cand.length < 10 && !cand.some(c => c.w === d.w || iou(c.b, d.b) > .8)) cand.push(d);
  for (const d of cand) { const r = await recheck(shot, d.b), o = toObj(d, list); if (r && r.c >= .6 && !alike(o.n, r.n)) { rewrite(o, r); add(o); } else if (d.p > SHOW || (r && r.c > .3 && alike(o.n, r.n))) add(o); }
  const all = await recheck(shot, [0, 0, 1, 1]); if (all && all.c >= .7 && !seen.some(o => alike(o.n, all.n))) add({ n: all.n, w: byName.get(all.n), b: [.08, .08, .92, .92], a: [], good: true }); return true;
}

let roomImg = null;
const roomImage = () => roomImg ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { roomImg = null; no(); }; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 400 500">${ROOM_SVG}</svg>`); });
async function startRoom() {
  try {
    const i = await roomImage(); if (tab !== 'find') return; stopCam(); source = 'room'; clearPins(); stage('result'); freeze(i, 0, 0, 800, 1000); fit(); hint('이름표를 눌러 봐!');
    for (const o of ROOM_ITEMS) { await new Promise(r => setTimeout(r, 130)); if (mode !== 'result' || source !== 'room') return; objs.push({ n: o.n, w: byName.get(o.n), b: o.b.map((v, i) => v / (i % 2 ? 500 : 400)), a: o.a, on: true }); drawPins(); }
  } catch { toast('그림을 불러오지 못했어요.'); }
}

const ANIMAL = w => !!w && w.cat === '자연' && !['꽃', '화분'].includes(w.name); // 동물은 헷갈리기 쉬워 두 모델의 의견이 같아야 한다
const firm = o => (o.c || 0) >= .7 || (o.mid && o.p >= .7) || (o.p >= SURE && (o.good || (!ANIMAL(o.w) && (!DET.two || o.tries > 0)))); // 소리로 말하고 점수를 줄 만큼 확실한가
function unpin(o) { o.box?.remove(); o.pin?.remove(); }
function drawPins() {
  const P = $('plate').clientWidth, Q = $('plate').clientHeight, off = $('plate').offsetTop, lim = $('app').clientHeight - 190 - off, used = [], host = $('pins');
  for (const o of objs) {
    if (!o.on || (mode === 'hold' && sel !== o)) { if (o.box?.parentNode) unpin(o); continue; }
    const [x1, y1, x2, y2] = o.b;
    if (!o.box) { o.box = el('div'); o.pin = el('button', { on: () => choose(o) }); }
    o.pin.textContent = o.n || '?'; o.box.className = 'box' + (sel === o ? ' sel' : '') + (o.got ? ' got' : ''); o.pin.className = 'pin' + (o.got ? ' got' : '');
    Object.assign(o.box.style, { left: x1 * 100 + '%', top: y1 * 100 + '%', width: (x2 - x1) * 100 + '%', height: (y2 - y1) * 100 + '%' });
    const w = Math.max(1, o.n.length) * 20 + 34, l = Math.min(P - w - 6, Math.max(6, (x1 + x2) / 2 * P - w / 2)); let t = Math.max(78 - off, 4, Math.min(lim, y1 * Q - 40));
    for (let k = 0; k < 12 && used.some(u => l < u[0] + u[2] + 4 && l + w + 4 > u[0] && Math.abs(t - u[1]) < 48); k++) t += 24;
    used.push([l, t, w]); o.pin.style.left = l + 'px'; o.pin.style.top = t + 'px';
    if (!o.box.parentNode) host.append(o.box, o.pin);
  }
}
function choose(o) {
  if (mode === 'live') {
    o.sure = firm(o) && o.hit > 3;
    hold(); // 멈춘 장면에서 자리를 한 번 더 맞춘다
    const my = loopId; detect(shot).then(list => { const d = (list || []).find(d => d.w === o.dw && iou(d.b, o.b) > .1); if (d && my === loopId && sel === o) { o.b = d.b; drawPins(); if (!$('confirm').hidden) lift(o); } });
  }
  sel = o; drawPins(); chime(POP);
  if (o.got && cards.has(o.got)) { openCard(cards.get(o.got)); return; }
  $('again').hidden = true; const box = $('confirm'); box.hidden = false;
  box.replaceChildren(el('div', { cls: 'q' }, josa(o.n, '이야', '야') + ', 맞아?'), el('div', { cls: 'two' }, el('button', { cls: 'mid', on: () => rename(o, '그럼 뭘까?') }, icon('x'), '아니야'), el('button', { cls: 'big', on: () => capture(o) }, icon('ok'), '맞아!')));
  lift(o); V.say(josa(o.n, '이야', '야') + '. 맞아?');
}
// 확인창에 사물이 가리면 사진을 위로 밀어 준다
function lift(o) { const p = $('plate'), low = p.offsetTop + o.b[3] * p.clientHeight, lim = $('app').clientHeight - 210; p.style.transform = low > lim ? `translateY(${-Math.min(low - lim, Math.max(0, p.offsetTop + o.b[1] * p.clientHeight - 120))}px)` : ''; }
function unchoose() { sel = null; $('confirm').hidden = true; $('plate').style.transform = ''; if (source === 'cam') { if (stream) live(); else { leave(); home(); } } else { $('again').hidden = false; drawPins(); } }
function rename(o, q) {
  V.say(q); const set = n => { o.n = n; o.w = byName.get(n) || null; o.sure = false; capture(o); };
  const input = el('input', { maxLength: 12, placeholder: '이름 쓰기', autocomplete: 'off', 'aria-label': '사물 이름' });
  const form = el('form', { cls: 'write' }, input, el('button', { cls: 'mid', type: 'submit' }, '저장')); form.addEventListener('submit', e => { e.preventDefault(); const n = str(input.value, 12); if (n) set(n); else input.focus(); });
  $('confirm').hidden = false; $('again').hidden = true;
  $('confirm').replaceChildren(el('div', { cls: 'q' }, q), o.a.length ? el('div', { cls: 'wrap' }, ...o.a.map(a => el('button', { cls: 'mid', on: () => set(a) }, a))) : '', form, el('button', { cls: 'text', on: () => { V.stop(); unpin(o); objs = objs.filter(x => x !== o); unchoose(); } }, '모르겠어'));
}
function crop(b) {
  const W = shot.width, H = shot.height, cx = (b[0] + b[2]) / 2 * W, cy = (b[1] + b[3]) / 2 * H, s = Math.min(W, H, Math.max((b[2] - b[0]) * W, (b[3] - b[1]) * H) * 1.2);
  const x = Math.max(0, Math.min(W - s, cx - s / 2)), y = Math.max(0, Math.min(H - s, cy - s / 2)), c = el('canvas', { width: 320, height: 320 });
  c.getContext('2d').drawImage(shot, x, y, s, s, 0, 0, 320, 320); return new Promise(r => c.toBlob(r, 'image/jpeg', .82));
}
async function capture(o) {
  if (o.busy) return; o.busy = true;
  const photo = await crop(o.b), w = o.w || { eng: '', cat: '그 밖', tags: '', warn: false, say: josa(o.n, '이야', '야') + '. 새로운 친구를 찾았네!', ask: '이건 어디에 쓰는 걸까?' }, id = idOf(o.n), old = cards.get(id);
  const c = old ? { ...old, n: (old.n || 1) + 1, photo: old.photo || photo } : { id, name: o.n, eng: w.eng, cat: w.cat, say: w.say, ask: w.ask, warn: w.warn, at: Date.now(), n: 1, photo };
  await putCard(c); if (!old && cards.size === 1) navigator.storage?.persist?.().catch(() => {});
  o.got = id; o.busy = false; said.set(o.n, Date.now());
  rollDay(); let done = false;
  if (w.tags.includes(mission().k) && !S.found.includes(id) && S.found.length < 3) { S.found.push(id); done = S.found.length === 3; if (done) S.stars++; save(); }
  chime(YAY); $('confirm').hidden = true; const scored = source === 'cam' && o.sure && o.w && w.tier >= 0 && enqueue(w.key);
  openCard(c, { fresh: true, isNew: !old, done, scored });
}

/* ───────── 사물 카드 ───────── */
let cur = null, cView = 'say', cScored = false;
const pic = c => c.photo ? el('img', { cls: 'pic', src: photoUrl(c), alt: '', decoding: 'async' }) : el('span', { cls: 'pic', 'aria-hidden': 'true' }, c.name.slice(0, 1));
const cardText = () => cView === 'say' ? cur.say : STORIES[cur.name]?.[MODES.findIndex(m => m[0] === cView)] || '';
function openCard(c, o = {}) {
  cur = c; cView = 'say'; cScored = !!o.scored; drawCard(); if (!$('card').open) $('card').showModal(); $('card').scrollTop = 0;
  (async () => {
    if (o.fresh) {
      if (o.done) toast('오늘의 찾기 완성! 별을 받았어');
      const line = o.isNew ? '찾았다!' : '또 만났네!';
      if (praise) await V.play(praise); else if (!c.voice && c.say) { if (cur === c) V.say(line + ' ' + c.say); return; } else await V.say(line);
    }
    if (cur === c && $('card').open && cView === 'say') speakCard();
  })();
}
// 희귀도 표시: 점수와 그 근거
function rarity(c) {
  const w = byName.get(c.name); if (!w || w.tier < 0) return null;
  const [p, t] = TIERS[w.tier]; return el('button', { cls: 'rare t' + w.tier, on: () => toast(w.no > 1000 ? '흔한 사물 365가지에 없는 동물이라 점수가 높아요. 동네에서 볼 수 있으면 40점, 동물원이나 바다에 가야 보이면 70점이에요.' : `실제 사진 자료에 자주 나오는 순서로 365가지 중 ${w.no}번째예요. 뒤로 갈수록 보기 드물어서 점수가 높아요.`) }, icon('star'), `${t} ${cScored ? '+' : ''}${p}점`);
}
const speakCard = () => cView === 'say' && cur.voice ? V.play(cur.voice) : V.say(cardText());
function drawCard() {
  const c = cur;
  const voiceBtn = el('button', { cls: 'mid', id: 'cVoice', on: () => V.state === 'off' ? speakCard() : V.toggle() });
  const recBtn = el('button', { cls: 'mid', on: e => { const b = e.currentTarget; if (rec) return record(b); gate(() => record(b, blob => { const n = { ...cards.get(c.id) || c, voice: blob }; putCard(n); if (cur?.id === c.id) { cur = n; drawCard(); V.play(blob); } })); } }, icon('mic'), c.voice ? '다시 녹음' : '우리 목소리로');
  $('card').replaceChildren(el('div', { cls: 'in' },
    el('div', { cls: 'hero' }, pic(c), el('div', {}, el('div', { cls: 'name', id: 'cName' }, c.name), c.eng && el('button', { cls: 'eng', 'aria-label': c.eng + ' 영어로 듣기', on: () => V.say(c.eng, 'en') }, icon('snd'), c.eng), c.warn && el('div', {}, el('span', { cls: 'tag' }, '어른과 함께')), rarity(c)),
      el('button', { cls: 'round', 'aria-label': '닫기', on: () => $('card').close() }, icon('x'))),
    STORIES[c.name] && el('div', { cls: 'seg' }, ...[['say', '설명'], ...MODES].map(([k, t]) => el('button', { 'aria-pressed': String(cView === k), 'data-view': k, on: () => view(k) }, t))),
    el('p', { id: 'cText', 'aria-live': 'polite' }, cardText()),
    cView === 'say' && c.ask && el('div', { cls: 'ask' }, c.ask),
    el('div', { cls: 'two' }, voiceBtn, recBtn),
    tab === 'dex' && c.photo && el('button', { cls: 'text', on: () => gate(() => sendCard(c), '사진이 든 카드를 다른 사람에게 보내요. 사진에 얼굴이나 집 주소가 없는지 확인해 주세요.') }, '이 카드 보내기'),
    tab === 'dex' && el('button', { cls: 'text danger', on: () => gate(() => { delCard(c); $('card').close(); dex(); }, `${c.name} 카드를 지워요. 사진과 녹음도 사라져요.`) }, '이 카드 지우기')));
  V.onset = s => { const b = $('cVoice'); if (b) b.replaceChildren(icon(s === 'on' ? 'pause' : 'snd'), s === 'on' ? '잠깐 멈춤' : s === 'paused' ? '이어 듣기' : '다시 듣기'); }; V.onset(V.state);
}
function view(k) { V.stop(); cView = k; drawCard(); $('card').querySelector(`[data-view=${k}]`)?.focus(); speakCard(); }
$('card').addEventListener('close', () => { if (rec) rec.stop(); cur = null; V.onset = null; V.stop(); $('card').replaceChildren(); if (tab === 'dex') dex(); else if (tab === 'find' && mode !== 'idle') unchoose(); });
$('card').addEventListener('click', e => { if (e.target === $('card')) $('card').close(); });

/* ───────── 도감 ───────── */
let cat = '모두', shown = 60;
const sorted = () => [...cards.values()].sort((a, b) => b.at - a.at);
function dex() {
  const all = sorted(), have = new Set(all.map(c => c.cat)), list = cat === '모두' ? all : all.filter(c => c.cat === cat);
  if (cat !== '모두' && !list.length) { cat = '모두'; return dex(); }
  const goal = [5, 10, 20, 40, 80, 150, 300, 600, 1000].find(g => g > all.length) || all.length + 500;
  $('dexCount').textContent = all.length + '개';
  $('dexGoal').replaceChildren(all.length ? `${goal}개까지 ${goal - all.length}개 남았어` : '', all.length ? el('div', { cls: 'bar' }, el('i', { style: `width:${all.length / goal * 100}%` })) : '');
  $('dexCats').replaceChildren(...(all.length ? ['모두', ...CATS.filter(c => have.has(c))].map(c => el('button', { 'aria-pressed': String(c === cat), on: () => { cat = c; shown = 60; dex(); } }, c)) : []));
  $('dexGrid').replaceChildren(...(all.length ? list.slice(0, shown).map(c => el('button', { cls: 'tile', on: () => openCard(c) }, pic(c), el('span', { cls: 'name' }, c.name))) : [el('div', { cls: 'empty' }, pal('hi'), el('h3', {}, '아직 비어 있어. 첫 번째 친구를 찾으러 가자!'), el('button', { cls: 'big', on: () => { go('find'); startRoom(); } }, '연습 방에서 찾기'))]),
    ...(all.length && cat === '모두' && all.length <= shown ? Array.from({ length: Math.min(goal - all.length, 9) }, () => el('span', { cls: 'slot', 'aria-hidden': 'true' }, '?')) : []),
    ...(list.length > shown ? [el('button', { cls: 'mid', style: 'grid-column:1/-1', on: () => { shown += 60; dex(); } }, '더 보기')] : []));
}

/* ───────── 놀이: 어디 있을까? ───────── */
let quiz = null, roomCards = null;
async function pool() {
  const mine = sorted().filter(c => c.photo); if (mine.length >= 3) return mine;
  if (!roomCards) {
    const i = await roomImage(); roomCards = await Promise.all(ROOM_ITEMS.map(o => { const [a, b, c, d] = o.b, s = Math.max(c - a, d - b) * 1.15, cv = el('canvas', { width: 320, height: 320 }); cv.getContext('2d').drawImage(i, ((a + c) / 2 - s / 2) * 2, ((b + d) / 2 - s / 2) * 2, s * 2, s * 2, 0, 0, 320, 320); return new Promise(r => cv.toBlob(p => r({ id: 'room-' + o.e, name: o.n, photo: p }), 'image/jpeg', .85)); }));
  }
  const names = new Set(mine.map(c => c.name)); return [...mine, ...roomCards.filter(c => !names.has(c.name))];
}
function play() {
  quiz = null;
  $('play').replaceChildren(pal('hi'), el('h2', {}, '어디 있을까?'), el('p', {}, '이름을 듣고 사진을 찾아봐. 도감에 모은 사진이 문제로 나와.'), el('div', { cls: 'actions' }, el('button', { cls: 'big', on: startQuiz }, '놀이 시작')));
}
async function startQuiz() {
  let p; try { p = await pool(); } catch { toast('놀이를 준비하지 못했어요.'); return; }
  if (tab !== 'play') return;
  quiz = { p, order: shuffle(p).slice(0, 5), i: 0, first: 0 }; ask();
}
function ask() {
  const q = quiz, a = q.order[q.i]; if (!a) return finish();
  const opts = shuffle([a, ...shuffle(q.p.filter(c => c !== a)).slice(0, S.age === 3 ? 1 : 3)]), line = josa(a.name, '은', '는') + ' 어디 있을까?'; let miss = false, over = false;
  $('play').replaceChildren(el('header', { cls: 'top' }, el('h2', {}, line), el('button', { cls: 'round', 'aria-label': '다시 듣기', on: () => V.say(line) }, icon('snd'))),
    el('div', { cls: 'picks' }, ...opts.map((c, i) => el('button', { 'aria-label': `${i + 1}번 사진`, on: async e => {
      const b = e.currentTarget; if (over || b.classList.contains('no')) return;
      if (c !== a) { miss = true; b.classList.add('no'); V.say('그건 ' + josa(c.name, '이야', '야') + '. 다시 볼까?'); return; }
      over = true; b.classList.add('ok'); chime(YAY); if (!miss) q.first++;
      await Promise.race([praise ? V.play(praise) : V.say('맞았어! ' + josa(a.name, '이야', '야') + '!'), new Promise(r => setTimeout(r, 6000))]);
      if (quiz === q && tab === 'play') { q.i++; ask(); }
    } }, pic(c)))), stars(q.i, q.order.length));
  V.say(line);
}
function finish() {
  const n = quiz.order.length, line = '다 찾았어! 정말 멋져!'; S.stars++; save(); chime(YAY);
  $('play').replaceChildren(pal('yay'), el('h2', {}, line), stars(n, n), el('p', {}, `한 번에 찾은 그림은 ${quiz.first}개야.`), el('div', { cls: 'actions' }, el('button', { cls: 'big', on: startQuiz }, '한 번 더'), el('button', { cls: 'mid', on: () => go('find') }, '새 친구 찾으러 가기')));
  V.say(line); quiz = null;
}

/* ───────── 랭킹: 보기 드문 것을 찾을수록 높은 점수 ───────── */
// 점수는 서버 규칙(setup/rules-babyeye.json)이 다시 계산해 맞을 때만 받아 준다. 사진, 아이 이름, 위치는 보내지 않는다
const FB = { key: 'AIzaSyCEfMYLyw6eaIIW65Rj3u5wmntSNLwzWg', db: 'https://fantastic-beasts-10d8f-default-rtdb.firebaseio.com/babyeye', id: 'https://identitytoolkit.googleapis.com/v1/accounts:signUp', tok: 'https://securetoken.googleapis.com/v1/token' };
const NICK_A = '용감한 반짝이는 씩씩한 재빠른 포근한 다정한 호기심많은 노래하는 춤추는 졸린 배고픈 신나는 꼼꼼한 느긋한 똑똑한 엉뚱한 웃는 통통한 날쌘 조용한 상냥한 힘센 꿈꾸는 멋쟁이'.split(' ');
const NICK_B = '다람쥐 고래 부엉이 토끼 거북이 펭귄 여우 코알라 사자 수달 고슴도치 나비 판다 오리 하마 기린 두더지 돌고래 강아지 고양이 너구리 참새 무당벌레 문어'.split(' ');
const EPOCH = 313200000, SPAN = { w: 6048e5, s: 24192e5 }; // 월요일 0시(한국) 시작. w 한 주, s 4주 시즌
const per = (t, n = 0) => t + (Math.floor((Date.now() - EPOCH) / SPAN[t]) + n);
const left = t => { const ms = SPAN[t] - (Date.now() - EPOCH) % SPAN[t], d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5); return d ? `${d}일 남았어` : `${Math.max(1, h)}시간 남았어`; };
const nick = x => (NICK_A[x.a] || '멋진') + ' ' + (NICK_B[x.b] || '친구');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let tok = '', tokTill = 0, sending = false, lastSend = 0, board = 'w', pageId = 0;

async function call(url, opt = {}) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 12000);
  try { const r = await fetch(url, { ...opt, signal: ac.signal, referrerPolicy: 'no-referrer', cache: 'no-store' }), j = await r.json().catch(() => null); if (!r.ok) throw { status: r.status, msg: String(j?.error?.message || j?.error || '') }; return j; }
  catch (e) { throw e?.status ? e : { status: 0 }; } finally { clearTimeout(t); }
}
async function auth(fresh) {
  if (tok && Date.now() < tokTill) return tok;
  if (S.rank?.r) {
    const j = await call(`${FB.tok}?key=${FB.key}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(S.rank.r) });
    tok = j.id_token; tokTill = Date.now() + (j.expires_in - 120) * 1000; if (j.refresh_token !== S.rank.r) { S.rank.r = j.refresh_token; save(); } return tok;
  }
  if (!fresh) throw { status: 401 };
  const j = await call(`${FB.id}?key=${FB.key}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"returnSecureToken":true}' });
  tok = j.idToken; tokTill = Date.now() + (j.expiresIn - 120) * 1000; S.rank = { r: j.refreshToken, u: j.localId, a: fresh.a, b: fresh.b }; save(); return tok;
}
const db = async (path, q = '', opt) => call(`${FB.db}/${path}.json?auth=${await auth()}${q}`, opt);

// 찾은 것은 줄을 세워 두고 하나씩 보낸다. 인터넷이 없으면 나중에 다시 보낸다
function enqueue(k) {
  if (!S.rank) return false; const w = per('w');
  if (S.rank.w !== w) { S.rank.w = w; S.rank.done = []; } if (S.rank.done.includes(k)) return false;
  S.rank.done.push(k); S.queue = S.queue.filter(x => x.w === w).slice(-100); S.queue.push({ k, w }); save(); flush(); return true;
}
async function flush() {
  if (sending || !S.rank || !S.queue.length || !navigator.onLine) return; sending = true;
  try {
    while (S.rank && S.queue.length) {
      const q = S.queue[0]; if (q.w !== per('w')) { S.queue.shift(); save(); continue; }
      const gap = 9000 - (Date.now() - lastSend); if (gap > 0) await sleep(gap); if (!S.rank) break;
      let ok = false;
      for (let i = 0; i < 3 && !ok; i++) {
        try { await report(q.k); ok = true; }
        catch (e) { if (!e?.status || e.status >= 500 || e.status === 429) return; if (i < 2) await sleep(1500 + Math.random() * 1500); } // 동시에 찾은 친구가 있으면 수를 다시 읽는다
      }
      if (S.rank && S.queue[0] === q) { S.queue.shift(); save(); }
      if (tab === 'rank' && !$('gate').open) rankPage();
    }
  } finally { sending = false; }
}
async function report(k) {
  const w = per('w'), s = per('s'), u = S.rank.u, g = S.age, P = TIERS[[...byName.values()].find(x => x.key === k).tier][0];
  const [mine, bw, bs, pop] = await Promise.all([db('finds/' + u), db(`board/${w}/${g}/${u}`), db(`board/${s}/${g}/${u}`), db(`pop/${s}/${k}`)]);
  if (mine?.[w]?.[k]) return;
  const fresh = !mine?.[s]?.[k], bonus = fresh ? pop == null ? 50 : pop < 10 ? 20 : 0 : 0, up = {};
  for (const [p, old, on] of [[w, bw, true], [s, bs, fresh]]) if (on) { up[`board/${p}/${g}/${u}`] = { s: (old?.s || 0) + P + bonus, n: (old?.n || 0) + 1, a: S.rank.a, b: S.rank.b, k, at: { '.sv': 'timestamp' } }; up[`finds/${u}/${p}/${k}`] = true; }
  if (fresh) up[`pop/${s}/${k}`] = (pop || 0) + 1;
  await call(`${FB.db}.json?auth=${await auth()}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(up) }); lastSend = Date.now();
  if (bonus && S.rank) { const n = [...byName.values()].find(x => x.key === k).name; toast(bonus === 50 ? `이번 시즌 ${josa(n, '을', '를')} 첫 번째로 찾았어! 보너스 +50점` : `${josa(n, '은', '는')} 아직 찾은 친구가 적어! 보너스 +20점`); }
}
const topOf = async (p, g) => Object.entries(await db(`board/${p}/${g}`, '&orderBy=%22s%22&limitToLast=50') || {}).filter(([, v]) => v && Number.isFinite(v.s)).map(([u, v]) => ({ u, s: v.s, n: v.n | 0, a: v.a, b: v.b, at: v.at })).sort((x, y) => y.s - x.s || x.at - y.at);
const face = x => { const n = el('span', { cls: 'face', 'aria-hidden': 'true' }); n.innerHTML = FACE((x.b | 0) + (x.a | 0) * 5); return n; };

function rankPage() {
  const id = ++pageId, box = $('rankBox'); if (!S.rank) return joinPage();
  const body = el('div', { cls: 'rankBody' }, el('p', { cls: 'mid2' }, '순위를 불러오고 있어'));
  const old = box.querySelector('.rankBody'), tabs = el('div', { cls: 'seg' }, ...[['w', '이번 주'], ['s', '4주 시즌']].map(([k, t]) => el('button', { 'aria-pressed': String(board === k), on: () => { board = k; rankPage(); } }, t)));
  box.replaceChildren(el('header', { cls: 'top' }, el('h2', {}, '탐험가 랭킹'), el('b', { cls: 'left' }, left(board))), tabs, old && old.dataset.k === board ? old : body);
  flush();
  (async () => {
    try {
      const p = per(board), [list, me, pop, last] = await Promise.all([topOf(p, S.age), db(`board/${p}/${S.age}/${S.rank.u}`), db('pop/' + per('s')), topOf(per(board, -1), S.age).catch(() => [])]);
      if (id !== pageId || tab !== 'rank') return; const i = list.findIndex(x => x.u === S.rank.u), up = i > 0 ? list[i - 1] : null, out = el('div', { cls: 'rankBody' }); out.dataset.k = board;
      out.append(el('div', { cls: 'my' }, face(S.rank), el('div', {}, el('b', {}, nick(S.rank)), el('span', {}, me ? i === 0 ? '지금 1등이야!' : up ? `앞 친구까지 ${Math.max(1, up.s - me.s)}점` : '50등 안까지 조금만 더!' : '첫 점수를 받아 볼까?')), el('strong', {}, (me?.s || 0) + '점')));
      if (S.queue.length) out.append(el('p', { cls: 'mid2' }, `점수 ${S.queue.length}개를 보내는 중이야`));
      if (list.length) out.append(el('div', { cls: 'podium' }, ...[1, 0, 2].filter(n => list[n]).map(n => el('div', { cls: 'p' + n }, face(list[n]), el('b', {}, nick(list[n])), el('i', {}, el('strong', {}, String(n + 1)), list[n].s + '점')))));
      if (list.length > 3) out.append(el('ol', { cls: 'ranks' }, ...list.slice(3, 20).map((x, m) => [x, m + 3]).map(([x, n]) => el('li', { cls: x.u === S.rank.u ? 'me' : '' }, el('i', {}, String(n + 1)), face(x), el('span', {}, nick(x), el('small', {}, `${x.n}개 찾음`)), el('b', {}, x.s + '점')))));
      if (!list.length) out.append(el('p', { cls: 'mid2' }, '아직 아무도 없어. 첫 번째 탐험가가 되어 봐!'));
      const seed = +per('w').slice(1), hunt = [...byName.values()].filter(w => w.tier >= 2 && ![3, 6].includes(CATS.indexOf(w.cat)) && !pop?.[w.key]).sort((x, y) => (x.no * 7919 + seed * 104729) % 1009 - (y.no * 7919 + seed * 104729) % 1009).slice(0, 3);
      if (hunt.length) out.append(el('div', { cls: 'note' }, el('h3', {}, '아직 아무도 못 찾았어!'), el('div', { cls: 'wrap' }, ...hunt.map(w => el('span', { cls: 'rare t' + w.tier }, `${w.name} ${TIERS[w.tier][0] + 50}점`)))));
      if (last.length) out.append(el('p', { cls: 'mid2' }, `지난 ${board === 'w' ? '주' : '시즌'} 1등은 ${nick(last[0])} (${last[0].s}점)`));
      out.append(el('p', { cls: 'mid2' }, '카메라로 직접 찾은 것만 점수가 돼. 위험한 물건은 0점이야.')); box.querySelector('.rankBody').replaceWith(out);
    } catch (e) { if (id === pageId && tab === 'rank') box.querySelector('.rankBody').replaceChildren(el('p', { cls: 'mid2' }, e?.status ? '랭킹을 아직 준비하고 있어. 조금 뒤에 다시 와 줘!' : '인터넷이 연결되면 순위가 보여.'), el('button', { cls: 'mid', on: rankPage }, '다시 불러오기')); }
  })();
}
function joinPage() {
  $('rankBox').replaceChildren(pal('hi'), el('h2', {}, '보기 드문 걸 찾아라!'),
    el('p', {}, '보기 드문 사물이나 동물, 식물을 찾을수록 점수가 높아. 매주 월요일에 새로 시작해!'),
    el('div', { cls: 'wrap steps' }, ...TIERS.map(([p, t], i) => el('span', { cls: 'rare t' + i }, `${t} ${p}점`))),
    el('button', { cls: 'big', on: () => gate(pickNick, '랭킹에 참가하면 별명, 나이대, 찾은 사물 이름과 시각이 인터넷(구글 Firebase, 미국)에 저장되고 별명과 점수가 다른 참가자에게 보여요. 사진, 아이 이름, 위치는 보내지 않아요. 보호자 화면에서 언제든 그만두고 지울 수 있어요. 동의하시면 답을 써 주세요.') }, '보호자와 함께 참가하기'));
}
function pickNick() {
  const x = { a: 0, b: 0 }, name = el('h2', { 'aria-live': 'polite' }), look = el('div'), roll = () => { x.a = Math.random() * NICK_A.length | 0; x.b = Math.random() * NICK_B.length | 0; name.textContent = nick(x); look.replaceChildren(face(x)); }; roll();
  const go2 = el('button', { cls: 'big', on: async () => { go2.disabled = true; try { await auth(x); await db('pts/k1'); rankPage(); } catch (e) { S.rank = null; tok = ''; save(); go2.disabled = false; toast(e?.status ? '랭킹을 아직 준비하고 있어요. 조금 뒤에 다시 해 주세요.' : '인터넷 연결을 확인해 주세요.'); } } }, '이 별명으로 시작');
  $('rankBox').replaceChildren(el('p', { cls: 'mid2' }, '진짜 이름 대신 별명을 써요'), el('div', { cls: 'nick' }, look, name), el('button', { cls: 'mid', on: roll }, '다른 별명'), go2);
}
async function quitRank() {
  const u = S.rank?.u; if (!u) return true;
  try { const mine = await db('finds/' + u) || {}, up = {}; for (const p of Object.keys(mine)) { up[`finds/${u}/${p}`] = null; for (const [g] of AGES) up[`board/${p}/${g}/${u}`] = null; }
    if (Object.keys(up).length) await call(`${FB.db}.json?auth=${await auth()}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(up) });
    await call(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${FB.key}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: await auth() }) }).catch(() => {});
    S.rank = null; S.queue = []; tok = ''; save(); return true; } catch { return false; }
}
addEventListener('online', flush);

/* ───────── 보호자 확인 ───────── */
let gateOk = 0;
function gate(then, note, always = !!note) {
  if (!always && Date.now() - gateOk < 3e5) { then(); return; }
  const a = 6 + (Math.random() * 4 | 0), b = 3 + (Math.random() * 6 | 0), input = el('input', { id: 'gateIn', inputMode: 'numeric', maxLength: 3, autocomplete: 'off', 'aria-labelledby': 'gateQ' });
  const ok = e => { e.preventDefault(); if (+input.value === a * b) { gateOk = Date.now(); $('gate').close(); then(); } else { input.value = ''; toast('보호자만 들어갈 수 있어요.'); } };
  const f = el('form', { cls: 'in' }, el('h3', { id: 'gateQ' }, `보호자 확인: ${a} × ${b} = ?`), note && el('p', {}, note), input, el('div', { cls: 'two' }, el('button', { type: 'button', cls: 'mid', on: () => $('gate').close() }, '취소'), el('button', { type: 'submit', cls: 'mid' }, '확인')));
  f.addEventListener('submit', ok); $('gate').replaceChildren(f); $('gate').showModal(); input.focus();
}

/* ───────── 보호자 화면 ───────── */
// 파일로 내보내기: 휴대폰은 공유창, 안 되면 내려받기
async function handOut(blob, name) {
  const f = new File([blob], name, { type: blob.type });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return true; } catch (e) { if (e?.name === 'AbortError') return false; } }
  const url = URL.createObjectURL(blob), a = el('a', { href: url, download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(url), 30e3); return true;
}
async function sendCard(c) {
  const cv = el('canvas', { width: 1080, height: 1350 }), g = cv.getContext('2d'), bmp = await createImageBitmap(c.photo);
  g.fillStyle = '#FFE1E7'; g.fillRect(0, 0, 1080, 1350); g.save(); g.beginPath(); g.roundRect(120, 110, 840, 840, 120); g.clip(); g.drawImage(bmp, 120, 110, 840, 840); g.restore(); bmp.close();
  g.fillStyle = '#5C3A46'; g.textAlign = 'center'; g.font = '110px Jua, sans-serif'; g.fillText(c.name, 540, 1100, 900); g.font = '52px Jua, sans-serif'; g.fillText((S.name ? josa(S.name, '이가', '가') : '우리 아이가') + ' 찾았어요!', 540, 1200, 900); g.fillStyle = '#B83A58'; g.fillText('Baby Eye', 540, 1290);
  await handOut(await new Promise(r => cv.toBlob(r, 'image/jpeg', .9)), 'baby-eye-card.jpg');
}
// 저장 파일: 사진과 녹음까지 한 파일에 담는다. 되살릴 때는 모르는 형식을 모두 버린다
const toUrl = b => new Promise(r => { if (!b) return r(''); const f = new FileReader(); f.onload = () => r(f.result); f.onerror = () => r(''); f.readAsDataURL(b); });
const fromUrl = (u, kind) => { const m = typeof u === 'string' && u.length < 4e6 && new RegExp(`^data:(${kind}/[a-z0-9.+-]+)(;[a-z0-9=.,_ "-]+)*;base64,([A-Za-z0-9+/=]+)$`, 'i').exec(u); if (!m) return null; try { return new Blob([Uint8Array.from(atob(m[3]), x => x.charCodeAt(0))], { type: m[1] }); } catch { return null; } };
async function backup() {
  const list = []; for (const c of cards.values()) list.push({ ...c, photo: await toUrl(c.photo), voice: await toUrl(c.voice) });
  const ok = await handOut(new Blob([JSON.stringify({ app: 'baby-eye', v: 1, name: S.name, age: S.age, stars: S.stars, praise: await toUrl(praise), cards: list })], { type: 'application/json' }), 'baby-eye-cards.json');
  if (ok) { S.saved = Date.now(); save(); parent(); }
}
$('restore').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    if (f.size > 2e8) throw 0; const o = JSON.parse(await f.text()); if (o?.app !== 'baby-eye' || !Array.isArray(o.cards)) throw 0; let n = 0;
    for (const x of o.cards.slice(0, 5000)) {
      const name = str(x?.name, 12), id = idOf(name); if (!name || cards.has(id)) continue;
      const c = { id, name, eng: str(x.eng, 30), cat: CATS.includes(x.cat) ? x.cat : '그 밖', say: str(x.say, 200), ask: str(x.ask, 100), warn: x.warn === true, at: Number.isFinite(x.at) ? x.at : Date.now(), n: Number.isFinite(x.n) ? x.n : 1, photo: fromUrl(x.photo, 'image'), voice: fromUrl(x.voice, '(?:audio|video)') };
      if (!c.voice) delete c.voice; await putCard(c); n++;
    }
    if (!praise) { praise = fromUrl(o.praise, '(?:audio|video)'); if (praise) tx('kv', 'readwrite', s => s.put(praise, 'praise')); }
    if (!S.name) S.name = str(o.name, 10); if (Number.isFinite(o.stars)) S.stars = Math.max(S.stars, o.stars | 0); save(); parent(); toast(`카드 ${n}개를 되살렸어요.`);
  } catch { toast('Baby Eye에서 저장한 파일이 아니에요.'); }
};
const APP = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let installEvt = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
function parent() {
  const all = sorted(), wk = all.filter(c => Date.now() - c.at < 6048e5), top = CATS.map(c => [c, all.filter(x => x.cat === c).length]).sort((a, b) => b[1] - a[1])[0];
  const seg = (list, get, set) => { const box = el('div', { cls: 'seg' }), d = () => box.replaceChildren(...list.map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(get() === v), on: () => { set(v); save(); d(); } }, t))); d(); return box; };
  const name = el('input', { id: 'pName', maxLength: 10, value: S.name, autocomplete: 'off' }); name.oninput = () => { S.name = name.value.trim().slice(0, 10); save(); };
  const pr = el('button', { cls: 'mid', on: e => record(e.currentTarget, b => { praise = b; tx('kv', 'readwrite', s => s.put(b, 'praise')); parent(); V.play(b); }) }, icon('mic'), praise ? '다시 녹음' : '녹음하기');
  $('parent').replaceChildren(...[
    el('div', { cls: 'nums' }, el('div', {}, el('b', {}, String(all.length)), '모은 낱말'), el('div', {}, el('b', {}, String(wk.length)), '최근 7일'), el('div', {}, el('b', {}, String(S.stars)), '받은 별')),
    all.length ? el('div', { cls: 'set' }, el('h3', {}, '함께 이야기해 보세요'), el('p', {}, `요즘 "${top[0]}" 낱말을 가장 많이 찾았어요. 최근에 찾은 것: ${all.slice(0, 6).map(c => c.name).join(', ')}`)) : '',
    el('div', { cls: 'note' }, el('h3', {}, '모은 카드 지키기'), el('div', {}, !APP && IOS ? '사파리는 한동안 안 쓰면 모은 카드를 지울 수 있어요. 아래 "홈 화면에 앱으로 두기"를 꼭 해 주시고, 가끔 파일로 저장해 주세요.' : '카드는 이 휴대폰에만 있어요. 가끔 파일로 저장해 두면 휴대폰을 바꿔도 되살릴 수 있어요.'), el('div', { cls: 'two' }, el('button', { cls: 'mid', disabled: !all.length, on: backup }, '파일로 저장'), el('button', { cls: 'mid', on: () => $('restore').click() }, '되살리기'))),
    el('div', { cls: 'set' }, el('h3', {}, '칭찬 목소리'), el('p', {}, '"찾았다, 잘했어!"를 직접 녹음해 두면 아이가 사물을 찾을 때마다 들려줘요. 사물 카드마다 따로 녹음할 수도 있어요.'), el('div', { cls: 'two' }, pr, praise && el('button', { cls: 'mid', on: () => V.play(praise) }, icon('snd'), '들어보기'))),
    el('div', { cls: 'set' }, el('label', { htmlFor: 'pName' }, '아이 이름이나 별명'), name),
    el('div', { cls: 'set' }, el('h3', {}, '나이'), seg(AGES, () => S.age, v => S.age = v)),
    el('div', { cls: 'set' }, el('h3', {}, '하루 사용 시간'), seg([[10, '10분'], [20, '20분'], [30, '30분'], [0, '제한 없음']], () => S.limit, v => S.limit = v)),
    el('div', { cls: 'set' }, el('h3', {}, '카메라에 보이는 이름'), seg([[true, '소리로 말해 주기'], [false, '누를 때만']], () => S.sayName, v => S.sayName = v)),
    S.rank && el('div', { cls: 'set' }, el('h3', {}, '탐험가 랭킹'), el('p', {}, `"${nick(S.rank)}"(으)로 참가하고 있어요. 그만두면 인터넷에 저장된 점수와 찾은 기록을 지워요.`), el('button', { cls: 'text danger', on: () => gate(async () => { if (await quitRank()) { toast('랭킹 기록을 지웠어요.'); parent(); } else toast('인터넷이 연결된 곳에서 다시 해 주세요.'); }, '랭킹을 그만두고 인터넷에 있는 기록을 지워요.') }, '랭킹 그만두기')),
    el('div', { cls: 'set' }, el('h3', {}, '개인정보'), el('p', {}, '카메라 영상과 사진은 이 휴대폰 안에서만 살펴보고 어디로도 보내지 않아요. 카드, 녹음한 목소리, 아이 이름도 이 휴대폰에만 저장돼요. 랭킹에 참가할 때만 별명과 찾은 사물 이름, 점수가 인터넷에 저장돼요. 광고와 분석 도구, 회원가입이 없어요. 브라우저 기록을 지우면 함께 사라져요.'), el('a', { href: 'privacy.html' }, '개인정보 안내 자세히 보기'),
      el('button', { cls: 'text danger', on: () => gate(wipe, `카드 ${all.length}개와 사진, 녹음, 설정을 모두 지워요. 되돌릴 수 없어요.`) }, '모든 기록 지우기')),
    el('div', { cls: 'set' }, el('h3', {}, '홈 화면에 앱으로 두기'), el('p', {}, installEvt ? '아이콘을 만들면 앱처럼 전체 화면으로 열리고 인터넷 없이도 돼요.' : IOS ? '사파리 아래쪽 공유 버튼 → "홈 화면에 추가"를 누르면 앱처럼 열려요.' : '브라우저 메뉴(점 세 개) → "홈 화면에 추가"를 누르면 앱처럼 열려요.'), installEvt && el('button', { cls: 'mid', on: async () => { const e = installEvt; installEvt = null; await e.prompt(); parent(); } }, '홈 화면에 추가'),
      navigator.share && el('button', { cls: 'mid', on: () => navigator.share({ title: 'Baby Eye', url: location.href }).catch(() => {}) }, '다른 가족에게 보내기'))].filter(Boolean));
}
async function wipe() {
  if (!await quitRank()) { toast('랭킹 기록을 지우려면 인터넷이 필요해요. 연결한 뒤 다시 해 주세요.'); return; }
  [...cards.values()].forEach(c => { dropUrl(c.id); }); cards.clear(); praise = null;
  await Promise.all([tx('cards', 'readwrite', s => s.clear()), tx('kv', 'readwrite', s => s.clear())]);
  try { localStorage.removeItem(KEY); } catch {}
  Object.assign(S, { name: '', age: 3, ready: false, sayName: true, limit: 20, day: today(), used: 0, extra: 0, found: [], stars: 0, saved: 0, told: false, rank: null, queue: [] }); go('hello'); toast('모두 지웠어요.');
}

/* ───────── 사용 시간 ───────── */
const overtime = () => S.ready && S.limit > 0 && S.used >= (S.limit + S.extra) * 60;
setInterval(() => {
  if (document.hidden || !S.ready || tab === 'parent' || tab === 'hello') return;
  rollDay(); if (overtime()) { if ($('rest').hidden && !$('card').open && !$('gate').open) { leave(); V.stop(); quiz = null; $('nav').hidden = true; $('rest').hidden = false; V.say('눈이 쉬는 시간이야. 이제 진짜 눈으로 둘러보자!'); } return; }
  if (!$('rest').hidden) { $('rest').hidden = true; go('find'); }
  S.used += 5; save();
}, 5000);

/* ───────── 버튼 연결 ───────── */
const ACT = {
  parents: () => gate(() => go('parent')), home: () => go('find'), camera: startCam, room: startRoom,
  photo: () => { loadDet(); $('file').click(); }, learn: loadDet,
  leave: () => { leave(); home(); },
  again: () => { V.stop(); if (source === 'photo') $('file').click(); else { leave(); home(); } },
  more: () => gate(() => { S.extra += 10; save(); $('rest').hidden = true; go('find'); }, null, true)
};
document.addEventListener('pointerdown', () => $('toast').classList.remove('on'));
document.addEventListener('click', e => { const b = e.target.closest('[data-act],[data-tab]'); if (!b) return; if (b.dataset.act) ACT[b.dataset.act]?.(); else go(b.dataset.tab); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { V.stop(); if (rec) rec.stop(); if (stream) { leave(); home(); } } });
addEventListener('pagehide', () => { stopCam(); V.stop(); });

/* ───────── 시작 ───────── */
document.querySelectorAll('.sky').forEach(n => n.innerHTML = SCENE); document.querySelectorAll('[data-pal]').forEach(n => n.innerHTML = PEACH(n.dataset.pal)); // 앱에 든 상수만 넣는다
let laugh = 0; $('pal').onclick = () => { const p = $('pal'); clearTimeout(laugh); p.innerHTML = PEACH('yay'); p.classList.remove('hop'); void p.offsetWidth; p.classList.add('hop'); chime([784, 988, 1175]); V.say(['까르르!', '간지러워!', '같이 놀자!'][Math.random() * 3 | 0]); laugh = setTimeout(() => { p.innerHTML = PEACH('hi'); p.classList.remove('hop'); }, 1500); };
if ('speechSynthesis' in window) speechSynthesis.getVoices(); // 목소리 목록을 미리 불러 둔다
// 서비스워커를 먼저 켜고 한 번 새로 열면, 모델이 저장되고 여러 코어로 빨라진다. 이미 누르기 시작했으면 다음에 한다
let touched = false; addEventListener('pointerdown', () => touched = true, { once: true });
async function worker() {
  if (!('serviceWorker' in navigator)) return;
  try {
    const took = navigator.serviceWorker.controller || new Promise(r => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }));
    await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); await wait(took, 6000);
    if (!self.crossOriginIsolated && navigator.serviceWorker.controller && !touched && !sessionStorage.getItem('sealed')) { sessionStorage.setItem('sealed', '1'); location.reload(); await new Promise(() => {}); }
  } catch {}
}
(async () => {
  idb = await wait(openDb(), 4000) || null;
  (await tx('cards', 'readonly', s => s.getAll()) || []).forEach(c => cards.set(c.id, c));
  praise = await tx('kv', 'readonly', s => s.get('praise')) || null;
  go(S.ready ? 'find' : 'hello');
  await worker(); loadDet(); flush();
})();
}
