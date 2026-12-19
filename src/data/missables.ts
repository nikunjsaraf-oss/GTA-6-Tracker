import type { ManualSaveSlotPlan, MissableEntry } from '../types';

export const MANUAL_SAVE_PLAN: ManualSaveSlotPlan[] = [
  {
    slotRange: 'Slots 1–2',
    label: 'Chapter 1 Bookends',
    whenToSave: 'After "Recalibration" & right before final Ch 1 mission',
    whyImportant:
      'Preserves early Key Lento interactions, Lucia\'s balcony meditation prompt, and pre-cash-reset state.',
    chapter: 1,
  },
  {
    slotRange: 'Slots 3–4',
    label: 'Chapter 2 Bookends',
    whenToSave: 'Start of Ch 2 & after "Coffee Break" / end of Ch 2',
    whyImportant:
      'Checkpoint for character-switching unlock, Kingpin Bowling, UFO night encounter, and Scooter Bros registration.',
    chapter: 2,
  },
  {
    slotRange: 'Slots 5–6',
    label: 'Chapter 3 Bookends',
    whenToSave: 'Start of Ch 3 & before Chapter 3 finale',
    whyImportant:
      'Protects time-sensitive "Race Against Yago" strand and provides fallback if "DWNFALL" story trophy glitches.',
    chapter: 3,
  },
  {
    slotRange: 'Slots 7–8',
    label: 'Chapter 4 Bookends',
    whenToSave: 'Before "Power Play" & before "Meet Raul / Raul\'s Plan"',
    whyImportant:
      'Crucial for "Find Felipe" (spare him for unique vehicle before Power Play) and Yasmani\'s Bank Vault unlock.',
    chapter: 4,
  },
  {
    slotRange: 'Slots 9–10',
    label: 'Chapter 5 / Finale Bookends',
    whenToSave: 'Start of Ch 5 & right before the final mission',
    whyImportant:
      'No mission replay exists in GTA VI — this is your only way to replay the finale or safeguard end-story trophies.',
    chapter: 5,
  },
  {
    slotRange: 'Slots 11–15',
    label: 'Floating Rotation (5 Slots)',
    whenToSave: 'Before Strangers finales, Bank Vaults, Sneakthief, or stat grinds',
    whyImportant:
      'Allows quick reloads if a trophy fails to pop or if you test cheat codes (NEVER save over your platinum slots with cheats active!).',
    chapter: 6,
  },
];

export const MISSABLE_ENTRIES: MissableEntry[] = [
  {
    id: 'miss-felipe',
    title: 'Find Felipe — Unique Vehicle Decision',
    classification: 'story_decision',
    whatCanBeMissed:
      'Optional opportunity "Find Felipe" and its unique unlockable vehicle reward (not required for Platinum or Story 100%, but permanently missable for personal completion).',
    whenUnavailable: 'Disappears permanently as soon as you start "Power Play" (Help Kordell\'s Crew) in Chapter 4.',
    howToPrevent:
      'Before launching "Power Play", complete "Find Felipe" and choose to SPARE him. Killing him only yields a small cash payout and forfeits the unique vehicle.',
    manualSaveRecommended: true,
    saveRecommendation: 'Save in Slot 7 before accepting "Power Play".',
    postGameRecoverable: false,
    chapter: 4,
    relatedTrophyIds: [],
    relatedChecklistIds: ['optional-tasks'],
    sourceIds: ['reddit-gta6'],
    confidence: 'community_reported',
    disputeExplanation:
      'Reported by community players on r/GTA6; not all mainstream trophy roadmaps call this out because it is not strictly required for the Platinum trophy.',
  },
  {
    id: 'miss-pma-balcony',
    title: 'Lucia\'s Chapter 1 Balcony Meditation ("Positive Mental Attitude")',
    classification: 'disputed_potential',
    whatCanBeMissed:
      'The optional morning balcony meditation spot at Jason\'s house during Chapter 1.',
    whenUnavailable: 'After progressing out of Chapter 1 into Chapter 2.',
    howToPrevent:
      'To stay 100% safe, complete the balcony meditation prompt with Lucia during Chapter 1 before finishing the chapter.',
    manualSaveRecommended: true,
    saveRecommendation: 'Keep Slot 1 after "Recalibration" in Chapter 1.',
    postGameRecoverable: true,
    chapter: 1,
    relatedTrophyIds: ['positive-mental-attitude'],
    relatedChecklistIds: ['meditation-spots'],
    sourceIds: ['psnp-site', 'pstrophies', 'powerpyx-roadmap', 'reddit-trophies'],
    confidence: 'disputed',
    disputeExplanation:
      'Early guides (e.g., PlayStationTrophies & launch coverage) flagged this as the sole missable trophy. However, later r/Trophies testing and updated guides report a safety net: after Ch 2 "Coffee Break", Lucia texts you to spawn a make-up meditation spot, and patches also loosened completion. Retained as Potentially Missable / Disputed so you never get caught off guard.',
  },
  {
    id: 'miss-yago',
    title: 'Race Against Yago (Strangers & Freaks)',
    classification: 'time_sensitive',
    whatCanBeMissed:
      'The Chapter 3 optional race/stranger strand "Race Against Yago".',
    whenUnavailable: 'Reported as time-sensitive during Chapter 3 progression.',
    howToPrevent:
      'Complete Yago\'s encounter promptly when it appears on the map during Chapter 3. Even if missed, there are extra Stranger strands to hit 8/8 for the trophy.',
    manualSaveRecommended: true,
    saveRecommendation: 'Save in Slot 5 at the start of Chapter 3.',
    postGameRecoverable: false,
    chapter: 3,
    relatedTrophyIds: ['strangers-and-freaks'],
    relatedChecklistIds: ['optional-tasks'],
    sourceIds: ['reddit-gta6', 'reddit-trophies'],
    confidence: 'community_reported',
    disputeExplanation:
      'Flagged by r/GTA6 roadmap threads as time-sensitive. Mainstream sites state 0 Platinum trophies are locked out because alternate strands exist.',
  },
  {
    id: 'miss-ch1-cash',
    title: 'Chapter 1 Cash Reset (Plot Transition)',
    classification: 'time_sensitive',
    whatCanBeMissed:
      'Accumulated liquid cash at the end of Chapter 1 (weapons, ammo, and armor DO carry over).',
    whenUnavailable: 'During the final mission sequence of Chapter 1.',
    howToPrevent:
      'Invest spare cash into weapons, attachments, armor, or clothing before triggering the Chapter 1 finale.',
    manualSaveRecommended: true,
    saveRecommendation: 'Save in Slot 2 before the final Chapter 1 mission.',
    postGameRecoverable: false,
    chapter: 1,
    relatedTrophyIds: ['treat-yo-self'],
    relatedChecklistIds: ['styles-discovered', 'weapons-found'],
    sourceIds: ['reddit-gta6'],
    confidence: 'community_reported',
  },
  {
    id: 'miss-cheats-lock',
    title: 'Cheat Codes Permanently Disable Trophies & Saving',
    classification: 'confirmed_missable',
    whatCanBeMissed:
      'ALL trophy progress and the ability to save your game for the active session.',
    whenUnavailable: 'Immediately upon activating any cheat code.',
    howToPrevent:
      'Never enter cheat codes on your Platinum save. If you want to experiment, load a disposable floating slot and reload your clean save without saving.',
    manualSaveRecommended: true,
    saveRecommendation: 'Never overwrite Slots 1–10 after activating any cheat.',
    postGameRecoverable: false,
    chapter: 0,
    relatedTrophyIds: ['vice-got-a-price', 'a-long-road'],
    relatedChecklistIds: ['main-story'],
    sourceIds: ['powerpyx-roadmap', 'reddit-trophies', 'reddit-gta6'],
    confidence: 'confirmed',
  },
  {
    id: 'miss-no-replay',
    title: 'No Mission Replay / No Chapter Select',
    classification: 'time_sensitive',
    whatCanBeMissed:
      'Ability to revisit specific campaign missions, cutscenes, or pre-glitch checkpoints.',
    whenUnavailable: 'Once autosave overwrites after completing a mission.',
    howToPrevent:
      'Maintain all 10 chapter bookend manual saves so you can recover if a story trophy like "DWNFALL" fails to unlock or if you want to replay a heist.',
    manualSaveRecommended: true,
    saveRecommendation: 'Use all 15 manual save slots (10 bookends + 5 floating).',
    postGameRecoverable: false,
    chapter: 0,
    relatedTrophyIds: ['dwnfall', 'you-gotta-know'],
    relatedChecklistIds: ['main-story'],
    sourceIds: ['powerpyx-roadmap', 'reddit-gta6'],
    confidence: 'confirmed',
  },
  {
    id: 'miss-bad-luck',
    title: '"Bad Luck, I Guess" Solo & On-Foot Constraint',
    classification: 'safe_post_game',
    whatCanBeMissed:
      'Voiding the trophy attempt (not permanently missable — can retry) if you bring Jason or enter a getaway vehicle.',
    whenUnavailable: 'Available from Chapter 3 onward after "Credit Check", including post-game.',
    howToPrevent:
      'Go solo as Lucia to the Little Cuba Payday Loans store and escape strictly on foot (rooftops or river).',
    manualSaveRecommended: false,
    postGameRecoverable: true,
    chapter: 3,
    relatedTrophyIds: ['bad-luck-i-guess'],
    relatedChecklistIds: ['payday-loan-jobs'],
    sourceIds: ['trueachievements', 'youtube-guides'],
    confidence: 'confirmed',
  },
  {
    id: 'miss-postgame-100',
    title: 'All 35 Story 100% Checklist Items',
    classification: 'safe_post_game',
    whatCanBeMissed: 'Nothing on the official 100% completion checklist is permanently missable.',
    whenUnavailable: 'Available indefinitely after end credits (game drops you before point of no return).',
    howToPrevent:
      'Play the story naturally, scan vehicles and study animals passively, then use Pause > Progress > Stats > 100% Completion in post-game.',
    manualSaveRecommended: false,
    postGameRecoverable: true,
    chapter: 6,
    relatedTrophyIds: ['a-long-road'],
    relatedChecklistIds: ['main-story', 'optional-tasks', 'gang-operations', 'vehicles-scanned', 'animals-studied'],
    sourceIds: ['powerpyx-100', 'gtabase', 'redbull', 'reddit-trophies'],
    confidence: 'confirmed',
  },
  {
    id: 'miss-home-console-ch2',
    title: 'Home Console Games Temporarily Locked in Ch 2',
    classification: 'time_sensitive',
    whatCanBeMissed:
      'Temporary loss of access to Jason\'s home TV console games (Tenebrae Lux, Street Trash III, Time Jackers: Rewind) during Chapter 2.',
    whenUnavailable: 'Chapter 2 only (returns from Chapter 3 onward and in post-game).',
    howToPrevent:
      'Not permanently missable — wait until Chapter 3 or post-game if you didn\'t launch them during Chapter 1.',
    manualSaveRecommended: false,
    postGameRecoverable: true,
    chapter: 2,
    relatedTrophyIds: ['stick-fiddler'],
    relatedChecklistIds: ['video-games'],
    sourceIds: ['powerpyx-100', 'gtabase'],
    confidence: 'confirmed',
  },
  {
    id: 'miss-ch4-hot-together',
    title: 'Partner Separation Points in Chapter 4',
    classification: 'time_sensitive',
    whatCanBeMissed:
      'Temporary unavailability of duo activities (like "Hot Together", "Retail Therapy", and joint gym sessions for "Personal Best") during Ch 4 splits.',
    whenUnavailable: 'During solo narrative segments after "Meet Raul / Raul\'s Plan" until reunited.',
    howToPrevent:
      'Knock out duo trophies before major Ch 4 separation missions, or wait until post-game free roam when both characters are active again.',
    manualSaveRecommended: true,
    saveRecommendation: 'Save in Slot 8 before "Meet Raul / Raul\'s Plan".',
    postGameRecoverable: true,
    chapter: 4,
    relatedTrophyIds: ['hot-together', 'retail-therapy', 'personal-best'],
    relatedChecklistIds: ['meditation-spots'],
    sourceIds: ['reddit-gta6'],
    confidence: 'community_reported',
  },
];
