import {useEffect, useRef} from 'react';
import s from './StopDialog.module.css';

type Props = {onStop: () => void; onKeepGoing: () => void};

/** 途中で止める前の警告。出ている間もタイマーは進む */
export function StopDialog({onStop, onKeepGoing}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    // 終わりの時刻をそろえておくと、逆再生したときに帯、黒の順に消える
    const effects = d.getAnimations({subtree: true}).map(a => a.effect!);
    const ends = effects.map(e => Number(e.getComputedTiming().endTime));
    effects.forEach((e, i) => e.updateTiming({endDelay: Math.max(...ends) - ends[i]}));
    return () => d.close();
  }, []);
  const closing = useRef(false);
  const close = (animate: (opened: Animation[]) => Animation[], then: () => void) => {
    if (closing.current) return;
    closing.current = true;
    const animations = animate(dialog.current!.getAnimations({subtree: true}));
    // 途中で中断されても、必ず閉じる
    void Promise.allSettled(animations.map(a => a.finished)).then(then);
  };
  const keepGoing = () => close(opened => {
    opened.forEach(a => a.reverse());
    return opened;
  }, onKeepGoing);
  // 帯を線に戻しながら、画面をホームの行と同じ色の面にする。ホームはこの面を行へ縮める
  const stop = () => close(opened => {
    const band = opened.find(a => (a.effect as KeyframeEffect).pseudoElement === null)!;
    band.reverse();
    return [dialog.current!.animate({background: 'var(--selected)', opacity: 1}, {
      pseudoElement: '::backdrop', duration: Number(band.effect!.getComputedTiming().duration), easing: 'ease-in', fill: 'forwards',
    })];
  }, onStop);
  return (
    <dialog
      ref={dialog} className={s.dialog} aria-labelledby="stop-title"
      onCancel={e => { e.preventDefault(); keepGoing(); }} // Esc と Android の戻る操作
      onClick={e => { if (e.target === e.currentTarget) keepGoing(); }} // 帯の外側
    >
      <div className={s.band}>
        <h2 id="stop-title">Stop timer?</h2>
        <div className={s.actions}>
          <button type="button" onClick={keepGoing}>Keep going</button>
          <button type="button" className={s.stop} onClick={stop}>Stop</button>
        </div>
      </div>
    </dialog>
  );
}
