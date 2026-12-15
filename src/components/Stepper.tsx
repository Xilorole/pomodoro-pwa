import {useEffect, useState} from 'react';
import {IconButton} from './IconButton';
import s from './Stepper.module.css';

type Props = {
  label: string;
  value: number;
  unit: string;
  tone?: 'work' | 'rest' | 'neutral';
  atMin?: boolean;
  atMax?: boolean;
  /** 押し続けると連続で呼ばれるので、最新の値をもとに更新すること */
  onStep: (dir: 1 | -1) => void;
};

export function Stepper({label, value, unit, tone = 'neutral', atMin = false, atMax = false, onStep}: Props) {
  return (
    <div className={s.row}>
      <span className={`${s.label} ${s[tone]}`}>{label}</span>
      <HoldButton icon="minus" label={`${label} −`} disabled={atMin} onStep={() => onStep(-1)} />
      <output className={s.value}>{value}<small>{unit}</small></output>
      <HoldButton icon="plus" label={`${label} +`} disabled={atMax} onStep={() => onStep(1)} />
    </div>
  );
}

function HoldButton({icon, label, disabled, onStep}: {icon: 'minus' | 'plus'; label: string; disabled: boolean; onStep: () => void}) {
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (!held) return;
    // 上限・下限で無効になると、指を離した通知が来ないので、ここで止める
    if (disabled) { setHeld(false); return; }
    let repeat: number | undefined;
    const wait = window.setTimeout(() => { repeat = window.setInterval(onStep, 100); }, 400);
    return () => { clearTimeout(wait); clearInterval(repeat); };
  }, [held, disabled]); // onStep を入れると、値が変わるたびに待ち時間が戻ってしまう
  const release = () => setHeld(false);
  return (
    <IconButton
      icon={icon} label={label} shape="round" disabled={disabled}
      onPointerDown={() => { onStep(); setHeld(true); }}
      onPointerUp={release} onPointerLeave={release} onPointerCancel={release}
      onContextMenu={e => e.preventDefault()}
      onClick={e => { if (e.detail === 0) onStep(); }} // キーボード操作
    />
  );
}
