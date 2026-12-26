/*
 * ============================================================================
 * FILE: src/types/index.ts — The Blueprint of Every Piece of Data
 * ============================================================================
 * In plain English:
 *   Before saving or displaying anything, the app needs a strict "dictionary"
 *   describing what every item looks like. For example:
 *     - What information a Trophy has (name, grade, description, hidden status)
 *     - What a Story 100% Checklist item has (how many are needed, weight %)
 *     - What a Map Pin looks like (name, coordinates on Leonida, category icon)
 *     - What a user's saved progress, notes, journal entries, and settings look like
 *   This file contains NO screen layout and NO logic — only the agreed shapes
 *   that keep every other file consistent and error-free.
 * ============================================================================
 */
export type TrophyGrade = 'platinum' | 'gold' | 'silver' | 'bronze';

export type TrophyCategory =
  | 'Platinum'
  | 'Story'
  | 'Side Missions'
  | 'Activities'
  | 'Collectibles'
  | 'Miscellaneous';

export type TrophyStatus = 'not_started' | 'in_progress' | 'completed';

export type ChecklistCategory =
  | 'Main Story'
  | 'Optional Missions & Tasks'
  | 'Strangers & Freaks'
  | 'Robberies'
  | 'Fencing & Laundering'
  | 'Collectibles'
  | 'Exploration'
  | 'Challenges'
  | 'Races'
  | 'Shooting Activities'
  | 'Sports & Recreation'
  | 'Wildlife & Animal Research'
  | 'Discoveries'
  | 'Character-Specific';

export type MissableRisk =
  | 'confirmed_missable'
  | 'disputed_potential'
  | 'story_decision'
  | 'time_sensitive'
  | 'safe_post_game';

export type ConfidenceLabel =
  | 'confirmed'
  | 'community_reported'
  | 'disputed'
  | 'unconfirmed';

export type ChapterId = 0 | 1 | 2 | 3 | 4 | 5 | 6;
// 0 = Prologue/Any, 1-5 = Story Chapters 1-5, 6 = Post-Game Free Roam

export type PriorityLevel = 'critical' | 'high' | 'medium' | 'low';

export type ThemeMode = 'system' | 'light' | 'dark';

/** Whole-app focus: 100% completion vs Platinum Trophy guide. */
export type FocusMode = 'completion' | 'platinum';

export type VisualThemeId =
  | 'cyberpunk'
  | 'gta'
  | 'mario'
  | 'pixelated'
  | 'synthwave'
  | 'terminal'
  | 'professional'
  | 'standard'
  | 'minimalistic';

export type NavSection =
  | 'dashboard'
  | 'fast'
  | 'checklist'
  | 'trophies'
  | 'map'
  | 'sweep'
  | 'play'
  | 'planner'
  | 'guides'
  | 'missables'
  | 'journal'
  | 'settings'
  | 'legal'
  | 'gallery';

export type TaskDifficulty = 'easy' | 'medium' | 'hard';

export type MapPinCategory =
  | 'vault'
  | 'small_bank'
  | 'payday'
  | 'gang'
  | 'dropoff'
  | 'drone'
  | 'shooting'
  | 'yoga'
  | 'stunt'
  | 'race'
  | 'garage'
  | 'safehouse'
  | 'shop'
  | 'weapon'
  | 'landmark'
  | 'waink'
  | 'flamingo'
  | 'card'
  | 'meteorite'
  | 'doubloon'
  | 'underwater'
  | 'street_art'
  | 'legendary_animal'
  | 'collectible'
  | 'encounter'
  | 'secret'
  | 'loot'
  | 'vehicle'
  | 'hidden_package'
  | 'scoop'
  | 'safe'
  | 'bridge'
  | 'clothing'
  | 'tow_atm'
  | 'hoop'
  | 'basejump'
  | 'watch'
  | 'treasure'
  | 'smash'
  | 'kittylab'
  | 'target_deck'
  | 'arcade'
  | 'knife_flight'
  | 'fishing'
  | 'food'
  | 'atm'
  | 'fuel'
  | 'transit'
  | 'airport'
  | 'parking'
  | 'gym'
  | 'playlist'
  | 'custom';

export type MapPinShape = 'circle' | 'square' | 'diamond';

export interface MapPin {
  id: string;
  title: string;
  category: MapPinCategory;
  region?: string;
  county?: string;
  x: number; // Logical 0..768 X on map canvas
  y: number; // Logical 0..1024 Y on map canvas (top-down, converted to Leaflet CRS.Simple lat)
  notes?: string;
  checklistId?: string;
  subItemId?: string;
  trophyId?: string;
  droneVanId?: string;
  isApprox?: boolean;
  confidence?: 'verified' | 'approximate';
  sourceUrls?: string[];
  gameVersion?: string;
  lastVerified?: string; // ISO date YYYY-MM-DD
  isCustom?: boolean;
  /** Kept from the pre-GTA6Help dataset; position flagged approximate. */
  isLegacy?: boolean;
  icon?: string;
  color?: string;
  shape?: MapPinShape;
  scale?: number;
}

export type RegionTag =
  | 'Leonida Keys'
  | 'Port Gellhorn'
  | 'Vice City'
  | 'Kelly County'
  | 'Balsero'
  | 'Ambrosia'
  | 'Moreau'
  | 'Statewide';

export interface ResearchSource {
  id: string;
  name: string;
  platform: 'Guide Site' | 'Database' | 'Reddit' | 'News' | 'YouTube' | 'Official';
  title: string;
  url: string;
  summary: string;
  accessNote?: string;
}

export interface TrophyItem {
  id: string;
  name: string;
  grade: TrophyGrade;
  officialDescription: string;
  hidden: boolean;
  category: TrophyCategory;
  unlockExplanation: string;
  walkthrough: string[];
  prerequisites: string[];
  relatedMissions: string[];
  relatedChecklistIds: string[];
  recommendedStage: string;
  chapter: ChapterId;
  contributesTo100: boolean;
  postGameAvailable: boolean;
  missableRisk: MissableRisk;
  missableNote?: string;
  priority: PriorityLevel;
  order: number;
  estimatedMinutes?: number;
  targetCount?: number;
  unitLabel?: string;
  confidence: ConfidenceLabel;
  disputedNote?: string;
  knownBugs?: string;
  tips: string[];
  subItems?: ChecklistSubItem[];
  sourceIds: string[];
}

export interface ChecklistSubItem {
  id: string;
  label: string;
  detail?: string;
  badge?: string;
  group?: string;
}

export interface ChecklistItem {
  id: string;
  name: string;
  oneLiner: string;
  category: ChecklistCategory;
  officialGroup: 'Story & Tasks' | 'Exploration & Activities' | 'Discovery';
  requiredCount: number;
  totalAvailable: number;
  unit: string;
  stepSize?: number;
  isCurrency?: boolean;
  isNumerical: boolean;
  weightPercent: number; // Main story = 50, remaining 34 items share 50%
  instructions: string[];
  prerequisites: string[];
  missableRisk: MissableRisk;
  missableNote?: string;
  recommendedStage: string;
  chapter: ChapterId;
  priority: PriorityLevel;
  order: number;
  officialOrder: number;
  regions: RegionTag[];
  estimatedMinutes?: number;
  difficulty?: TaskDifficulty;
  relatedTrophyIds: string[];
  subItems?: ChecklistSubItem[];
  confidence: ConfidenceLabel;
  disputedNote?: string;
  tips: string[];
  sourceIds: string[];
}

export interface MissableEntry {
  id: string;
  title: string;
  classification: MissableRisk;
  whatCanBeMissed: string;
  whenUnavailable: string;
  howToPrevent: string;
  manualSaveRecommended: boolean;
  saveRecommendation?: string;
  postGameRecoverable: boolean;
  chapter: ChapterId;
  relatedTrophyIds: string[];
  relatedChecklistIds: string[];
  sourceIds: string[];
  confidence: ConfidenceLabel;
  disputeExplanation?: string;
}

export interface ManualSaveSlotPlan {
  slotRange: string;
  label: string;
  whenToSave: string;
  whyImportant: string;
  chapter: ChapterId;
}

export interface GuideSection {
  id: string;
  track: 'story_100' | 'platinum';
  phaseLabel: string;
  title: string;
  chapter: ChapterId;
  summary: string;
  estimatedHours?: string;
  steps: string[];
  warnings?: string[];
  tips?: string[];
  relatedTrophyIds?: string[];
  relatedChecklistIds?: string[];
  sourceIds: string[];
}

export interface CommunityDiscovery {
  id: string;
  title: string;
  category: 'Bug & Workaround' | 'Hidden Mechanic' | 'Efficiency' | 'Disputed Fact' | 'Save Strategy';
  summary: string;
  details: string;
  confidence: ConfidenceLabel;
  sourceIds: string[];
}

export interface ChapterMeta {
  id: ChapterId;
  name: string;
  subtitle: string;
  location: string;
  missionCountLabel: string;
  saveAdvice: string;
}

export interface TrophyProgressState {
  status: TrophyStatus;
  unlocked: boolean;
  currentCount?: number;
  subChecked?: string[];
  unlockedAt?: string;
  note: string;
  spoilerRevealed: boolean;
}

export interface ChecklistProgressState {
  current: number;
  completed: boolean;
  subChecked: string[];
  customStatus?: 'default' | 'pinned' | 'deferred';
  note: string;
  updatedAt?: string;
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  type: 'trophy' | 'checklist' | 'journal' | 'milestone';
  targetId?: string;
  title: string;
  detail: string;
}

export interface JournalEntry {
  id: string;
  createdAt: string;
  chapter: ChapterId;
  title: string;
  body: string;
  tags: string[];
}

export interface TrackerSettings {
  theme: ThemeMode;
  visualTheme?: VisualThemeId;
  fontSize?: 'sm' | 'md' | 'lg';
  highContrast?: boolean;
  reducedTransparency?: boolean;
  onboardingCompleted?: boolean;
  spoilerFree: boolean;
  compactMode: boolean;
  /** Single Settings toggle: 'completion' (100%) or 'platinum'. Shared progress either way. */
  focusMode?: FocusMode;
  /** On-device Coach engine (no LLM/API). Default on. */
  coachEnabled?: boolean;
  currentChapter: ChapterId;
  manualSavesCreated: string[];
  celebrationsEnabled: boolean;
  autoSyncEnabled: boolean;
  soundEnabled?: boolean;
  lastExportedAt?: string;
}

export interface ProgressPoint {
  timestamp: string;
  storyPercent: number;
  trophiesUnlocked: number;
}

export interface SessionState {
  activeStartedAt?: string;
  startStoryPercent?: number;
  startTrophiesUnlocked?: number;
  focusChecklistIds: string[];
}

export interface TrackerState {
  schemaVersion: number;
  lastSavedAt: string;
  settings: TrackerSettings;
  trophies: Record<string, TrophyProgressState>;
  checklist: Record<string, ChecklistProgressState>;
  bookmarkedGuideIds: string[];
  history: HistoryEntry[];
  journal: JournalEntry[];
  droneMatrix: Record<string, boolean>; // key: `${vanIndex}-${raceNum}` (raceNum 1..3)
  shootingMatrix: Record<string, boolean>; // key: `${courseId}-${tier}`
  wainkCounts: Record<string, number>; // key: landmarks|curiosities|sculptures|billboards|tags
  progressHistory: ProgressPoint[];
  completedRegions: string[];
  session: SessionState;
  customPins: MapPin[];
  pinOverrides: Record<string, { x: number; y: number }>;
  hiddenPinIds: string[];
  /** User-customized estimated completion minutes per checklist item ID (Fast 100% tab). */
  fastEstimateOverrides?: Record<string, number>;
  /** Snoozed/skipped checklist item IDs hidden from the active Fast 100% queue. */
  snoozedTaskIds?: string[];
  /** Current region/county used to estimate travel overhead in Fast 100%. */
  fastCurrentRegion?: RegionTag;
}
