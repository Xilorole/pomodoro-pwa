import {useEffect, useRef, useState} from 'react';
import {advance, cueBetween, skip, togglePause, type Cue, type Phase, type Snapshot, type Timer} from './core/timer';

export function useTimer(phases: Phase[], initial: Timer, onCue: (cue: Cue) => void) {
  const [snapshot, setSnapshot] = useState<Snapshot>(() => {
    const now = Date.now();
    return {timer: advance(phases, initial, now), now};
  });
  const latest = useRef(snapshot);
  const update = (change: (timer: Timer, now: number) => Timer) => {
    const prev = latest.current, now = Date.now(), next = {timer: change(prev.timer, now), now};
    latest.current = next;
    setSnapshot(next);
    const cue = cueBetween(phases, prev, next);
    if (cue) onCue(cue);
  };
  const done = snapshot.timer.status === 'done';
  // READY の間は、点がぶつかる瞬間に音を合わせるため、細かく確かめる
  const interval = snapshot.timer.status !== 'done' && snapshot.timer.index === 0 ? 10 : 50;
  useEffect(() => {
    if (done) return;
    const id = setInterval(() => update((t, now) => advance(phases, t, now)), interval);
    return () => clearInterval(id);
  }, [done, interval]); // phases と onCue は、実行中に変わらない
  return {
    ...snapshot,
    togglePause: () => update(togglePause),
    prev: () => update((t, now) => skip(phases, t, -1, now)),
    next: () => update((t, now) => skip(phases, t, 1, now)),
  };
}
