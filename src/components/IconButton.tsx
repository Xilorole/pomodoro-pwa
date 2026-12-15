import type {ComponentProps} from 'react';
import {Icon, type IconName} from './Icon';
import s from './IconButton.module.css';

type Props = Omit<ComponentProps<'button'>, 'children' | 'aria-label'> & {
  icon: IconName;
  label: string;
  /** plain: 暗い背景の上 / overlay: 色の面の上 */
  tone?: 'plain' | 'overlay';
  shape?: 'square' | 'round';
};

export function IconButton({icon, label, tone = 'plain', shape = 'square', ...rest}: Props) {
  return (
    <button type="button" aria-label={label} className={`${s.button} ${s[tone]} ${s[shape]}`} {...rest}>
      <Icon name={icon} />
    </button>
  );
}
