import type {StoryObj} from '@storybook/react-vite';
import {useState} from 'react';
import {fn} from 'storybook/test';
import {Run} from '../App';
import {PrimaryButton} from '../components/PrimaryButton';
import {NEW_PRESET, segmentsOf} from '../core/plan';
import {startSession, type Session, type Timer} from '../core/timer';
import {unlockAudio} from '../device';
import {NOW, PRESETS} from '../storyData';
import {EditScreen} from './EditScreen';
import {HomeScreen} from './HomeScreen';
import {RunScreen} from './RunScreen';
import {StopDialog} from './StopDialog';

export default {title: 'Screens'};

const homeActions = {onSelect: fn(), onEdit: fn(), onNew: fn(), onStart: fn()};
export const Home: StoryObj = {
  render: function Render() {
    const [selected, setSelected] = useState(0);
    return <HomeScreen presets={PRESETS} selected={selected} now={NOW} {...homeActions} onSelect={setSelected} />;
  },
};
export const HomeDeleted: StoryObj = {
  render: () => <HomeScreen presets={PRESETS.slice(1)} selected={0} arrival={{from: 'delete', index: 0, preset: PRESETS[0]}} now={NOW} toast={{message: 'Deleted', action: {label: 'Undo', run: fn()}}} {...homeActions} />,
};
export const HomeSaved: StoryObj = {render: () => <HomeScreen presets={PRESETS} selected={0} arrival={{from: 'save', index: 0}} now={NOW} {...homeActions} />};
export const HomeReturning: StoryObj = {render: () => <HomeScreen presets={PRESETS} selected={1} arrival={{from: 'run', surface: 'var(--selected)'}} now={NOW} {...homeActions} />};
export const HomeStopped: StoryObj = {render: () => <HomeScreen presets={PRESETS} selected={0} now={NOW} onResume={fn()} {...homeActions} />};
export const HomeEmpty: StoryObj = {render: () => <HomeScreen presets={[]} selected={0} now={NOW} {...homeActions} />};

export const Edit: StoryObj = {render: () => <EditScreen title="Edit" initial={PRESETS[0]} now={NOW} onSave={fn()} onBack={fn()} onDelete={fn()} />};
export const New: StoryObj = {render: () => <EditScreen title="New" initial={NEW_PRESET} now={NOW} onSave={fn()} onBack={fn()} />};

const run = (timer: Timer): StoryObj => ({
  render: () => (
    <RunScreen segments={segmentsOf(PRESETS[0])} timer={timer} now={NOW} onTogglePause={fn()} onPrev={fn()} onNext={fn()} onClose={fn()} onMini={fn()} />
  ),
});
/** 音付きで READY から通して動かす。✕ で最初に戻る */
export const RunLive: StoryObj = {
  render: function Render() {
    const [session, setSession] = useState<Session>();
    return session
      ? <Run session={session} onExit={() => setSession(undefined)} />
      : <PrimaryButton onClick={() => { unlockAudio(); setSession(startSession({workSec: 5, restSec: 5, cycles: 2}, Date.now())); }}>Play</PrimaryButton>;
  },
};
export const RunReady = run({status: 'running', index: 0, endAt: NOW + 2000});
export const RunWork = run({status: 'running', index: 3, endAt: NOW + 900_000});
export const RunRest = run({status: 'running', index: 2, endAt: NOW + 200_000});
export const RunPaused = run({status: 'paused', index: 3, leftMs: 900_000});
export const RunDone = run({status: 'done'});
/** 小さいウィンドウでの見え方。大きさで表示を減らすので、iframe で本物の大きさにする */
export const RunSizes: StoryObj = {
  render: () => (
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 16, padding: 16}}>
      {[[320, 240], [240, 120], [200, 50], [100, 100], [60, 60], [60, 200]].flatMap(([width, height]) =>
        ['work', 'ready', 'done', 'paused'].map(name => (
          <iframe key={`${name}${width}x${height}`} title={`${name} ${width}×${height}`} width={width} height={height} style={{border: 0}} src={`iframe.html?id=screens--run-${name}&viewMode=story`} />
        )))}
    </div>
  ),
};
export const RunStopping: StoryObj = {
  render: (args, context) => <>
    {RunWork.render!(args, context)}
    <StopDialog onStop={fn()} onKeepGoing={fn()} />
  </>,
};
