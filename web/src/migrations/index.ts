import * as migration_20261219_075713_initial from './20261219_075713_initial';

export const migrations = [
  {
    up: migration_20261219_075713_initial.up,
    down: migration_20261219_075713_initial.down,
    name: '20261219_075713_initial'
  },
];
