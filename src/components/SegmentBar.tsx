import type {CSSProperties} from 'react';
import type {Segment} from '../core/plan';
import s from './SegmentBar.module.css';

/** 時間に比例した細い帯。progress を渡すと、区間の色の代わりに経過を白で塗る (実行画面) */
export function SegmentBar({segments, progress}: {segments: Segment[]; progress?: {index: number; ratio: number}}) {
  const done = (i: number) => !progress || i > progress.index ? 0 : i < progress.index ? 1 : progress.ratio;
  return (
    <div className={`${s.bar} ${progress ? s.progress : s.plan}`} style={{'--count': segments.length} as CSSProperties}>
      {segments.map((seg, i) => (
        <i key={i} className={progress ? s.track : s[seg.kind]} style={{flexGrow: seg.sec}}>
          {progress && <b style={{width: `${done(i) * 100}%`}} />}
        </i>
      ))}
    </div>
  );
}
