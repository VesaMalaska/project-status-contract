import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, writeFile, lstat, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { rm } from 'node:fs/promises';

const cli = new URL('../bin/project-status.mjs', import.meta.url).pathname;
const fixtures = new URL('../fixtures/', import.meta.url);
const makeTemp = async () => mkdtemp(join(tmpdir(), 'project-status-test-'));

function run(dir, ...args) {
  return spawnSync(process.execPath, [cli, ...args], { cwd: dir, encoding: 'utf8' });
}

async function isolated(fn) {
  const dir = await makeTemp();
  try { await fn(dir); } finally { await rm(dir, { recursive: true, force: true }); }
}

test('init and validate work from unrelated project directory', async () => isolated(async (cwd) => {
  const first = run(cwd, 'init');
  assert.equal(first.status, 0, first.stderr);
  const file = join(cwd, '.project-status', 'status.json');
  const obj = JSON.parse(await readFile(file, 'utf8'));
  assert.equal(obj.state, 'unknown');
  assert.equal(obj.nextAction, null);
  assert.equal(obj.needsHumanAttention, null);
  assert.match(obj.updatedAt, /Z$/);
  const stat = await lstat(file);
  assert.equal(stat.isFile(), true);
  assert.equal(run(cwd, 'validate').status, 0);
  assert.match(run(cwd, 'validate').stdout, /Valid project status/);
}));

test('second init refuses overwrite and preserves existing bytes', async () => isolated(async (cwd) => {
  assert.equal(run(cwd, 'init').status, 0);
  const file = join(cwd, '.project-status', 'status.json');
  const before = await readFile(file);
  const second = run(cwd, 'init');
  assert.equal(second.status, 1);
  assert.match(second.stderr, /already exists; not overwritten/);
  assert.deepEqual(await readFile(file), before);
}));

test('init refuses a symlink status directory', async () => isolated(async (cwd) => {
  const elsewhere = await makeTemp();
  try {
    await symlink(elsewhere, join(cwd, '.project-status'));
    const result = run(cwd, 'init');
    assert.equal(result.status, 1);
    assert.match(result.stderr, /not a file or symlink/);
    const entries = await import('node:fs/promises').then((fs) => fs.readdir(elsewhere));
    assert.deepEqual(entries, []);
  } finally { await rm(elsewhere, { recursive: true, force: true }); }
}));

test('init never edits .gitignore or another project file', async () => isolated(async (cwd) => {
  await writeFile(join(cwd, '.gitignore'), 'my-file\n');
  await writeFile(join(cwd, 'existing.txt'), 'untouched');
  assert.equal(run(cwd, 'init').status, 0);
  assert.equal(await readFile(join(cwd, '.gitignore'), 'utf8'), 'my-file\n');
  assert.equal(await readFile(join(cwd, 'existing.txt'), 'utf8'), 'untouched');
}));

test('validate reports missing snapshot and usage errors', async () => isolated(async (cwd) => {
  const noFile = run(cwd, 'validate');
  assert.equal(noFile.status, 1);
  assert.match(noFile.stderr, /file not found/);
  const usage = run(cwd, 'anything');
  assert.equal(usage.status, 2);
  assert.match(usage.stderr, /Usage:/);
  assert.equal(run(cwd, 'validate', 'extra').status, 2);
}));

for (const fixture of ['missing-field', 'unsupported-version', 'invalid-state', 'invalid-date', 'no-timezone', 'empty-next-action', 'wrong-types', 'extra-field', 'empty-reason', 'malformed']) {
  test(`CLI rejects ${fixture} with diagnostics and nonzero exit`, async () => isolated(async (cwd) => {
    const path = join(cwd, '.project-status');
    await mkdir(path);
    const data = await readFile(new URL(`invalid/${fixture}.json`, fixtures));
    await writeFile(join(path, 'status.json'), data);
    const result = run(cwd, 'validate');
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, /project-status:/);
    assert.match(result.stderr, fixture === 'malformed' ? /invalid JSON/ : /\$\.[A-Za-z]+/);
  }));
}

test('CLI accepts every valid fixture from a separate producer directory', async () => {
  for (const fixture of ['unknown', 'waiting', 'idle', 'lowercase-rfc3339']) {
    await isolated(async (cwd) => {
      await mkdir(join(cwd, '.project-status'));
      await writeFile(join(cwd, '.project-status', 'status.json'), await readFile(new URL(`valid/${fixture}.json`, fixtures)));
      const result = run(cwd, 'validate');
      assert.equal(result.status, 0, `${fixture}: ${result.stderr}`);
    });
  }
});

test('existing status file symlink is never overwritten', async () => isolated(async (cwd) => {
  await mkdir(join(cwd, '.project-status'));
  const real = join(cwd, 'real.json');
  await writeFile(real, 'precious');
  await symlink(real, join(cwd, '.project-status', 'status.json'));
  const result = run(cwd, 'init');
  assert.equal(result.status, 1);
  assert.equal(await readFile(real, 'utf8'), 'precious');
}));
