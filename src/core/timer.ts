import {segmentsOf, type Plan, type Segment} from './plan';

// 終了時刻の絶対値 (ms) で数えるので、描画が止まってもずれない
export type Phase = Segment | {kind: 'ready'; sec: number};
export type Timer =
  | {status: 'running'; index: number; endAt: number}
  | {status: 'paused'; index: number; leftMs: number}
  | {status: 'done'};
export type Cue = 'count' | 'work' | 'rest' | 'done';
export type Snapshot = {timer: Timer; now: number};
/** 実行中のタイマー。これだけあれば、途中から再開できる */
export type Session = {plan: Plan; timer: Timer};

// 点が落ちてくる 1 秒と、秒読みの 3 秒
export const READY_SEC = 4;
export const phasesOf = (segments: Segment[]): Phase[] => [{kind: 'ready', sec: READY_SEC}, ...segments];

// 区間 index を now から始める。最後の次なら完了
export const startAt = (phases: Phase[], index: number, now: number): Timer =>
  index < phases.length ? {status: 'running', index, endAt: now + phases[index].sec * 1e3} : {status: 'done'};

export const startSession = (plan: Plan, now: number): Session => ({plan, timer: startAt(phasesOf(segmentsOf(plan)), 0, now)});

// 現在時刻まで進める。スリープで複数の区間をまたいでも追いつく
export function advance(phases: Phase[], timer: Timer, now: number): Timer {
  let t = timer;
  while (t.status === 'running' && t.endAt <= now) t = startAt(phases, t.index + 1, t.endAt);
  return t;
}

export function togglePause(timer: Timer, now: number): Timer {
  switch (timer.status) {
    case 'running': return {status: 'paused', index: timer.index, leftMs: timer.endAt - now};
    case 'paused': return {status: 'running', index: timer.index, endAt: now + timer.leftMs};
    case 'done': return timer;
  }
}

export const skip = (phases: Phase[], timer: Timer, dir: 1 | -1, now: number): Timer =>
  timer.status === 'done' ? timer : startAt(phases, Math.max(Math.min(timer.index, 1), timer.index + dir), now);

export const leftMs = (timer: Exclude<Timer, {status: 'done'}>, now: number) =>
  timer.status === 'running' ? timer.endAt - now : timer.leftMs;

// 前回から今回の間に鳴らす音。区間の切り替わりか、残り 3 秒からの秒読み
export function cueBetween(phases: Phase[], prev: Snapshot, next: Snapshot): Cue | null {
  if (prev.timer.status === 'done') return null;
  if (next.timer.status === 'done') return 'done';
  if (prev.timer.index !== next.timer.index) {
    const {kind} = phases[next.timer.index];
    return kind === 'ready' ? null : kind;
  }
  const before = Math.ceil(leftMs(prev.timer, prev.now) / 1e3), after = Math.ceil(leftMs(next.timer, next.now) / 1e3);
  return after <= 3 && after < before ? 'count' : null;
}
