/*
 * ============================================================================
 * FILE: src/data/chapters.ts — GTA VI Story Chapters Reference List
 * ============================================================================
 * In plain English:
 *   Lists each main chapter of GTA VI (name, subtitle, main location, and
 *   recommended manual save advice) so the Dashboard and filters can match
 *   tasks to the part of the story you are currently playing.
 * ============================================================================
 */
import type { ChapterMeta } from '../types';

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 0,
    name: 'Any / Open World',
    subtitle: 'Flexible timing across free roam',
    location: 'State of Leonida',
    missionCountLabel: 'Free roam / Ongoing',
    saveAdvice: 'Keep 5 rotating manual save slots for experiments and pre-robbery prep.',
  },
  {
    id: 1,
    name: 'Chapter 1',
    subtitle: 'Just Like Paradise',
    location: 'Leonida Keys',
    missionCountLabel: '~22–24 missions',
    saveAdvice:
      'Create a permanent save after "Recalibration" and before the end of Ch 1. Spend spare liquid cash before the finale (cash resets; weapons/ammo/armor carry over).',
  },
  {
    id: 2,
    name: 'Chapter 2',
    subtitle: 'Paradise Lost',
    location: 'Port Gellhorn',
    missionCountLabel: '~10–13 missions',
    saveAdvice:
      'Unlocks free character switching after "Coffee Break", Scooter Bros app, and Real Estate garages ("Daily Driver"). Keep start/end chapter bookend saves.',
  },
  {
    id: 3,
    name: 'Chapter 3',
    subtitle: 'T**s Ass Drug Money',
    location: 'Vice City',
    missionCountLabel: '~25–26 missions (longest)',
    saveAdvice:
      'Watch for time-sensitive "Race Against Yago" strand. Unlocks Snap Gun from Yasmani for Sneakthief and solo Lucia access for "Bad Luck, I Guess" after "Credit Check".',
  },
  {
    id: 4,
    name: 'Chapter 4',
    subtitle: 'Vice City, Baby!',
    location: 'Vice City',
    missionCountLabel: '~25 missions',
    saveAdvice:
      'Complete "Find Felipe" (and spare him) BEFORE starting "Power Play" to unlock his unique vehicle. Complete Yasmani\'s "That\'s Where the Money Is..." to unlock large Bank Vaults.',
  },
  {
    id: 5,
    name: 'Chapter 5',
    subtitle: 'Top of the World, Ma!',
    location: 'Vice City (Finale)',
    missionCountLabel: '~7 missions',
    saveAdvice:
      'Make a permanent manual save right before the final mission. Post-credits drops you back before the point of no return with both protagonists alive.',
  },
  {
    id: 6,
    name: 'Post-Game Cleanup',
    subtitle: '100% Checklist & Platinum Sweep',
    location: 'All of Leonida',
    missionCountLabel: 'Free Roam',
    saveAdvice:
      'Progress > Stats > 100% Completion is now visible. All progress made earlier counts retroactively.',
  },
];

export const CHAPTER_MAP: Record<number, ChapterMeta> = Object.fromEntries(
  CHAPTERS.map((c) => [c.id, c])
);
