// Ukáže bránu: zranitelná verze musí být zablokovaná, opravená musí projít.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
let ok = true;

for (const [app, shouldPass] of [['vulnerable', false], ['fixed', true]]) {
  const run = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'test/security.test.js'], {
    cwd: root,
    env: { ...process.env, APP: app },
    encoding: 'utf8',
  });
  const passed = run.status === 0;
  console.log(`\n=== ${app}: ${passed ? 'MERGE POVOLEN' : 'MERGE ZABLOKOVÁN'} ===`);
  for (const line of run.stdout.split('\n')) {
    if (/^(not )?ok /.test(line) || /^# (pass|fail) /.test(line)) console.log(line);
  }
  if (passed !== shouldPass) ok = false;
}

console.log(ok ? '\nDemo se chová podle očekávání.' : '\nDemo se NECHOVÁ podle očekávání.');
process.exit(ok ? 0 : 1);
