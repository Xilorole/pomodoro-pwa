import {useLayoutEffect, useRef} from 'react';
import s from './BouncingDot.module.css';

/** 最初の 1 秒で画面の上から落ち、その後は 1 秒ごとに中央でぶつかって跳ね返る点。滑らかに動くように CSS アニメーションで描き、時刻だけ合わせる */
export function BouncingDot({elapsedMs, paused}: {elapsedMs: number; paused: boolean}) {
  const dot = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const animations = dot.current!.getAnimations(); // 落下と跳ね返り。どちらも表示した時刻から数える
    // 最初の表示、やり直し、画面を離れたあとのずれを直す。毎回合わせると、動きがかくつく
    const bounce = animations.at(-1);
    if (bounce && Math.abs(Number(bounce.currentTime) - elapsedMs) > 50) animations.forEach(a => { a.currentTime = elapsedMs; });
  }, [elapsedMs]);
  return (
    <>
      <div ref={dot} className={s.dot} style={{animationPlayState: paused ? 'paused' : 'running'}} />
      <div className={s.floor} />
    </>
  );
}
