/*
 * Original game-style marker icon set (hand-drawn geometric glyphs for this
 * project — no third-party game or website artwork). Every pin category gets
 * a white glyph on a coloured disc with a dark outer ring + white inner ring,
 * matching the map's canvas pins, drawer rows, search, chips and detail sheet.
 *
 * Glyphs are plain SVG path data on a 24x24 grid so the exact same artwork
 * renders three ways with zero duplication:
 *   1. React <CategoryIcon> (drawer, search, chips, detail, lists)
 *   2. Inline SVG markup string for Leaflet divIcons (selected/route pins)
 *   3. Cached Path2D strokes on the Leaflet canvas (thousands of pins)
 */
import type { CSSProperties } from 'react';
import { PIN_CATEGORY_META } from '../../data/mapPins';
import type { MapPinCategory } from '../../types';

export interface GlyphElement {
  d: string;
  /** filled silhouette instead of stroked outline */
  fill?: boolean;
}

const s = (d: string): GlyphElement => ({ d });
const f = (d: string): GlyphElement => ({ d, fill: true });

/** Original glyph artwork per category, 24x24 grid, stroke width ~1.9. */
export const CATEGORY_GLYPHS: Record<MapPinCategory, GlyphElement[]> = {
  // Circular vault door with spokes
  vault: [
    s('M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z'),
    s('M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z'),
    s('M12 3.5v4.7M12 15.8v4.7M3.5 12h4.7M15.8 12h4.7'),
  ],
  // Bank facade: pediment + columns
  small_bank: [
    s('M3.5 9.5 12 4l8.5 5.5'),
    s('M5 9.5v7M9.3 9.5v7M14.7 9.5v7M19 9.5v7'),
    s('M3.5 20h17M3.5 16.5h17'),
  ],
  // Banknote
  payday: [
    s('M3 7.5h18v9H3z'),
    s('M12 9.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Z'),
    s('M6 10.5h.01M18 13.5h.01'),
  ],
  // Skull
  gang: [
    s('M12 3.5c-4.4 0-7.5 3.2-7.5 7.6 0 2.9 1.4 4.8 3.3 5.9V20h8.4v-3c1.9-1.1 3.3-3 3.3-5.9 0-4.4-3.1-7.6-7.5-7.6Z'),
    f('M8.7 10.2a1.7 1.9 0 1 0 0 3.8 1.7 1.9 0 0 0 0-3.8ZM15.3 10.2a1.7 1.9 0 1 0 0 3.8 1.7 1.9 0 0 0 0-3.8Z'),
    s('M12 14.6v2.2M10.2 20v-2M13.8 20v-2'),
  ],
  // Drop-off crate with tape cross
  dropoff: [
    s('M4 8.5 12 4.5l8 4v8l-8 4-8-4z'),
    s('M4 8.5l8 4 8-4M12 12.5v8'),
  ],
  // Quadcopter drone
  drone: [
    s('M5 5.5a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6ZM19 5.5a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6ZM5 14a2.3 2.3 0 1 0 0 4.6A2.3 2.3 0 0 0 5 14ZM19 14a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6Z'),
    s('M6.6 9.4 10 11M17.4 9.4 14 11M6.6 15.2 10 13.4M17.4 15.2 14 13.4'),
    s('M9.8 10.2h4.4v4H9.8z'),
    f('M12 11.2a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z'),
  ],
  // Crosshair
  shooting: [
    s('M12 5.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Z'),
    s('M12 2.8v4M12 17.2v4M2.8 12h4M17.2 12h4'),
    f('M12 10.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Z'),
  ],
  // Meditation figure over lotus base
  yoga: [
    s('M12 4.2a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z'),
    s('M12 8.6v4.2M7.5 10.2c1.6 1 3 1.5 4.5 1.5s2.9-.5 4.5-1.5'),
    s('M4.5 18.8c2.2-2.6 4.7-3.9 7.5-3.9s5.3 1.3 7.5 3.9c-2.4 1-4.9 1.5-7.5 1.5s-5.1-.5-7.5-1.5Z'),
  ],
  // Lightning bolt
  stunt: [f('M13.2 2.8 5.4 13.4h5L9.6 21.2l7.9-10.6h-5.1z')],
  // Chequered flag
  race: [
    s('M5.5 21.5v-18'),
    s('M5.5 4c3.2-1.6 5.6 1.4 9 0v6.4c-3.4 1.4-5.8-1.6-9 0'),
    f('M8.6 4.6h2.9v2.9H8.6zM11.5 7.5h2.9v2.6h-2.9zM5.7 7.7h2.9v2.5H5.7z'),
  ],
  // Garage door
  garage: [
    s('M4 20.5v-9L12 5l8 6.5v9'),
    s('M7.5 20.5v-7h9v7M7.5 16.8h9'),
  ],
  // House
  safehouse: [
    s('M4 11 12 4l8 7'),
    s('M6 9.5V20h12V9.5'),
    s('M10 20v-5h4v5'),
  ],
  // Shopping bag
  shop: [
    s('M5.5 8h13l-1.1 12H6.6z'),
    s('M9 10.5V6.8a3 3 0 0 1 6 0v3.7'),
  ],
  // Pistol silhouette (simple original profile)
  weapon: [
    f('M3 7.2h14.6l1.4 3.4h-6.2l-1 5.2a1.6 1.6 0 0 1-1.6 1.3H7.6a1.6 1.6 0 0 1-1.6-1.9l.7-4.6H3z'),
    s('M14.5 13.2c.9.3 1.4 1 1.4 1.9'),
  ],
  // Monument obelisk
  landmark: [
    s('M12 3l2.6 4.5v9h-5.2v-9z'),
    s('M7 20.5h10M8.8 16.5h6.4'),
    f('M12 9.6a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z'),
  ],
  // Camera
  waink: [
    s('M4 8.2h3l1.6-2.4h6.8L17 8.2h3v10.6H4z'),
    s('M12 10.2a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6Z'),
    f('M18.2 10.6a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8Z'),
  ],
  // Flamingo: S-neck, body, one leg
  flamingo: [
    f('M3.8 13.2c.4-3.1 3.6-5.2 7.4-5 3.4.2 6 2.1 6.4 4.7.4 2.9-2.4 5.2-6.2 5.3-4.1.2-8-2.1-7.6-5Z'),
    s('M16.4 11.2c1.9-.9 2.7-2.6 2.3-4.7-.3-1.5.5-2.8 2-3.2'),
    f('M20.6 2.2a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8Z'),
    f('M22.2 3.4l1.6 1.1-1.8.7z'),
    s('M10.2 18.2v3.3M10.2 21.5 8.2 22.6M10.2 21.5l2 1'),
    s('M6.8 12.6c1.8-1.2 4.4-1.3 6.4-.2')
  ],
  // Playing card with diamond suit
  card: [
    s('M7 3.8h10a1.5 1.5 0 0 1 1.5 1.5v13.4A1.5 1.5 0 0 1 17 20.2H7A1.5 1.5 0 0 1 5.5 18.7V5.3A1.5 1.5 0 0 1 7 3.8Z'),
    f('M12 7.6l3 4.4-3 4.4-3-4.4z'),
  ],
  // Meteorite rock with trails
  meteorite: [
    s('M13.5 12.5 20 6M10.5 10 15.5 4.8M16.5 15.5l4-2.5'),
    s('M8.2 12.2c2.3-.6 4.9.8 5.6 3 .7 2.4-.9 4.9-3.4 5.5-2.6.7-5.3-.9-5.9-3.5-.6-2.4 1-4.4 3.7-5Z'),
    f('M8.6 15a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z'),
  ],
  // Doubloon coin with star
  doubloon: [
    s('M12 3.8a8.2 8.2 0 1 0 0 16.4 8.2 8.2 0 0 0 0-16.4Z'),
    s('M12 6.6a5.4 5.4 0 1 0 0 10.8 5.4 5.4 0 0 0 0-10.8Z'),
    f('M12 8.8l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z'),
  ],
  // Snorkel mask over waves
  underwater: [
    s('M4 9.5c0-1.7 1.6-2.8 4-2.8h8c2.4 0 4 1.1 4 2.8v1.6c0 2.2-1.8 3.6-4.2 3.6-1.6 0-2.5-.7-3.8-.7s-2.2.7-3.8.7C5.8 14.7 4 13.3 4 11.1z'),
    s('M17.5 6.7V4.2h2.8'),
    s('M3.5 19.2c1.8-1.5 3.6-1.5 5.4 0s3.6 1.5 5.4 0 3.6-1.5 5.4 0'),
  ],
  // Spray can
  street_art: [
    s('M9 9.5h6V20a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 20z'),
    s('M10 9.5V6.8h4v2.7M12 6.8V4.8'),
    s('M15.8 4.2l2.6-1M16.6 6.4h3M15.8 8.6l2.6 1'),
    s('M9 14.5h6'),
  ],
  // Paw print
  legendary_animal: [
    f('M12 12.6c2.9 0 5.4 2.3 5.4 4.8 0 1.9-1.5 3.1-3.6 3.1-1.2 0-2.2-.5-3.6-.5s-2.4.5-3.6.5c-2.1 0-3.6-1.2-3.6-3.1 0-2.5 2.5-4.8 5.4-4.8Z'),
    f('M5.6 8.2a1.9 2.4 0 1 0 .1 4.8 1.9 2.4 0 0 0-.1-4.8ZM9.4 5.4a2 2.6 0 1 0 .1 5.2 2 2.6 0 0 0-.1-5.2ZM14.5 5.4a2 2.6 0 1 0 .1 5.2 2 2.6 0 0 0-.1-5.2ZM18.3 8.2a1.9 2.4 0 1 0 .1 4.8 1.9 2.4 0 0 0-.1-4.8Z'),
  ],
  // Open book
  collectible: [
    s('M12 6.5C10.3 5 7.8 4.4 4.5 4.6v13.6c3.3-.2 5.8.4 7.5 1.9 1.7-1.5 4.2-2.1 7.5-1.9V4.6c-3.3-.2-5.8.4-7.5 1.9Z'),
    s('M12 6.5v13.6'),
  ],
  // Encounter: person with alert
  encounter: [
    s('M9.5 5.2a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4Z'),
    s('M4.2 20.2c.6-3.4 2.6-5.1 5.3-5.1 1.5 0 2.8.6 3.7 1.7'),
    s('M18.2 5v6.4'),
    f('M18.2 14.4a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Z'),
  ],
  // Sparkles
  secret: [
    f('M10.5 3.5l1.5 5.2 5.2 1.5-5.2 1.5-1.5 5.2-1.5-5.2-5.2-1.5 5.2-1.5z'),
    f('M18.6 14.8l.8 2.7 2.7.8-2.7.8-.8 2.7-.8-2.7-2.7-.8 2.7-.8z'),
  ],
  // Loot gift box
  loot: [
    s('M4.5 10.5h15v9.5h-15zM3.8 6.8h16.4v3.7H3.8z'),
    s('M12 6.8v13.2'),
    s('M12 6.8c-2.8.2-4.4-1-4.2-2.6C8 2.7 9.7 2.4 10.8 3.4c.9.9 1.2 2.1 1.2 3.4ZM12 6.8c2.8.2 4.4-1 4.2-2.6-.2-1.5-1.9-1.8-3-.8-.9.9-1.2 2.1-1.2 3.4Z'),
  ],
  // Sports car side profile
  vehicle: [
    s('M6.2 13.5 8.4 8.8c.3-.7 1-1.1 1.8-1.1h4.4c.8 0 1.5.4 1.9 1.1l2.3 4.7'),
    s('M4 13.5h16.8a1.2 1.2 0 0 1 1.2 1.2v2.6H3.2v-2.6A1.2 1.2 0 0 1 4 13.5Z'),
    s('M7.4 15.6a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8ZM17.4 15.6a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8Z'),
    s('M9.3 17.5h6.2M3.2 17.5h2.3M19.3 17.5H22')
  ],
  // Hidden package: box with question spark
  hidden_package: [
    s('M4.5 9.5 12 5.8l7.5 3.7v7.8L12 21l-7.5-3.7z'),
    s('M4.5 9.5 12 13l7.5-3.5M12 13v8'),
    s('M17.8 3.2v3M16.3 4.7h3'),
  ],
  // Scoop container / barrel
  scoop: [
    s('M4.5 9.5h15l-1.6 10a1.6 1.6 0 0 1-1.6 1.4H7.7a1.6 1.6 0 0 1-1.6-1.4z'),
    s('M3.5 9.5h17M9.5 9.5l.8-3.2h3.4l.8 3.2'),
    s('M9 13.5v4M12 13.5v4M15 13.5v4')
  ],
  // Safe with keypad dial
  safe: [
    s('M5 4.8h14a1.3 1.3 0 0 1 1.3 1.3v12.6A1.3 1.3 0 0 1 19 20H5a1.3 1.3 0 0 1-1.3-1.3V6.1A1.3 1.3 0 0 1 5 4.8Z'),
    s('M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Z'),
    s('M12 10.4v1.6l1.2 1'),
    f('M17.3 7.4a.85.85 0 1 0 0 1.7.85.85 0 0 0 0-1.7Z'),
  ],
  // Bridge
  bridge: [
    s('M3 16.5h18'),
    s('M6.5 20.5v-14M17.5 20.5v-14'),
    s('M6.5 7.5c3.7 2.6 7.3 2.6 11 0'),
    s('M6.5 11l5.5 5.5M17.5 11 12 16.5M12 9.2v7.3'),
    s('M3 20.8c2-1.3 4-1.3 6 0s4 1.3 6 0 4-1.3 6 0')
  ],
  // T-shirt
  clothing: [
    s('M9 4.8 4.8 7.6l1.9 3.2 2-1.1v9.8h6.6V9.7l2 1.1 1.9-3.2L15 4.8a3.2 3.2 0 0 1-6 0Z'),
  ],
  // ATM with tow hook
  tow_atm: [
    s('M6.5 4h9v13h-9z'),
    s('M8.8 6.8h4.4v3.4H8.8zM8.8 12.8h4.4M8.8 15h2.6'),
    s('M15.5 8.5h2.2a2 2 0 0 1 2 2v4.2a2.4 2.4 0 1 1-4.2 1.6'),
    s('M6.5 20.5h9'),
  ],
  // Basketball
  hoop: [
    s('M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z'),
    s('M4.6 9.2c4.8 2 10 2 14.8 0M4.6 14.8c4.8-2 10-2 14.8 0'),
    s('M12 4c-2.4 2.4-3.6 5-3.6 8s1.2 5.6 3.6 8c2.4-2.4 3.6-5 3.6-8S14.4 6.4 12 4Z'),
  ],
  // Parachute
  basejump: [
    s('M4 11.5a8 6.8 0 0 1 16 0c-1.8-1.3-3.6-1.3-5.3 0-1.8-1.3-3.6-1.3-5.4 0-1.7-1.3-3.5-1.3-5.3 0Z'),
    s('M5.2 10.8 10 17M18.8 10.8 14 17M9.3 11.5 10.8 17M14.7 11.5 13.2 17'),
    s('M10 17h4l-.7 3.2h-2.6z'),
  ],
  // Luxury watch
  watch: [
    s('M9.5 3.5h5l-.6 4.2h-3.8zM9.5 20.5h5l-.6-4.2h-3.8z'),
    s('M12 7.6a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8Z'),
    s('M12 9.8V12l1.7 1.2'),
  ],
  // Gem
  treasure: [
    s('M7.5 4.5h9L20.5 9 12 20 3.5 9z'),
    s('M3.5 9h17M7.5 4.5 9.8 9 12 20 14.2 9l2.3-4.5M9.8 9h4.4'),
  ],
  // Smash burst
  smash: [
    f('M12 2.8l1.9 5 5.1-2-2.7 4.7 5.2 1.5-5.2 1.5 2.7 4.7-5.1-2-1.9 5-1.9-5-5.1 2 2.7-4.7L2.5 12l5.2-1.5L5 5.8l5.1 2z'),
    f('M12 10.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6Z'),
  ],
  // Lab flask
  kittylab: [
    s('M10 3.8h4M10.8 3.8v5.4L5.9 17a2.2 2.2 0 0 0 2 3.4h8.2a2.2 2.2 0 0 0 2-3.4L13.2 9.2V3.8'),
    s('M8.2 14.5h7.6'),
    f('M10.4 16.8a1 1 0 1 0 0 2 1 1 0 0 0 0-2ZM14 17.8a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6Z'),
  ],
  // Target with arrow
  target_deck: [
    s('M10.5 5.8a6.8 6.8 0 1 0 0 13.6 6.8 6.8 0 0 0 0-13.6Z'),
    s('M10.5 9.2a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Z'),
    s('M10.5 12.6 19.5 3.6M15.8 3.4h3.9v3.9'),
  ],
  // Arcade joystick
  arcade: [
    s('M7 21V6.5A2.5 2.5 0 0 1 9.5 4h5A2.5 2.5 0 0 1 17 6.5V21'),
    s('M7 21h10M9.8 7.2h4.4v4.4H9.8z'),
    s('M10.2 17.8v-2.6'),
    f('M10.2 13.2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z'),
    f('M14.6 15.4a1.05 1.05 0 1 0 0 2.1 1.05 1.05 0 0 0 0-2.1Z')
  ],
  // Plane (knife flight)
  knife_flight: [
    f('M21.5 12 3 4.8l4.2 7.2L3 19.2z'),
    s('M7.2 12h8.6'),
  ],
  // Fish + hook line
  fishing: [
    s('M4.5 14.5c2.8-3.4 6-5 9.2-4.7 2.4.2 4.4 1.7 5.8 4.2-1.4 2.5-3.4 4-5.8 4.2-3.2.3-6.4-1.3-9.2-4.7Z'),
    s('M4.5 14.5 3 10.8M4.5 14.5 3 18.2'),
    f('M15.8 12.8a1.05 1.05 0 1 0 0 2.1 1.05 1.05 0 0 0 0-2.1Z'),
    s('M18.5 3.5v4.2'),
  ],
  // Fork and knife
  food: [
    s('M7 3.5v7M4.8 3.5v4.2a2.2 2.2 0 0 0 4.4 0V3.5M7 10.5V20.5'),
    s('M17.5 3.5c-1.8 2.2-2.6 5-2.6 7.8 0 2 .9 3.2 2.6 3.2v6'),
    s('M17.5 3.5v17'),
  ],
  // ATM card slot
  atm: [
    s('M5 4h14v16H5z'),
    s('M8 7.5h8M8 11h8'),
    s('M9.5 16.5h5'),
    f('M12 13.8a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z'),
  ],
  // Fuel pump
  fuel: [
    s('M5 20.5v-14A1.5 1.5 0 0 1 6.5 5h6A1.5 1.5 0 0 1 14 6.5v14'),
    s('M7.5 8h4v4h-4zM3.5 20.5h12'),
    s('M14 10.5l2.8 2.8v4.2a2 2 0 0 0 4 0V9.8L18 7'),
  ],
  // Bus front
  transit: [
    s('M5 5.5A2.5 2.5 0 0 1 7.5 3h9A2.5 2.5 0 0 1 19 5.5V17a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z'),
    s('M5 10.5h14M5 15h14'),
    f('M8 17.6a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2ZM16 17.6a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z'),
  ],
  // Plane taking off
  airport: [
    f('M21.5 10.5 4 4.8l4.5 6.2L4 17.2z'),
    s('M3.5 20.5h10'),
  ],
  // Parking P
  parking: [
    s('M6 4.5h12v15H6z'),
    s('M10 17.5v-9h3.6a3 3 0 0 1 0 6H10'),
  ],
  // Dumbbell
  gym: [
    s('M7 8v8M17 8v8M4 10v4M20 10v4M7 12h10'),
  ],
  // Music note
  playlist: [
    s('M9.5 18.5V6l10-2v11.5'),
    s('M9.5 18.5a3 3 0 1 1-3-3 3 3 0 0 1 3 3ZM19.5 15.5a3 3 0 1 1-3-3 3 3 0 0 1 3 3Z'),
  ],
  // Map pin
  custom: [
    s('M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21Z'),
    f('M12 8.2a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6Z'),
  ],
};

/** Legacy emoji stored on old custom pins -> nearest new SVG icon category. */
const LEGACY_EMOJI_ICON: Record<string, MapPinCategory> = {
  '📍': 'custom', '★': 'secret', '🏦': 'vault', '💰': 'payday', '🚗': 'vehicle',
  '💀': 'gang', '🎯': 'shooting', '🛸': 'drone', '📸': 'waink', '🦩': 'flamingo',
  '🃏': 'card', '🤿': 'underwater', '🔥': 'smash', '🗝': 'secret', '💎': 'treasure',
  '⚠': 'encounter', '⚠️': 'encounter',
};

export function resolveIconCategory(
  icon: string | undefined,
  fallback: MapPinCategory,
): MapPinCategory {
  if (!icon) return fallback;
  if (icon in CATEGORY_GLYPHS) return icon as MapPinCategory;
  return LEGACY_EMOJI_ICON[icon] ?? fallback;
}

function glyphSvgInner(category: MapPinCategory): string {
  return CATEGORY_GLYPHS[category]
    .map((el) =>
      el.fill
        ? `<path d="${el.d}" fill="#fff" stroke="none"/>`
        : `<path d="${el.d}" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
    )
    .join('');
}

/** Inline SVG markup for Leaflet divIcons (selected / route / move pins). */
export function categoryGlyphSvgMarkup(category: MapPinCategory, px: number): string {
  return `<svg width="${px}" height="${px}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" style="display:block">${glyphSvgInner(category)}</svg>`;
}

const path2dCache = new Map<string, Path2D[]>();

function glyphPath2ds(category: MapPinCategory): Path2D[] {
  let cached = path2dCache.get(category);
  if (!cached) {
    cached = CATEGORY_GLYPHS[category].map((el) => new Path2D(el.d));
    path2dCache.set(category, cached);
  }
  return cached;
}

/**
 * Draw a category glyph centred at (cx, cy) on a canvas context.
 * `size` is the glyph box in CSS pixels (the 24-unit grid is scaled to it).
 */
export function drawCategoryGlyph(
  ctx: CanvasRenderingContext2D,
  category: MapPinCategory,
  cx: number,
  cy: number,
  size: number,
): void {
  const scale = size / 24;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const elements = CATEGORY_GLYPHS[category];
  const paths = glyphPath2ds(category);
  for (let i = 0; i < elements.length; i++) {
    if (elements[i].fill) {
      ctx.fillStyle = '#ffffff';
      ctx.fill(paths[i]);
    } else {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.9;
      ctx.stroke(paths[i]);
    }
  }
  ctx.restore();
}

export interface CategoryIconProps {
  category: MapPinCategory;
  /** disc diameter in px */
  size?: number;
  /** override disc colour (defaults to category colour) */
  color?: string;
  /** found/completed: dimmed disc + green check badge */
  done?: boolean;
  /** selected: extra highlight ring */
  selected?: boolean;
  /** render glyph only, no disc (for tinted chips) */
  bare?: boolean;
  className?: string;
  style?: CSSProperties;
  /** accessible name; omit for decorative use next to a text label */
  label?: string;
}

/** White glyph on coloured disc — the one marker look used everywhere. */
export function CategoryIcon({
  category,
  size = 24,
  color,
  done = false,
  selected = false,
  bare = false,
  className,
  style,
  label,
}: CategoryIconProps) {
  const meta = PIN_CATEGORY_META[category];
  const disc = color ?? meta.color;
  const glyphPx = Math.round(size * 0.72);
  const glyph = (
    <svg
      width={bare ? size : glyphPx}
      height={bare ? size : glyphPx}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      style={{ display: 'block' }}
    >
      {CATEGORY_GLYPHS[category].map((el, i) =>
        el.fill ? (
          <path key={i} d={el.d} fill="#fff" stroke="none" />
        ) : (
          <path
            key={i}
            d={el.d}
            fill="none"
            stroke="#fff"
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ),
      )}
    </svg>
  );

  if (bare) {
    return (
      <span
        className={className}
        style={{ display: 'inline-flex', flexShrink: 0, ...style }}
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
      >
        {glyph}
      </span>
    );
  }

  const badge = Math.max(9, Math.round(size * 0.42));
  return (
    <span
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{
        position: 'relative',
        display: 'inline-flex',
        flexShrink: 0,
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        borderRadius: '9999px',
        background: disc,
        border: '1.5px solid rgba(255,255,255,0.92)',
        boxShadow: selected
          ? '0 3px 10px rgba(0,0,0,0.45), 0 0 0 2px rgba(13,15,23,0.85), 0 0 0 5px rgba(236,72,153,0.55)'
          : '0 2px 7px rgba(0,0,0,0.4), 0 0 0 1.5px rgba(13,15,23,0.8)',
        opacity: done ? 0.62 : 1,
        ...style,
      }}
    >
      {glyph}
      {done && (
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            right: -badge * 0.22,
            bottom: -badge * 0.22,
            width: badge,
            height: badge,
            borderRadius: '9999px',
            background: '#10b981',
            border: '1.5px solid #fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width={badge * 0.68} height={badge * 0.68} viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M5 12.5l4.5 4.5L19 7.5"
              fill="none"
              stroke="#fff"
              strokeWidth={3.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      )}
    </span>
  );
}
