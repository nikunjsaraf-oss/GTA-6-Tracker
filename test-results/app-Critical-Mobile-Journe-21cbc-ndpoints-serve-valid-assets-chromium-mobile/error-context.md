# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.ts >> Critical Mobile Journeys (E2E) >> PWA manifest & service worker endpoints serve valid assets
- Location: tests/e2e/app.spec.ts:110:3

# Error details

```
Error: page.goto: Navigation to "http://127.0.0.1:4199/" is interrupted by another navigation to "http://127.0.0.1:4199/"
Call log:
  - navigating to "http://127.0.0.1:4199/", waiting until "load"

```

# Page snapshot

```yaml
- generic [ref=f2e3]:
  - generic [ref=f2e4]:
    - banner [ref=f2e5]:
      - generic [ref=f2e6]:
        - generic [ref=f2e7]:
          - button "Go to Overview" [ref=f2e8]: VI
          - generic [ref=f2e9]: Overview
        - generic [ref=f2e10]:
          - button "Search" [ref=f2e11]
          - button "Open menu" [ref=f2e15]
    - main [ref=f2e17]:
      - generic [ref=f2e18]:
        - heading "Overview" [level=1] [ref=f2e19]
        - paragraph [ref=f2e20]: Progress & daily highlights
      - generic [ref=f2e22]:
        - generic [ref=f2e24]:
          - generic [ref=f2e25]:
            - generic [ref=f2e26]: Chapter 1 · Leonida Keys
            - heading "Road to 100% & Platinum" [level=2] [ref=f2e31]
            - paragraph [ref=f2e32]: Just Like Paradise — track every Story 100% goal, trophy, and Leonida discovery with instant cloud sync.
            - generic [ref=f2e33]:
              - button "Continue 100%" [ref=f2e34]
              - button "Open Map" [ref=f2e37]
              - button "Planner" [ref=f2e40]
              - button "Share" [ref=f2e44]
          - generic [ref=f2e51]:
            - button "Story 100%" [ref=f2e52]
            - button "Trophies" [ref=f2e56]
        - generic [ref=f2e61]:
          - generic [ref=f2e62]:
            - generic [ref=f2e63]:
              - generic [ref=f2e64]:
                - generic [ref=f2e65]: Up Next · Best Value
                - heading "Optional Tasks & Side Missions" [level=3] [ref=f2e68]
                - paragraph [ref=f2e69]: Complete 100 optional tasks, stranger encounters, and delivery jobs.
              - button "Show next suggestion" [ref=f2e70]: Next
            - generic [ref=f2e76]:
              - generic [ref=f2e77]: +6.0% weight
              - generic [ref=f2e78]: ~90m left
              - generic [ref=f2e79]: ·
              - generic [ref=f2e80]: Statewide
              - generic [ref=f2e81]: ·
              - generic [ref=f2e82]: 0/100
            - generic [ref=f2e83]:
              - button "Mark Done" [ref=f2e84]
              - button "Details" [ref=f2e87]
              - button "Map" [ref=f2e90]
              - button "Play Mode" [ref=f2e93]
          - generic [ref=f2e94]:
            - generic [ref=f2e95]: Pace & Almost There
            - paragraph [ref=f2e96]: Log a couple of sessions to reveal your weekly pace and Platinum ETA.
        - generic [ref=f2e98]:
          - 'button "0.0% story Story 100% 0 / 35 goals Weighted: Story 77% · World 20% · Discovery 3%. Open Checklist" [ref=f2e99]':
            - generic [ref=f2e104]:
              - generic [ref=f2e105]: 0.0%
              - generic [ref=f2e106]: story
            - generic [ref=f2e107]:
              - generic [ref=f2e108]: Story 100%
              - generic [ref=f2e109]: 0 / 35 goals
              - paragraph [ref=f2e110]: "Weighted: Story 77% · World 20% · Discovery 3%."
              - generic [ref=f2e111]: Open Checklist
          - button "0/55 trophies Platinum Hunt 54 to Platinum 0.0% unlocked · zero online trophies. Open Trophies" [ref=f2e114]:
            - generic [ref=f2e119]:
              - generic [ref=f2e120]: 0/55
              - generic [ref=f2e121]: trophies
            - generic [ref=f2e122]:
              - generic [ref=f2e123]: Platinum Hunt
              - generic [ref=f2e124]: 54 to Platinum
              - paragraph [ref=f2e125]: 0.0% unlocked · zero online trophies.
              - generic [ref=f2e126]: Open Trophies
          - generic [ref=f2e129]:
            - generic [ref=f2e134]:
              - generic [ref=f2e135]: 0%
              - generic [ref=f2e136]: combined
            - generic [ref=f2e137]:
              - generic [ref=f2e138]: Overall Index
              - generic [ref=f2e139]: 0 / 90 entries
              - paragraph [ref=f2e140]: Combined count across checklists & trophies.
              - generic [ref=f2e141]: Updated Just now
        - generic [ref=f2e146]:
          - generic [ref=f2e147]:
            - generic [ref=f2e148]:
              - generic [ref=f2e149]:
                - generic [ref=f2e150]: Current Chapter
                - 'heading "Chapter 1: Just Like Paradise" [level=2] [ref=f2e151]'
              - combobox "Select current chapter" [ref=f2e152] [cursor=pointer]:
                - option "Any / Open World — State of Leonida"
                - option "Chapter 1 — Leonida Keys" [selected]
                - option "Chapter 2 — Port Gellhorn"
                - option "Chapter 3 — Vice City"
                - option "Chapter 4 — Vice City"
                - option "Chapter 5 — Vice City (Finale)"
                - option "Post-Game Cleanup — All of Leonida"
            - paragraph [ref=f2e153]: Create a permanent save after "Recalibration" and before the end of Ch 1. Spend spare liquid cash before the finale (cash resets; weapons/ammo/armor carry over).
            - generic [ref=f2e154]:
              - generic [ref=f2e155]:
                - generic [ref=f2e156]:
                  - generic [ref=f2e157]: Story & Tasks
                  - generic [ref=f2e158]: 0%
                - generic [ref=f2e160]: 0 / 12 done
              - generic [ref=f2e161]:
                - generic [ref=f2e162]:
                  - generic [ref=f2e163]: Exploration & Activities
                  - generic [ref=f2e164]: 0%
                - generic [ref=f2e166]: 0 / 20 done
              - generic [ref=f2e167]:
                - generic [ref=f2e168]:
                  - generic [ref=f2e169]: Discovery
                  - generic [ref=f2e170]: 0%
                - generic [ref=f2e172]: 0 / 3 done
          - generic [ref=f2e173]:
            - generic [ref=f2e174]:
              - heading "Save Strategy" [level=2] [ref=f2e180]
              - button "View All" [ref=f2e181]
            - generic [ref=f2e183]:
              - generic [ref=f2e184]: 15-Slot Milestones
              - generic [ref=f2e185]: 0 / 6
            - generic [ref=f2e187]:
              - button "Chapter 1 Bookends Slots 1–2 After \"Recalibration\" & right before final Ch 1 mission" [ref=f2e188]:
                - generic [ref=f2e189]:
                  - generic [ref=f2e190]: Chapter 1 Bookends
                  - generic [ref=f2e191]: Slots 1–2
                - paragraph [ref=f2e192]: After "Recalibration" & right before final Ch 1 mission
              - button "Chapter 2 Bookends Slots 3–4 Start of Ch 2 & after \"Coffee Break\" / end of Ch 2" [ref=f2e193]:
                - generic [ref=f2e194]:
                  - generic [ref=f2e195]: Chapter 2 Bookends
                  - generic [ref=f2e196]: Slots 3–4
                - paragraph [ref=f2e197]: Start of Ch 2 & after "Coffee Break" / end of Ch 2
        - generic [ref=f2e199]:
          - generic [ref=f2e201]:
            - generic [ref=f2e202]:
              - heading "Progress Trajectory" [level=2] [ref=f2e203]
              - paragraph [ref=f2e204]: Updated automatically as you log progress.
            - generic [ref=f2e205]:
              - generic [ref=f2e206]: Story
              - generic [ref=f2e208]: Trophies
          - generic [ref=f2e214]:
            - generic [ref=f2e215]:
              - heading "Remaining Effort" [level=2] [ref=f2e216]
              - paragraph [ref=f2e217]: Estimated time left across Story 100% categories.
            - generic [ref=f2e218]:
              - generic [ref=f2e226]:
                - generic [ref=f2e227]: ~161h
                - generic [ref=f2e228]: Left
              - generic [ref=f2e229]:
                - generic [ref=f2e230]:
                  - generic [ref=f2e231]: Robberies & Ops
                  - generic [ref=f2e234]:
                    - text: ~20.0h
                    - generic [ref=f2e235]: (12%)
                - generic [ref=f2e236]:
                  - generic [ref=f2e237]: Collectibles
                  - generic [ref=f2e240]:
                    - text: ~22.0h
                    - generic [ref=f2e241]: (14%)
                - generic [ref=f2e242]:
                  - generic [ref=f2e243]: Skill & Races
                  - generic [ref=f2e246]:
                    - text: ~25.0h
                    - generic [ref=f2e247]: (16%)
                - generic [ref=f2e248]:
                  - generic [ref=f2e249]: Discovery & Misc
                  - generic [ref=f2e252]:
                    - text: ~94.0h
                    - generic [ref=f2e253]: (58%)
        - generic [ref=f2e255]:
          - generic [ref=f2e256]:
            - generic [ref=f2e257]:
              - heading "Trophy Breakdown" [level=2] [ref=f2e265]
              - generic [ref=f2e266]: 0/28 hidden
            - generic [ref=f2e267]:
              - generic [ref=f2e269]:
                - generic [ref=f2e270]: Platinum
                - generic [ref=f2e271]: 0 / 1
              - generic [ref=f2e274]:
                - generic [ref=f2e275]: Gold
                - generic [ref=f2e276]: 0 / 2
              - generic [ref=f2e279]:
                - generic [ref=f2e280]: Silver
                - generic [ref=f2e281]: 0 / 6
              - generic [ref=f2e284]:
                - generic [ref=f2e285]: Bronze
                - generic [ref=f2e286]: 0 / 46
            - generic [ref=f2e288]:
              - generic [ref=f2e289]: 37 advance Story 100%
              - button "View all" [ref=f2e294]
          - generic [ref=f2e295]:
            - heading "Recommended Next" [level=2] [ref=f2e300]
            - button "Story 100% 0 / 200 Base Model Vehicles Scanned Scan 200 of 277 unique base-model vehicles using the WAiNK app." [ref=f2e301]:
              - generic [ref=f2e302]:
                - generic [ref=f2e303]: Story 100%
                - generic [ref=f2e304]: 0 / 200
              - generic [ref=f2e305]: Base Model Vehicles Scanned
              - paragraph [ref=f2e306]: Scan 200 of 277 unique base-model vehicles using the WAiNK app.
            - button "Trophy · bronze Chapter 1 (balcony) → Post-Game Positive Mental Attitude Complete every meditation spot across Leonida with both Jason and Lucia." [ref=f2e307]:
              - generic [ref=f2e308]:
                - generic [ref=f2e309]: Trophy · bronze
                - generic [ref=f2e310]: Chapter 1 (balcony) → Post-Game
              - generic [ref=f2e311]: Positive Mental Attitude
              - paragraph [ref=f2e315]: Complete every meditation spot across Leonida with both Jason and Lucia.
        - generic [ref=f2e317]:
          - generic [ref=f2e318]:
            - heading "Recent Activity" [level=2] [ref=f2e319]
            - button "View History" [ref=f2e320]
          - generic [ref=f2e321]: No progress logged yet. Start checking off goals or unlocking trophies.
      - generic [ref=f2e322]:
        - generic [ref=f2e323]: Unofficial fan-made companion · Not affiliated with Rockstar Games.
        - generic [ref=f2e324]:
          - button "Design System" [ref=f2e325]
          - button "Privacy & Legal" [ref=f2e326]
  - navigation "Primary Navigation":
    - generic [ref=f2e327]:
      - button "Home" [ref=f2e328]
      - button "Fast" [ref=f2e335]
      - button "Play" [ref=f2e339]
      - button "100%" [ref=f2e343]
      - button "Trophies" [ref=f2e348]
      - button "Map" [ref=f2e356]
```

# Test source

```ts
  22  |   }, theme);
  23  |   const skip = page.getByRole('button', { name: /Skip for now/i });
  24  |   if (await skip.isVisible().catch(() => false)) {
  25  |     await skip.click();
  26  |   }
  27  | }
  28  | 
  29  | test.describe('Critical Mobile Journeys (E2E)', () => {
  30  |   test('navigates all 6 bottom tabs cleanly with zero console errors or overflow', async ({ page }) => {
  31  |     const errors: string[] = [];
  32  |     page.on('pageerror', (err) => errors.push(err.message));
  33  | 
  34  |     await prepareGuest(page, 'dark');
  35  |     for (const label of ['Fast', 'Play', '100%', 'Trophies', 'Map', 'Home']) {
  36  |       await page.locator('nav[aria-label="Primary Navigation"]').getByRole('button', { name: label }).click();
  37  |       await page.waitForTimeout(250);
  38  |       const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  39  |       expect(overflow, `horizontal overflow on ${label}`).toBe(false);
  40  |     }
  41  |     expect(errors).toEqual([]);
  42  |   });
  43  | 
  44  |   test('Fast 100% journey: switch budget, Mark Done, persist across reload, and Undo', async ({ page }) => {
  45  |     await prepareGuest(page, 'dark');
  46  |     await page.goto('/?tab=fast');
  47  |     await expect(page.getByText('Session Optimizer')).toBeVisible();
  48  | 
  49  |     await page.getByRole('tab', { name: '4h' }).click();
  50  |     await expect(page.getByText(/After 4h plan/i)).toBeVisible();
  51  | 
  52  |     await page.getByRole('button', { name: /Mark Done/i }).first().click();
  53  |     await expect(page.getByText('1.0%', { exact: true })).toBeVisible();
  54  | 
  55  |     // Verify guest persistence survives full reload
  56  |     await page.reload();
  57  |     await expect(page.getByText('1.0%', { exact: true })).toBeVisible();
  58  | 
  59  |     // Mark Done -> Undo flow
  60  |     await page.getByRole('button', { name: /Mark Done/i }).first().click();
  61  |     await expect(page.getByText('2.0%', { exact: true })).toBeVisible();
  62  |     await page.getByRole('button', { name: 'Undo' }).click();
  63  |     await expect(page.getByText('1.0%', { exact: true })).toBeVisible();
  64  |   });
  65  | 
  66  |   test('Map county filter rescopes counts and opens Map Layers sheet', async ({ page }) => {
  67  |     await prepareGuest(page, 'dark', '/?tab=map&county=keys');
  68  |     await expect(page.getByRole('button', { name: 'Select county filter' })).toContainText('Leonida Keys');
  69  |     await expect(page.getByRole('button', { name: /All\s*89/i })).toBeVisible();
  70  | 
  71  |     await page.getByRole('button', { name: 'Layers', exact: true }).click();
  72  |     const dialog = page.getByRole('dialog', { name: 'Map Layers' });
  73  |     await expect(dialog).toBeVisible();
  74  |     await expect(dialog).toContainText('89 locations in Leonida Keys');
  75  |     await dialog.getByRole('textbox', { name: 'Filter layer categories' }).fill('vault');
  76  |     await expect(dialog).toContainText('Vaults');
  77  |   });
  78  | 
  79  |   test('visual theme switch renders light & dark palettes cleanly', async ({ page }) => {
  80  |     await prepareGuest(page, 'light');
  81  |     await page.goto('/');
  82  |     await expect(page.locator('html')).not.toHaveClass(/dark/);
  83  |     await page.emulateMedia({ colorScheme: 'dark' });
  84  |     await page.evaluate(() => {
  85  |       const k = 'gta6_guest_state_v1';
  86  |       const raw = localStorage.getItem(k);
  87  |       if (raw) {
  88  |         const st = JSON.parse(raw);
  89  |         st.settings.theme = 'dark';
  90  |         localStorage.setItem(k, JSON.stringify(st));
  91  |       }
  92  |     });
  93  |     await page.reload();
  94  |     await expect(page.locator('html')).toHaveClass(/dark/);
  95  |   });
  96  | 
  97  |   test('axe accessibility audit reports zero critical violations on key views', async ({ page }) => {
  98  |     await prepareGuest(page, 'dark');
  99  |     for (const url of ['/', '/?tab=fast', '/?tab=checklist', '/?tab=trophies', '/?tab=map']) {
  100 |       await page.goto(url);
  101 |       await page.waitForTimeout(350);
  102 |       const results = await new AxeBuilder({ page })
  103 |         .disableRules(['color-contrast']) // translucent glass tested separately in theme checks
  104 |         .analyze();
  105 |       const critical = results.violations.filter((v) => v.impact === 'critical');
  106 |       expect(critical, `axe critical violations on ${url}: ${JSON.stringify(critical.map((v) => v.id))}`).toEqual([]);
  107 |     }
  108 |   });
  109 | 
  110 |   test('PWA manifest & service worker endpoints serve valid assets', async ({ page, request }) => {
  111 |     const manifestRes = await request.get('/manifest.webmanifest');
  112 |     expect(manifestRes.status()).toBe(200);
  113 |     const manifest = await manifestRes.json();
  114 |     expect(manifest.display).toBe('standalone');
  115 |     expect(manifest.orientation).toBe('any');
  116 | 
  117 |     const swRes = await request.get('/sw.js');
  118 |     expect(swRes.status()).toBe(200);
  119 |     expect(await swRes.text()).toContain('gta6-tiles-v1');
  120 | 
  121 |     await prepareGuest(page, 'dark');
> 122 |     await page.goto('/');
      |                ^ Error: page.goto: Navigation to "http://127.0.0.1:4199/" is interrupted by another navigation to "http://127.0.0.1:4199/"
  123 |     await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
  124 |   });
  125 | });
  126 | 
```