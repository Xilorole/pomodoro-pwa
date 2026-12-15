import {useEffect, useState} from 'react';
import type {ToastContent} from './components/Toast';
import {NEW_PRESET, segmentsOf, type Preset, type Segment} from './core/plan';
import {phasesOf} from './core/timer';
import {keepAwake, playCue} from './device';
import {EditScreen} from './screens/EditScreen';
import {HomeScreen, type Arrival} from './screens/HomeScreen';
import {RunScreen} from './screens/RunScreen';
import {StopDialog} from './screens/StopDialog';
import {saveLibrary, type Library} from './storage';
import {useTimer} from './useTimer';

type Screen = {name: 'home'; arrival?: Arrival} | {name: 'edit'; index: number | null} | {name: 'run'; segments: Segment[]};

export function App({initial, notice}: {initial: Library; notice?: string}) {
  const [library, setLibrary] = useState(initial);
  const [screen, setScreen] = useState<Screen>({name: 'home'});
  const [toast, setToast] = useState<ToastContent | undefined>(notice ? {message: notice} : undefined);
  const now = useNow(15_000);
  const {presets, selected} = library;

  useEffect(() => saveLibrary(library), [library]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(undefined), 5000);
    return () => clearTimeout(id);
  }, [toast]);

  const home = (arrival?: Arrival) => setScreen({name: 'home', arrival});
  const remove = (index: number) => {
    const rest = presets.filter((_, i) => i !== index);
    setLibrary({presets: rest, selected: Math.max(0, Math.min(index, rest.length - 1))});
    home({from: 'delete', index, preset: presets[index]});
    setToast({message: 'Deleted', action: {label: 'Undo', run: () => { setLibrary(library); setToast(undefined); home(); }}});
  };
  const save = (index: number | null, preset: Preset) => {
    const saved = index ?? presets.length;
    setLibrary({presets: index === null ? [...presets, preset] : presets.with(index, preset), selected: saved});
    setToast(undefined); // 編集後に UNDO すると、編集まで戻ってしまう
    home({from: 'save', index: saved});
  };

  switch (screen.name) {
    case 'run':
      return <Run segments={screen.segments} onExit={surface => home({from: 'run', surface})} />;
    case 'edit': {
      const {index} = screen;
      return (
        <EditScreen
          title={index === null ? 'New' : 'Edit'} initial={index === null ? NEW_PRESET : presets[index]} now={now}
          onSave={p => save(index, p)} onBack={() => home({from: index === null ? 'new' : 'edit'})}
          onDelete={index === null ? undefined : () => remove(index)}
        />
      );
    }
    case 'home':
      return (
        <HomeScreen
          presets={presets} selected={selected} now={now}
          arrival={screen.arrival} toast={toast}
          onSelect={index => setLibrary({presets, selected: index})}
          onEdit={index => setScreen({name: 'edit', index})}
          onNew={() => setScreen({name: 'edit', index: null})}
          onStart={() => { playCue('count'); setScreen({name: 'run', segments: segmentsOf(presets[selected])}); }}
        />
      );
  }
}

export function Run({segments, onExit}: {segments: Segment[]; onExit: (surface: 'var(--selected)' | 'var(--done)') => void}) {
  const [phases] = useState(() => phasesOf(segments));
  const {timer, now, togglePause, prev, next} = useTimer(phases, playCue);
  const [stopping, setStopping] = useState(false);
  const done = timer.status === 'done';
  useEffect(() => done ? undefined : keepAwake(), [done]);
  // READY と DONE では失うものがないので、警告せずに閉じる
  const index = done ? 0 : timer.index;
  return (
    <>
      <RunScreen
        segments={segments} timer={timer} now={now} onTogglePause={togglePause} onPrev={prev} onNext={next}
        onClose={() => index ? setStopping(true) : onExit(done ? 'var(--done)' : 'var(--selected)')}
      />
      {stopping && index > 0 && <StopDialog onStop={() => onExit('var(--selected)')} onKeepGoing={() => setStopping(false)} />}
    </>
  );
}

/** 現在時刻。一定間隔と、画面に戻ったときに更新する */
function useNow(intervalMs: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const update = () => setNow(Date.now());
    const id = setInterval(update, intervalMs);
    document.addEventListener('visibilitychange', update);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', update); };
  }, [intervalMs]);
  return now;
}
