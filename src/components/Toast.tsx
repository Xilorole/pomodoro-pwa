import s from './Toast.module.css';

export const Toast = ({message, onUndo}: {message: string; onUndo?: () => void}) => (
  <div className={s.toast} role="status">
    <span>{message}</span>
    {onUndo && <button type="button" onClick={onUndo}>Undo</button>}
  </div>
);
