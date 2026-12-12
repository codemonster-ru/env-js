import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const consumer = await mkdtemp(join(tmpdir(), 'env-packed-'));
const npm = (args, cwd) => execFileSync(process.execPath, [process.env.npm_execpath, ...args], {
  cwd,
  encoding: 'utf8',
});
const run = (args) => execFileSync(process.execPath, args, { cwd: consumer, stdio: 'inherit' });

try {
  const packages = JSON.parse(npm(['pack', '--ignore-scripts', '--json', '--pack-destination', consumer], new URL('..', import.meta.url)));
  const archives = packages.map(({ filename }) => join(consumer, filename));
  await writeFile(join(consumer, 'package.json'), '{"private":true}\n');
  npm(['install', '--offline', '--ignore-scripts', '--no-audit', '--package-lock=false', ...archives], consumer);

  await writeFile(join(consumer, '.env'), 'PACKED_ENV_KEY=packed-value\n');
  const behavior = `assert.equal(new pkg.Env().get('PACKED_ENV_KEY'), 'packed-value');
assert.equal(pkg.loadEnv().get('PACKED_ENV_KEY'), 'packed-value');
assert.equal(pkg.env('PACKED_ENV_KEY'), 'packed-value');`;
  const esm = `import assert from 'node:assert/strict';
import * as pkg from '@codemonster-ru/env';
${behavior}`;
  const cjs = `const assert = require('node:assert/strict');
const pkg = require('@codemonster-ru/env');
${behavior}`;
  const api = "const value: string | null = env.env('PACKED_ENV_KEY'); const instance: env.Env = env.loadEnv();";
  const esmTypes = "import * as env from '@codemonster-ru/env'; " + api;
  const cjsTypes = "import env = require('@codemonster-ru/env'); " + api;

  await writeFile(join(consumer, 'consumer.mjs'), esm);
  await writeFile(join(consumer, 'consumer.cjs'), cjs);
  await writeFile(join(consumer, 'consumer.mts'), esmTypes);
  await writeFile(join(consumer, 'consumer.cts'), cjsTypes);
  run(['consumer.mjs']);
  run(['consumer.cjs']);
  run([require.resolve('typescript/bin/tsc'), '--noEmit', '--strict', '--module', 'node16', 'consumer.mts', 'consumer.cts']);
} finally {
  await rm(consumer, { recursive: true, force: true });
}
