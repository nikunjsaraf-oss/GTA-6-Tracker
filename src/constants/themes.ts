/*
 * ============================================================================
 * FILE: src/constants/themes.ts — Visual Theme Catalog & Safe Validator
 * ============================================================================
 * In plain English:
 *   Lists every visual style the user can pick in Settings (Cyberpunk, GTA VI,
 *   Super Mario, Pixelated, Synthwave, Terminal, Professional, Standard, and
 *   Minimalistic). Each entry holds its display name, short tagline, preview
 *   colors, font style, and card shape so the Settings gallery can render a
 *   live miniature preview of every theme before you click it.
 *
 *   Also provides `isValidVisualTheme` so imported backups or old cloud saves
 *   always fall back safely to Cyberpunk if an unknown theme name appears.
 * ============================================================================
 */
import type { VisualThemeId } from '../types';

export interface VisualThemeMeta {
  id: VisualThemeId;
  name: string;
  tagline: string;
  group: 'Gaming' | 'Retro' | 'Clean';
  fontLabel: string;
  themeColorLight: string;
  themeColorDark: string;
  preview: {
    bgDark: string;
    surfaceDark: string;
    bgLight: string;
    surfaceLight: string;
    primary: string;
    secondary: string;
    accent: string;
    borderDark: string;
    borderLight: string;
    radius: string;
    shadow?: string;
    cut?: boolean;
    borderWidth?: string;
    fontFamily: string;
  };
}

export const DEFAULT_VISUAL_THEME: VisualThemeId = 'cyberpunk';

export const VISUAL_THEMES: VisualThemeMeta[] = [
  {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    tagline: 'Night City HUD · neon grid & chamfers',
    group: 'Gaming',
    fontLabel: 'Rajdhani + Chakra Petch',
    themeColorLight: '#eceef2',
    themeColorDark: '#07080c',
    preview: {
      bgDark: '#07080c',
      surfaceDark: '#10141e',
      bgLight: '#eceef2',
      surfaceLight: '#ffffff',
      primary: '#fcee0a',
      secondary: '#00f0ff',
      accent: '#ff2a6d',
      borderDark: 'rgba(0,240,255,0.4)',
      borderLight: 'rgba(0,140,163,0.4)',
      radius: '4px',
      cut: true,
      fontFamily: '"Audiowide", sans-serif',
    },
  },
  {
    id: 'gta',
    name: 'GTA VI',
    tagline: 'Leonida sunset · palm pink & ocean teal',
    group: 'Gaming',
    fontLabel: 'Barlow + Montserrat',
    themeColorLight: '#fcf3ee',
    themeColorDark: '#0f0817',
    preview: {
      bgDark: '#100918',
      surfaceDark: '#1c1128',
      bgLight: '#fdf5f0',
      surfaceLight: '#ffffff',
      primary: '#ff4f9a',
      secondary: '#00d4cf',
      accent: '#ff9e44',
      borderDark: 'rgba(255,79,154,0.38)',
      borderLight: 'rgba(225,53,130,0.3)',
      radius: '12px',
      fontFamily: '"Barlow Condensed", sans-serif',
    },
  },
  {
    id: 'mario',
    name: 'Super Mario',
    tagline: 'Arcade kingdom · bouncy chunky cards',
    group: 'Gaming',
    fontLabel: 'Fredoka + Nunito',
    themeColorLight: '#dff2ff',
    themeColorDark: '#101b38',
    preview: {
      bgDark: '#121f42',
      surfaceDark: '#1c2f5e',
      bgLight: '#d8f0ff',
      surfaceLight: '#ffffff',
      primary: '#e52521',
      secondary: '#43b047',
      accent: '#fbd000',
      borderDark: '#ffd23f',
      borderLight: '#1c2b3a',
      radius: '16px',
      borderWidth: '2px',
      shadow: '0 3px 0 rgba(0,0,0,0.35)',
      fontFamily: '"Fredoka", sans-serif',
    },
  },
  {
    id: 'pixelated',
    name: 'Pixelated',
    tagline: '8-bit cartridge · sharp edges & grid',
    group: 'Retro',
    fontLabel: 'Silkscreen + Pixelify',
    themeColorLight: '#ece7d5',
    themeColorDark: '#12131c',
    preview: {
      bgDark: '#12131c',
      surfaceDark: '#1d1f2e',
      bgLight: '#ece7d5',
      surfaceLight: '#f8f5e8',
      primary: '#ffe066',
      secondary: '#5ce1e6',
      accent: '#ff5c8a',
      borderDark: '#5ce1e6',
      borderLight: '#2b2d22',
      radius: '0px',
      borderWidth: '2px',
      shadow: '3px 3px 0 rgba(0,0,0,0.45)',
      fontFamily: '"Silkscreen", monospace',
    },
  },
  {
    id: 'synthwave',
    name: 'Synthwave',
    tagline: '1984 outrun · magenta & laser horizon',
    group: 'Retro',
    fontLabel: 'Audiowide + Exo 2',
    themeColorLight: '#f5effe',
    themeColorDark: '#0d051f',
    preview: {
      bgDark: '#0f0624',
      surfaceDark: '#1b0d38',
      bgLight: '#f5eefe',
      surfaceLight: '#ffffff',
      primary: '#ff2e97',
      secondary: '#00f5d4',
      accent: '#fee440',
      borderDark: 'rgba(255,46,151,0.45)',
      borderLight: 'rgba(155,93,229,0.35)',
      radius: '10px',
      fontFamily: '"Audiowide", sans-serif',
    },
  },
  {
    id: 'terminal',
    name: 'Terminal',
    tagline: 'Phosphor CRT · full monospace shell',
    group: 'Retro',
    fontLabel: 'Fira Code Mono',
    themeColorLight: '#edf2eb',
    themeColorDark: '#040905',
    preview: {
      bgDark: '#040905',
      surfaceDark: '#0a140c',
      bgLight: '#ecf2ea',
      surfaceLight: '#f6faf5',
      primary: '#39ff14',
      secondary: '#22c55e',
      accent: '#ffb000',
      borderDark: 'rgba(57,255,20,0.4)',
      borderLight: 'rgba(21,128,61,0.4)',
      radius: '2px',
      fontFamily: '"Fira Code", monospace',
    },
  },
  {
    id: 'professional',
    name: 'Professional',
    tagline: 'Executive slate · crisp indigo polish',
    group: 'Clean',
    fontLabel: 'Plus Jakarta + Inter',
    themeColorLight: '#f5f6f8',
    themeColorDark: '#0b0d12',
    preview: {
      bgDark: '#0c0f14',
      surfaceDark: '#141821',
      bgLight: '#f6f7f9',
      surfaceLight: '#ffffff',
      primary: '#6366f1',
      secondary: '#38bdf8',
      accent: '#10b981',
      borderDark: 'rgba(148,163,184,0.2)',
      borderLight: 'rgba(15,23,42,0.1)',
      radius: '10px',
      fontFamily: '"Plus Jakarta Sans", sans-serif',
    },
  },
  {
    id: 'standard',
    name: 'Standard',
    tagline: 'Balanced classic OS · soft & familiar',
    group: 'Clean',
    fontLabel: 'DM Sans',
    themeColorLight: '#f1f5f9',
    themeColorDark: '#0f172a',
    preview: {
      bgDark: '#0f172a',
      surfaceDark: '#1e293b',
      bgLight: '#f1f5f9',
      surfaceLight: '#ffffff',
      primary: '#3b82f6',
      secondary: '#0ea5e9',
      accent: '#f43f5e',
      borderDark: 'rgba(148,163,184,0.22)',
      borderLight: 'rgba(15,23,42,0.1)',
      radius: '14px',
      fontFamily: '"DM Sans", sans-serif',
    },
  },
  {
    id: 'minimalistic',
    name: 'Minimalistic',
    tagline: 'Swiss monochrome · zero glow or noise',
    group: 'Clean',
    fontLabel: 'Instrument + IBM Plex',
    themeColorLight: '#fafafa',
    themeColorDark: '#0a0a0a',
    preview: {
      bgDark: '#0a0a0a',
      surfaceDark: '#141414',
      bgLight: '#fafafa',
      surfaceLight: '#ffffff',
      primary: '#71717a',
      secondary: '#a1a1aa',
      accent: '#18181b',
      borderDark: '#2a2a2a',
      borderLight: '#e4e4e7',
      radius: '8px',
      fontFamily: '"Instrument Sans", sans-serif',
    },
  },
];

const VALID_THEME_IDS = new Set<string>(VISUAL_THEMES.map((t) => t.id));

export const VISUAL_THEME_MAP: Record<VisualThemeId, VisualThemeMeta> = Object.fromEntries(
  VISUAL_THEMES.map((t) => [t.id, t])
) as Record<VisualThemeId, VisualThemeMeta>;

export function isValidVisualTheme(val: unknown): val is VisualThemeId {
  return typeof val === 'string' && VALID_THEME_IDS.has(val);
}
