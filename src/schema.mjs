import { readFile } from 'node:fs/promises';

// Package-relative, so callers may run the CLI from any project directory.
const schemaUrl = new URL('../schema/project-status-v1.schema.json', import.meta.url);

export async function loadSchema() {
  return JSON.parse(await readFile(schemaUrl, 'utf8'));
}

// Deliberately small evaluator for the exact standard JSON Schema keywords used
// by this package. The schema owns the fields and constraints; unsupported new
// assertion keywords cause a failure rather than silently relaxing validation.
const supported = new Set([
  '$schema', '$id', 'title', 'description',
  'type', 'const', 'enum', 'required', 'properties', 'additionalProperties',
  'minLength', 'format',
]);

function checkSchemaKeywords(node, location = '$schema') {
  if (!node || typeof node !== 'object' || Array.isArray(node)) {
    throw new Error(`${location}: schema must be an object`);
  }
  for (const keyword of Object.keys(node)) {
    if (!supported.has(keyword)) {
      throw new Error(`${location}: unsupported schema keyword '${keyword}'`);
    }
  }
  if (node.properties) {
    for (const [name, property] of Object.entries(node.properties)) {
      checkSchemaKeywords(property, `${location}.properties.${name}`);
    }
  }
  if (node.format && node.format !== 'date-time') {
    throw new Error(`${location}: unsupported format '${node.format}'`);
  }
  if (node.additionalProperties !== undefined && node.additionalProperties !== false) {
    throw new Error(`${location}: only additionalProperties: false is supported`);
  }
  if (node.type !== undefined) {
    const types = Array.isArray(node.type) ? node.type : [node.type];
    if (!types.length || types.some((type) => !['object', 'string', 'null', 'boolean', 'integer'].includes(type))) {
      throw new Error(`${location}: unsupported type`);
    }
  }
  if (node.required !== undefined && (!Array.isArray(node.required) || node.required.some((name) => typeof name !== 'string'))) {
    throw new Error(`${location}: required must contain string names`);
  }
  if (node.minLength !== undefined && (!Number.isInteger(node.minLength) || node.minLength < 0)) {
    throw new Error(`${location}: invalid minLength`);
  }
}

function hasType(value, type) {
  switch (type) {
    case 'null': return value === null;
    case 'object': return value !== null && typeof value === 'object' && !Array.isArray(value);
    case 'string': return typeof value === 'string';
    case 'boolean': return typeof value === 'boolean';
    case 'integer': return typeof value === 'number' && Number.isInteger(value);
    default: throw new Error(`unsupported type: ${type}`);
  }
}

// RFC 3339 shape plus a real calendar check. ISO timestamps require an explicit
// Z or ±HH:MM offset. Fractional seconds are accepted; leap seconds are not.
const dateTimePattern = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|[+-]\d{2}:\d{2})$/i;
function isDateTime(value) {
  const match = dateTimePattern.exec(value);
  if (!match) return false;
  const [, yr, mo, da, hr, mi, se, zone] = match;
  const [year, month, day, hour, minute, second] = [yr, mo, da, hr, mi, se].map(Number);
  if (year === 0 || month < 1 || month > 12 || hour > 23 || minute > 59 || second > 59) return false;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (day < 1 || day > days[month - 1]) return false;
  if (zone.toUpperCase() !== 'Z') {
    const offsetHours = Number(zone.slice(1, 3));
    const offsetMinutes = Number(zone.slice(4, 6));
    if (offsetHours > 23 || offsetMinutes > 59) return false;
  }
  return true;
}

function validateNode(value, node, path, errors) {
  const allowedTypes = Array.isArray(node.type) ? node.type : [node.type];
  if (node.type !== undefined && !allowedTypes.some((type) => hasType(value, type))) {
    errors.push(`${path}: expected ${allowedTypes.join(' or ')}`);
    return;
  }
  if (Object.hasOwn(node, 'const') && value !== node.const) {
    errors.push(`${path}: expected ${JSON.stringify(node.const)}`);
  }
  if (node.enum && !node.enum.includes(value)) {
    errors.push(`${path}: expected one of ${node.enum.map((v) => JSON.stringify(v)).join(', ')}`);
  }
  if (typeof value === 'string') {
    if (node.minLength !== undefined && [...value].length < node.minLength) {
      errors.push(`${path}: must contain at least ${node.minLength} character(s)`);
    }
    if (node.format === 'date-time' && !isDateTime(value)) {
      errors.push(`${path}: invalid RFC 3339 date-time (timezone required)`);
    }
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    for (const property of node.required ?? []) {
      if (!Object.hasOwn(value, property)) errors.push(`${path}.${property}: required field missing`);
    }
    for (const [name, child] of Object.entries(value)) {
      if (Object.hasOwn(node.properties ?? {}, name)) {
        validateNode(child, node.properties[name], `${path}.${name}`, errors);
      } else if (node.additionalProperties === false) {
        errors.push(`${path}.${name}: unexpected field`);
      }
    }
  }
}

export function validateSnapshot(snapshot, schema) {
  checkSchemaKeywords(schema);
  const errors = [];
  validateNode(snapshot, schema, '$', errors);
  return errors;
}
