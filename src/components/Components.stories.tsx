import type {Decorator, StoryObj} from '@storybook/react-vite';
import {useState} from 'react';
import {fn} from 'storybook/test';
import {amount} from '../core/format';
import {segmentsOf, stepPlan} from '../core/plan';
import {PRESETS} from '../storyData';
import {ICON_NAMES} from './Icon';
import {IconButton} from './IconButton';
import {PresetRow} from './PresetRow';
import {PrimaryButton} from './PrimaryButton';
import {SegmentBar} from './SegmentBar';
import {Stepper} from './Stepper';
import {Toast} from './Toast';

const padded: Decorator = Story => <div style={{display: 'grid', gap: 16, maxWidth: 480, padding: 16}}><Story /></div>;
export default {title: 'Components', decorators: [padded]};

const rowActions = {onSelect: fn(), onEdit: fn(), onDelete: fn()};
export const PresetRows: StoryObj = {
  render: () => <>
    <PresetRow preset={PRESETS[0]} selected {...rowActions} />
    <PresetRow preset={PRESETS[1]} selected={false} {...rowActions} />
    <PresetRow preset={{...PRESETS[2], name: 'A very long preset name'}} selected {...rowActions} />
  </>,
};

export const Steppers: StoryObj = {
  render: function Render() {
    const [p, setP] = useState(PRESETS[2]);
    return <>
      <Stepper label="Work" tone="work" {...amount(p.workSec)} onStep={d => setP(q => stepPlan(q, 'workSec', d))} />
      <Stepper label="Rest" tone="rest" {...amount(p.restSec)} onStep={d => setP(q => stepPlan(q, 'restSec', d))} />
      <Stepper label="At min" value={1} unit="SETS" atMin onStep={fn()} />
    </>;
  },
};

export const SegmentBars: StoryObj = {
  render: () => <>
    {PRESETS.map(p => <div key={p.name} style={{display: 'flex'}}><SegmentBar segments={segmentsOf(p)} /></div>)}
    <div style={{display: 'flex', padding: 16, background: 'var(--work)'}}>
      <SegmentBar segments={segmentsOf(PRESETS[0])} progress={{index: 2, ratio: 0.4}} />
    </div>
  </>,
};

export const Buttons: StoryObj = {
  render: () => <>
    <PrimaryButton>Start</PrimaryButton>
    <PrimaryButton disabled>Start</PrimaryButton>
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 8}}>
      {ICON_NAMES.map(n => <IconButton key={n} icon={n} label={n} />)}
    </div>
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 8, padding: 16, background: 'var(--work)'}}>
      {ICON_NAMES.map(n => <IconButton key={n} icon={n} label={n} tone="overlay" />)}
    </div>
  </>,
};

export const Toasts: StoryObj = {render: () => <><Toast message="Deleted" action={{label: 'Undo', run: fn()}} /><Toast message="URL ignored" /></>};
