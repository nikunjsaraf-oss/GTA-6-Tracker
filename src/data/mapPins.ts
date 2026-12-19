import type { MapPin, MapPinCategory } from '../types';

export const MAP_WIDTH = 1408;
export const MAP_HEIGHT = 1948;

export const PIN_CATEGORY_META: Record<
  MapPinCategory,
  { label: string; color: string; short: string }
> = {
  vault: { label: 'Large Bank Vaults', color: '#f59e0b', short: 'Vaults' },
  small_bank: { label: 'Small Banks', color: '#22c55e', short: 'Banks' },
  drone: { label: 'Top Fun Drone Vans', color: '#38bdf8', short: 'Drones' },
  garage: { label: 'Little Boxes Garages', color: '#a78bfa', short: 'Garages' },
  shooting: { label: 'Shooting Ranges', color: '#fb7185', short: 'Ranges' },
  gang: { label: 'Key Gang Operations', color: '#f97316', short: 'Gang Ops' },
  secret: { label: 'Secrets & Trophy Spots', color: '#ec4899', short: 'Secrets' },
  custom: { label: 'Custom Pins', color: '#14b8a6', short: 'Custom' },
};

// Pre-seeded interactive pins aligned to the official Visit Leonida map (1408×1948 edge-to-edge cropped).
// District-level placements carry isApprox: true; toggle "Move Pins" to fine-tune any pin's exact spot.
export const DEFAULT_MAP_PINS: MapPin[] = [
  { id: "pin-vlt-lombank-obn", title: "Lombank \u2014 Ocean Beach (North)", category: "vault", region: "Vice City", x: 1224, y: 1007, notes: "Take: $75k\u2013$135k \u00b7 Gruppe Sechs ping via Yasmani ($10k)", checklistId: "vaults-hit", subItemId: "vlt-lombank-obn", isApprox: true },
  { id: "pin-vlt-lombank-obs", title: "Lombank \u2014 Ocean Beach (South)", category: "vault", region: "Vice City", x: 1237, y: 1067, notes: "Take: $75k\u2013$135k \u00b7 Separate vault job", checklistId: "vaults-hit", subItemId: "vlt-lombank-obs", isApprox: true },
  { id: "pin-vlt-shorefront-ob", title: "ShoreFront \u2014 Ocean Beach", category: "vault", region: "Vice City", x: 1249, y: 1037, notes: "Take: ~$65k\u2013$130k \u00b7 Dye Pack Jammer recommended", checklistId: "vaults-hit", subItemId: "vlt-shorefront-ob", isApprox: true },
  { id: "pin-vlt-fleeca-ob", title: "Fleeca \u2014 Ocean Beach", category: "vault", region: "Vice City", x: 1231, y: 1088, notes: "Take: ~$80k\u2013$140k", checklistId: "vaults-hit", subItemId: "vlt-fleeca-ob", isApprox: true },
  { id: "pin-vlt-fleeca-teq", title: "Fleeca \u2014 Tequesta", category: "vault", region: "Vice City", x: 1005, y: 1172, notes: "Take: $65k\u2013$120k (lowest baseline)", checklistId: "vaults-hit", subItemId: "vlt-fleeca-teq", isApprox: true },
  { id: "pin-vlt-fleeca-vcia", title: "Fleeca \u2014 VCIA (by X Hotel)", category: "vault", region: "Vice City", x: 911, y: 1132, notes: "Take: $100k\u2013$150k \u00b7 Near airport corridor", checklistId: "vaults-hit", subItemId: "vlt-fleeca-vcia", isApprox: true },
  { id: "pin-vlt-fleeca-dt", title: "Fleeca \u2014 Downtown", category: "vault", region: "Vice City", x: 1036, y: 1042, notes: "Take: $100k\u2013$150k", checklistId: "vaults-hit", subItemId: "vlt-fleeca-dt", isApprox: true },
  { id: "pin-vlt-lombank-dt", title: "Lombank \u2014 Downtown", category: "vault", region: "Vice City", x: 1018, y: 1067, notes: "Take: $135k\u2013$205k (Highest payout!)", checklistId: "vaults-hit", subItemId: "vlt-lombank-dt", isApprox: true },
  { id: "pin-bnk-sm-1", title: "Shorefront \u2014 Ocean Beach (Small)", category: "small_bank", region: "Vice City", x: 1260, y: 1022, notes: "Low/Med security \u00b7 $5k\u2013$15k (easiest starter bank)", checklistId: "bank-jobs", subItemId: "bnk-sm-1", isApprox: true },
  { id: "pin-bnk-sm-2", title: "Lombank \u2014 Ocean Beach (North Small)", category: "small_bank", region: "Vice City", x: 1249, y: 989, notes: "High security \u00b7 $15k\u2013$45k", checklistId: "bank-jobs", subItemId: "bnk-sm-2", isApprox: true },
  { id: "pin-bnk-sm-3", title: "Shorefront \u2014 Ocean Beach (Strip)", category: "small_bank", region: "Vice City", x: 1259, y: 1057, notes: "Med security \u00b7 $5k\u2013$20k", checklistId: "bank-jobs", subItemId: "bnk-sm-3", isApprox: true },
  { id: "pin-bnk-sm-4", title: "Lombank \u2014 Ocean Beach (West)", category: "small_bank", region: "Vice City", x: 1209, y: 1042, notes: "Med/High \u00b7 $10k\u2013$30k", checklistId: "bank-jobs", subItemId: "bnk-sm-4", isApprox: true },
  { id: "pin-bnk-sm-5", title: "Fleeca \u2014 Ocean Beach (Small)", category: "small_bank", region: "Vice City", x: 1212, y: 1082, notes: "Med security \u00b7 $5k\u2013$20k", checklistId: "bank-jobs", subItemId: "bnk-sm-5", isApprox: true },
  { id: "pin-bnk-sm-6", title: "Fleeca \u2014 Washington Beach", category: "small_bank", region: "Vice City", x: 1237, y: 892, notes: "Med security \u00b7 $5k\u2013$20k", checklistId: "bank-jobs", subItemId: "bnk-sm-6", isApprox: true },
  { id: "pin-bnk-sm-7", title: "Lombank \u2014 Bayside", category: "small_bank", region: "Vice City", x: 1077, y: 939, notes: "Med security \u00b7 $5k\u2013$20k", checklistId: "bank-jobs", subItemId: "bnk-sm-7", isApprox: true },
  { id: "pin-bnk-sm-8", title: "Shorefront \u2014 Rockridge", category: "small_bank", region: "Vice City", x: 968, y: 975, notes: "Med security \u00b7 $10k\u2013$30k", checklistId: "bank-jobs", subItemId: "bnk-sm-8", isApprox: true },
  { id: "pin-bnk-sm-9", title: "Shorefront \u2014 Downtown (Small)", category: "small_bank", region: "Vice City", x: 1052, y: 1061, notes: "Med security \u00b7 $10k\u2013$30k", checklistId: "bank-jobs", subItemId: "bnk-sm-9", isApprox: true },
  { id: "pin-bnk-sm-10", title: "Lombank \u2014 Peacock Bay", category: "small_bank", region: "Vice City", x: 999, y: 1256, notes: "Med security \u00b7 $5k\u2013$20k", checklistId: "bank-jobs", subItemId: "bnk-sm-10", isApprox: true },
  { id: "pin-bnk-sm-11", title: "Fleeca \u2014 Key Lento", category: "small_bank", region: "Leonida Keys", x: 823, y: 1628, notes: "Med security \u00b7 $5k\u2013$20k \u00b7 Mariana County", checklistId: "bank-jobs", subItemId: "bnk-sm-11", isApprox: true },
  { id: "pin-bnk-sm-12", title: "Shorefront \u2014 Watson Bay", category: "small_bank", region: "Leonida Keys", x: 654, y: 1402, notes: "Med security \u00b7 $10k\u2013$30k", checklistId: "bank-jobs", subItemId: "bnk-sm-12", isApprox: true },
  { id: "pin-bnk-sm-13", title: "Shorefront \u2014 Ambrosia", category: "small_bank", region: "Ambrosia", x: 798, y: 669, notes: "Med security \u00b7 $10k\u2013$30k \u00b7 Kelly County", checklistId: "bank-jobs", subItemId: "bnk-sm-13", isApprox: true },
  { id: "pin-bnk-sm-14", title: "Druthers State Bank \u2014 Belville", category: "small_bank", region: "Ambrosia", x: 983, y: 772, notes: "High security \u00b7 $15k\u2013$45k \u00b7 Leonard County", checklistId: "bank-jobs", subItemId: "bnk-sm-14", isApprox: true },
  { id: "pin-tf-1", title: "Top Fun: Hamlet", category: "drone", region: "Leonida Keys", x: 817, y: 1357, notes: "Deep Roots \u00b7 Power Station S \u00b7 Power Station N ($500)", checklistId: "drone-time-trials", droneVanId: "tf-1", isApprox: true },
  { id: "pin-tf-2", title: "Top Fun: Watson Bay", category: "drone", region: "Leonida Keys", x: 629, y: 1372, notes: "RC Raceway \u00b7 Watson Bay \u00b7 Marshland Animal Park", checklistId: "drone-time-trials", droneVanId: "tf-2", isApprox: true },
  { id: "pin-tf-3", title: "Top Fun: Capri", category: "drone", region: "Leonida Keys", x: 470, y: 1027, notes: "Capri Train Station \u00b7 Ravella Dr \u00b7 Capri Lake", checklistId: "drone-time-trials", droneVanId: "tf-3", isApprox: true },
  { id: "pin-tf-4", title: "Top Fun: Buckskin Swamp", category: "drone", region: "Kelly County", x: 692, y: 918, notes: "Kowaachobee \u00b7 Swampy Sal's \u00b7 Camp Moonflower", checklistId: "drone-time-trials", droneVanId: "tf-4", isApprox: true },
  { id: "pin-tf-5", title: "Top Fun: Balsero", category: "drone", region: "Balsero", x: 858, y: 963, notes: "Navitrak \u00b7 Apollo Aggregates \u00b7 Tisha-Wocka", checklistId: "drone-time-trials", droneVanId: "tf-5", isApprox: true },
  { id: "pin-tf-6", title: "Top Fun: Port Gellhorn", category: "drone", region: "Port Gellhorn", x: 448, y: 717, notes: "Manifest Canyon \u00b7 Red Apple Orchard \u00b7 Port Gellhorn", checklistId: "drone-time-trials", droneVanId: "tf-6", isApprox: true },
  { id: "pin-tf-7", title: "Top Fun: Draper Island", category: "drone", region: "Port Gellhorn", x: 351, y: 577, notes: "Terminal \u00b7 Refinery East \u00b7 Refinery West", checklistId: "drone-time-trials", droneVanId: "tf-7", isApprox: true },
  { id: "pin-tf-8", title: "Top Fun: Downtown", category: "drone", region: "Vice City", x: 1014, y: 1027, notes: "Art Museum \u00b7 Shoreline Market \u00b7 Wildland Zoo", checklistId: "drone-time-trials", droneVanId: "tf-8", isApprox: true },
  { id: "pin-tf-9", title: "Top Fun: Dalton Island", category: "drone", region: "Vice City", x: 1260, y: 1172, notes: "Avarice Petroleum \u00b7 The Jamaica \u00b7 Ivory Tower", checklistId: "drone-time-trials", droneVanId: "tf-9", isApprox: true },
  { id: "pin-tf-10", title: "Top Fun: Vice Beach", category: "drone", region: "Vice City", x: 1151, y: 837, notes: "Leaf Links \u00b7 Vice Regal Hotel \u00b7 St. Vitus Medical", checklistId: "drone-time-trials", droneVanId: "tf-10", isApprox: true },
  { id: "pin-tf-11", title: "Top Fun: Waning Sands", category: "drone", region: "Vice City", x: 1088, y: 588, notes: "Hot Skidz \u00b7 Thundergolf \u00b7 Evergreen Mall", checklistId: "drone-time-trials", droneVanId: "tf-11", isApprox: true },
  { id: "pin-tf-12", title: "Top Fun: Ambrosia", category: "drone", region: "Ambrosia", x: 811, y: 633, notes: "O'Malley Marina \u00b7 Allied Crystal \u00b7 Waste Transfer", checklistId: "drone-time-trials", droneVanId: "tf-12", isApprox: true },
  { id: "pin-tf-13", title: "Top Fun: Millport", category: "drone", region: "Moreau", x: 958, y: 457, notes: "Millport \u00b7 Rushwood Logging \u00b7 Tallaloko Resort", checklistId: "drone-time-trials", droneVanId: "tf-13", isApprox: true },
  { id: "pin-tf-14", title: "Top Fun: Moreau", category: "drone", region: "Moreau", x: 739, y: 333, notes: "Mining Pit \u00b7 Adler Creek \u00b7 MacAlister Gold Mine", checklistId: "drone-time-trials", droneVanId: "tf-14", isApprox: true },
  { id: "pin-gar-mitchel", title: "Mitchel Auto Center", category: "garage", region: "Port Gellhorn", x: 431, y: 682, notes: "$5,000 ($4,000 discounted)", subItemId: "gar-mitchel", trophyId: "little-boxes", isApprox: true },
  { id: "pin-gar-persistence", title: "Persistence Road Garage", category: "garage", region: "Ambrosia", x: 958, y: 757, notes: "$9,500 ($7,600 discounted) \u00b7 Belville / Ambrosia", subItemId: "gar-persistence", trophyId: "little-boxes", isApprox: true },
  { id: "pin-gar-7th", title: "7th Avenue Garage", category: "garage", region: "Vice City", x: 952, y: 1082, notes: "$15,000 ($12,000 discounted) \u00b7 Salton", subItemId: "gar-7th", trophyId: "little-boxes", isApprox: true },
  { id: "pin-gar-store-n-bolt", title: "Store 'n' Bolt", category: "garage", region: "Ambrosia", x: 822, y: 697, notes: "$21,000 \u00b7 After Ch 3 \"Dubious Provenance\"", subItemId: "gar-store-n-bolt", trophyId: "little-boxes", isApprox: true },
  { id: "pin-gar-wyatt", title: "Wyatt Motors", category: "garage", region: "Ambrosia", x: 770, y: 682, notes: "$27,000 ($21,600 discounted)", subItemId: "gar-wyatt", trophyId: "little-boxes", isApprox: true },
  { id: "pin-gar-vela", title: "Vela Rota Drive Garage", category: "garage", region: "Leonida Keys", x: 488, y: 1057, notes: "$30,000 ($24,000 discounted) \u00b7 Capri", subItemId: "gar-vela", trophyId: "little-boxes", isApprox: true },
  { id: "pin-gar-bonita", title: "Bonita Court Garage", category: "garage", region: "Vice City", x: 1224, y: 862, notes: "$42,500 ($34,000 discounted) \u00b7 Washington Beach", subItemId: "gar-bonita", trophyId: "little-boxes", isApprox: true },
  { id: "pin-gar-atlantic", title: "Atlantic Court Garage", category: "garage", region: "Vice City", x: 1240, y: 1103, notes: "$50,000 ($40,000 discounted) \u00b7 Ocean Beach", subItemId: "gar-atlantic", trophyId: "little-boxes", isApprox: true },
  { id: "pin-sr-griffin", title: "Griffin Shooting Range (18 Golds)", category: "shooting", region: "Balsero", x: 853, y: 933, notes: "6 mobile timed obstacle courses \u00d7 3 tiers (north Balsero)", checklistId: "shooting-range", isApprox: true },
  { id: "pin-sr-rodgers", title: "Rodgers Ranch Range (24 Golds)", category: "shooting", region: "Kelly County", x: 598, y: 727, notes: "6 themed courses \u00d7 4 tiers (NE of Port Gellhorn)", checklistId: "shooting-range", isApprox: true },
  { id: "pin-gang-kingpin", title: "Kingpin Bowling (Safe: 0300)", category: "gang", region: "Port Gellhorn", x: 462, y: 772, notes: "Let's Go Bowling! Crowex watch (SE), Gutterball shotgun (NE), Safe code 0300", checklistId: "gang-operations", subItemId: "gang-kolt", trophyId: "lets-go-bowling", isApprox: true },
  { id: "pin-gang-sound", title: "San4San \u2014 Sound4Sound Studio", category: "gang", region: "Vice City", x: 1077, y: 873, notes: "Stockyard \u00b7 Safe / San4San K17 Pistol", checklistId: "gang-operations", subItemId: "gang-san4san", isApprox: true },
  { id: "pin-sec-ufo", title: "UFO Abduction Site (2:00 AM+)", category: "secret", region: "Port Gellhorn", x: 509, y: 697, notes: "Past 2:00 AM \u00b7 Flashing red car at crossroads NE of Port Gellhorn", trophyId: "the-truth-is-out-there", isApprox: true },
  { id: "pin-sec-tank", title: "Mile Zero Air Base (Rhino Tank)", category: "secret", region: "Leonida Keys", x: 415, y: 1712, notes: "South perimeter Rhino Tank \u00b7 Survive instant 4\u2605 heat for Challenging Tank", trophyId: "challenging-tank", isApprox: true },
  { id: "pin-sec-vcia", title: "VCIA Boarding Bridge Jet", category: "secret", region: "Vice City", x: 858, y: 1142, notes: "Take off in a passenger jet for Catch Me If You Can", trophyId: "catch-me-if-you-can", isApprox: true },
  { id: "pin-sec-ocean-view", title: "Ocean View Rooftop Bar", category: "secret", region: "Vice City", x: 1265, y: 1082, notes: "Order an Apple Martini for In The Beginning\u2026", trophyId: "in-the-beginning", isApprox: true },
  { id: "pin-sec-bad-luck", title: "Little Cuba Payday Loans", category: "secret", region: "Vice City", x: 989, y: 1057, notes: "After Ch 3 \"Credit Check\" \u00b7 Solo Lucia \u00b7 Escape strictly ON FOOT", trophyId: "bad-luck-i-guess", isApprox: true },
  { id: "pin-sec-sunrise", title: "Sunrise Premium Autos", category: "secret", region: "Vice City", x: 1030, y: 986, notes: "Smash showroom glass in a display car for Capitol Offense", trophyId: "capital-offense", isApprox: true },
  { id: "pin-sec-richardson", title: "Richardson Jewelry & Diamonds", category: "secret", region: "Vice City", x: 1002, y: 1042, notes: "Snap Gun back door + wipe CCTV box + dial safe + back door exit = Sneakthief", trophyId: "sneakthief", isApprox: true },
  { id: "pin-gang-kingfishers", title: "Kingfishers \u2014 Sunrise RV Park", category: "gang", region: "Leonida Keys", x: 790, y: 1536, notes: "Cottonmouth Lake north shore \u00b7 Key valuable: Kingfishers Akulus Revolver", checklistId: "gang-operations", subItemId: "gang-kingfishers", isApprox: true },
  { id: "pin-gang-final-chapter", title: "Final Chapter MC \u2014 Farm Fix Meth Lab", category: "gang", region: "Ambrosia", x: 821, y: 652, notes: "Ambrosia biker operation \u00b7 Loot all key valuables", checklistId: "gang-operations", subItemId: "gang-final-chapter", isApprox: true },
  { id: "pin-gang-guardia", title: "Guardia Brothers \u2014 Casa Guardia", category: "gang", region: "Balsero", x: 873, y: 941, notes: "Balsero / Little Cuba district \u00b7 Key valuables inside", checklistId: "gang-operations", subItemId: "gang-guardia", isApprox: true },
  { id: "pin-gang-ptt", title: "PTT Youngin$ \u2014 Southside Trap House", category: "gang", region: "Vice City", x: 967, y: 1296, notes: "Southside Vice City \u00b7 Base operation (excl. Ultimate Ed. bonus)", checklistId: "gang-operations", subItemId: "gang-ptt", isApprox: true },
  { id: "pin-gang-m7", title: "M7 \u2014 Hamlet Compound", category: "gang", region: "Leonida Keys", x: 832, y: 1371, notes: "Hamlet area \u00b7 Clear & loot key valuables", checklistId: "gang-operations", subItemId: "gang-m7", isApprox: true },
  { id: "pin-gang-polilla", title: "La Polilla Negra \u2014 Kelly Depot", category: "gang", region: "Kelly County", x: 676, y: 832, notes: "Kelly County cartel-backed stash front", checklistId: "gang-operations", subItemId: "gang-polilla", isApprox: true },
  { id: "pin-gang-other", title: "Independent \u2014 Carter Mining Boathouse", category: "gang", region: "Kelly County", x: 613, y: 947, notes: "Representative independent operation (Other Criminals)", checklistId: "gang-operations", subItemId: "gang-other", isApprox: true },
  { id: "pin-kenton-hub", title: "Kenton Shipwreck Dive Hub", category: "secret", region: "Leonida Keys", x: 727, y: 1641, notes: "Starts after Ch 1 \"Island Dreams\" \u00b7 Complete 5/7 Kenton sets + 33 Underwater Discoveries", checklistId: "kenton-sets", trophyId: "this-was-no-boat-accident", isApprox: true },
  { id: "pin-playlist-hub", title: "Unique Playlists Posters (Vice City)", category: "secret", region: "Vice City", x: 1040, y: 1007, notes: "Scan hidden musical posters in Vice City nightlife alleys (2/2 required)", checklistId: "unique-playlists", isApprox: true },
];

export interface MapRegionPreset {
  id: string;
  label: string;
  // [x, y] in top-down image coords, plus target zoom level
  center?: [number, number];
  zoom?: number;
}

export const MAP_REGION_PRESETS: MapRegionPreset[] = [
  { id: 'all', label: 'All' },
  { id: 'vice-city', label: 'Vice City', center: [995, 1065], zoom: 0.25 },
  { id: 'vice-beach', label: 'Vice Beach', center: [1235, 1030], zoom: 0.75 },
  { id: 'port-gellhorn', label: 'Port Gellhorn', center: [445, 725], zoom: 0.25 },
  { id: 'ambrosia', label: 'Ambrosia', center: [835, 680], zoom: 0.25 },
  { id: 'moreau', label: 'Moreau', center: [840, 390], zoom: 0.0 },
  { id: 'keys', label: 'Keys', center: [740, 1560], zoom: -0.25 },
];

export const VAULT_ROUTE_PIN_IDS = [
  'pin-vlt-fleeca-vcia',
  'pin-vlt-fleeca-teq',
  'pin-vlt-lombank-dt',
  'pin-vlt-fleeca-dt',
  'pin-vlt-lombank-obn',
  'pin-vlt-shorefront-ob',
  'pin-vlt-lombank-obs',
  'pin-vlt-fleeca-ob',
];

export const DRONE_ROUTE_PIN_IDS = [
  'pin-tf-3',
  'pin-tf-1',
  'pin-tf-2',
  'pin-tf-4',
  'pin-tf-6',
  'pin-tf-7',
  'pin-tf-14',
  'pin-tf-13',
  'pin-tf-12',
  'pin-tf-11',
  'pin-tf-5',
  'pin-tf-8',
  'pin-tf-9',
  'pin-tf-10',
];

export function findPinForTrophy(trophyId: string): MapPin | undefined {
  return DEFAULT_MAP_PINS.find((p) => p.trophyId === trophyId);
}

export function findPinForChecklist(checklistId: string): MapPin | undefined {
  return DEFAULT_MAP_PINS.find((p) => p.checklistId === checklistId);
}
