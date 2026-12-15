import {expect, test} from 'vitest';
import {duration, planText} from './format';
import {parsePlan, segmentsOf, stepPlan, totalSec} from './plan';
import {advance, cueBetween, phasesOf, skip, startAt, togglePause} from './timer';

const plan = {workSec: 30, restSec: 10, cycles: 2};
const phases = phasesOf(segmentsOf(plan)); // ready 3, work 30, rest 10, work 30

test('最後の休憩を省き、合計が区間の和と一致する', () => {
  expect(segmentsOf(plan).map(s => s.kind)).toEqual(['work', 'rest', 'work']);
  expect(totalSec(plan)).toBe(segmentsOf(plan).reduce((a, s) => a + s.sec, 0));
});

test('刻みは 1 分を境に変わり、上限と下限で止まる', () => {
  const w = (sec: number, d: 1 | -1) => stepPlan({...plan, workSec: sec}, 'workSec', d).workSec;
  expect([w(55, 1), w(60, 1), w(60, -1), w(5, -1), w(10800, 1)]).toEqual([60, 120, 55, 5, 10800]);
});

test('URL のプランを読み、範囲外や別形式は拒む', () => {
  expect(parsePlan('w25,r30s', '4')).toEqual({workSec: 1500, restSec: 30, cycles: 4});
  for (const [p, x] of [['w25', '4'], ['w0,r5', '4'], ['w25,r5', '100'], ['w25,r5', 'a']]) expect(parsePlan(p, x)).toBeNull();
});

test('表示', () => {
  expect([duration(6900), duration(310), duration(3600)]).toEqual(['1h 55m', '5m 10s', '1h']);
  expect(planText(plan)).toBe('30 SEC / 10 SEC × 2');
});

test('時間が飛んでも正しい区間に追いつき、最後は完了する', () => {
  const t = startAt(phases, 0, 0);
  expect(advance(phases, t, 2999)).toMatchObject({index: 0});
  expect(advance(phases, t, 35_000)).toEqual({status: 'running', index: 2, endAt: 43_000});
  expect(advance(phases, t, 73_000)).toEqual({status: 'done'});
});

test('一時停止中は残りが減らない', () => {
  const paused = togglePause(startAt(phases, 1, 0), 10_000);
  expect(advance(phases, paused, 999_000)).toBe(paused);
  expect(togglePause(paused, 999_000)).toEqual({status: 'running', index: 1, endAt: 1_019_000});
});

test('前へは最初の作業で止まり、最後の次は完了', () => {
  expect(skip(phases, startAt(phases, 1, 0), -1, 0)).toMatchObject({index: 1});
  expect(skip(phases, startAt(phases, 0, 0), -1, 0)).toMatchObject({index: 0});
  expect(skip(phases, startAt(phases, 3, 0), 1, 0)).toEqual({status: 'done'});
});

test('秒読みは残り 3・2・1 秒に 1 回ずつ、切り替わりと完了にも鳴る', () => {
  const cues = [];
  let prev = {timer: startAt(phases, 0, 0), now: 0};
  for (let now = 50; now <= 73_000; now += 50) {
    const next = {timer: advance(phases, prev.timer, now), now};
    const cue = cueBetween(phases, prev, next);
    if (cue) cues.push(cue);
    prev = next;
  }
  const c = 'count';
  // READY の最初の 1 回 (残り 3 秒) は開始時に鳴らす
  expect(cues).toEqual([c, c, 'work', c, c, c, 'rest', c, c, c, 'work', c, c, c, 'done']);
});
