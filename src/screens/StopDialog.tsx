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
  const keepGoing = () => {
    const opened = dialog.current!.getAnimations({subtree: true}).filter(a => a.playbackRate > 0);
    if (!opened.length) return; // もう閉じ始めている
    opened.forEach(a => a.reverse());
    // 途中で中断されても、必ず閉じる
    void Promise.allSettled(opened.map(a => a.finished)).then(onKeepGoing);
  };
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
          <button type="button" className={s.stop} onClick={onStop}>Stop</button>
        </div>
      </div>
    </dialog>
  );
}
