import * as migration_20260801_150524_initial from './20260801_150524_initial';

export const migrations = [
  {
    up: migration_20260801_150524_initial.up,
    down: migration_20260801_150524_initial.down,
    name: '20260801_150524_initial'
  },
];
