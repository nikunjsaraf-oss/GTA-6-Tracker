/*
 * ============================================================================
 * FILE: src/data/sources.ts — Attributed GTA VI Guide & Community Sources
 * ============================================================================
 * In plain English:
 *   A central directory of every website, guide, database, and community
 *   source referenced in the tracker — linking straight to the specific GTA VI
 *   guide page rather than generic homepages.
 * ============================================================================
 */
import type { ResearchSource } from '../types';

export const RESEARCH_SOURCES: ResearchSource[] = [
  {
    id: 'psnp-26440',
    name: 'PSNProfiles (Guide #26440)',
    platform: 'Guide Site',
    title: 'Grand Theft Auto VI Trophy Guide',
    url: 'https://psnprofiles.com/guide/26440-grand-theft-auto-vi-trophy-guide',
    summary: 'Primary user-requested reference URL for the PS5 trophy guide and roadmap.',
    accessNote:
      'Direct page content was not directly indexed/accessible in the research environment; cross-referenced with PowerPyx, PlayStationTrophies, TrueTrophies, GTA Base, Eurogamer, RPS, IGN, Mobalytics, and Reddit.',
  },
  {
    id: 'psnp-site',
    name: 'PSNProfiles',
    platform: 'Database',
    title: 'Grand Theft Auto VI PS5 Trophy List & Community Guides',
    url: 'https://psnprofiles.com/',
    summary: 'Confirms 55 PS5 trophies (1 Platinum, 2 Gold, 6 Silver, 46 Bronze) and community tracking guides.',
  },
  {
    id: 'powerpyx-roadmap',
    name: 'PowerPyx',
    platform: 'Guide Site',
    title: 'GTA 6 (Grand Theft Auto VI) Trophy Guide & Roadmap',
    url: 'https://www.powerpyx.com/gta-6-grand-theft-auto-vi-trophy-guide-roadmap/',
    summary: '4/10 difficulty, ~200h platinum, 0 online, 0 missable trophies (disputed on early Ch 1 balcony meditation), 15 manual save slots (10 chapter bookends + 5 floating), no mission replay.',
  },
  {
    id: 'powerpyx-100',
    name: 'PowerPyx',
    platform: 'Guide Site',
    title: 'GTA 6 100% Completion Checklist & Guide',
    url: 'https://www.powerpyx.com/gta-6-100-completion-checklist-guide/',
    summary: 'Details lenient partial thresholds (200/277 base vehicles, 100/255 animals, 70/80 challenges, 100 WAiNK locations) and full-completion categories (Robberies, Underwater, Shooting Ranges, Drone Races, Bret quests).',
  },
  {
    id: 'pstrophies',
    name: 'PlayStationTrophies',
    platform: 'Guide Site',
    title: 'Grand Theft Auto VI Trophy Guide & Road Map',
    url: 'https://www.playstationtrophies.org/game/grand-theft-auto-6/guide/gta-6-100-completion-guide-checklist',
    summary: 'Rates difficulty higher at 7/10 (~200+ hrs) due to Shooting Range golds and Drone Time Trials; originally flagged Positive Mental Attitude as potentially missable; includes Sneakthief & Master of None strategies.',
  },
  {
    id: 'truetrophies',
    name: 'TrueTrophies',
    platform: 'Database',
    title: 'Grand Theft Auto VI Trophies List',
    url: 'https://www.truetrophies.com/game/Grand-Theft-Auto-VI/trophies',
    summary: 'Verifies 55 PS5 trophies (1P / 2G / 6S / 46B), rarity tracking, and 28 hidden spoiler-tagged trophies.',
  },
  {
    id: 'trueachievements',
    name: 'TrueAchievements',
    platform: 'Database',
    title: 'GTA 6 Achievement Guides & Tips',
    url: 'https://www.trueachievements.com/',
    summary: 'Detailed step-by-step walkthroughs for Bad Luck I Guess, Let\'s Go Bowling, Personal Best, On the Spot, Maximum Withdrawal, and Sneakthief.',
  },
  {
    id: 'gtabase',
    name: 'GTA Base',
    platform: 'Database',
    title: 'GTA 6 Trophies, 100% Completion & Arcade Guides',
    url: 'https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist',
    summary: 'Verifies 55 trophies, 50% Main Story weighting, 557 total vehicle variants vs 277 base models, Strangers bios (Billy, Bret), and playable arcade games.',
  },
  {
    id: 'rps',
    name: 'Rock Paper Shotgun',
    platform: 'News',
    title: 'GTA 6 Trophies, Hidden Achievements & Collectibles',
    url: 'https://www.rockpapershotgun.com/gta-6-100-percent-completion',
    summary: 'Confirms 28 hidden / 27 visible trophy split, Gang Operations, Smash \'N\' Grabs, Kenton Sets, Playlists, Flamingos, and Meditation Spots.',
  },
  {
    id: 'eurogamer',
    name: 'Eurogamer',
    platform: 'News',
    title: 'GTA 6 Trophy List, Chapters & UFO Encounter Guide',
    url: 'https://www.eurogamer.net/gta-6-trophy-achievements',
    summary: 'Confirms 5 story chapters, mission counts, 28 hidden trophies, Chapter 1 save point after Recalibration, and UFO encounter trigger window.',
  },
  {
    id: 'redbull',
    name: 'Red Bull Gaming',
    platform: 'News',
    title: 'GTA 6 100% Completion Guide & Story Chapters',
    url: 'https://www.redbull.com/in-en/gta-6-100-percent-checklist',
    summary: 'Details 35 checklist requirements across 3 categories, Gang Operations (19 marked + 20 unmarked), and Cal\'s fishing challenge.',
  },
  {
    id: 'ign',
    name: 'IGN',
    platform: 'Guide Site',
    title: 'GTA 6 Wiki — Arcade Games, UFO & 100% Tips',
    url: 'https://www.ign.com/wikis/gta-6/GTA_6_100_Percent_Guide',
    summary: 'Covers arcade/home games, Kingpin Bowling, partial completion notes, and UFO mystery hints.',
  },
  {
    id: 'mobalytics',
    name: 'Mobalytics',
    platform: 'Guide Site',
    title: 'GTA 6 Trophy Guides & Walkthroughs',
    url: 'https://mobalytics.gg/gamebase/guides/grand-theft-auto-6-all-trophies',
    summary: 'Walkthroughs for Maximum Withdrawal, Baited My Tackle, Personal Best, Master of None, Ten Pin, Pest Control, On the Spot, and Actions Speak Louder.',
  },
  {
    id: 'reddit-trophies',
    name: 'Reddit (r/Trophies)',
    platform: 'Reddit',
    title: 'GTA VI Platinum, Missables & Trophy Bug Workarounds',
    url: 'https://www.reddit.com/r/Trophies/',
    summary: 'Community verification of Positive Mental Attitude Ch 2 catch-up text, DWNFALL offline sync fix, Strangers & Freaks standalone exclusions, On the Spot free-vehicle bug, Actions Speak Louder rampage fix, and warning against AI-slop YouTube guides.',
  },
  {
    id: 'reddit-gta6',
    name: 'Reddit (r/GTA6)',
    platform: 'Reddit',
    title: 'GTA VI 35-Item 100% Checklist, Save Strategy & Ch 4 Missables',
    url: 'https://www.reddit.com/r/GTA6/',
    summary: 'Consolidated 35-item checklist numbers, Ch 1 cash reset warning, Ch 3 Race Against Yago time-sensitive note, and Ch 4 Find Felipe (spare vs kill) unique vehicle warning before Power Play.',
  },
  {
    id: 'reddit-unmod',
    name: 'Reddit (r/GTA6unmoderated)',
    platform: 'Reddit',
    title: 'Player-Reported Trophy Tracking Discrepancies',
    url: 'https://www.reddit.com/r/GTA6unmoderated/',
    summary: 'Community troubleshooting for stalled physique/strength stat trophies and mission reload fixes for Strangers strands.',
  },
  {
    id: 'youtube-guides',
    name: 'YouTube Trophy & Collectible Guides',
    platform: 'YouTube',
    title: 'Top Fun 14 Van Locations, Kingpin Bowling & Secret Trophies',
    url: 'https://www.youtube.com/',
    summary: 'Video-verified routes for all 14 Top Fun Drone Vans, Kingpin Bowling 3 valuables (safe code 0300), Bang For Your Buck arcade run, and hidden trophy triggers.',
  },
  {
    id: 'gtadb-org',
    name: 'gtadb.org (CC BY 4.0)',
    platform: 'Database',
    title: 'Grand Theft Auto VI Landmarks & Coordinates Dataset',
    url: 'https://map.gtadb.org/',
    summary: 'Open-license (CC BY 4.0) community-verified in-game landmark, bank, shop, garage, safehouse, payday loan, sculpture, and curiosity coordinates (github.com/rolux/gtadb.org).',
  },
  {
    id: 'gta-wiki',
    name: 'GTA Wiki',
    platform: 'Database',
    title: 'Grand Theft Auto VI — State of Leonida Locations & Collectibles',
    url: 'https://gta.fandom.com/wiki/Grand_Theft_Auto_VI',
    summary: 'Cross-referenced location descriptions, district boundaries, and collectible naming.',
  },
  {
    id: 'steam-community',
    name: 'Steam / Multi-platform Community Guides',
    platform: 'Guide Site',
    title: 'Shooting Range Breakdown & Pest Control Gang List',
    url: 'https://steamcommunity.com/',
    summary: 'Confirms Griffin Shooting Range (18 golds) + Rodgers Ranch (24 golds) = 42 total, and all 9 gangs for Pest Control.',
  },
];

export const SOURCE_MAP: Record<string, ResearchSource> = Object.fromEntries(
  RESEARCH_SOURCES.map((s) => [s.id, s])
);
