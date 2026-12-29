import fs from 'fs'; import { createRequire } from 'module';
const { MeshoptSimplifier: S } = createRequire(process.env.NOITE_NODE || import.meta.url)('meshoptimizer'); await S.ready;
const d = process.argv[2], alvo = +process.argv[3], ab = f => { const b = fs.readFileSync(d + '/' + f); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const v = new Float32Array(ab('v')), n = new Float32Array(ab('n')), f = new Uint32Array(ab('f'));
const [r, e] = S.simplifyWithAttributes(f, v, 3, n, 3, [.35, .35, .35], null, alvo * 3, .05, []);
fs.writeFileSync(d + '/f2', Buffer.from(r.buffer, r.byteOffset, r.byteLength));
