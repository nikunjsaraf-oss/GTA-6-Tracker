import { describe, expect, it } from 'vitest';
import { currentCounty, groupPinsByCounty, isPinFound, isSweepPin, nextStop, routeOrder } from '../../src/utils/countySweep';
import type { MapPin, TrackerState } from '../../src/types';

const pin = (patch: Partial<MapPin>): MapPin => ({
  id: 'p1', title: 'Pin', category: 'flamingo', x: 350, y: 650, county: 'keys', ...patch,
});

const state = (patch: Partial<TrackerState> = {}): TrackerState => ({
  hiddenPinIds: [], droneMatrix: {}, checklist: {}, trophies: {}, ...patch,
} as TrackerState);

describe('county sweep sync', () => {
  it('found state is shared: hidden set, checklist sub-item, trophy, drone', () => {
    expect(isPinFound(pin({}), state({ hiddenPinIds: ['p1'] }))).toBe(true);
    expect(isPinFound(pin({ checklistId: 'vaults-hit', subItemId: 'v1' }),
      state({ checklist: { 'vaults-hit': { subChecked: ['v1'] } } as never }))).toBe(true);
    expect(isPinFound(pin({ trophyId: 't1' }),
      state({ trophies: { t1: { unlocked: true } } as never }))).toBe(true);
    expect(isPinFound(pin({ droneVanId: 'van1' }),
      state({ droneMatrix: { 'van1-1': true, 'van1-2': true, 'van1-3': true } }))).toBe(true);
    expect(isPinFound(pin({}), state())).toBe(false);
  });

  it('excludes main missions only', () => {
    expect(isSweepPin(pin({ checklistId: 'main-story' }))).toBe(false);
    expect(isSweepPin(pin({ category: 'yoga' }))).toBe(true);
  });

  it('groups counties south to north with progress', () => {
    const groups = groupPinsByCounty([
      pin({ id: 'a', county: 'moreau', y: 250 }),
      pin({ id: 'b', county: 'keys', y: 650 }),
      pin({ id: 'c', county: 'keys', y: 660 }),
    ], state({ hiddenPinIds: ['b'] }));
    expect(groups.map((g) => g.id)).toEqual(['keys', 'moreau']);
    expect(groups[0]).toMatchObject({ found: 1, total: 2, remaining: 1, percent: 50 });
    expect(currentCounty(groups)?.id).toBe('keys');
  });

  it('route order sweeps south to north, missables first', () => {
    const ordered = routeOrder([
      pin({ id: 'north', y: 300 }), pin({ id: 'south', y: 700 }), pin({ id: 'mid', y: 500 }),
    ]);
    expect(ordered.map((p) => p.id)).toEqual(['south', 'mid', 'north']);
  });

  it('next stop is nearest remaining to resume point, skipping found', () => {
    const groups = groupPinsByCounty([
      pin({ id: 'far', x: 200, y: 700 }), pin({ id: 'near', x: 355, y: 655 }),
      pin({ id: 'done', x: 351, y: 651 }),
    ], state({ hiddenPinIds: ['done'] }));
    expect(nextStop(groups[0], state({ hiddenPinIds: ['done'] }), { x: 350, y: 650 })?.id).toBe('near');
  });
});
