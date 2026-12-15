import {DEFAULT_PRESETS, FALLBACK_NAME, isValidPlan, parsePlan, samePlan, type Plan, type Preset} from './core/plan';

export type Library = {presets: Preset[]; selected: number};

// 保存形式は {name, w: 作業秒, r: 休憩秒, x: サイクル数}。名前は、なかった頃のデータもある
type Saved = {name?: string; w: number; r: number; x: number};

const nameFor = (plan: Plan) => DEFAULT_PRESETS.find(d => samePlan(d, plan))?.name ?? FALLBACK_NAME;

function readPresets(): Preset[] {
  const json = localStorage.getItem('presets');
  if (json === null) return [...DEFAULT_PRESETS];
  try {
    return (JSON.parse(json) as Saved[]).map(({name, w, r, x}) => {
      const plan = {workSec: w, restSec: r, cycles: x};
      if (!isValidPlan(plan)) throw Error('saved presets are invalid');
      return {...plan, name: String(name ?? nameFor(plan))};
    });
  } catch (e) {
    console.error(e);
    return [...DEFAULT_PRESETS];
  }
}

export function saveLibrary({presets, selected}: Library) {
  const saved: Saved[] = presets.map(p => ({name: p.name, w: p.workSec, r: p.restSec, x: p.cycles}));
  localStorage.setItem('presets', JSON.stringify(saved));
  localStorage.setItem('sel', String(selected));
}

/** 保存済みのプリセットを読む。URL に ?plan=w25,r5&x=4 があれば、同じものを選ぶか追加する */
export function loadLibrary(search: string): Library & {urlError: boolean} {
  const presets = readPresets();
  const selected = Math.max(0, Math.min(Number(localStorage.getItem('sel')) || 0, presets.length - 1));
  const query = new URLSearchParams(search), text = query.get('plan');
  if (text === null) return {presets, selected, urlError: false};
  const plan = parsePlan(text, query.get('x'));
  if (!plan) return {presets, selected, urlError: true};
  const found = presets.findIndex(p => samePlan(p, plan));
  return found >= 0
    ? {presets, selected: found, urlError: false}
    : {presets: [...presets, {...plan, name: nameFor(plan)}], selected: presets.length, urlError: false};
}
