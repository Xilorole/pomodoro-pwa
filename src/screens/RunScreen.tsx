import {IconButton} from '../components/IconButton';
import {SegmentBar} from '../components/SegmentBar';
import {mmss} from '../core/format';
import type {Segment} from '../core/plan';
import {leftMs, phasesOf, type Snapshot} from '../core/timer';
import s from './RunScreen.module.css';

type Props = Snapshot & {
  segments: Segment[];
  onTogglePause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onStop: () => void;
};

// 区間が変わったら色は即切り替える。減った部分は、同じ色の暗いトーンで見える
export function RunScreen({segments, timer, now, onTogglePause, onPrev, onNext, onStop}: Props) {
  const done = timer.status === 'done';
  const phase = done ? null : phasesOf(segments)[timer.index];
  const left = done ? 0 : leftMs(timer, now);
  const leftRatio = phase ? left / (phase.sec * 1e3) : 1;
  const index = done ? segments.length : timer.index; // 0 は READY
  const paused = timer.status === 'paused';
  return (
    <div className={`${s.run} ${s[phase?.kind ?? 'done']}`}>
      {/* 幅で縮める (transform の拡大縮小は、端末の GPU 描画で縞が出た) */}
      <div className={s.fill} style={{width: `${leftRatio * 100}%`}} />
      <div className={s.status}>{phase ? `${phase.kind} · ${mmss(Math.ceil(left / 1e3))}` : 'Done'}</div>
      <div className={s.stop}><IconButton icon="close" label="Stop" tone="overlay" onClick={onStop} /></div>
      <div className={s.foot}>
        {!done && (
          <div className={s.controls}>
            <IconButton icon="prev" label="Previous" tone="overlay" onClick={onPrev} />
            <IconButton icon={paused ? 'play' : 'pause'} label={paused ? 'Resume' : 'Pause'} tone="overlay" onClick={onTogglePause} />
            <IconButton icon="next" label="Next" tone="overlay" onClick={onNext} />
          </div>
        )}
        <div className={s.progress}>
          <span>{index}/{segments.length}</span>
          <SegmentBar segments={segments} progress={{index: index - 1, ratio: done ? 1 : 1 - leftRatio}} />
        </div>
      </div>
    </div>
  );
}
