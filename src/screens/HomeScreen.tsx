import {useEffect, useRef, useState, type CSSProperties} from 'react';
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
  /** 直前に保存したプリセットの番号 */
  saved?: number;
  now: number;
  toast?: ToastContent;
  onSelect: (index: number) => void;
  onEdit: (index: number) => void;
  onNew: () => void;
  onStart: () => void;
};

/** 次の画面へ移る動き。from の位置 (inset) から面を広げ、次の画面の背景色 to になったら then を呼ぶ */
type Leaving = {from: string; to: 'var(--selected)' | 'var(--bg)'; then: () => void};

export function HomeScreen({presets, selected, removed, saved, now, toast, onSelect, onEdit, onNew, onStart}: Props) {
  const row = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState<Leaving>();
  const preset = presets.at(selected);
  // 一覧が長いと、保存した行が画面の外にあることがある
  useEffect(() => { if (saved !== undefined) row.current?.scrollIntoView({block: 'nearest'}); }, [saved]);
  const leave = (origin: HTMLElement, to: Leaving['to'], then: () => void) => {
    if (leaving) return;
    const r = origin.getBoundingClientRect();
    setLeaving({from: `${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px`, to, then});
  };
  const rows = presets.map((p, i) => (
    <PresetRow
      key={i} ref={i === selected ? row : undefined} preset={p} selected={i === selected} saved={i === saved}
      onSelect={() => onSelect(i)} onEdit={() => leave(row.current!, 'var(--bg)', () => onEdit(i))}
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
      <PrimaryButton disabled={!preset} onClick={() => leave(row.current!, 'var(--selected)', onStart)}>Start</PrimaryButton>
    </>}>
      <div className={s.list}>
        {rows}
        <button type="button" className={s.add} onClick={e => leave(e.currentTarget, 'var(--bg)', onNew)}>+ New</button>
      </div>
      {leaving && (
        <div className={s.grow} style={{'--from': leaving.from, '--to': leaving.to} as CSSProperties} onAnimationEnd={leaving.then} />
      )}
    </Layout>
  );
}
