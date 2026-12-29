// teste do Whisper de verdade (roda no GitHub Actions): uma frase falada pelo espeak-ng vira texto
import assert from 'node:assert';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { transcrever } from './verificar.mjs';

try { execFileSync('espeak-ng', ['--version'], { stdio: 'ignore' }); } catch (e) { console.log('(sem espeak-ng aqui: teste da fala pulado)'); process.exit(0); }
const arq = tmpdir() + '/arc-fala.wav';
execFileSync('espeak-ng', ['-v', 'en', '-s', '140', '-w', arq, 'hello world, this is a simple test']);
const t = await transcrever(readFileSync(arq));
console.log('Whisper ouviu:', JSON.stringify(t));
assert.ok(/hello|world|test/i.test(t), 'a fala virou texto');
console.log('TESTE DA FALA OK');
