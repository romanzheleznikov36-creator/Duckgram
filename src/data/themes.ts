import type { DuckPatternStyle, DuckThemePreset, ThemeSettings } from '../types/messenger';

export const DUCK_THEMES: DuckThemePreset[] = [
  {
    id: 'classic-duck',
    name: 'DuckGram Классик',
    subtitle: 'Фирменный жёлтый',
    isDark: false,
    previewSwatches: ['#FFE873', '#FFDA33', '#D97706'],
    vars: {
      bg: '#FFF9D6',
      sidebar: '#FFF4B8',
      header: '#FFE873',
      surface: '#FFFBEB',
      surfaceAlt: '#FFF1A6',
      border: 'rgba(133, 94, 0, 0.16)',
      borderStrong: 'rgba(133, 94, 0, 0.28)',
      text: '#2B2004',
      textMuted: '#6E581D',
      textSoft: '#8A712B',
      accent: '#D97706',
      accentHover: '#B45309',
      accentSoft: '#FDE047',
      accentText: '#FFFFFF',
      bubbleIn: '#FFFDF0',
      bubbleOut: '#FFE45E',
      bubbleOutText: '#261C03',
      bubbleMetaIn: '#7D6524',
      bubbleMetaOut: '#6A500B',
      wallpaperBg: '#FFF3A8',
      wallpaperPatternColor: '#B8860B',
      hover: 'rgba(217, 119, 6, 0.12)',
      activeChat: '#FFD83B',
      activeChatText: '#261C03',
      unreadBg: '#D97706',
      unreadText: '#FFFFFF',
      unreadMutedBg: 'rgba(133, 94, 0, 0.22)',
      check: '#B45309',
    },
  },
  {
    id: 'honey-morning',
    name: 'Медовый утёнок',
    subtitle: 'Тёплый янтарь',
    isDark: false,
    previewSwatches: ['#FFED99', '#FDBA74', '#EA580C'],
    vars: {
      bg: '#FFF6D8',
      sidebar: '#FFECAD',
      header: '#FFD97D',
      surface: '#FFF9E8',
      surfaceAlt: '#FFE39C',
      border: 'rgba(154, 52, 18, 0.15)',
      borderStrong: 'rgba(154, 52, 18, 0.28)',
      text: '#321807',
      textMuted: '#78441E',
      textSoft: '#9A5B2C',
      accent: '#EA580C',
      accentHover: '#C2410C',
      accentSoft: '#FED7AA',
      accentText: '#FFFFFF',
      bubbleIn: '#FFFDF4',
      bubbleOut: '#FFD166',
      bubbleOutText: '#2F1706',
      bubbleMetaIn: '#8B5228',
      bubbleMetaOut: '#743D12',
      wallpaperBg: '#FFEBA8',
      wallpaperPatternColor: '#C2610C',
      hover: 'rgba(234, 88, 12, 0.11)',
      activeChat: '#FFC94D',
      activeChatText: '#2F1706',
      unreadBg: '#EA580C',
      unreadText: '#FFFFFF',
      unreadMutedBg: 'rgba(154, 52, 18, 0.2)',
      check: '#C2410C',
    },
  },
  {
    id: 'pond-mint',
    name: 'Кряква у пруда',
    subtitle: 'Изумруд и золото',
    isDark: false,
    previewSwatches: ['#D1FAE5', '#FDE68A', '#059669'],
    vars: {
      bg: '#F2FBF5',
      sidebar: '#E6F7EC',
      header: '#CCF0DA',
      surface: '#FFFFFF',
      surfaceAlt: '#D7F3E3',
      border: 'rgba(6, 95, 70, 0.14)',
      borderStrong: 'rgba(6, 95, 70, 0.26)',
      text: '#0E2E22',
      textMuted: '#3E6B59',
      textSoft: '#5A8574',
      accent: '#059669',
      accentHover: '#047857',
      accentSoft: '#FDE68A',
      accentText: '#FFFFFF',
      bubbleIn: '#FFFFFF',
      bubbleOut: '#FEF08A',
      bubbleOutText: '#262105',
      bubbleMetaIn: '#5A7B6D',
      bubbleMetaOut: '#6C5E0B',
      wallpaperBg: '#DCF5E6',
      wallpaperPatternColor: '#0D8A62',
      hover: 'rgba(5, 150, 105, 0.1)',
      activeChat: '#FDE047',
      activeChatText: '#1D2905',
      unreadBg: '#059669',
      unreadText: '#FFFFFF',
      unreadMutedBg: 'rgba(6, 95, 70, 0.2)',
      check: '#047857',
    },
  },
  {
    id: 'sky-pond',
    name: 'Небесный пруд',
    subtitle: 'Голубой и утята',
    isDark: false,
    previewSwatches: ['#DBEAFE', '#FFE066', '#2563EB'],
    vars: {
      bg: '#F0F7FF',
      sidebar: '#E2EFFF',
      header: '#CFE4FF',
      surface: '#FFFFFF',
      surfaceAlt: '#D6E9FF',
      border: 'rgba(30, 64, 175, 0.13)',
      borderStrong: 'rgba(30, 64, 175, 0.25)',
      text: '#0F2544',
      textMuted: '#426089',
      textSoft: '#617FA8',
      accent: '#2563EB',
      accentHover: '#1D4ED8',
      accentSoft: '#FDE047',
      accentText: '#FFFFFF',
      bubbleIn: '#FFFFFF',
      bubbleOut: '#FFEC80',
      bubbleOutText: '#261D03',
      bubbleMetaIn: '#5C7699',
      bubbleMetaOut: '#6C5609',
      wallpaperBg: '#DAEAFE',
      wallpaperPatternColor: '#2563EB',
      hover: 'rgba(37, 99, 235, 0.1)',
      activeChat: '#FFE159',
      activeChatText: '#1C2433',
      unreadBg: '#2563EB',
      unreadText: '#FFFFFF',
      unreadMutedBg: 'rgba(30, 64, 175, 0.18)',
      check: '#1D4ED8',
    },
  },
  {
    id: 'sakura-duck',
    name: 'Розовый утёнок',
    subtitle: 'Персик и лимон',
    isDark: false,
    previewSwatches: ['#FCE7F3', '#FDE047', '#DB2777'],
    vars: {
      bg: '#FFF4F8',
      sidebar: '#FFE6F0',
      header: '#FFD4E5',
      surface: '#FFFBFD',
      surfaceAlt: '#FFDCEB',
      border: 'rgba(157, 23, 77, 0.14)',
      borderStrong: 'rgba(157, 23, 77, 0.25)',
      text: '#381022',
      textMuted: '#7F445E',
      textSoft: '#9B5F7A',
      accent: '#DB2777',
      accentHover: '#BE185D',
      accentSoft: '#FDE047',
      accentText: '#FFFFFF',
      bubbleIn: '#FFFFFF',
      bubbleOut: '#FFF082',
      bubbleOutText: '#2E2105',
      bubbleMetaIn: '#8E536D',
      bubbleMetaOut: '#705A0A',
      wallpaperBg: '#FFE2EE',
      wallpaperPatternColor: '#BE185D',
      hover: 'rgba(219, 39, 119, 0.09)',
      activeChat: '#FFE261',
      activeChatText: '#31141F',
      unreadBg: '#DB2777',
      unreadText: '#FFFFFF',
      unreadMutedBg: 'rgba(157, 23, 77, 0.2)',
      check: '#BE185D',
    },
  },
  {
    id: 'night-duck',
    name: 'DuckGram Ночь',
    subtitle: 'Тёмный с золотом',
    isDark: true,
    previewSwatches: ['#1F1B0E', '#3A3114', '#FACC15'],
    vars: {
      bg: '#19150A',
      sidebar: '#221C0E',
      header: '#2B2311',
      surface: '#282110',
      surfaceAlt: '#332A14',
      border: 'rgba(250, 204, 21, 0.16)',
      borderStrong: 'rgba(250, 204, 21, 0.28)',
      text: '#FFF7D6',
      textMuted: '#C9B983',
      textSoft: '#9E8E5A',
      accent: '#FACC15',
      accentHover: '#EAB308',
      accentSoft: '#423614',
      accentText: '#1F1906',
      bubbleIn: '#2A2312',
      bubbleOut: '#544312',
      bubbleOutText: '#FFF8D6',
      bubbleMetaIn: '#A79660',
      bubbleMetaOut: '#D7BE6B',
      wallpaperBg: '#1D180B',
      wallpaperPatternColor: '#FACC15',
      hover: 'rgba(250, 204, 21, 0.11)',
      activeChat: '#453813',
      activeChatText: '#FFF7D6',
      unreadBg: '#FACC15',
      unreadText: '#1C1606',
      unreadMutedBg: 'rgba(250, 204, 21, 0.2)',
      check: '#FACC15',
    },
  },
];

export const PATTERN_OPTIONS: { id: DuckPatternStyle; name: string; desc: string }[] = [
  { id: 'classic', name: 'Классические уточки', desc: 'Силуэты утят и сердечки' },
  { id: 'pond', name: 'Уточки и волны', desc: 'Пруд, рябь и кувшинки' },
  { id: 'royal', name: 'Короны и перья', desc: 'Царские уточки с короной' },
  { id: 'rubber', name: 'Резиновые утята', desc: 'Крупный игровой узор' },
];

export const CUSTOM_ACCENT_SWATCHES = [
  '#D97706',
  '#EAB308',
  '#EA580C',
  '#059669',
  '#2563EB',
  '#DB2777',
  '#7C3AED',
  '#0D9488',
];

export const CUSTOM_WALLPAPER_SWATCHES = [
  '#FFF3A8',
  '#FFE97D',
  '#FFE2A8',
  '#DCF5E6',
  '#DAEAFE',
  '#FFE2EE',
  '#EFE7FF',
  '#1D180B',
];

export const CUSTOM_BUBBLE_SWATCHES = [
  '#FFE45E',
  '#FFD166',
  '#FEF08A',
  '#BBF7D0',
  '#BFDBFE',
  '#FBCFE8',
  '#544312',
  '#3B2F63',
];

export const DEFAULT_THEME_SETTINGS: ThemeSettings = {
  presetId: 'classic-duck',
  patternStyle: 'classic',
  patternOpacity: 0.14,
  patternScale: 1,
  quackSound: true,
};

export function buildDuckWallpaperSvg(
  style: DuckPatternStyle,
  color: string,
  opacity: number,
  scale: number
): string {
  const safeColor = encodeURIComponent(color);
  const size = Math.round(180 * scale);
  const op = Math.max(0.04, Math.min(0.38, opacity)).toFixed(2);

  let motifs = '';

  if (style === 'classic') {
    motifs = `
      <g transform="translate(24,22) rotate(-8)">
        <path d="M18 30c-9 0-15-6-15-13 0-2 1-3 2-3 2 0 3 2 6 2 3 0 5-2 5-6 0-5 4-9 10-9 5 0 9 3 10 8l5 2-4 3c0 8-7 16-19 16z" stroke="${safeColor}" stroke-width="2" stroke-linejoin="round" fill="none"/>
        <circle cx="28" cy="11" r="1.6" fill="${safeColor}"/>
      </g>
      <g transform="translate(116,36) rotate(12) scale(0.75)">
        <path d="M18 30c-9 0-15-6-15-13 0-2 1-3 2-3 2 0 3 2 6 2 3 0 5-2 5-6 0-5 4-9 10-9 5 0 9 3 10 8l5 2-4 3c0 8-7 16-19 16z" stroke="${safeColor}" stroke-width="2.2" stroke-linejoin="round" fill="none"/>
        <circle cx="28" cy="11" r="1.8" fill="${safeColor}"/>
      </g>
      <g transform="translate(74,104) rotate(7) scale(0.95)">
        <path d="M18 30c-9 0-15-6-15-13 0-2 1-3 2-3 2 0 3 2 6 2 3 0 5-2 5-6 0-5 4-9 10-9 5 0 9 3 10 8l5 2-4 3c0 8-7 16-19 16z" stroke="${safeColor}" stroke-width="2" stroke-linejoin="round" fill="none"/>
        <circle cx="28" cy="11" r="1.6" fill="${safeColor}"/>
      </g>
      <path d="M88 30c-3-4-9-2-9 3 0 4 9 9 9 9s9-5 9-9c0-5-6-7-9-3z" stroke="${safeColor}" stroke-width="1.8" fill="none"/>
      <path d="M22 128c6-4 14-4 20 0M136 128c-6 8-14 10-18 8 2-6 8-12 18-8z" stroke="${safeColor}" stroke-width="1.8" stroke-linecap="round" fill="none"/>
      <circle cx="144" cy="96" r="2.2" fill="${safeColor}"/>
      <circle cx="46" cy="78" r="2" fill="${safeColor}"/>
      <path d="M114 148l3 4 4-3" stroke="${safeColor}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    `;
  } else if (style === 'pond') {
    motifs = `
      <g transform="translate(22,28)">
        <path d="M18 28c-9 0-14-5-14-12 2 1 5 2 8 1 3-1 4-4 4-7 0-5 4-9 9-9s9 4 9 9l5 2-4 2c-1 8-7 14-17 14z" stroke="${safeColor}" stroke-width="2" fill="none"/>
        <path d="M0 32q8-4 16 0t16 0t16 0" stroke="${safeColor}" stroke-width="1.8" stroke-linecap="round" fill="none"/>
      </g>
      <g transform="translate(106,102) scale(0.9)">
        <path d="M18 28c-9 0-14-5-14-12 2 1 5 2 8 1 3-1 4-4 4-7 0-5 4-9 9-9s9 4 9 9l5 2-4 2c-1 8-7 14-17 14z" stroke="${safeColor}" stroke-width="2" fill="none"/>
        <path d="M0 32q8-4 16 0t16 0t16 0" stroke="${safeColor}" stroke-width="1.8" stroke-linecap="round" fill="none"/>
      </g>
      <path d="M112 42a14 14 0 1 1 0 1l10-6z" stroke="${safeColor}" stroke-width="1.8" stroke-linejoin="round" fill="none"/>
      <path d="M24 128q12-6 24 0t24 0" stroke="${safeColor}" stroke-width="1.8" stroke-linecap="round" fill="none"/>
      <circle cx="88" cy="78" r="10" stroke="${safeColor}" stroke-width="1.6" stroke-dasharray="3 4" fill="none"/>
      <circle cx="88" cy="78" r="3" fill="${safeColor}"/>
    `;
  } else if (style === 'royal') {
    motifs = `
      <g transform="translate(26,30) rotate(-6)">
        <path d="M14 6l4-5 4 4 4-4 4 5z" stroke="${safeColor}" stroke-width="1.8" stroke-linejoin="round" fill="none"/>
        <path d="M18 32c-9 0-14-6-14-13 2 1 5 2 8 1 3-1 4-3 4-7 0-5 4-8 9-8s9 3 9 8l5 2-4 2c-1 9-7 15-17 15z" stroke="${safeColor}" stroke-width="2" fill="none"/>
        <circle cx="27" cy="14" r="1.5" fill="${safeColor}"/>
      </g>
      <g transform="translate(114,100) rotate(8) scale(0.85)">
        <path d="M14 6l4-5 4 4 4-4 4 5z" stroke="${safeColor}" stroke-width="1.9" stroke-linejoin="round" fill="none"/>
        <path d="M18 32c-9 0-14-6-14-13 2 1 5 2 8 1 3-1 4-3 4-7 0-5 4-8 9-8s9 3 9 8l5 2-4 2c-1 9-7 15-17 15z" stroke="${safeColor}" stroke-width="2" fill="none"/>
      </g>
      <path d="M124 22c-10 8-14 20-12 28 10-2 18-10 20-20-2-3-5-6-8-8zm-10 26l14-20" stroke="${safeColor}" stroke-width="1.8" stroke-linecap="round" fill="none"/>
      <path d="M36 128l4-10 4 10 10 4-10 4-4 10-4-10-10-4z" stroke="${safeColor}" stroke-width="1.6" stroke-linejoin="round" fill="none"/>
      <circle cx="96" cy="70" r="2.2" fill="${safeColor}"/>
    `;
  } else {
    motifs = `
      <g transform="translate(18,22) scale(1.18)">
        <path d="M18 32c-10 0-16-6-16-14 0-3 2-4 4-4 3 0 4 3 8 3 2 0 4-2 4-5 0-6 5-10 11-10s10 4 11 9c4 0 6 2 6 4s-3 3-6 3c-1 9-9 14-22 14z" stroke="${safeColor}" stroke-width="2" stroke-linejoin="round" fill="none"/>
        <circle cx="31" cy="11" r="2" fill="${safeColor}"/>
        <path d="M14 24c4 3 10 3 14 0" stroke="${safeColor}" stroke-width="1.6" stroke-linecap="round" fill="none"/>
      </g>
      <g transform="translate(106,104) rotate(-10) scale(1.05)">
        <path d="M18 32c-10 0-16-6-16-14 0-3 2-4 4-4 3 0 4 3 8 3 2 0 4-2 4-5 0-6 5-10 11-10s10 4 11 9c4 0 6 2 6 4s-3 3-6 3c-1 9-9 14-22 14z" stroke="${safeColor}" stroke-width="2" stroke-linejoin="round" fill="none"/>
        <circle cx="31" cy="11" r="2" fill="${safeColor}"/>
      </g>
      <path d="M132 36l6-6M138 36l-6-6M34 128h14" stroke="${safeColor}" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="118" cy="60" r="6" stroke="${safeColor}" stroke-width="1.6" fill="none"/>
      <circle cx="46" cy="96" r="4" stroke="${safeColor}" stroke-width="1.6" fill="none"/>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 180 180"><g opacity="${op}">${motifs}</g></svg>`;
  return `url("data:image/svg+xml,${svg}")`;
}

export function resolveThemePreset(presetId: string): DuckThemePreset {
  return DUCK_THEMES.find((t) => t.id === presetId) ?? DUCK_THEMES[0];
}
