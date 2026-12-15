import {BouncingDot} from '../components/BouncingDot';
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
  onClose: () => void;
  /** 常に手前に出る小窓を開く。開けないときは渡さない */
  onMini?: () => void;
};

// READY の次だけ点が広がり、ほかの区間は即切り替える。減った部分は、同じ色の暗いトーンで見える
export function RunScreen({segments, timer, now, onTogglePause, onPrev, onNext, onClose, onMini}: Props) {
  const done = timer.status === 'done';
  const phase = done ? null : phasesOf(segments)[timer.index];
  const left = done ? 0 : leftMs(timer, now);
  const leftRatio = phase ? left / (phase.sec * 1e3) : 1;
  const index = done ? segments.length : timer.index; // 0 は READY
  const paused = timer.status === 'paused';
  return (
    <div className={`${s.run} ${phase?.kind === 'ready' ? s.ready : ''}`}>
      {phase?.kind === 'ready' ? (
        <BouncingDot elapsedMs={phase.sec * 1e3 - left} paused={paused} />
      ) : (
        <div className={`${s.color} ${s[phase?.kind ?? 'done']}`}>
          {/* 幅で縮める (transform の拡大縮小は、端末の GPU 描画で縞が出た) */}
          <div className={s.fill} style={{width: `${leftRatio * 100}%`}} />
        </div>
      )}
      <div className={s.status}>{phase ? <><span>{phase.kind} · </span>{mmss(Math.ceil(left / 1e3))}</> : 'Done'}</div>
      {onMini && !done && <div className={s.mini}><IconButton icon="mini" label="Mini window" tone="overlay" onClick={onMini} /></div>}
      <div className={s.close}><IconButton icon="close" label="Stop" tone="overlay" onClick={onClose} /></div>
      <div className={s.foot}>
        {!done && (
          <div className={s.controls}>
            <IconButton icon="prev" label="Previous" tone="overlay" onClick={onPrev} />
            <IconButton icon={paused ? 'play' : 'pause'} label={paused ? 'Resume' : 'Pause'} tone="overlay" onClick={onTogglePause} />
            <IconButton icon="next" label="Next" tone="overlay" onClick={onNext} />
          </div>
        )}
        <div className={s.progress}>
          <span className={s.count}>{index}/{segments.length}</span>
          <SegmentBar segments={segments} progress={{index: index - 1, ratio: done ? 1 : 1 - leftRatio}} />
        </div>
      </div>
    </div>
  );
}
