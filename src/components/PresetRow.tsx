import type {Ref} from 'react';
import {duration, planText} from '../core/format';
import {segmentsOf, totalSec, type Preset} from '../core/plan';
import {IconButton} from './IconButton';
import s from './PresetRow.module.css';
import {SegmentBar} from './SegmentBar';
import {Wave} from './Wave';

type Props = {
  preset: Preset;
  selected: boolean;
  /** 保存した直後 */
  saved?: boolean;
  onSelect: () => void;
  onEdit: () => void;
  ref?: Ref<HTMLDivElement>;
};

export function PresetRow({preset, selected, saved, onSelect, onEdit, ref}: Props) {
  return (
    <div ref={ref} className={`${s.row} ${selected ? s.selected : ''}`}>
      <button type="button" className={s.pick} aria-pressed={selected} onClick={onSelect}>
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
      {saved && <Wave />}
    </div>
  );
}
