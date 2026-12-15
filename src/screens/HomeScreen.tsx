import {useLayoutEffect, useRef, useState, type CSSProperties} from 'react';
import {PresetRow} from '../components/PresetRow';
import {PrimaryButton} from '../components/PrimaryButton';
import {Toast, type ToastContent} from '../components/Toast';
import {clock, duration} from '../core/format';
import {totalSec, type Preset} from '../core/plan';
import {READY_SEC} from '../core/timer';
import s from './HomeScreen.module.css';
import {Layout} from './Layout';

/** どこからホームに戻ったか。前の画面の面を、関係のある行か「+ New」へ縮める */
export type Arrival =
  | {from: 'run'; surface: 'var(--selected)' | 'var(--done)'}
  | {from: 'edit'}
  | {from: 'new'}
  | {from: 'save'; index: number}
  | {from: 'delete'; index: number; preset: Preset};

type Props = {
  presets: Preset[];
  selected: number;
  arrival?: Arrival;
  now: number;
  toast?: ToastContent;
  /** 途中で止めた直後だけ渡す。止めたタイマーに戻る */
  onResume?: () => void;
  onSelect: (index: number) => void;
  onEdit: (index: number) => void;
  onNew: () => void;
  onStart: () => void;
};

const insetOf = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  return `${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px`;
};

/** 次の画面へ移る動き。from の位置 (inset) から面を広げ、次の画面の背景色 to になったら then を呼ぶ */
type Leaving = {from: string; to: 'var(--selected)' | 'var(--bg)'; then: () => void};

export function HomeScreen({presets, selected, arrival, now, toast, onResume, onSelect, onEdit, onNew, onStart}: Props) {
  const row = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState<Leaving>();
  const preset = presets.at(selected);
  const add = useRef<HTMLButtonElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const [shrink, setShrink] = useState<{from: string; to: string}>(); // 最初の色と、縮む先の位置 (inset)
  useLayoutEffect(() => {
    if (!arrival) return;
    const target = {run: row, edit: row, new: add, save: row, delete: ghost}[arrival.from].current!;
    // 一覧が長いと、縮む先が画面の外にあることがある
    target.scrollIntoView({block: 'nearest'});
    setShrink({from: arrival.from === 'run' ? arrival.surface : 'var(--bg)', to: insetOf(target)});
  }, [arrival]);
  const leave = (origin: HTMLElement, to: Leaving['to'], then: () => void) => {
    if (leaving) return;
    setLeaving({from: insetOf(origin), to, then});
  };
  const rows = presets.map((p, i) => (
    <PresetRow
      key={i} ref={i === selected ? row : undefined} preset={p} selected={i === selected} saved={arrival?.from === 'save' && i === arrival.index}
      onSelect={() => onSelect(i)} onEdit={() => leave(row.current!, 'var(--bg)', () => onEdit(i))}
    />
  ));
  // 削除した行は、元の位置で閉じる動きだけを見せる
  if (arrival?.from === 'delete') rows.splice(arrival.index, 0, (
    <div key="removed" ref={ghost} className={s.removed} inert>
      <div><PresetRow preset={arrival.preset} selected onSelect={() => {}} onEdit={() => {}} /></div>
    </div>
  ));
  return (
    <Layout footer={<>
      {onResume && (
        <div className={s.toast}>
          <Toast message="Stopped" action={{label: 'Resume', run: () => leave(row.current!, 'var(--selected)', onResume)}} />
        </div>
      )}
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
        <button ref={add} type="button" className={s.add} onClick={e => leave(e.currentTarget, 'var(--bg)', onNew)}>+ New</button>
      </div>
      {shrink && (
        <div
          className={s.shrink} style={{'--from': shrink.from, '--to': shrink.to} as CSSProperties}
          onAnimationEnd={() => setShrink(undefined)}
        />
      )}
      {leaving && (
        <div className={s.grow} style={{'--from': leaving.from, '--to': leaving.to} as CSSProperties} onAnimationEnd={leaving.then} />
      )}
    </Layout>
  );
}
