import type {Preset} from './core/plan';

export const PRESETS: Preset[] = [
  {name: 'Pomodoro', workSec: 1500, restSec: 300, cycles: 4},
  {name: 'Deep Work', workSec: 3000, restSec: 600, cycles: 3},
  {name: 'Intervals', workSec: 30, restSec: 10, cycles: 8},
];
export const NOW = new Date(2026, 0, 1, 21, 40).getTime();
