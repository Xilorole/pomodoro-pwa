import {useEffect, useRef, useState} from 'react';
import {advance, cueBetween, skip, startAt, togglePause, type Cue, type Phase, type Snapshot, type Timer} from './core/timer';

export function useTimer(phases: Phase[], onCue: (cue: Cue) => void) {
  const [snapshot, setSnapshot] = useState<Snapshot>(() => {
    const now = Date.now();
    return {timer: startAt(phases, 0, now), now};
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
  useEffect(() => {
    if (done) return;
    const id = setInterval(() => update((t, now) => advance(phases, t, now)), 50);
    return () => clearInterval(id);
  }, [done]); // phases と onCue は、実行中に変わらない
  return {
    ...snapshot,
    togglePause: () => update(togglePause),
    prev: () => update((t, now) => skip(phases, t, -1, now)),
    next: () => update((t, now) => skip(phases, t, 1, now)),
  };
}
