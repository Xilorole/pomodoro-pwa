import type {ReactNode} from 'react';
import s from './Layout.module.css';

/** 中身がスクロールし、footer は画面の下に残る */
export const Layout = ({children, footer}: {children: ReactNode; footer: ReactNode}) => (
  <div className={s.page}>
    <main className={s.body}>{children}</main>
    <footer className={s.footer}>{footer}</footer>
  </div>
);
