// プランは「作業 → 休憩」の繰り返しだけ。最後の休憩は省く。
export type Plan = {workSec: number; restSec: number; cycles: number};
export type Preset = Plan & {name: string};
export type PlanField = keyof Plan;
export type Segment = {kind: 'work' | 'rest'; sec: number};

export const DEFAULT_PRESETS: readonly Preset[] = [
  {name: 'Pomodoro', workSec: 1500, restSec: 300, cycles: 4},
  {name: 'Intervals', workSec: 30, restSec: 10, cycles: 8},
];
export const NEW_PRESET: Preset = {name: '', workSec: 1500, restSec: 300, cycles: 4};
export const FALLBACK_NAME = 'Custom';

const LIMITS: Record<PlanField, readonly [min: number, max: number]> = {
  workSec: [5, 10800],
  restSec: [5, 10800],
  cycles: [1, 99],
};

export const isValidPlan = (p: Plan) =>
  (Object.keys(LIMITS) as PlanField[]).every(f => Number.isInteger(p[f]) && p[f] >= LIMITS[f][0] && p[f] <= LIMITS[f][1]);

export const samePlan = (a: Plan, b: Plan) =>
  a.workSec === b.workSec && a.restSec === b.restSec && a.cycles === b.cycles;

export const segmentsOf = (p: Plan): Segment[] =>
  Array.from({length: p.cycles}, (): Segment[] => [{kind: 'work', sec: p.workSec}, {kind: 'rest', sec: p.restSec}])
    .flat()
    .slice(0, -1);

export const totalSec = (p: Plan) => p.workSec * p.cycles + p.restSec * (p.cycles - 1);

// 時間は 1 分未満なら 5 秒、1 分以上なら 1 分ずつ変える
export function stepPlan<P extends Plan>(p: P, field: PlanField, dir: 1 | -1): P {
  const v = p[field];
  const size = field === 'cycles' ? 1 : (dir > 0 ? v : v - 1) < 60 ? 5 : 60;
  const [min, max] = LIMITS[field];
  return {...p, [field]: Math.min(max, Math.max(min, v + dir * size))};
}

// "w25,r5" と "4" を読む。形式が違えば null
export function parsePlan(plan: string, cycles: string | null): Plan | null {
  const m = /^w(\d+)(s?),r(\d+)(s?)$/i.exec(plan);
  if (!m) return null;
  const p = {workSec: +m[1] * (m[2] ? 1 : 60), restSec: +m[3] * (m[4] ? 1 : 60), cycles: +(cycles ?? 1)};
  return isValidPlan(p) ? p : null;
}
