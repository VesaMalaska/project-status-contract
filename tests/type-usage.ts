import type { ProjectStatusSnapshotV1 } from '../types/project-status.d.ts';

const valid: ProjectStatusSnapshotV1 = {
  schemaVersion: 1,
  updatedAt: '2026-12-03T12:15:30+02:00',
  state: 'waiting',
  currentWork: 'A project workflow task',
  lastCompleted: null,
  nextAction: null,
  needsHumanAttention: true,
  attentionReason: 'Owner review required',
};

const unknown: ProjectStatusSnapshotV1 = {
  schemaVersion: 1,
  updatedAt: '2026-12-03T10:00:00Z',
  state: 'unknown',
  currentWork: null,
  lastCompleted: null,
  nextAction: null,
  needsHumanAttention: null,
};

// @ts-expect-error version 2 is not part of this v1 contract
const invalidVersion: ProjectStatusSnapshotV1 = { ...valid, schemaVersion: 2 };
// @ts-expect-error "running" would imply unsupported agent liveness
const invalidState: ProjectStatusSnapshotV1 = { ...valid, state: 'running' };
// @ts-expect-error nullable is not the same as optional for nextAction
const missingNextAction: ProjectStatusSnapshotV1 = { ...valid, nextAction: undefined };

void [valid, unknown, invalidVersion, invalidState, missingNextAction];
