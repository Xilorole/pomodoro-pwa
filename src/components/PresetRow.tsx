import {useRef, type Ref} from 'react';
import {duration, planText} from '../core/format';
import {segmentsOf, totalSec, type Preset} from '../core/plan';
import {IconButton} from './IconButton';
import s from './PresetRow.module.css';
import {SegmentBar} from './SegmentBar';

type Props = {
  preset: Preset;
  selected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  /** 0.6 秒の長押し */
  onDelete: () => void;
  ref?: Ref<HTMLDivElement>;
};

export function PresetRow({preset, selected, onSelect, onEdit, onDelete, ref}: Props) {
  const timer = useRef<number>(undefined);
  const fired = useRef(false);
  const cancel = () => clearTimeout(timer.current);
  const press = () => {
    fired.current = false;
    timer.current = window.setTimeout(() => { fired.current = true; onDelete(); }, 600);
  };
  return (
    <div ref={ref} className={`${s.row} ${selected ? s.selected : ''}`}>
      <button
        type="button" className={s.pick} aria-pressed={selected}
        onPointerDown={press} onPointerUp={cancel} onPointerCancel={cancel} onPointerLeave={cancel}
        onContextMenu={e => e.preventDefault()}
        onClick={() => { if (!fired.current) onSelect(); fired.current = false; }}
      >
        <span className={s.top}>
          <span className={s.name}>{preset.name}</span>
          <span className={s.total}>{duration(totalSec(preset))}</span>
        </span>
        <span className={s.plan}>{planText(preset)}</span>
      </button>
      <div className={s.fold} inert={!selected}>
        <div className={s.clip}>
          <div className={s.more}>
            <SegmentBar segments={segmentsOf(preset)} />
            <IconButton icon="edit" label="Edit" tone="bare" onClick={onEdit} />
          </div>
        </div>
      </div>
    </div>
  );
}
