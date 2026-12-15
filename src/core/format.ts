import type {Plan} from './plan';

const pad = (n: number) => String(n).padStart(2, '0');

export const mmss = (sec: number) => `${pad(Math.floor(sec / 60))}:${pad(sec % 60)}`;

export const amount = (sec: number) =>
  sec % 60 ? {value: sec, unit: 'SEC'} : {value: sec / 60, unit: 'MIN'};

const amountText = (sec: number) => `${amount(sec).value} ${amount(sec).unit}`;
export const planText = (p: Plan) => `${amountText(p.workSec)} / ${amountText(p.restSec)} × ${p.cycles}`;

export function duration(sec: number) {
  const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
  return [h && `${h}h`, m && `${m}m`, !h && s && `${s}s`].filter(Boolean).join(' ');
}

export function clock(ms: number) {
  const d = new Date(ms);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
