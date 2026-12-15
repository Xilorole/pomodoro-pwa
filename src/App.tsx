import {useEffect, useEffectEvent, useState} from 'react';
import {createPortal} from 'react-dom';
import type {ToastContent} from './components/Toast';
import {NEW_PRESET, segmentsOf, type Preset} from './core/plan';
import {phasesOf, startSession, type Session} from './core/timer';
import {keepAwake, playCue} from './device';
import {EditScreen} from './screens/EditScreen';
import {HomeScreen, type Arrival} from './screens/HomeScreen';
import {RunScreen} from './screens/RunScreen';
import {StopDialog} from './screens/StopDialog';
import {clearSession, saveLibrary, saveSession, type Library} from './storage';
import {useMiniWindow} from './useMiniWindow';
import {useTimer} from './useTimer';

type Screen = {name: 'home'; arrival?: Arrival} | {name: 'edit'; index: number | null} | {name: 'run'; session: Session};
type Notice = ToastContent | {stopped: Session};

export function App({initial, session, notice}: {initial: Library; session?: Session; notice?: string}) {
  const [library, setLibrary] = useState(initial);
  const [screen, setScreen] = useState<Screen>(session ? {name: 'run', session} : {name: 'home'});
  const [toast, setToast] = useState<Notice | undefined>(notice ? {message: notice} : undefined);
  const now = useNow(15_000);
  const {presets, selected} = library;

  useEffect(() => saveLibrary(library), [library]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(undefined), 5000);
    return () => clearTimeout(id);
  }, [toast]);

  const home = (arrival?: Arrival) => setScreen({name: 'home', arrival});
  const run = (session: Session) => { setToast(undefined); setScreen({name: 'run', session}); };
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
      return (
        <Run
          session={screen.session}
          onExit={(surface, stopped) => {
            home({from: 'run', surface});
            if (stopped) setToast({stopped});
          }}
        />
      );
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
          arrival={screen.arrival} toast={toast && 'message' in toast ? toast : undefined}
          onResume={toast && 'stopped' in toast ? () => run(toast.stopped) : undefined}
          onSelect={index => setLibrary({presets, selected: index})}
          onEdit={index => setScreen({name: 'edit', index})}
          onNew={() => setScreen({name: 'edit', index: null})}
          onStart={() => run(startSession(presets[selected], Date.now()))}
        />
      );
  }
}

type RunProps = {
  session: Session;
  /** stopped は途中で止めたときだけ渡す */
  onExit: (surface: 'var(--selected)' | 'var(--done)', stopped?: Session) => void;
};

export function Run({session: {plan, timer: initial}, onExit}: RunProps) {
  const [segments] = useState(() => segmentsOf(plan));
  const [phases] = useState(() => phasesOf(segments));
  const {mini, open} = useMiniWindow();
  const {timer, now, togglePause, prev, next} = useTimer(phases, initial, mini ?? window, playCue);
  const [stopping, setStopping] = useState(false);
  const done = timer.status === 'done';
  useEffect(() => done ? undefined : keepAwake(), [done]);
  // 更新や終了で閉じても続きから始められるように、止めるか終わるまで残す
  useEffect(() => {
    if (timer.status === 'done') return;
    saveSession({plan, timer});
    return clearSession;
  }, [plan, timer]);
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (stopping || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowLeft') prev();
    else if (e.key === 'ArrowRight') next();
    // ボタンを選んでいるときの Space は、そのボタンを押す操作
    else if (e.key === ' ' && (e.target as Element).tagName !== 'BUTTON') togglePause();
  });
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey(e);
    const documents = mini ? [document, mini.document] : [document];
    documents.forEach(d => d.addEventListener('keydown', listen));
    return () => documents.forEach(d => d.removeEventListener('keydown', listen));
  }, [mini]);
  // READY と DONE では失うものがないので、警告せずに閉じる
  const index = done ? 0 : timer.index;
  const view = (onMini?: () => void) => (
    <>
      <RunScreen
        segments={segments} timer={timer} now={now} onTogglePause={togglePause} onPrev={prev} onNext={next} onMini={onMini}
        onClose={() => index ? setStopping(true) : onExit(done ? 'var(--done)' : 'var(--selected)')}
      />
      {stopping && index > 0 && <StopDialog onStop={() => onExit('var(--selected)', {plan, timer})} onKeepGoing={() => setStopping(false)} />}
    </>
  );
  return <>{view(mini ? undefined : open)}{mini && createPortal(view(), mini.document.body)}</>;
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
