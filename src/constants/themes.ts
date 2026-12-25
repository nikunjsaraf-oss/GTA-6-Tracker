/*
 * ============================================================================
 * FILE: src/constants/themes.ts — Liquid Glass Gradient & Tint Preset Catalog
 * ============================================================================
 * All 9 existing theme IDs are preserved for full backward compatibility with
 * saved user preferences and cloud sync, styled as Apple-grade gradient/tint
 * presets over our frosted Liquid Glass token system.
 * ============================================================================
 */
import type { VisualThemeId } from '../types';

export interface VisualThemeMeta {
  id: VisualThemeId;
  name: string;
  tagline: string;
  group: 'Vibrant' | 'Warm' | 'Minimal';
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
    meshLight: string;
    meshDark: string;
  };
}

export const DEFAULT_VISUAL_THEME: VisualThemeId = 'cyberpunk';

const SF_STACK = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, sans-serif';

export const VISUAL_THEMES: VisualThemeMeta[] = [
  {
    id: 'cyberpunk',
    name: 'Aurora',
    tagline: 'Luminous indigo, sky & coral glass',
    group: 'Vibrant',
    fontLabel: 'SF Pro / Inter',
    themeColorLight: '#eef2ff',
    themeColorDark: '#070a14',
    preview: {
      bgDark: '#070a14',
      surfaceDark: 'rgba(255,255,255,0.09)',
      bgLight: '#eef2ff',
      surfaceLight: 'rgba(255,255,255,0.78)',
      primary: '#6366f1',
      secondary: '#38bdf8',
      accent: '#f43f5e',
      borderDark: 'rgba(255,255,255,0.16)',
      borderLight: 'rgba(255,255,255,0.75)',
      radius: '18px',
      fontFamily: SF_STACK,
      meshLight: 'radial-gradient(circle at 18% 20%, rgba(99,102,241,0.34), transparent 55%), radial-gradient(circle at 82% 78%, rgba(56,189,248,0.34), transparent 55%)',
      meshDark: 'radial-gradient(circle at 18% 20%, rgba(99,102,241,0.48), transparent 55%), radial-gradient(circle at 82% 78%, rgba(56,189,248,0.38), transparent 55%)',
    },
  },
  {
    id: 'gta',
    name: 'Sunset',
    tagline: 'Coral rose, peach & coastal teal',
    group: 'Warm',
    fontLabel: 'SF Pro / Inter',
    themeColorLight: '#fff1f2',
    themeColorDark: '#120816',
    preview: {
      bgDark: '#120816',
      surfaceDark: 'rgba(255,255,255,0.09)',
      bgLight: '#fff1f2',
      surfaceLight: 'rgba(255,255,255,0.78)',
      primary: '#ec4899',
      secondary: '#14b8a6',
      accent: '#fb923c',
      borderDark: 'rgba(255,255,255,0.16)',
      borderLight: 'rgba(255,255,255,0.75)',
      radius: '18px',
      fontFamily: SF_STACK,
      meshLight: 'radial-gradient(circle at 20% 25%, rgba(236,72,153,0.32), transparent 55%), radial-gradient(circle at 85% 75%, rgba(251,146,60,0.32), transparent 55%)',
      meshDark: 'radial-gradient(circle at 20% 25%, rgba(236,72,153,0.46), transparent 55%), radial-gradient(circle at 85% 75%, rgba(20,184,166,0.35), transparent 55%)',
    },
  },
  {
    id: 'standard',
    name: 'Ocean',
    tagline: 'System blue, aqua & frosted mist',
    group: 'Vibrant',
    fontLabel: 'SF Pro / Inter',
    themeColorLight: '#eff6ff',
    themeColorDark: '#060c18',
    preview: {
      bgDark: '#060c18',
      surfaceDark: 'rgba(255,255,255,0.09)',
      bgLight: '#eff6ff',
      surfaceLight: 'rgba(255,255,255,0.8)',
      primary: '#007aff',
      secondary: '#32ade6',
      accent: '#5856d6',
      borderDark: 'rgba(255,255,255,0.16)',
      borderLight: 'rgba(255,255,255,0.75)',
      radius: '18px',
      fontFamily: SF_STACK,
      meshLight: 'radial-gradient(circle at 20% 20%, rgba(0,122,255,0.28), transparent 55%), radial-gradient(circle at 80% 80%, rgba(50,173,230,0.32), transparent 55%)',
      meshDark: 'radial-gradient(circle at 20% 20%, rgba(10,132,255,0.45), transparent 55%), radial-gradient(circle at 80% 80%, rgba(100,210,255,0.3), transparent 55%)',
    },
  },
  {
    id: 'synthwave',
    name: 'Prism',
    tagline: 'Electric violet, orchid & cyan glow',
    group: 'Vibrant',
    fontLabel: 'SF Pro / Inter',
    themeColorLight: '#f5f3ff',
    themeColorDark: '#0d061a',
    preview: {
      bgDark: '#0d061a',
      surfaceDark: 'rgba(255,255,255,0.09)',
      bgLight: '#f5f3ff',
      surfaceLight: 'rgba(255,255,255,0.78)',
      primary: '#a855f7',
      secondary: '#06b6d4',
      accent: '#f472b6',
      borderDark: 'rgba(255,255,255,0.16)',
      borderLight: 'rgba(255,255,255,0.75)',
      radius: '18px',
      fontFamily: SF_STACK,
      meshLight: 'radial-gradient(circle at 22% 18%, rgba(168,85,247,0.32), transparent 55%), radial-gradient(circle at 82% 82%, rgba(244,114,182,0.3), transparent 55%)',
      meshDark: 'radial-gradient(circle at 22% 18%, rgba(168,85,247,0.48), transparent 55%), radial-gradient(circle at 82% 82%, rgba(6,182,212,0.36), transparent 55%)',
    },
  },
  {
    id: 'mario',
    name: 'Meadow',
    tagline: 'Fresh azure, mint leaf & soft gold',
    group: 'Vibrant',
    fontLabel: 'SF Pro / Inter',
    themeColorLight: '#ecfeff',
    themeColorDark: '#06111c',
    preview: {
      bgDark: '#06111c',
      surfaceDark: 'rgba(255,255,255,0.09)',
      bgLight: '#ecfeff',
      surfaceLight: 'rgba(255,255,255,0.8)',
      primary: '#0ea5e9',
      secondary: '#10b981',
      accent: '#f59e0b',
      borderDark: 'rgba(255,255,255,0.16)',
      borderLight: 'rgba(255,255,255,0.75)',
      radius: '18px',
      fontFamily: SF_STACK,
      meshLight: 'radial-gradient(circle at 18% 22%, rgba(14,165,233,0.3), transparent 55%), radial-gradient(circle at 82% 80%, rgba(16,185,129,0.28), transparent 55%)',
      meshDark: 'radial-gradient(circle at 18% 22%, rgba(14,165,233,0.42), transparent 55%), radial-gradient(circle at 82% 80%, rgba(16,185,129,0.36), transparent 55%)',
    },
  },
  {
    id: 'pixelated',
    name: 'Amber',
    tagline: 'Golden apricot, honey & rose warmth',
    group: 'Warm',
    fontLabel: 'SF Pro / Inter',
    themeColorLight: '#fffbeb',
    themeColorDark: '#120d06',
    preview: {
      bgDark: '#120d06',
      surfaceDark: 'rgba(255,255,255,0.09)',
      bgLight: '#fffbeb',
      surfaceLight: 'rgba(255,255,255,0.8)',
      primary: '#f59e0b',
      secondary: '#14b8a6',
      accent: '#f43f5e',
      borderDark: 'rgba(255,255,255,0.16)',
      borderLight: 'rgba(255,255,255,0.75)',
      radius: '18px',
      fontFamily: SF_STACK,
      meshLight: 'radial-gradient(circle at 20% 25%, rgba(245,158,11,0.32), transparent 55%), radial-gradient(circle at 82% 78%, rgba(244,63,94,0.24), transparent 55%)',
      meshDark: 'radial-gradient(circle at 20% 25%, rgba(245,158,11,0.4), transparent 55%), radial-gradient(circle at 82% 78%, rgba(244,63,94,0.3), transparent 55%)',
    },
  },
  {
    id: 'terminal',
    name: 'Forest',
    tagline: 'Calm emerald, sage & seafoam glass',
    group: 'Minimal',
    fontLabel: 'SF Pro / Inter',
    themeColorLight: '#ecfdf5',
    themeColorDark: '#05110d',
    preview: {
      bgDark: '#05110d',
      surfaceDark: 'rgba(255,255,255,0.09)',
      bgLight: '#ecfdf5',
      surfaceLight: 'rgba(255,255,255,0.8)',
      primary: '#10b981',
      secondary: '#14b8a6',
      accent: '#eab308',
      borderDark: 'rgba(255,255,255,0.15)',
      borderLight: 'rgba(255,255,255,0.75)',
      radius: '18px',
      fontFamily: SF_STACK,
      meshLight: 'radial-gradient(circle at 22% 20%, rgba(16,185,129,0.28), transparent 55%), radial-gradient(circle at 82% 80%, rgba(20,184,166,0.26), transparent 55%)',
      meshDark: 'radial-gradient(circle at 22% 20%, rgba(16,185,129,0.4), transparent 55%), radial-gradient(circle at 82% 80%, rgba(20,184,166,0.32), transparent 55%)',
    },
  },
  {
    id: 'professional',
    name: 'Slate',
    tagline: 'Refined steel indigo & cool pearl',
    group: 'Minimal',
    fontLabel: 'SF Pro / Inter',
    themeColorLight: '#f1f5f9',
    themeColorDark: '#090c14',
    preview: {
      bgDark: '#090c14',
      surfaceDark: 'rgba(255,255,255,0.08)',
      bgLight: '#f1f5f9',
      surfaceLight: 'rgba(255,255,255,0.82)',
      primary: '#4f46e5',
      secondary: '#0284c7',
      accent: '#64748b',
      borderDark: 'rgba(255,255,255,0.14)',
      borderLight: 'rgba(255,255,255,0.78)',
      radius: '18px',
      fontFamily: SF_STACK,
      meshLight: 'radial-gradient(circle at 18% 18%, rgba(79,70,229,0.2), transparent 55%), radial-gradient(circle at 82% 82%, rgba(2,132,199,0.2), transparent 55%)',
      meshDark: 'radial-gradient(circle at 18% 18%, rgba(99,102,241,0.32), transparent 55%), radial-gradient(circle at 82% 82%, rgba(56,189,248,0.24), transparent 55%)',
    },
  },
  {
    id: 'minimalistic',
    name: 'Graphite',
    tagline: 'Pure monochrome liquid glass',
    group: 'Minimal',
    fontLabel: 'SF Pro / Inter',
    themeColorLight: '#f4f4f5',
    themeColorDark: '#09090b',
    preview: {
      bgDark: '#09090b',
      surfaceDark: 'rgba(255,255,255,0.08)',
      bgLight: '#f4f4f5',
      surfaceLight: 'rgba(255,255,255,0.86)',
      primary: '#18181b',
      secondary: '#71717a',
      accent: '#3f3f46',
      borderDark: 'rgba(255,255,255,0.14)',
      borderLight: 'rgba(255,255,255,0.82)',
      radius: '18px',
      fontFamily: SF_STACK,
      meshLight: 'radial-gradient(circle at 20% 20%, rgba(161,161,170,0.28), transparent 55%), radial-gradient(circle at 80% 80%, rgba(212,212,216,0.38), transparent 55%)',
      meshDark: 'radial-gradient(circle at 20% 20%, rgba(113,113,122,0.26), transparent 55%), radial-gradient(circle at 80% 80%, rgba(63,63,70,0.32), transparent 55%)',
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
