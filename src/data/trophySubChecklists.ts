/*
 * ============================================================================
 * FILE: src/data/trophySubChecklists.ts — Mini Checklists Inside Trophy Cards
 * ============================================================================
 * In plain English:
 *   Some trophies require visiting multiple spots or finishing a small set of
 *   steps. This file stores those individual mini checkboxes so you can track
 *   exactly which ones you already completed.
 * ============================================================================
 */
import type { ChecklistSubItem } from '../types';

export const TROPHY_SUB_CHECKLISTS: Record<string, ChecklistSubItem[]> = {
  'little-boxes': [
    { id: 'gar-mitchel', label: 'Mitchel Auto Center', detail: 'Port Gellhorn · $5,000 ($4,000 w/ discount)' },
    { id: 'gar-persistence', label: 'Persistence Road Garage', detail: 'Belville / Ambrosia · $9,500 ($7,600 w/ discount)' },
    { id: 'gar-7th', label: '7th Avenue Garage', detail: 'Salton (Vice-Dale) · $15,000 ($12,000 w/ discount)' },
    { id: 'gar-store-n-bolt', label: "Store 'n' Bolt", detail: 'Ambrosia · $21,000 (after Ch 3 "Dubious Provenance")' },
    { id: 'gar-wyatt', label: 'Wyatt Motors', detail: 'Ambrosia · $27,000 ($21,600 w/ discount)' },
    { id: 'gar-vela', label: 'Vela Rota Drive Garage', detail: 'Capri / Leonida Keys · $30,000 ($24,000 w/ discount)' },
    { id: 'gar-bonita', label: 'Bonita Court Garage', detail: 'Washington Beach · $42,500 ($34,000 w/ discount)' },
    { id: 'gar-atlantic', label: 'Atlantic Court Garage', detail: 'Ocean Beach / Vice Beach · $50,000 ($40,000 w/ discount)' },
  ],
  'master-of-none': [
    { id: 'act-fishing', label: 'Fishing', detail: 'Cast a line (e.g., behind Jason\'s house)' },
    { id: 'act-hunting', label: 'Hunting', detail: 'Track & hunt an animal in Lummox County' },
    { id: 'act-golf', label: 'Golf', detail: 'Play a partial or full round' },
    { id: 'act-range', label: 'Shooting Range', detail: 'Complete a challenge after buying waiver' },
    { id: 'act-pool', label: 'Pool', detail: 'Play 8-ball at a bar' },
    { id: 'act-hoops', label: 'Basketball', detail: 'Score a hoop on any court' },
    { id: 'act-games', label: 'Video / Arcade Games', detail: 'Play console game or arcade cabinet' },
    { id: 'act-racing', label: 'Racing', detail: 'Street race, time trial, or drone race' },
    { id: 'act-stunts', label: 'Stunts / BASE Jump', detail: 'Complete a stunt jump or BASE jump' },
  ],
  'strangers-and-freaks': [
    { id: 'sf-merle', label: 'Dr. Merle', detail: 'Umbrella strand' },
    { id: 'sf-kirk', label: 'Kirk', detail: 'Umbrella strand' },
    { id: 'sf-kyle', label: 'Kyle', detail: 'Umbrella strand' },
    { id: 'sf-alvan', label: 'Alvan', detail: 'Umbrella strand' },
    { id: 'sf-yago', label: 'Yago', detail: 'Time-sensitive in Ch 3 ("Race Against Yago")' },
    { id: 'sf-papa', label: 'Papa Audacity', detail: 'Umbrella strand' },
    { id: 'sf-pete', label: 'Pilot Pete', detail: 'Reload pre-finale save if final mission bugs' },
    { id: 'sf-freddie', label: 'Freddie', detail: 'Umbrella strand' },
  ],
  'pest-control': [
    { id: 'gang-kingfishers', label: 'Kingfishers' },
    { id: 'gang-kolt', label: 'Kolt & Associates', detail: 'Includes Kingpin Bowling' },
    { id: 'gang-m7', label: 'M7' },
    { id: 'gang-polilla', label: 'La Polilla Negra' },
    { id: 'gang-final-chapter', label: 'Final Chapter MC' },
    { id: 'gang-san4san', label: 'San4San' },
    { id: 'gang-ptt', label: 'PTT Youngin$' },
    { id: 'gang-guardia', label: 'The Guardia Brothers' },
    { id: 'gang-other', label: 'Other Criminals', detail: 'Catch-all faction' },
  ],
};
