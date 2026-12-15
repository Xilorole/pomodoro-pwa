import s from './Toast.module.css';

export type ToastContent = {message: string; action?: {label: string; run: () => void}};

export const Toast = ({message, action}: ToastContent) => (
  <div className={s.toast} role="status">
    <span>{message}</span>
    {action && <button type="button" onClick={action.run}>{action.label}</button>}
  </div>
);
