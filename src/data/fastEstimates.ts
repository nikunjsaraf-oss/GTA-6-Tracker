/*
 * ============================================================================
 * FILE: src/data/fastEstimates.ts — Time & Difficulty Estimates for Fast 100%
 * ============================================================================
 * Assumptions (documented for transparency & user-editable inside Fast 100%):
 *   - Estimates represent TOTAL focused completion time in minutes for a
 *     player using map pins/guides at a steady pace (not speedrun WR).
 *   - Already-calibrated checklist.ts values (e.g. main-story 4200m,
 *     collectible-cards 600m, shooting-range 300m, basketball-hoops 240m,
 *     drone-time-trials 360m, stunts 480m) are preserved identically.
 *   - Remaining tasks scale from count × realistic per-unit duration + short
 *     in-region travel buffer; cross-county travel is added dynamically from
 *     the user's selected current region in fastQueue.ts.
 *   - Users can override any item's estimate in the Fast 100% tab; overrides
 *     persist locally (guest) or sync via Firebase (signed-in).
 * ============================================================================
 */
import type { ChecklistItem, TaskDifficulty } from '../types';

export type TaskExcludeTag = 'cars' | 'hunting' | 'weapons' | 'main_story';

export interface TaskEstimateMeta {
  estMinutes: number;
  difficulty: TaskDifficulty;
  tags: TaskExcludeTag[];
}

export const DEFAULT_TASK_ESTIMATES: Record<string, TaskEstimateMeta> = {
  'main-story': { estMinutes: 4200, difficulty: 'medium', tags: ['main_story'] },
  'optional-tasks': { estMinutes: 750, difficulty: 'medium', tags: [] },
  'gang-operations': { estMinutes: 310, difficulty: 'hard', tags: ['weapons'] },
  'bank-jobs': { estMinutes: 195, difficulty: 'hard', tags: ['weapons'] },
  'payday-loan-jobs': { estMinutes: 55, difficulty: 'medium', tags: ['weapons'] },
  'smash-n-grabs': { estMinutes: 140, difficulty: 'easy', tags: [] },
  'stick-ups': { estMinutes: 150, difficulty: 'easy', tags: [] },
  'vaults-hit': { estMinutes: 110, difficulty: 'hard', tags: ['weapons'] },
  'fenced-narcotics': { estMinutes: 120, difficulty: 'medium', tags: [] },
  'fenced-jewelry': { estMinutes: 95, difficulty: 'medium', tags: [] },
  'laundered-marked-bills': { estMinutes: 135, difficulty: 'medium', tags: [] },
  'fenced-vehicles': { estMinutes: 160, difficulty: 'medium', tags: ['cars'] },
  'kenton-sets': { estMinutes: 40, difficulty: 'easy', tags: [] },
  'bret-target-decks': { estMinutes: 65, difficulty: 'medium', tags: ['weapons'] },
  'collectible-cards': { estMinutes: 600, difficulty: 'easy', tags: [] },
  'waink-locations': { estMinutes: 260, difficulty: 'easy', tags: [] },
  'underwater-discoveries': { estMinutes: 165, difficulty: 'medium', tags: [] },
  'magazines-books-comics': { estMinutes: 120, difficulty: 'easy', tags: [] },
  'meditation-spots': { estMinutes: 45, difficulty: 'easy', tags: [] },
  'cocaine-flamingos': { estMinutes: 240, difficulty: 'easy', tags: [] },
  'unique-playlists': { estMinutes: 14, difficulty: 'easy', tags: [] },
  'styles-discovered': { estMinutes: 85, difficulty: 'easy', tags: [] },
  'unique-races': { estMinutes: 210, difficulty: 'medium', tags: ['cars'] },
  'race-challenges': { estMinutes: 95, difficulty: 'hard', tags: ['cars'] },
  'shooting-range': { estMinutes: 300, difficulty: 'hard', tags: ['weapons'] },
  'video-games': { estMinutes: 35, difficulty: 'easy', tags: [] },
  'pool-opponents': { estMinutes: 45, difficulty: 'medium', tags: [] },
  'mini-golf': { estMinutes: 22, difficulty: 'easy', tags: [] },
  'basketball-hoops': { estMinutes: 240, difficulty: 'medium', tags: [] },
  'drone-time-trials': { estMinutes: 360, difficulty: 'hard', tags: [] },
  stunts: { estMinutes: 480, difficulty: 'medium', tags: ['cars'] },
  challenges: { estMinutes: 300, difficulty: 'hard', tags: [] },
  'vehicles-scanned': { estMinutes: 200, difficulty: 'easy', tags: ['cars'] },
  'weapons-found': { estMinutes: 145, difficulty: 'medium', tags: ['weapons'] },
  'animals-studied': { estMinutes: 260, difficulty: 'medium', tags: ['hunting'] },
};

export function getTaskEstimate(
  item: Pick<ChecklistItem, 'id' | 'estimatedMinutes' | 'difficulty' | 'requiredCount'>,
  overrides?: Record<string, number>
): { estMinutes: number; isUserOverride: boolean; difficulty: TaskDifficulty; tags: TaskExcludeTag[] } {
  const meta = DEFAULT_TASK_ESTIMATES[item.id];
  const fallbackMinutes = Math.max(10, item.estimatedMinutes ?? meta?.estMinutes ?? Math.min(240, item.requiredCount * 4));
  const rawOverride = overrides?.[item.id];
  const isUserOverride =
    typeof rawOverride === 'number' && Number.isFinite(rawOverride) && rawOverride >= 1;
  return {
    estMinutes: isUserOverride ? Math.max(1, Math.min(10_000, Math.round(rawOverride))) : fallbackMinutes,
    isUserOverride,
    difficulty: item.difficulty ?? meta?.difficulty ?? 'medium',
    tags: meta?.tags ?? [],
  };
}
