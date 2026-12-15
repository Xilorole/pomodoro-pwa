import type {ComponentProps} from 'react';
import s from './PrimaryButton.module.css';

export const PrimaryButton = (props: Omit<ComponentProps<'button'>, 'className'>) =>
  <button type="button" className={s.button} {...props} />;
