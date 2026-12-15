import {useLayoutEffect, useRef} from 'react';
import s from './BouncingDot.module.css';

/** 1 秒ごとに画面の中央でぶつかって跳ね返る点。滑らかに動くように CSS アニメーションで描き、時刻だけ合わせる */
export function BouncingDot({elapsedMs, paused}: {elapsedMs: number; paused: boolean}) {
  const dot = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const [bounce] = dot.current!.getAnimations();
    // 最初の表示、やり直し、画面を離れたあとのずれを直す。毎回合わせると、動きがかくつく
    if (bounce && Math.abs(Number(bounce.currentTime) - elapsedMs) > 50) bounce.currentTime = elapsedMs;
  }, [elapsedMs]);
  return (
    <>
      <div ref={dot} className={s.dot} style={{animationPlayState: paused ? 'paused' : 'running'}} />
      <div className={s.floor} />
    </>
  );
}
