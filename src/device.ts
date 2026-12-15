// 音、振動、画面常時表示
import type {Cue} from './core/timer';

let ctx: AudioContext | undefined;
// 音はユーザー操作の中でしか有効にできない
export function unlockAudio() {
  ctx ??= new AudioContext();
  void ctx.resume();
}

function beep(hz: number, sec: number, delay = 0) {
  if (ctx?.state !== 'running') return; // 止まっている間に予約すると、有効になった瞬間にまとめて鳴る
  const t = ctx.currentTime + delay, osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.frequency.value = hz;
  gain.gain.setValueAtTime(0.4, t);
  gain.gain.exponentialRampToValueAtTime(1e-4, t + sec);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + sec);
}

export function playCue(cue: Cue) {
  switch (cue) {
    case 'count': beep(880, 0.12); return;
    case 'work': beep(1175, 0.4); break;
    case 'rest': beep(660, 0.4); break;
    case 'done': [0, 0.25, 0.5].forEach(d => beep(1175, 0.15, d)); break;
  }
  navigator.vibrate?.(cue === 'done' ? [120, 80, 120, 80, 120] : 200);
}

/** 画面を消さないようにする。戻り値を呼ぶと解除する */
export function keepAwake() {
  if (!('wakeLock' in navigator)) return () => {};
  let active = true, lock: WakeLockSentinel | undefined;
  const acquire = () => {
    if (document.hidden) return;
    navigator.wakeLock.request('screen').then(l => {
      if (active) lock = l; else void l.release();
    }, console.error);
  };
  acquire();
  document.addEventListener('visibilitychange', acquire); // 画面を離れると OS が解除する
  return () => {
    active = false;
    document.removeEventListener('visibilitychange', acquire);
    void lock?.release();
  };
}
