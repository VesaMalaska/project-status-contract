import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { loadSchema, validateSnapshot } from '../src/schema.mjs';

const schema = await loadSchema();
const fixtures = new URL('../fixtures/', import.meta.url);

for (const name of await readdir(new URL('valid/', fixtures))) {
  test(`v1 schema accepts valid fixture: ${name}`, async () => {
    const data = JSON.parse(await readFile(new URL(`valid/${name}`, fixtures), 'utf8'));
    assert.deepEqual(validateSnapshot(data, schema), []);
  });
}

for (const name of await readdir(new URL('invalid/', fixtures))) {
  test(`v1 schema rejects invalid fixture: ${name}`, async () => {
    const source = await readFile(new URL(`invalid/${name}`, fixtures), 'utf8');
    if (name === 'malformed.json') {
      assert.throws(() => JSON.parse(source), SyntaxError);
      return;
    }
    const errors = validateSnapshot(JSON.parse(source), schema);
    assert.ok(errors.length > 0, `Unexpectedly accepted ${name}`);
    assert.ok(errors.every((error) => error.startsWith('$.')), errors.join('\n'));
  });
}

test('schema fields, allowed states and explicit unknown follow approved v1', () => {
  assert.deepEqual(schema.required, [
    'schemaVersion', 'updatedAt', 'state', 'currentWork',
    'lastCompleted', 'nextAction', 'needsHumanAttention',
  ]);
  assert.deepEqual(Object.keys(schema.properties), [...schema.required, 'attentionReason']);
  assert.deepEqual(schema.properties.state.enum, ['unknown', 'in-progress', 'waiting', 'blocked', 'idle']);
  assert.equal(schema.additionalProperties, false);
});

test('unsupported future schema keywords fail closed', () => {
  const extended = structuredClone(schema);
  extended.properties.nextAction.pattern = '^some-invented-rule$';
  assert.throws(() => validateSnapshot({}, extended), /unsupported schema keyword/);
});
