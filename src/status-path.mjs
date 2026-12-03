import { join } from 'node:path';

export function statusLocation(cwd = process.cwd()) {
  return {
    dir: join(cwd, '.project-status'),
    file: join(cwd, '.project-status', 'status.json'),
  };
}
