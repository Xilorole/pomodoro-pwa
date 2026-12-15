import {useState} from 'react';
import {IconButton} from '../components/IconButton';
import {PrimaryButton} from '../components/PrimaryButton';
import {SegmentBar} from '../components/SegmentBar';
import {Stepper} from '../components/Stepper';
import {amount, clock, duration} from '../core/format';
import {FALLBACK_NAME, segmentsOf, stepPlan, totalSec, type PlanField, type Preset} from '../core/plan';
import {READY_SEC} from '../core/timer';
import s from './EditScreen.module.css';
import {Layout} from './Layout';

type Props = {
  title: string;
  initial: Preset;
  now: number;
  onSave: (preset: Preset) => void;
  onBack: () => void;
  /** 新規作成では、まだ消すものがないので渡さない */
  onDelete?: () => void;
};

export function EditScreen({title, initial, now, onSave, onBack, onDelete}: Props) {
  const [draft, setDraft] = useState(initial);
  const total = totalSec(draft);
  const stepper = (field: PlanField) => ({
    atMin: stepPlan(draft, field, -1)[field] === draft[field],
    atMax: stepPlan(draft, field, 1)[field] === draft[field],
    onStep: (dir: 1 | -1) => setDraft(d => stepPlan(d, field, dir)),
  });
  return (
    <Layout footer={
      <PrimaryButton onClick={() => onSave({...draft, name: draft.name.trim() || FALLBACK_NAME})}>Save</PrimaryButton>
    }>
      <header className={s.header}>
        <IconButton icon="back" label="Back" onClick={onBack} />
        <h1>{title}</h1>
        {onDelete && <IconButton icon="delete" label="Delete" tone="danger" onClick={onDelete} />}
      </header>
      <input
        className={s.name} value={draft.name} maxLength={24} placeholder="Name" aria-label="Name" autoComplete="off"
        onChange={e => setDraft({...draft, name: e.target.value})}
      />
      <Stepper label="Work" tone="work" {...amount(draft.workSec)} {...stepper('workSec')} />
      <Stepper label="Rest" tone="rest" {...amount(draft.restSec)} {...stepper('restSec')} />
      <Stepper label="Cycles" value={draft.cycles} unit="SETS" {...stepper('cycles')} />
      <div className={s.preview}>
        <SegmentBar segments={segmentsOf(draft)} />
        <small>{duration(total)} · Ends {clock(now + (READY_SEC + total) * 1e3)}</small>
      </div>
    </Layout>
  );
}
