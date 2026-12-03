#!/usr/bin/env node
import { lstat, mkdir, readFile, writeFile } from 'node:fs/promises';
import { statusLocation } from '../src/status-path.mjs';
import { loadSchema, validateSnapshot } from '../src/schema.mjs';

const usage = `Usage: project-status <init|validate>
  init      Create .project-status/status.json without overwriting existing data
  validate  Validate .project-status/status.json using the bundled v1 JSON Schema`;

async function init(schema) {
  const { dir, file } = statusLocation();
  const snapshot = {
    schemaVersion: 1,
    updatedAt: new Date().toISOString(),
    state: 'unknown',
    currentWork: null,
    lastCompleted: null,
    nextAction: null,
    needsHumanAttention: null,
  };
  const errors = validateSnapshot(snapshot, schema);
  if (errors.length) throw new Error(`cannot initialize invalid bundled schema output:\n${errors.join('\n')}`);

  try {
    await mkdir(dir);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
  }
  const stat = await lstat(dir);
  if (!stat.isDirectory() || stat.isSymbolicLink()) {
    throw new Error('.project-status must be a real directory, not a file or symlink');
  }

  // 'wx' is an exclusive create; an existing regular file or symlink cannot be
  // overwritten, even if a concurrent process attempts initialization.
  await writeFile(file, `${JSON.stringify(snapshot, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
  console.log(`Created ${file}`);
  console.log('Consider adding .project-status/status.json to your project .gitignore.');
}

async function validate(schema) {
  const { file } = statusLocation();
  const source = await readFile(file, 'utf8');
  let snapshot;
  try {
    snapshot = JSON.parse(source);
  } catch (error) {
    throw new Error(`${file}: invalid JSON: ${error.message}`);
  }
  const errors = validateSnapshot(snapshot, schema);
  if (errors.length) {
    throw new Error(`${file}: invalid project status:\n${errors.map((error) => `  - ${error}`).join('\n')}`);
  }
  console.log(`Valid project status (schemaVersion 1): ${file}`);
}

async function main() {
  const [command, ...extras] = process.argv.slice(2);
  if (extras.length || !['init', 'validate'].includes(command)) {
    console.error(usage);
    process.exitCode = 2;
    return;
  }
  try {
    const schema = await loadSchema();
    if (command === 'init') await init(schema);
    else await validate(schema);
  } catch (error) {
    const { file } = statusLocation();
    let message = error.message;
    if (error.code === 'EEXIST') message = `${file}: already exists; not overwritten`;
    else if (error.code === 'ENOENT') message = `${file}: file not found (run init first)`;
    else if (error.code === 'EACCES' || error.code === 'EPERM') message = `${file}: access denied (${error.code})`;
    console.error(`project-status: ${message}`);
    process.exitCode = 1;
  }
}

await main();
