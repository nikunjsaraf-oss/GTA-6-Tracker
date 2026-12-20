/*
 * ============================================================================
 * FILE: src/data/companion.ts — Extra Helper Lists (Drone Vans, WAiNK, Maps)
 * ============================================================================
 * In plain English:
 *   Stores supporting reference lists used by the granular mini-trackers:
 *     - External interactive map links
 *     - The 14 Drone Race van locations
 *     - WAiNK photo collectible categories
 *     - Quick-reference cards shown in the "Codes" / Reference popup
 * ============================================================================
 */
export interface MapLink {
  label: string;
  url: string;
  provider: 'MapGenie' | 'GTABase' | 'GTA6Map';
}

export const INTERACTIVE_MAP_LINKS: Record<string, MapLink[]> = {
  'gang-operations': [
    { label: 'MapGenie', url: 'https://mapgenie.io/gta-6', provider: 'MapGenie' },
    { label: 'GTA6Map', url: 'https://gta6map.io/', provider: 'GTA6Map' },
  ],
  'bank-jobs': [
    { label: 'GTA6Map', url: 'https://gta6map.io/', provider: 'GTA6Map' },
    { label: 'GTABase', url: 'https://www.gtabase.com/grand-theft-auto-6/', provider: 'GTABase' },
  ],
  'vaults-hit': [
    { label: 'GTABase', url: 'https://www.gtabase.com/grand-theft-auto-6/', provider: 'GTABase' },
    { label: 'MapGenie', url: 'https://mapgenie.io/gta-6', provider: 'MapGenie' },
  ],
  'collectible-cards': [
    { label: 'MapGenie', url: 'https://mapgenie.io/gta-6', provider: 'MapGenie' },
    { label: 'GTABase', url: 'https://www.gtabase.com/grand-theft-auto-6/', provider: 'GTABase' },
  ],
  'waink-locations': [
    { label: 'MapGenie', url: 'https://mapgenie.io/gta-6', provider: 'MapGenie' },
    { label: 'GTA6Map', url: 'https://gta6map.io/', provider: 'GTA6Map' },
  ],
  'underwater-discoveries': [
    { label: 'MapGenie', url: 'https://mapgenie.io/gta-6', provider: 'MapGenie' },
    { label: 'GTABase', url: 'https://www.gtabase.com/grand-theft-auto-6/', provider: 'GTABase' },
  ],
  'cocaine-flamingos': [
    { label: 'MapGenie', url: 'https://mapgenie.io/gta-6', provider: 'MapGenie' },
    { label: 'GTA6Map', url: 'https://gta6map.io/', provider: 'GTA6Map' },
  ],
  'basketball-hoops': [
    { label: 'MapGenie', url: 'https://mapgenie.io/gta-6', provider: 'MapGenie' },
  ],
  'drone-time-trials': [
    { label: 'MapGenie', url: 'https://mapgenie.io/gta-6', provider: 'MapGenie' },
    { label: 'GTABase', url: 'https://www.gtabase.com/grand-theft-auto-6/', provider: 'GTABase' },
  ],
  'stunts': [
    { label: 'MapGenie', url: 'https://mapgenie.io/gta-6', provider: 'MapGenie' },
  ],
  'magazines-books-comics': [
    { label: 'MapGenie', url: 'https://mapgenie.io/gta-6', provider: 'MapGenie' },
  ],
  'meditation-spots': [
    { label: 'MapGenie', url: 'https://mapgenie.io/gta-6', provider: 'MapGenie' },
  ],
  'vehicles-scanned': [
    { label: 'GTABase', url: 'https://www.gtabase.com/grand-theft-auto-6/', provider: 'GTABase' },
  ],
  'animals-studied': [
    { label: 'GTABase', url: 'https://www.gtabase.com/grand-theft-auto-6/', provider: 'GTABase' },
  ],
};

// 14 Top Fun Drone Van locations (each has 3 courses = 42 trials total)
export interface DroneVanSpec {
  id: string;
  name: string;
  region: string;
  courses: [string, string, string];
}

export const DRONE_VANS: DroneVanSpec[] = [
  { id: 'tf-1', name: 'Hamlet', region: 'Leonida Keys', courses: ['Deep Roots', 'Power Station South', 'Power Station North'] },
  { id: 'tf-2', name: 'Watson Bay', region: 'Leonida Keys', courses: ['Leonida RC Raceway', 'Watson Bay', 'Marshland Animal Park'] },
  { id: 'tf-3', name: 'Capri', region: 'Leonida Keys', courses: ['Capri Train Station', 'Ravella Drive', 'Capri Lake'] },
  { id: 'tf-4', name: 'Buckskin Swamp', region: 'Kelly County', courses: ['Kowaachobee Village', "Swampy Sal's Safari Park", 'Camp Moonflower'] },
  { id: 'tf-5', name: 'Balsero', region: 'Balsero', courses: ['Navitrak', 'Apollo Aggregates', 'Tisha-Wocka Flea Market'] },
  { id: 'tf-6', name: 'Port Gellhorn', region: 'Port Gellhorn', courses: ['Manifest Canyon', 'Red Apple Orchard', 'Port Gellhorn'] },
  { id: 'tf-7', name: 'Draper Island', region: 'Vice City', courses: ['Draper Island Terminal', 'Draper Refinery East', 'Draper Refinery West'] },
  { id: 'tf-8', name: 'Downtown', region: 'Vice City', courses: ['Future Leonida Art Museum', 'Shoreline Market', 'Wildland Zoo'] },
  { id: 'tf-9', name: 'Dalton Island', region: 'Vice City', courses: ['Avarice Petroleum', 'The Jamaica', 'Ivory Tower'] },
  { id: 'tf-10', name: 'Vice Beach', region: 'Vice City', courses: ['Leaf Links', 'Vice Regal Hotel', 'St. Vitus Medical Center'] },
  { id: 'tf-11', name: 'Waning Sands', region: 'Vice City', courses: ['Hot Skidz', 'Thundergolf', 'Evergreen Mall'] },
  { id: 'tf-12', name: 'Ambrosia', region: 'Ambrosia', courses: ["Captain O'Malley Marina", 'Allied Crystal', 'Waste Transfer Services'] },
  { id: 'tf-13', name: 'Millport', region: 'Moreau', courses: ['Millport', 'Rushwood Logging', 'Tallaloko Lakeside Resort'] },
  { id: 'tf-14', name: 'Moreau', region: 'Moreau', courses: ['Abandoned Mining Pit', 'Adler Creek', 'MacAlister Gold Mine'] },
];

// Shooting Ranges: Griffin (6 courses × 3 tiers = 18) + Rodgers Ranch (6 courses × 4 tiers = 24) = 42 Golds
export interface ShootingCourseSpec {
  id: string;
  venue: 'Griffin Shooting Range' | 'Rodgers Ranch';
  label: string;
  tiers: number;
}

export const SHOOTING_COURSES: ShootingCourseSpec[] = [
  { id: 'sr-g-3pt', venue: 'Griffin Shooting Range', label: '3-Point Range', tiers: 3 },
  { id: 'sr-g-hook', venue: 'Griffin Shooting Range', label: 'Hook Range', tiers: 3 },
  { id: 'sr-g-loop', venue: 'Griffin Shooting Range', label: 'Loop Range', tiers: 3 },
  { id: 'sr-g-maze', venue: 'Griffin Shooting Range', label: 'Maze Range', tiers: 3 },
  { id: 'sr-g-compound', venue: 'Griffin Shooting Range', label: 'Compound Range', tiers: 3 },
  { id: 'sr-g-villa', venue: 'Griffin Shooting Range', label: 'Villa Range', tiers: 3 },
  { id: 'sr-r-market', venue: 'Rodgers Ranch', label: 'Market Range', tiers: 4 },
  { id: 'sr-r-zombie', venue: 'Rodgers Ranch', label: 'Zombie Range', tiers: 4 },
  { id: 'sr-r-hunting', venue: 'Rodgers Ranch', label: 'Hunting Range', tiers: 4 },
  { id: 'sr-r-saloon', venue: 'Rodgers Ranch', label: 'Saloon Range', tiers: 4 },
  { id: 'sr-r-cops', venue: 'Rodgers Ranch', label: 'Cops & Robbers Range', tiers: 4 },
  { id: 'sr-r-alien', venue: 'Rodgers Ranch', label: 'Alien Range', tiers: 4 },
];

// 5 WAiNK Categories = 108 total available (100 required for Story 100% & You WAiNKer!)
export const WAINK_CATEGORIES = [
  { id: 'landmarks', label: 'Landmarks', total: 31 },
  { id: 'curiosities', label: 'Curiosities', total: 35 },
  { id: 'sculptures', label: 'Sculptures', total: 23 },
  { id: 'billboards', label: 'Peewee Billboards', total: 4 },
  { id: 'tags', label: 'No Flusher Tags', total: 15 },
] as const;

export interface CheatSheetCard {
  id: string;
  title: string;
  badge: string;
  tone: 'amber' | 'info' | 'vice' | 'danger' | 'success';
  points: string[];
}

export const CHEAT_SHEET_CARDS: CheatSheetCard[] = [
  {
    id: 'cs-safe-codes',
    title: 'Safe Codes & Robberies',
    badge: 'Quick Code',
    tone: 'amber',
    points: [
      'Kingpin Bowling safe (Port Gellhorn, Let\'s Go Bowling): 0300 (or Sticky Bomb).',
      'Small Banks (14): Unlock after Ch 3 "Credit Check". Must loot BOTH cash drawer & backroom safe.',
      'Bring the Dye Pack Jammer before robbing small banks/vaults so dye tags don\'t cut payouts.',
    ],
  },
  {
    id: 'cs-vaults',
    title: 'Large Bank Vaults (8 Total)',
    badge: '4★ Heat',
    tone: 'danger',
    points: [
      'Prerequisite: Ch 4 "VCIA Takedown" → Yasmani\'s "That\'s Where the Money Is...".',
      'Pay Yasmani $10,000 for an armored Gruppe Sechs van ping. Tail discreetly — don\'t spook it!',
      'Wait for guard to unlock vault → enter quietly → loot Marked Bills → escape 4★ heat.',
      'Fence Marked Bills with Yasmani / Tropik Haze ($250k = Dime on the Dollar).',
    ],
  },
  {
    id: 'cs-sneakthief',
    title: 'Sneakthief (Undetected Jewelry)',
    badge: 'Stealth',
    tone: 'info',
    points: [
      'Unlock the Snap Gun from Yasmani (Ch 3). Recommended: Richardson Jewelry & Diamonds.',
      'Breach alleyway back door silently with Snap Gun.',
      'Check back desk for safe code AND destroy CCTV footage box (critical — skipping voids stealth!).',
      'Manually dial safe (NO explosives) and exit via the exact same back door.',
    ],
  },
  {
    id: 'cs-ufo',
    title: 'UFO Easter Egg Window',
    badge: '2:00 AM+',
    tone: 'vice',
    points: [
      'Go NE of Port Gellhorn (Key County, near motel safehouse) after 2:00 AM.',
      'Spot the flashing red abandoned car with open doors at a crossroads.',
      'Follow headlights into woods → speak to suspended woman → return & interact with car.',
    ],
  },
  {
    id: 'cs-bad-luck',
    title: 'Bad Luck, I Guess Rules',
    badge: 'Solo On Foot',
    tone: 'amber',
    points: [
      'Little Cuba Payday Loans after Ch 3 "Credit Check".',
      'Must be SOLO as Lucia (leave Jason behind).',
      'Escape strictly ON FOOT — sitting in any car voids the trophy attempt.',
    ],
  },
  {
    id: 'cs-bugs',
    title: 'Trophy Bug Reminders',
    badge: 'Safety',
    tone: 'danger',
    points: [
      'On the Spot (Scooter Bros): Steal street cars & pay manually; free/gifted cars bug out.',
      'DWNFALL not popping: Disconnect net → check offline trophies → reconnect & sync.',
      'Actions Speak Louder stalled: Manual save → active rampage without dying → reload clean save.',
    ],
  },
];

export const COUNTY_SWEEP_ORDER = [
  { id: 'Leonida Keys', subtitle: 'Kenton Sets, Underwater, 3 Drone Vans, Early Fishing' },
  { id: 'Port Gellhorn', subtitle: 'Kingpin Bowling, Drone Van, Small Banks, Gang Ops' },
  { id: 'Vice City', subtitle: 'All 8 Vaults, Playlists, Small Banks, 5 Drone Vans, Hoops' },
  { id: 'Balsero', subtitle: 'Griffin Shooting Range (18 Golds), Guardia Ops, Drone Van' },
  { id: 'Kelly County', subtitle: 'Rodgers Ranch (24 Golds), Bret Decks, Swamp Drone Van' },
  { id: 'Ambrosia', subtitle: 'Final Chapter MC Ops, Garages, Shorefront Bank, Drone Van' },
  { id: 'Moreau', subtitle: 'Millport & Moreau Drone Vans, Bret Hunts, Wildlife' },
  { id: 'Statewide', subtitle: 'Cards (15/18), WAiNK (100/108), Flamingos (100), Stunts (300)' },
] as const;
