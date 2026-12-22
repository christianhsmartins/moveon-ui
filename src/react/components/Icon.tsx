import type { SVGAttributes } from 'react';
import { cx } from '../utils/cx';

/** Círculo como caminho, para todo ícone ser só uma lista de `d`. */
const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
/** Ponto: traço de comprimento zero com ponta redonda. */
const dot = (x: number, y: number) => `M${x} ${y}h.01`;

// Ícones de traço em grade de 16, espessura 1.5 e pontas redondas.
const ICONS = {
  check: ['M3 8.5l3.5 3.5L13 4.5'],
  close: ['M4 4l8 8M12 4l-8 8'],
  'chevron-down': ['M4 6l4 4 4-4'],
  'chevron-up': ['M4 10l4-4 4 4'],
  'chevron-left': ['M10 4L6 8l4 4'],
  'chevron-right': ['M6 4l4 4-4 4'],
  'arrow-up': ['M8 13V3M4 7l4-4 4 4'],
  'arrow-down': ['M8 3v10M4 9l4 4 4-4'],
  'arrow-left': ['M13 8H3M7 4L3 8l4 4'],
  'arrow-right': ['M3 8h10M9 4l4 4-4 4'],
  plus: ['M8 3v10M3 8h10'],
  minus: ['M3 8h10'],
  search: [circle(7, 7, 4.5), 'M10.5 10.5L14 14'],
  calendar: ['M4 3.5h8a1.5 1.5 0 011.5 1.5v7a1.5 1.5 0 01-1.5 1.5H4A1.5 1.5 0 012.5 12V5A1.5 1.5 0 014 3.5zM2.5 7h11M5.5 2v3M10.5 2v3'],
  clock: [circle(8, 8, 5.5), 'M8 5v3l2 1.5'],
  upload: ['M8 10.5V3M5 5.5l3-3 3 3M3 10.5v2a1 1 0 001 1h8a1 1 0 001-1v-2'],
  download: ['M8 2.5V10M5 7.5l3 3 3-3M3 10.5v2a1 1 0 001 1h8a1 1 0 001-1v-2'],
  file: ['M9 2H5a1 1 0 00-1 1v10a1 1 0 001 1h6a1 1 0 001-1V5L9 2zM9 2v3h3'],
  folder: ['M2.5 4.5a1 1 0 011-1h3l1.5 1.5h4.5a1 1 0 011 1v5.5a1 1 0 01-1 1h-9a1 1 0 01-1-1v-7z'],
  image: ['M3.5 3h9a1 1 0 011 1v8a1 1 0 01-1 1h-9a1 1 0 01-1-1V4a1 1 0 011-1z', circle(6, 6.5, 1), 'M2.5 11l3-3 2.5 2.5 2-2 3.5 3.5'],
  trash: ['M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 8a1 1 0 001 1h4a1 1 0 001-1l.5-8'],
  copy: ['M7 5.5h5A1.5 1.5 0 0113.5 7v5a1.5 1.5 0 01-1.5 1.5H7A1.5 1.5 0 015.5 12V7A1.5 1.5 0 017 5.5zM10.5 5.5V4A1.5 1.5 0 009 2.5H4A1.5 1.5 0 002.5 4v5A1.5 1.5 0 004 10.5h1.5'],
  eye: ['M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z', circle(8, 8, 2)],
  'eye-off': ['M2 2l12 12M6.6 6.6a2 2 0 002.8 2.8M4.3 4.4C2.6 5.6 1.5 8 1.5 8S4 12.5 8 12.5c1.2 0 2.3-.4 3.2-.9M7 3.6c.3-.1.7-.1 1-.1 4 0 6.5 4.5 6.5 4.5s-.6 1.1-1.7 2.2'],
  info: [circle(8, 8, 6), 'M8 7.5V11', dot(8, 5.2)],
  warning: ['M8 2.5L14 13H2L8 2.5zM8 6.5v3', dot(8, 11.2)],
  error: [circle(8, 8, 6), 'M6 6l4 4M10 6l-4 4'],
  success: [circle(8, 8, 6), 'M5.5 8.2l1.8 1.8 3.2-3.5'],
  help: [circle(8, 8, 6), 'M6.2 6.3a1.9 1.9 0 113 1.5c-.700.5-1.2.9-1.2 1.7', dot(8, 11.3)],
  bell: ['M4 7a4 4 0 018 0c0 3 1.5 4 1.5 4h-11S4 10 4 7zM6.5 13a1.5 1.5 0 003 0'],
  user: [circle(8, 5.5, 2.5), 'M3 13.5c.5-2.5 2.5-4 5-4s4.5 1.5 5 4'],
  users: [circle(6, 5.5, 2.25), 'M1.5 13c.4-2.2 2.2-3.5 4.5-3.5s4.1 1.3 4.5 3.5M10.5 3.4a2.25 2.25 0 010 4.2M12 9.8c1.3.5 2.2 1.6 2.5 3.2'],
  menu: ['M2.5 4.5h11M2.5 8h11M2.5 11.5h11'],
  more: [dot(3.5, 8), dot(8, 8), dot(12.5, 8)],
  'more-vertical': [dot(8, 3.5), dot(8, 8), dot(8, 12.5)],
  grip: [dot(6, 4), dot(10, 4), dot(6, 8), dot(10, 8), dot(6, 12), dot(10, 12)],
  external: ['M9 3h4v4M13 3L7.5 8.5M11 9.5V12a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1h2.5'],
  filter: ['M2.5 4h11M4.5 8h7M6.5 12h3'],
  sort: ['M5 3v10M2.5 10.5L5 13l2.5-2.5M11 13V3M8.5 5.5L11 3l2.5 2.5'],
  star: ['M8 2.3l1.7 3.6 3.9.5-2.9 2.7.8 3.9L8 11.1 4.5 13l.8-3.9-2.9-2.7 3.9-.5L8 2.3z'],
  refresh: ['M13 8a5 5 0 11-1.5-3.5M13 3v2.5h-2.5'],
  edit: ['M10.5 3l2.5 2.5-7 7-3 .5.5-3 7-7z'],
  lock: ['M5 7h6a1.5 1.5 0 011.5 1.5V12a1.5 1.5 0 01-1.5 1.5H5A1.5 1.5 0 013.5 12V8.5A1.5 1.5 0 015 7zM5.5 7V5a2.5 2.5 0 015 0v2'],
  home: ['M2.5 7.5L8 3l5.5 4.5V13H10V9.5H6V13H2.5V7.5z'],
  settings: ['M2.5 5h5.5M11.5 5h2M2.5 11h2M8 11h5.5', circle(9.75, 5, 1.75), circle(6.25, 11, 1.75)],
  sparkle: ['M8 2l1.5 4.5L14 8l-4.5 1.5L8 14l-1.5-4.5L2 8l4.5-1.5L8 2z'],
  send: ['M14 2L7 9M14 2L9.5 14 7 9 2 6.5 14 2z'],
  attach: ['M13 7.5l-5 5a3 3 0 01-4.2-4.2l5.5-5.5a2 2 0 012.8 2.8L6.7 11a1 1 0 01-1.4-1.4L10 5'],
  link: ['M6.5 9.5l3-3M7 4.5l1.2-1.2a2.5 2.5 0 013.5 3.5L10.5 8M9 11.5l-1.2 1.2a2.5 2.5 0 01-3.5-3.5L5.5 8'],
  play: ['M5 3.5v9l7-4.5-7-4.5z'],
  pause: ['M5.5 3.5v9M10.5 3.5v9'],
  'thumbs-up': ['M5.5 7l2.5-4.5c.9 0 1.5.7 1.5 1.5v2h3a1 1 0 011 1.2l-.8 4.5a1.5 1.5 0 01-1.5 1.3H5.5V7zM5.5 7h-3v6h3'],
  'thumbs-down': ['M10.5 9L8 13.5c-.9 0-1.5-.7-1.5-1.5v-2h-3a1 1 0 01-1-1.2l.8-4.5A1.5 1.5 0 014.8 3h5.7v6zM10.5 9h3V3h-3'],
  message: ['M3.5 3h9a1 1 0 011 1v6a1 1 0 01-1 1H7l-3 2.5V11h-.5a1 1 0 01-1-1V4a1 1 0 011-1z'],
  mail: ['M3.5 3.5h9a1 1 0 011 1v7a1 1 0 01-1 1h-9a1 1 0 01-1-1v-7a1 1 0 011-1zM2.5 5l5.5 4 5.5-4'],
  phone: ['M3 3.5a1 1 0 011-1h1.8l1 2.7-1.3 1a7 7 0 003.3 3.3l1-1.3 2.7 1V12a1 1 0 01-1 1A9.5 9.5 0 013 3.5z'],
  globe: [circle(8, 8, 6), 'M2 8h12M8 2c1.8 1.7 2.5 3.7 2.5 6s-.7 4.3-2.5 6c-1.8-1.7-2.5-3.7-2.5-6S6.2 3.7 8 2z'],
  logout: ['M6.5 13.5h-3a1 1 0 01-1-1v-9a1 1 0 011-1h3M10.5 11l3-3-3-3M13.5 8h-7'],
  sun: [circle(8, 8, 2.75), 'M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1'],
  moon: ['M13.5 9.3A5.8 5.8 0 016.7 2.5a5.8 5.8 0 106.8 6.8z'],
  chart: ['M2.5 13.5h11M4.5 11V8M8 11V4M11.5 11V6.5'],
  tag: ['M2.5 3.5a1 1 0 011-1h4l6 6-5 5-6-6v-4z', dot(5.5, 5.5)],
  undo: ['M3 6.5h6.5a3.5 3.5 0 010 7H7M5.5 4L3 6.5 5.5 9'],
  pin: ['M9.5 2.5l4 4-2 .5-2.5 2.5.5 3L7 10 3 14M7 10L3.5 6.5l3 .5L9 4.5l.5-2z'],
  'panel-left': ['M3.5 2.5h9a1 1 0 011 1v9a1 1 0 01-1 1h-9a1 1 0 01-1-1v-9a1 1 0 011-1zM6 2.5v11'],
  expand: ['M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5L9 7M2.5 13.5L7 9'],
  code: ['M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5'],
  bolt: ['M9 1.5L3.5 9H8l-1 5.5L12.5 7H8l1-5.5z'],
  circle: [circle(8, 8, 5.5)],
} as const;

export type IconName = keyof typeof ICONS;

/** Nomes do conjunto de ícones, para listar na documentação. */
export const iconNames = Object.keys(ICONS) as IconName[];

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, 'name'> {
  /** Nome do ícone no conjunto do pacote. */
  name: IconName;
  /** Lado do ícone. Sem valor, segue o tamanho do texto ao redor (1em), com mínimo de 16 px. */
  size?: 12 | 16 | 20 | 24 | 32;
  /** Nome para o leitor de tela. Sem ele, o ícone é decorativo (aria-hidden). */
  label?: string;
}

/** Ícone de traço do pacote. Herda a cor do texto. */
export function Icon({ name, size, label, className, ...rest }: IconProps) {
  return (
    <svg
      className={cx('mo-icon', size && `mo-icon--${size}`, className)}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      {...rest}
    >
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
