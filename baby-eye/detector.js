// 사물 인식 일꾼: 화면과 다른 줄기에서 돌아 화면이 끊기지 않는다. 영상은 이 휴대폰 밖으로 나가지 않는다.
import * as ort from './vendor/ort.wasm.min.mjs';
const S = 416, N = S * S, input = new Float32Array(3 * N);
let session = null, check = null; // check: 잘라 낸 그림을 다시 확인하는 두 번째 모델
const C = 192, M2 = C * C, small = new Float32Array(3 * M2);

async function download(url, onStep, size) {
  const r = await fetch(url); if (!r.ok || !r.body) throw new Error('model ' + r.status);
  const total = +r.headers.get('content-length') || size, rd = r.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onStep(Math.min(1, n / total)); }
  const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
}
async function load() {
  ort.env.wasm.wasmPaths = new URL('./vendor/', import.meta.url).href;
  ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)) : 1;
  const bytes = await download('./vendor/eye-416.onnx', v => postMessage({ t: 'load', v: v * .9 }), 21828522);
  session = await ort.InferenceSession.create(bytes, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
  await run(new Uint8ClampedArray(4 * N), .5); // 첫 실행이 느리므로 미리 한 번 돌려 둔다
  postMessage({ t: 'ready', threads: ort.env.wasm.numThreads });
  try {
    const more = await download('./vendor/check-192.onnx', () => {}, 14347570), s2 = await ort.InferenceSession.create(more, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
    check = s2; postMessage({ t: 'check' });
  } catch { /* 없어도 첫 번째 모델로 쓸 수 있다 */ }
}
async function run(px, min) {
  for (let i = 0, j = 0; i < N; i++, j += 4) { input[i] = px[j] / 255; input[N + i] = px[j + 1] / 255; input[2 * N + i] = px[j + 2] / 255; }
  const x = new ort.Tensor('float32', input, [1, 3, S, S]), out = await session.run({ x }), p = out.p.data, c = out.c.data, b = out.b.data, list = [];
  for (let i = 0; i < p.length; i++) if (p[i] >= min) list.push({ p: p[i], c: c[i], b: [b[4 * i] - b[4 * i + 2] / 2, b[4 * i + 1] - b[4 * i + 3] / 2, b[4 * i] + b[4 * i + 2] / 2, b[4 * i + 1] + b[4 * i + 3] / 2] });
  x.dispose(); out.p.dispose(); out.c.dispose(); out.b.dispose();
  return list.sort((a, z) => z.p - a.p).slice(0, 60);
}
async function again(px) {
  for (let i = 0, j = 0; i < M2; i++, j += 4) { small[i] = px[j] / 255; small[M2 + i] = px[j + 1] / 255; small[2 * M2 + i] = px[j + 2] / 255; }
  const x = new ort.Tensor('float32', small, [1, 3, C, C]), out = await check.run({ x }), p = Array.from(out.p.data); x.dispose(); out.p.dispose(); return p;
}
onmessage = async e => {
  const { id, px, two } = e.data;
  try { postMessage({ t: 'out', id, list: two ? await again(new Uint8ClampedArray(px)) : await run(new Uint8ClampedArray(px), .15) }); } catch (x) { postMessage({ t: 'out', id, list: null, m: String(x) }); }
};
load().catch(x => postMessage({ t: 'fail', m: String(x) }));
