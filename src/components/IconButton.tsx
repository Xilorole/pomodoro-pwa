import type {ComponentProps} from 'react';
import {Icon, type IconName} from './Icon';
import s from './IconButton.module.css';

type Props = Omit<ComponentProps<'button'>, 'children' | 'aria-label'> & {
  icon: IconName;
  label: string;
  /** plain: 暗い背景の上 / overlay: 色の面の上。面を邪魔しないように線だけ / bare: 面なしで目立たせない / danger: 消す操作 */
  tone?: 'plain' | 'overlay' | 'bare' | 'danger';
};

export function IconButton({icon, label, tone = 'plain', ...rest}: Props) {
  return (
    <button type="button" aria-label={label} className={`${s.button} ${s[tone]}`} {...rest}>
      <Icon name={icon} />
    </button>
  );
}
