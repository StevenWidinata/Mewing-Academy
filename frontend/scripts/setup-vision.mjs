// Copies MediaPipe WASM from node_modules and downloads the hand model once,
// so hand tracking runs fully on-device (no CDN at runtime).
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');

const wasmSrc = join(root, 'node_modules', '@mediapipe', 'tasks-vision', 'wasm');
const wasmDst = join(pub, 'wasm');
// Copy again when the installed package differs from the copy (e.g. after an
// upgrade): an old wasm with new JavaScript breaks the camera.
const LOADER = 'vision_wasm_internal.js';
const same = (a, b) => existsSync(a) && existsSync(b) && readFileSync(a).equals(readFileSync(b));
if (!existsSync(join(wasmDst, 'vision_wasm_internal.wasm')) || !same(join(wasmSrc, LOADER), join(wasmDst, LOADER))) {
  cpSync(wasmSrc, wasmDst, { recursive: true });
  console.log('[vision] copied wasm');
}

// Pinned by SHA-256, so a changed or corrupted download is never shipped.
const models = {
  'hand_landmarker.task': {
    url: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
    sha256: 'fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1',
  },
};
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
mkdirSync(join(pub, 'models'), { recursive: true });
for (const [name, { url, sha256: want }] of Object.entries(models)) {
  const dst = join(pub, 'models', name);
  if (existsSync(dst) && sha256(readFileSync(dst)) === want) continue;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    const got = sha256(buf);
    if (got !== want) throw new Error(`checksum mismatch (got ${got})`);
    writeFileSync(dst, buf);
    console.log(`[vision] downloaded ${name}`);
  } catch (err) {
    // Not fatal: the app still works with tap/keyboard answers.
    console.warn(`[vision] could not download ${name}: ${err.message}`);
  }
}
