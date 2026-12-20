/*
 * ============================================================================
 * FILE: src/data/guides.ts — Story 100% & Platinum Walkthrough Content
 * ============================================================================
 * In plain English:
 *   Stores all written guide sections displayed on the "Complete Guides" tab:
 *     - STORY_100_GUIDE: step-by-step path to 100% Story Completion.
 *     - PLATINUM_GUIDE: trophy-hunting roadmap and strategy notes.
 *     - COMMUNITY_DISCOVERIES: helpful tips and workarounds shared by players.
 * ============================================================================
 */
import type { CommunityDiscovery, GuideSection } from '../types';

export const STORY_100_GUIDE: GuideSection[] = [
  {
    id: 's100-overview',
    track: 'story_100',
    phaseLabel: 'Overview',
    title: 'How GTA VI Story 100% Actually Works',
    chapter: 0,
    estimatedHours: '150–200 hrs total',
    summary:
      'Unlike GTA V or RDR2, GTA VI\'s official 35-item checklist is forgiving (~60% true game completion). It stays hidden until after credits roll under Pause > Progress > Stats > 100% Completion, though everything counts retroactively.',
    steps: [
      'The Main Story (91 missions) accounts for exactly 50% of your total 100% Completion score.',
      'The rest of Story & Tasks accounts for 27% (Optional Tasks 6%, Gang Operations 3%, and 2% each for the 9 robbery/fencing/vault entries).',
      'Exploration & Activities (20 items) and Discovery (3 items) account for 1% each (23% combined). Total = 50 + 27 + 20 + 3 = 100%.',
      'Full completion IS required for: Main Story (91), Gang Ops (39), Bank Jobs (22), Payday Loans (7), Vaults (8), Bret\'s Decks (15), Underwater Discoveries (33), Playlists (2), Shooting Ranges (42), Video Games (4), and Drone Time Trials (42).',
      'Partial buffers exist for almost everything else — including Vehicles (200/277 base), Animals (100/255), Card Sets (15/18), WAiNK (100/108), Flamingos (100/125), Stunts (300/397), Challenges (70/80), Races (30/40), and Stick Ups (50/91).',
    ],
    warnings: [
      'No mission replay exists in GTA VI; keep 10 manual save slots as chapter bookends.',
    ],
    tips: [
      'Build two passive habits from hour 1: WAiNK-scan new vehicles in parking lots, and binoc-study new wildlife species.',
    ],
    relatedChecklistIds: ['main-story', 'vehicles-scanned', 'animals-studied'],
    sourceIds: ['powerpyx-100', 'gtabase', 'redbull', 'reddit-gta6'],
  },
  {
    id: 's100-ch1',
    track: 'story_100',
    phaseLabel: 'Chapter 1',
    title: 'Just Like Paradise — Leonida Keys Foundations',
    chapter: 1,
    estimatedHours: '12–16 hrs',
    summary:
      'Focus on learning passive scanning habits, securing Lucia\'s disputed balcony meditation prompt, grabbing early video game launches, and preparing for the end-of-chapter cash reset.',
    steps: [
      'Save manually in Slot 1 right after "Recalibration".',
      'Complete Lucia\'s morning balcony meditation at Jason\'s house before leaving Chapter 1 (avoids any edge-case dispute with Positive Mental Attitude).',
      'Launch the 3 home console games on Jason\'s TV (Street Trash III happens during "Feng Shui"; also try Tenebrae Lux & Time Jackers: Rewind — they lock temporarily during Chapter 2).',
      'Begin scanning coastal vehicles with WAiNK and studying pelicans/birds/fish with binoculars.',
      'Complete "Feng Shui", wait for Cal\'s text, and win the Gambit Bay fishing challenge.',
      'Before the final Chapter 1 mission, spend spare liquid cash on weapons, attachments, armor, or clothing (cash resets due to plot; gear carries over).',
    ],
    warnings: ['Create Slot 2 manual save before the Chapter 1 finale.'],
    relatedChecklistIds: ['main-story', 'meditation-spots', 'video-games', 'vehicles-scanned', 'animals-studied'],
    relatedTrophyIds: ['just-like-paradise', 'paradise-lost', 'baited-my-tackle', 'positive-mental-attitude'],
    sourceIds: ['eurogamer', 'reddit-gta6', 'mobalytics', 'powerpyx-100'],
  },
  {
    id: 's100-ch2',
    track: 'story_100',
    phaseLabel: 'Chapter 2',
    title: 'Paradise Lost — Port Gellhorn Unlocks',
    chapter: 2,
    estimatedHours: '8–12 hrs',
    summary:
      'A shorter transitional chapter that unlocks key systems: free character switching ("Coffee Break"), Kenton diving sets, Bret\'s hunting quests, Scooter Bros, and Vice City Real Estate garages.',
    steps: [
      'Complete "Coffee Break" to unlock free switching and partner hangouts.',
      'Clear Kingpin Bowling ("Hit Kingpin Bowling" — Kolt & Associates): watch in SE office, Gutterball shotgun in NE corner, safe code 0300.',
      'Start Kenton\'s underwater treasure chain (after Ch 1 "Island Dreams") and Bret Vogel\'s Target Decks (15 total).',
      'Begin fencing stolen vehicles and narcotics early whenever convenient.',
      'Unlock the Scooter Bros app via Moses and garages via "Daily Driver".',
    ],
    tips: [
      'Combine Kenton shipwreck dives with Underwater Discoveries (33/33) whenever cruising offshore.',
      'Stop at street basketball courts and pool halls organically as you pass them.',
    ],
    relatedChecklistIds: ['main-story', 'kenton-sets', 'bret-target-decks', 'gang-operations', 'fenced-vehicles'],
    relatedTrophyIds: ['chapter-2-tadm', 'lets-go-bowling', 'fair-game', 'this-was-no-boat-accident'],
    sourceIds: ['gtabase', 'trueachievements', 'redbull', 'powerpyx-100'],
  },
  {
    id: 's100-ch3',
    track: 'story_100',
    phaseLabel: 'Chapter 3',
    title: 'T**s Ass Drug Money — Vice City Expansion',
    chapter: 3,
    estimatedHours: '20–24 hrs',
    summary:
      'The longest chapter (~25–26 missions) opens Vice City fully, along with the Snap Gun for stealth jewelry robberies, Payday Loan access, and a surge of Gang Operations.',
    steps: [
      'Save in Slot 5 at Chapter 3 start; complete "Race Against Yago" promptly if it appears.',
      'Complete Yasmani\'s jewelry missions to unlock the Snap Gun.',
      'Start clearing Smash \'N\' Grabs (34/35) and Payday Loan Jobs (7/7), fencing jewelry toward $100,000.',
      'After "Credit Check", return solo as Lucia to Little Cuba Payday Loans and escape on foot for "Bad Luck, I Guess".',
      'Check music venue posters for both Unique Playlists (2/2) and pick up magazines/comics while exploring interiors.',
      'Keep scanning every unique Vice City sports car, boat, and aircraft with WAiNK.',
    ],
    warnings: ['Keep Slot 6 before the Chapter 3 finale in case "DWNFALL" needs a reload.'],
    relatedChecklistIds: ['main-story', 'smash-n-grabs', 'payday-loan-jobs', 'fenced-jewelry', 'unique-playlists', 'magazines-books-comics'],
    relatedTrophyIds: ['vice-city-baby', 'sneakthief', 'bad-luck-i-guess', 'dwnfall'],
    sourceIds: ['eurogamer', 'redbull', 'reddit-gta6', 'insider-gaming' in {} ? 'psnp-site' : 'trueachievements'],
  },
  {
    id: 's100-ch4-ch5',
    track: 'story_100',
    phaseLabel: 'Chapters 4–5',
    title: 'Vice City, Baby! & The Finale',
    chapter: 4,
    estimatedHours: '22–28 hrs',
    summary:
      'Complete late-game robbery unlocks (Large Bank Vaults), safeguard the permanent "Find Felipe" choice, and cross the finish line to reveal the official 100% checklist.',
    steps: [
      'Make Slot 7 manual save BEFORE starting "Power Play" (Help Kordell\'s Crew).',
      'Complete optional encounter "Find Felipe" and SPARE him to unlock his unique vehicle permanently.',
      'Finish "VCIA Takedown", then complete Yasmani\'s "That\'s Where the Money Is..." to unlock the 8 Large Bank Vaults.',
      'Use Yasmani\'s $10,000 armored van ping to start hitting Bank Jobs (22/22) and Large Vaults (8/8) — laundering Marked Bills toward $250,000.',
      'Make Slot 10 manual save before the Chapter 5 final mission and finish the story.',
    ],
    warnings: [
      'Partner hangout trophies are temporarily paused during Ch 4 solo splits after "Meet Raul / Raul\'s Plan".',
    ],
    relatedChecklistIds: ['main-story', 'bank-jobs', 'vaults-hit', 'laundered-marked-bills'],
    relatedTrophyIds: ['top-of-the-world-ma', 'hi-jacked', 'snow-storm', 'you-gotta-know', 'maximum-withdrawal'],
    sourceIds: ['reddit-gta6', 'mobalytics', 'trueachievements', 'eurogamer'],
  },
  {
    id: 's100-postgame',
    track: 'story_100',
    phaseLabel: 'Post-Game Cleanup',
    title: 'Efficient 35-Item Sweep for "A Long Road"',
    chapter: 6,
    estimatedHours: '70–100+ hrs',
    summary:
      'Open Pause > Progress > Stats > 100% Completion to see exact live counters. Knock out clustered open-world items region-by-region to avoid unnecessary cross-map driving.',
    steps: [
      'Finish remaining full-completion categories first: Gang Ops (39/39 — find the 20 unmarked ones), Bank Jobs (22/22), Vaults (8/8), Bret\'s Decks (15/15), Underwater (33/33).',
      'Group collectible sweeps by county: 100/108 WAiNK locations, 15/18 Collectible Card Sets (skip 3 worst), 100/125 Cocaine Flamingos (loot cocaine to finish $100k Narcotics Fenced), 30/34 Magazines/Books, 90/100 Basketball Hoops.',
      'Knock out sports & vehicle grinds: 30/40 Unique Races, 10/13 Race Challenges Gold, 5/7 Pool Opponents, 2/3 Mini Golf, 4/4 Video Games.',
      'Tackle the high-skill/high-time finales: 42/42 Top Fun Drone Time Trials (14 vans × 3), 42/42 Shooting Range Golds (Griffin 18 + Rodgers Ranch 24), 300/397 Stunts (skip 97 hardest), and 70/80 Challenges (skip 10 worst).',
      'Wrap up Discovery thresholds: 200/277 Base Vehicles Scanned, 50/66 Weapons Found, 100/255 Animals Studied.',
    ],
    tips: [
      'Pair Cocaine Flamingos with Narcotics Fenced and Basketball Hoops during the same city block sweep.',
      'Always use buffer counts strategically — never waste hours chasing the final 100% of optional collectibles!',
    ],
    relatedChecklistIds: [
      'gang-operations',
      'underwater-discoveries',
      'collectible-cards',
      'cocaine-flamingos',
      'drone-time-trials',
      'shooting-range',
      'stunts',
      'challenges',
    ],
    relatedTrophyIds: ['a-long-road', 'cunning-stunts', 'the-shootist', 'top-fun', 'you-wainker', 'dont-touch-my-deck'],
    sourceIds: ['powerpyx-100', 'reddit-gta6', 'youtube-guides', 'steam-community'],
  },
];

export const PLATINUM_GUIDE: GuideSection[] = [
  {
    id: 'plat-roadmap',
    track: 'platinum',
    phaseLabel: 'Roadmap Overview',
    title: 'Platinum Trophy Roadmap (55 Trophies, 0 Online)',
    chapter: 0,
    estimatedHours: '180–200+ hrs',
    summary:
      'PS5 Breakdown: 1 Platinum, 2 Gold, 6 Silver, 46 Bronze (28 hidden / 27 visible). Difficulty is rated 4/10 by PowerPyx and 7/10 by PlayStationTrophies due to Shooting Range golds and Drone Time Trials.',
    steps: [
      'Stage 1 — Story Playthrough (60–80 hrs): Unlocks all 12 story trophies naturally. Keep 10 chapter-bookend manual saves.',
      'Stage 2 — Early Precaution & Standalone Arcs (15–20 hrs): Lucia Ch 1 balcony meditation, Cal fishing, 5 standalone stranger arcs (Andy, Kenton, Billy, Randy, Tyrone), 8 umbrella Strangers & Freaks strands, and partner hangout trophies.',
      'Stage 3 — Secrets, Heists & Miscellaneous (15–20 hrs): UFO encounter, Rhino tank, VCIA jet, Ocean View cocktail, showroom glass smash, Little Cuba solo robbery, Sneakthief, Kingpin Bowling, Pest Control, Maximum Withdrawal.',
      'Stage 4 — Story 100% & High-Skill Cleanup (90–100+ hrs): Finish "A Long Road" (Gold), plus any remaining trophy-only grinds like Personal Best (max Strength duo), Little Boxes (8 garages), On the Spot (10 Scooter Bros), Stick Fiddler (beat 1 full game), and The Goodtime State (fog of war).',
    ],
    warnings: [
      'No mission replay exists — protect manual save slots 1–10.',
    ],
    relatedTrophyIds: ['vice-got-a-price', 'a-long-road', 'you-gotta-know'],
    sourceIds: ['powerpyx-roadmap', 'pstrophies', 'truetrophies', 'psnp-site'],
  },
  {
    id: 'plat-strangers',
    track: 'platinum',
    phaseLabel: 'Side Content Strategy',
    title: 'Understanding Standalone vs. Umbrella Strangers Trophies',
    chapter: 2,
    summary:
      'A common Reddit pitfall: Andy, Kenton, Billy, Randy, Tyrone, and Bret each have dedicated individual trophies and often DO NOT count toward the 8-strand "Strangers & Freaks" Silver trophy.',
    steps: [
      'Individual Trophy Arcs: Andy (Road to Rehabilitation), Kenton (This Was No Boat Accident), Billy (The Lone Rider), Randy (Supply & Demand), Tyrone (Spin On This!), Bret (Fair Game).',
      'Umbrella 8-Strand Pool ("Strangers & Freaks" Silver): Dr. Merle, Kirk, Kyle, Alvan, Yago, Papa Audacity, Pilot Pete, and Freddie.',
      'Complete "Race Against Yago" promptly in Chapter 3 as community threads warn it is time-sensitive.',
      'If stuck at 7/8 despite finishing strands, inspect the PS5 console trophy tracker and reload a pre-finale save if a mission glitched.',
    ],
    relatedTrophyIds: [
      'strangers-and-freaks',
      'road-to-rehabilitation',
      'this-was-no-boat-accident',
      'the-lone-rider',
      'supply-and-demand',
      'spin-on-this',
      'fair-game',
    ],
    relatedChecklistIds: ['optional-tasks', 'kenton-sets', 'bret-target-decks'],
    sourceIds: ['reddit-trophies', 'reddit-gta6', 'mobalytics'],
  },
  {
    id: 'plat-skill-trophies',
    track: 'platinum',
    phaseLabel: 'Hardest Trophies',
    title: 'Conquering Shooting Ranges, Drone Trials & Stunts',
    chapter: 6,
    estimatedHours: '20–30 hrs',
    summary:
      'These three activities separate a casual 100% attempt from the Platinum trophy. Save them for post-game when you have max weapon stats, cash, and upgraded vehicles.',
    steps: [
      'The Shootist (42/42 Golds): Griffin Shooting Range (Balsero, 18 golds) + Rodgers Ranch & Shooting Range (Kelly County, 24 golds). Use Combat Focus to protect multiplier streaks.',
      'Top Fun (14 vans, 42 trials for 100%): Trophy pops after winning Race 1 at all 14 vans ($500/try). Story 100% requires beating par times on Races 1 & 2 to unlock Race 3 at all 14 vans.',
      'Cunning Stunts (250 for trophy, 300 for 100%): With 397 total stunts available, cherry-pick easy jumps, bridges, and BASE jumps and skip the 97 most frustrating ones.',
    ],
    tips: [
      'Lower drone steering sensitivity slightly for tight interior warehouses like Draper Island and Ambrosia.',
      'Also wrap up "Stick Fiddler" using the Bang For Your Buck arcade cabinet — widely considered the quickest complete clear.',
    ],
    relatedTrophyIds: ['the-shootist', 'top-fun', 'cunning-stunts', 'stick-fiddler'],
    relatedChecklistIds: ['shooting-range', 'drone-time-trials', 'stunts', 'video-games'],
    sourceIds: ['pstrophies', 'steam-community', 'youtube-guides', 'powerpyx-100'],
  },
  {
    id: 'plat-non-100',
    track: 'platinum',
    phaseLabel: 'Trophies Outside 100%',
    title: 'Easy Secret & Platinum-Only Trophies to Not Forget',
    chapter: 6,
    summary:
      'Hitting 100% Story Completion ("A Long Road") will NOT automatically earn these trophies. Sweep them all in a single 3–5 hour Vice City & Leonida tour.',
    steps: [
      'Personal Best: Max Strength (Lvl 4) for Jason & Lucia simultaneously at a gym / Muscle Sands (do before Ch 4 splits or post-game).',
      'Little Boxes: Buy all 8 Vice City Real Estate app garages (~$160k; story/bonus garages don\'t count).',
      'On the Spot: Register 10 STOLEN vehicles on Scooter Bros (avoid free/gifted cars — they bug out!).',
      'The Truth Is Out There: Past 2:00 AM east/north of Port Gellhorn — abandoned red car → UFO clearing → interact with car.',
      'Catch Me If You Can: Steal and take off in a passenger jet at a VCIA boarding bridge.',
      'Challenging Tank: Steal a Rhino Tank at Mile Zero Air Base (SW island, Mariana County) and survive 4-star heat.',
      'In The Beginning…: Order an Apple Martini at Ocean View rooftop bar in Ocean Beach.',
      'Capitol Offense: Smash a car out through Sunrise Premium Autos front showroom glass.',
      'Ten Pin: Knock down 10 civilians with bike melee kicks in 60 seconds on Ocean Beach boardwalk.',
      'Hot Together & Gunslinger & The Goodtime State: 4-star escape with partner, 5 kills in one Combat Focus, uncover remaining map fog.',
    ],
    relatedTrophyIds: [
      'personal-best',
      'little-boxes',
      'on-the-spot',
      'the-truth-is-out-there',
      'catch-me-if-you-can',
      'challenging-tank',
      'in-the-beginning',
      'capital-offense',
      'ten-pin',
      'hot-together',
      'gunslinger',
      'the-goodtime-state',
    ],
    sourceIds: ['youtube-guides', 'reddit-trophies', 'trueachievements', 'mobalytics'],
  },
  {
    id: 'plat-bugs',
    track: 'platinum',
    phaseLabel: 'Troubleshooting',
    title: 'Known Trophy Bugs, Glitches & Community Workarounds',
    chapter: 0,
    summary:
      'Compiled from r/Trophies, r/GTA6unmoderated, and trophy guide comments. Always keep rotating manual saves when approaching these.',
    steps: [
      'DWNFALL not popping: Disconnect PS5 from internet → view local offline trophy list → reconnect and manually sync. If still missing, reload pre-mission save.',
      'Actions Speak Louder stuck counter: Make a manual save, trigger active police chaos / world events without dying or reloading until the tracker resumes and pops, then reload your clean save.',
      'On the Spot not counting: Never use free, promotional, or gifted cars — steal street cars and manually pay to register them at a qualifying garage.',
      'Personal Best stalled at max Strength: Let one character drop down to Level 3, then train both back up to Level 4 together.',
      'Strangers & Freaks stuck at 7/8: Verify against PS5 system tracker; remember standalone trophy characters (Andy/Kenton/Billy/Randy/Tyrone) are excluded; reload pre-finale save if Pilot Pete / Kyle glitched.',
    ],
    relatedTrophyIds: ['dwnfall', 'actions-speak-louder', 'on-the-spot', 'personal-best', 'strangers-and-freaks'],
    sourceIds: ['reddit-trophies', 'reddit-unmod'],
  },
];

export const COMMUNITY_DISCOVERIES: CommunityDiscovery[] = [
  {
    id: 'disc-pma',
    title: 'Positive Mental Attitude — Ch 1 Balcony Dispute Resolved',
    category: 'Disputed Fact',
    summary: 'Early guides flagged Lucia\'s Ch 1 balcony meditation as the game\'s only missable trophy.',
    details:
      'Community testing on r/Trophies confirmed that if you skip the balcony prompt in Chapter 1, Lucia texts you after Chapter 2\'s "Coffee Break" to spawn a make-up meditation event. Even so, doing it in Chapter 1 avoids edge-case glitches.',
    confidence: 'disputed',
    sourceIds: ['pstrophies', 'powerpyx-roadmap', 'reddit-trophies'],
  },
  {
    id: 'disc-felipe',
    title: 'Find Felipe — Permanent Unique Vehicle Before "Power Play"',
    category: 'Hidden Mechanic',
    summary: 'Spare Felipe in Chapter 4 before triggering "Power Play" (Help Kordell\'s Crew).',
    details:
      'Starting "Power Play" permanently removes the "Find Felipe" opportunity. Sparing him rewards a unique unlockable vehicle later; killing him yields only a small cash payout.',
    confidence: 'community_reported',
    sourceIds: ['reddit-gta6'],
  },
  {
    id: 'disc-ch1-cash',
    title: 'Chapter 1 Cash Reset (Gear Carries Over)',
    category: 'Save Strategy',
    summary: 'Liquid cash resets at the end of Chapter 1, while weapons, ammo, and armor persist.',
    details:
      'Spend excess cash on weapon upgrades, ammo, armor, and outfits before triggering the Chapter 1 finale so none of your early hustle is wasted.',
    confidence: 'community_reported',
    sourceIds: ['reddit-gta6'],
  },
  {
    id: 'disc-vehicles-total',
    title: 'Vehicle Pool Count: 277 Base Models vs. 557 Total Variants',
    category: 'Disputed Fact',
    summary: 'Guides list different denominators for the WAiNK vehicle scanning requirement.',
    details:
      'PowerPyx and Reddit checklist trackers specify 277 base model vehicles (excluding trims/liveries), while GTA Base cites 557 total vehicles. Every source agrees only 200 are required for Story 100%.',
    confidence: 'disputed',
    sourceIds: ['powerpyx-100', 'gtabase', 'reddit-gta6'],
  },
  {
    id: 'disc-gang-unmarked',
    title: '20 of the 39 Gang Operations Are Unmarked on the Map',
    category: 'Efficiency',
    summary: 'Only 19 Gang Operations show automatically — explore carefully for the rest.',
    details:
      'Players stuck around 19–30/39 often assume the game bugged. Use systematic county sweeps and always loot all key valuables (watches, unique weapons, safes) inside each site.',
    confidence: 'confirmed',
    sourceIds: ['redbull', 'reddit-gta6'],
  },
  {
    id: 'disc-scooter-bug',
    title: 'Scooter Bros "Free Vehicle" Bug for On the Spot',
    category: 'Bug & Workaround',
    summary: 'Gifted or promotional cars do not reliably count toward the 10-vehicle trophy.',
    details:
      'Reddit players confirmed that stealing random street cars and paying to register them manually at a qualifying garage avoids stalled progress at 8/10 or 9/10.',
    confidence: 'community_reported',
    sourceIds: ['reddit-trophies'],
  },
  {
    id: 'disc-ai-guides',
    title: 'Community Warning: Avoid AI-Generated Video Guides',
    category: 'Efficiency',
    summary: 'r/Trophies cautions that many early search results contain inaccurate AI-slop names.',
    details:
      'Verify trophy requirements against established tracking communities (PowerPyx, TrueTrophies, PlayStationTrophies, GTA Base, r/Trophies) — notice how several low-effort sites even invent fake trophy titles.',
    confidence: 'confirmed',
    sourceIds: ['reddit-trophies'],
  },
  {
    id: 'disc-save-15',
    title: '15-Slot Manual Save Framework (No Mission Replay)',
    category: 'Save Strategy',
    summary: 'Dedicate Slots 1–10 as chapter bookends and Slots 11–15 as a floating rotation.',
    details:
      'Because Rockstar omitted mission replay and chapter select, chapter-bookend manual saves are your sole protection against stalled story trophies or wanting to revisit major heists.',
    confidence: 'confirmed',
    sourceIds: ['powerpyx-roadmap', 'reddit-gta6'],
  },
  {
    id: 'disc-difficulty',
    title: 'Platinum Difficulty Disagreement: 4/10 vs. 7/10',
    category: 'Disputed Fact',
    summary: 'PowerPyx rates Platinum 4/10 while PlayStationTrophies rates it 7/10.',
    details:
      'The gap comes down to player tolerance for the 42 Shooting Range gold medals and 42 Top Fun Drone Time Trials. Both agree Platinum takes ~200 hours with zero online trophies.',
    confidence: 'disputed',
    sourceIds: ['powerpyx-roadmap', 'pstrophies'],
  },
];
