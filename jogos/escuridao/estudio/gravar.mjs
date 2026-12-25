// Grava as músicas em MP3. Uso: node gravar.mjs <ffmpeg> [nome nome:f ...]   (":f" = versão fúria)
import { spawnSync } from 'node:child_process'; import { writeFileSync, unlinkSync, statSync, mkdirSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { MUSICAS, FURIA } from './partituras.mjs'; import { grava, wav } from './compositor.mjs';
const [ff, ...q] = process.argv.slice(2), aqui = dirname(fileURLToPath(import.meta.url)), sai = join(aqui, '..', 'som'); mkdirSync(sai, { recursive: true });
const lista = q.length ? q : [...Object.keys(MUSICAS), ...FURIA.map(k => k + ':f')];
for (const it of lista) {
  const [k, f] = it.split(':'), t0 = Date.now(), r = grava(MUSICAS[k], { furia: !!f }), nome = k + (f ? '_f' : ''), tmp = join(tmpdir(), `esc_${nome}_${process.pid}.wav`);
  writeFileSync(tmp, wav(r)); const s = spawnSync(ff, ['-y', '-loglevel', 'error', '-i', tmp, '-c:a', 'libmp3lame', '-b:a', '112k', '-joint_stereo', '1', '-map_metadata', '-1', join(sai, nome + '.mp3')], { encoding: 'utf8' }); unlinkSync(tmp);
  if (s.status) throw Error(nome + ': ' + s.stderr);
  console.log(JSON.stringify({ nome, dur: +r.dur.toFixed(6), loop: r.loop, pico: +r.pico.toFixed(2), kb: Math.round(statSync(join(sai, nome + '.mp3')).size / 1024), ms: Date.now() - t0, niveis: r.niveis }));
}
