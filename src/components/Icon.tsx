const PATHS = {
  pause: <path d="M9 6v12M15 6v12" />,
  play: <path d="M8 6v12l10-6z" />,
  next: <path d="M6 6v12l9-6zM18 6v12" />,
  prev: <path d="M18 6v12l-9-6zM6 6v12" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  back: <path d="M15 5l-7 7 7 7" />,
  edit: <path d="M4 20h4L19 9l-4-4L4 16z" />,
  delete: <path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10.5 11v5M13.5 11v5" />,
  mini: <path d="M20 11V5H4v14h7M14 14h7v6h-7z" />,
  minus: <path d="M5 12h14" />,
  plus: <path d="M12 5v14M5 12h14" />,
};
export type IconName = keyof typeof PATHS;
export const ICON_NAMES = Object.keys(PATHS) as IconName[];

export const Icon = ({name, size = 20}: {name: IconName; size?: number}) => (
  <svg
    viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"
    fill="none" stroke="currentColor" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round"
  >
    {PATHS[name]}
  </svg>
);
