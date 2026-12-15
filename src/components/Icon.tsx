const PATHS = {
  pause: <><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></>,
  play: <path d="M8 5v14l11-7z" />,
  next: <path d="M5 5v14l9-7zM16 5h3v14h-3z" />,
  prev: <path d="M19 5v14l-9-7zM5 5h3v14H5z" />,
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

const STROKED: ReadonlySet<IconName> = new Set(['close', 'back', 'edit', 'delete', 'mini', 'minus', 'plus']);

export function Icon({name, size = 20}: {name: IconName; size?: number}) {
  const paint = STROKED.has(name)
    ? {fill: 'none', stroke: 'currentColor', strokeWidth: 1.25, strokeLinecap: 'round', strokeLinejoin: 'round'} as const
    : {fill: 'currentColor'};
  return <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" {...paint}>{PATHS[name]}</svg>;
}
