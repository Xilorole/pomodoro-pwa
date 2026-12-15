import {useRef, useState, type CSSProperties} from 'react';
import {PresetRow} from '../components/PresetRow';
import {PrimaryButton} from '../components/PrimaryButton';
import {Toast, type ToastContent} from '../components/Toast';
import {clock, duration} from '../core/format';
import {totalSec, type Preset} from '../core/plan';
import {READY_SEC} from '../core/timer';
import s from './HomeScreen.module.css';
import {Layout} from './Layout';

export type Removed = {index: number; preset: Preset};

type Props = {
  presets: Preset[];
  selected: number;
  /** 直前に削除したプリセット。元の位置で閉じる動きだけを見せる */
  removed?: Removed;
  now: number;
  toast?: ToastContent;
  onSelect: (index: number) => void;
  onEdit: (index: number) => void;
  onNew: () => void;
  onStart: () => void;
};

export function HomeScreen({presets, selected, removed, now, toast, onSelect, onEdit, onNew, onStart}: Props) {
  const row = useRef<HTMLDivElement>(null);
  const [from, setFrom] = useState<string>(); // START で広げる塗りの、最初の位置 (inset)
  const preset = presets.at(selected);
  const start = () => {
    const r = row.current!.getBoundingClientRect();
    setFrom(`${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px`);
  };
  const rows = presets.map((p, i) => (
    <PresetRow
      key={i} ref={i === selected ? row : undefined} preset={p} selected={i === selected}
      onSelect={() => onSelect(i)} onEdit={() => onEdit(i)}
    />
  ));
  if (removed) rows.splice(removed.index, 0, (
    <div key="removed" className={s.removed} inert>
      <div><PresetRow preset={removed.preset} selected onSelect={() => {}} onEdit={() => {}} /></div>
    </div>
  ));
  return (
    <Layout footer={<>
      {toast && <div className={s.toast}><Toast {...toast} /></div>}
      {preset && (
        <div className={s.end}>
          <b>Ends {clock(now + (READY_SEC + totalSec(preset)) * 1e3)}</b>
          <small>{duration(totalSec(preset))}</small>
        </div>
      )}
      <PrimaryButton disabled={!preset || from !== undefined} onClick={start}>Start</PrimaryButton>
    </>}>
      <div className={s.list}>
        {rows}
        <button type="button" className={s.add} onClick={onNew}>+ New</button>
      </div>
      {from && <div className={s.grow} style={{'--from': from} as CSSProperties} onAnimationEnd={onStart} />}
    </Layout>
  );
}
