import * as migration_20261219_075713_initial from './20261219_075713_initial';
import * as migration_20261230_145948_legal_details from './20261230_145948_legal_details';

export const migrations = [
  {
    up: migration_20261219_075713_initial.up,
    down: migration_20261219_075713_initial.down,
    name: '20261219_075713_initial',
  },
  {
    up: migration_20261230_145948_legal_details.up,
    down: migration_20261230_145948_legal_details.down,
    name: '20261230_145948_legal_details'
  },
];
