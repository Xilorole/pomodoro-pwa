import {useEffect, useState} from 'react';
import type {ToastContent} from './components/Toast';
import {NEW_PRESET, segmentsOf, type Preset, type Segment} from './core/plan';
import {phasesOf} from './core/timer';
import {keepAwake, playCue} from './device';
import {EditScreen} from './screens/EditScreen';
import {HomeScreen} from './screens/HomeScreen';
import {RunScreen} from './screens/RunScreen';
import {StopDialog} from './screens/StopDialog';
import {saveLibrary, type Library} from './storage';
import {useTimer} from './useTimer';

type Screen = {name: 'home'} | {name: 'edit'; index: number | null} | {name: 'run'; segments: Segment[]};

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

  const home = () => setScreen({name: 'home'});
  const remove = (index: number) => {
    navigator.vibrate?.(30);
    const rest = presets.filter((_, i) => i !== index);
    const next = index < selected ? selected - 1 : selected;
    setLibrary({presets: rest, selected: Math.max(0, Math.min(next, rest.length - 1))});
    setToast({message: 'Deleted', action: {label: 'Undo', run: () => { setLibrary(library); setToast(undefined); }}});
  };
  const save = (index: number | null, preset: Preset) => {
    setLibrary(index === null
      ? {presets: [...presets, preset], selected: presets.length}
      : {presets: presets.with(index, preset), selected: index});
    setToast(undefined); // 編集後に UNDO すると、編集まで戻ってしまう
    home();
  };


  switch (screen.name) {
    case 'run':
      return <Run segments={screen.segments} onExit={home} />;
    case 'edit': {
      const {index} = screen;
      return (
        <EditScreen
          title={index === null ? 'New' : 'Edit'} initial={index === null ? NEW_PRESET : presets[index]} now={now}
          onSave={p => save(index, p)} onBack={home}
        />
      );
    }
    case 'home':
      return (
        <HomeScreen
          presets={presets} selected={selected} now={now}
          toast={toast}
          onSelect={index => setLibrary({presets, selected: index})}
          onEdit={index => setScreen({name: 'edit', index})}
          onNew={() => setScreen({name: 'edit', index: null})}
          onDelete={remove}
          onStart={() => { playCue('count'); setScreen({name: 'run', segments: segmentsOf(presets[selected])}); }}
        />
      );
  }
}

export function Run({segments, onExit}: {segments: Segment[]; onExit: () => void}) {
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
        onClose={() => index ? setStopping(true) : onExit()}
      />
      {stopping && index > 0 && <StopDialog onStop={onExit} onKeepGoing={() => setStopping(false)} />}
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
