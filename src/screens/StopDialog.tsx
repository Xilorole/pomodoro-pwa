import {useEffect, useRef} from 'react';
import s from './StopDialog.module.css';

type Props = {onStop: () => void; onKeepGoing: () => void};

/** 途中で止める前の警告。出ている間もタイマーは進む */
export function StopDialog({onStop, onKeepGoing}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={dialog} className={s.dialog} aria-labelledby="stop-title"
      onCancel={onKeepGoing} // Esc と Android の戻る操作
      onClick={e => { if (e.target === e.currentTarget) onKeepGoing(); }} // 帯の外側
    >
      <div className={s.band}>
        <h2 id="stop-title">Stop timer?</h2>
        <div className={s.actions}>
          <button type="button" onClick={onKeepGoing}>Keep going</button>
          <button type="button" className={s.stop} onClick={onStop}>Stop</button>
        </div>
      </div>
    </dialog>
  );
}
