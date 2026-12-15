import s from './Wave.module.css';

/** 親の面を、薄い緑の波が左から右へ 1 回通る。保存できたことを知らせる */
export const Wave = () => <div className={s.wave} aria-hidden="true" />;
