# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.ts >> Critical Mobile Journeys (E2E) >> Fast 100% journey: switch budget, Mark Done, persist across reload, and Undo
- Location: tests/e2e/app.spec.ts:44:3

# Error details

```
Error: page.goto: net::ERR_ABORTED at http://127.0.0.1:4199/?tab=fast
Call log:
  - navigating to "http://127.0.0.1:4199/?tab=fast", waiting until "load"

```

# Page snapshot

```yaml
- generic [active] [ref=f1e1]:
  - generic [ref=f1e3]:
    - generic [ref=f1e4]:
      - banner [ref=f1e5]:
        - generic [ref=f1e6]:
          - generic [ref=f1e7]:
            - button "Go to Overview" [ref=f1e8]: VI
            - generic [ref=f1e9]: Overview
          - generic [ref=f1e10]:
            - button "Search" [ref=f1e11]
            - button "Open menu" [ref=f1e15]
      - main [ref=f1e17]:
        - generic [ref=f1e18]:
          - heading "Overview" [level=1] [ref=f1e19]
          - paragraph [ref=f1e20]: Progress & daily highlights
        - generic [ref=f1e22]:
          - generic [ref=f1e24]:
            - generic [ref=f1e25]:
              - generic [ref=f1e26]: Chapter 1 · Leonida Keys
              - heading "Road to 100% & Platinum" [level=2] [ref=f1e31]
              - paragraph [ref=f1e32]: Just Like Paradise — track every Story 100% goal, trophy, and Leonida discovery with instant cloud sync.
              - generic [ref=f1e33]:
                - button "Continue 100%" [ref=f1e34]
                - button "Open Map" [ref=f1e37]
                - button "Planner" [ref=f1e40]
                - button "Share" [ref=f1e44]
            - generic [ref=f1e51]:
              - button "Story 100% 0.0% 0 of 35 done" [ref=f1e52]:
                - generic [ref=f1e53]: Story 100%
                - generic [ref=f1e54]: 0.0%
                - generic [ref=f1e55]: 0 of 35 done
              - button "Trophies 0/55 54 remaining" [ref=f1e56]:
                - generic [ref=f1e57]: Trophies
                - generic [ref=f1e58]:
                  - text: "0"
                  - generic [ref=f1e59]: /55
                - generic [ref=f1e60]: 54 remaining
          - generic [ref=f1e62]:
            - generic [ref=f1e63]:
              - generic [ref=f1e64]:
                - generic [ref=f1e65]:
                  - generic [ref=f1e66]: Up Next · Best Value
                  - heading "Optional Tasks & Side Missions" [level=3] [ref=f1e69]
                  - paragraph [ref=f1e70]: Complete 100 optional tasks, stranger encounters, and delivery jobs.
                - button "Show next suggestion" [ref=f1e71]: Next
              - generic [ref=f1e77]:
                - generic [ref=f1e78]: +6.0% weight
                - generic [ref=f1e79]: ~90m left
                - generic [ref=f1e80]: ·
                - generic [ref=f1e81]: Statewide
                - generic [ref=f1e82]: ·
                - generic [ref=f1e83]: 0/100
              - generic [ref=f1e84]:
                - button "Mark Done" [ref=f1e85]
                - button "Details" [ref=f1e88]
                - button "Map" [ref=f1e91]
                - button "Play Mode" [ref=f1e94]
            - generic [ref=f1e95]:
              - generic [ref=f1e96]: Pace & Almost There
              - paragraph [ref=f1e97]: Log a couple of sessions to reveal your weekly pace and Platinum ETA.
          - generic [ref=f1e99]:
            - 'button "0.0% story Story 100% 0 / 35 goals Weighted: Story 77% · World 20% · Discovery 3%. Open Checklist" [ref=f1e100]':
              - generic [ref=f1e105]:
                - generic [ref=f1e106]: 0.0%
                - generic [ref=f1e107]: story
              - generic [ref=f1e108]:
                - generic [ref=f1e109]: Story 100%
                - generic [ref=f1e110]: 0 / 35 goals
                - paragraph [ref=f1e111]: "Weighted: Story 77% · World 20% · Discovery 3%."
                - generic [ref=f1e112]: Open Checklist
            - button "0/55 trophies Platinum Hunt 54 to Platinum 0.0% unlocked · zero online trophies. Open Trophies" [ref=f1e115]:
              - generic [ref=f1e120]:
                - generic [ref=f1e121]: 0/55
                - generic [ref=f1e122]: trophies
              - generic [ref=f1e123]:
                - generic [ref=f1e124]: Platinum Hunt
                - generic [ref=f1e125]: 54 to Platinum
                - paragraph [ref=f1e126]: 0.0% unlocked · zero online trophies.
                - generic [ref=f1e127]: Open Trophies
            - generic [ref=f1e130]:
              - generic [ref=f1e135]:
                - generic [ref=f1e136]: 0%
                - generic [ref=f1e137]: combined
              - generic [ref=f1e138]:
                - generic [ref=f1e139]: Overall Index
                - generic [ref=f1e140]: 0 / 90 entries
                - paragraph [ref=f1e141]: Combined count across checklists & trophies.
                - generic [ref=f1e142]: Updated Just now
          - generic [ref=f1e147]:
            - generic [ref=f1e148]:
              - generic [ref=f1e149]:
                - generic [ref=f1e150]:
                  - generic [ref=f1e151]: Current Chapter
                  - 'heading "Chapter 1: Just Like Paradise" [level=2] [ref=f1e152]'
                - combobox "Select current chapter" [ref=f1e153] [cursor=pointer]:
                  - option "Any / Open World — State of Leonida"
                  - option "Chapter 1 — Leonida Keys" [selected]
                  - option "Chapter 2 — Port Gellhorn"
                  - option "Chapter 3 — Vice City"
                  - option "Chapter 4 — Vice City"
                  - option "Chapter 5 — Vice City (Finale)"
                  - option "Post-Game Cleanup — All of Leonida"
              - paragraph [ref=f1e154]: Create a permanent save after "Recalibration" and before the end of Ch 1. Spend spare liquid cash before the finale (cash resets; weapons/ammo/armor carry over).
              - generic [ref=f1e155]:
                - generic [ref=f1e156]:
                  - generic [ref=f1e157]:
                    - generic [ref=f1e158]: Story & Tasks
                    - generic [ref=f1e159]: 0%
                  - generic [ref=f1e161]: 0 / 12 done
                - generic [ref=f1e162]:
                  - generic [ref=f1e163]:
                    - generic [ref=f1e164]: Exploration & Activities
                    - generic [ref=f1e165]: 0%
                  - generic [ref=f1e167]: 0 / 20 done
                - generic [ref=f1e168]:
                  - generic [ref=f1e169]:
                    - generic [ref=f1e170]: Discovery
                    - generic [ref=f1e171]: 0%
                  - generic [ref=f1e173]: 0 / 3 done
            - generic [ref=f1e174]:
              - generic [ref=f1e175]:
                - heading "Save Strategy" [level=2] [ref=f1e181]
                - button "View All" [ref=f1e182]
              - generic [ref=f1e184]:
                - generic [ref=f1e185]: 15-Slot Milestones
                - generic [ref=f1e186]: 0 / 6
              - generic [ref=f1e188]:
                - button "Chapter 1 Bookends Slots 1–2 After \"Recalibration\" & right before final Ch 1 mission" [ref=f1e189]:
                  - generic [ref=f1e190]:
                    - generic [ref=f1e191]: Chapter 1 Bookends
                    - generic [ref=f1e192]: Slots 1–2
                  - paragraph [ref=f1e193]: After "Recalibration" & right before final Ch 1 mission
                - button "Chapter 2 Bookends Slots 3–4 Start of Ch 2 & after \"Coffee Break\" / end of Ch 2" [ref=f1e194]:
                  - generic [ref=f1e195]:
                    - generic [ref=f1e196]: Chapter 2 Bookends
                    - generic [ref=f1e197]: Slots 3–4
                  - paragraph [ref=f1e198]: Start of Ch 2 & after "Coffee Break" / end of Ch 2
          - generic [ref=f1e200]:
            - generic [ref=f1e202]:
              - generic [ref=f1e203]:
                - heading "Progress Trajectory" [level=2] [ref=f1e204]
                - paragraph [ref=f1e205]: Updated automatically as you log progress.
              - generic [ref=f1e206]:
                - generic [ref=f1e207]: Story
                - generic [ref=f1e209]: Trophies
            - generic [ref=f1e215]:
              - generic [ref=f1e216]:
                - heading "Remaining Effort" [level=2] [ref=f1e217]
                - paragraph [ref=f1e218]: Estimated time left across Story 100% categories.
              - generic [ref=f1e219]:
                - generic [ref=f1e227]:
                  - generic [ref=f1e228]: ~161h
                  - generic [ref=f1e229]: Left
                - generic [ref=f1e230]:
                  - generic [ref=f1e231]:
                    - generic [ref=f1e232]: Robberies & Ops
                    - generic [ref=f1e235]:
                      - text: ~20.0h
                      - generic [ref=f1e236]: (12%)
                  - generic [ref=f1e237]:
                    - generic [ref=f1e238]: Collectibles
                    - generic [ref=f1e241]:
                      - text: ~22.0h
                      - generic [ref=f1e242]: (14%)
                  - generic [ref=f1e243]:
                    - generic [ref=f1e244]: Skill & Races
                    - generic [ref=f1e247]:
                      - text: ~25.0h
                      - generic [ref=f1e248]: (16%)
                  - generic [ref=f1e249]:
                    - generic [ref=f1e250]: Discovery & Misc
                    - generic [ref=f1e253]:
                      - text: ~94.0h
                      - generic [ref=f1e254]: (58%)
          - generic [ref=f1e256]:
            - generic [ref=f1e257]:
              - generic [ref=f1e258]:
                - heading "Trophy Breakdown" [level=2] [ref=f1e266]
                - generic [ref=f1e267]: 0/28 hidden
              - generic [ref=f1e268]:
                - generic [ref=f1e270]:
                  - generic [ref=f1e271]: Platinum
                  - generic [ref=f1e272]: 0 / 1
                - generic [ref=f1e275]:
                  - generic [ref=f1e276]: Gold
                  - generic [ref=f1e277]: 0 / 2
                - generic [ref=f1e280]:
                  - generic [ref=f1e281]: Silver
                  - generic [ref=f1e282]: 0 / 6
                - generic [ref=f1e285]:
                  - generic [ref=f1e286]: Bronze
                  - generic [ref=f1e287]: 0 / 46
              - generic [ref=f1e289]:
                - generic [ref=f1e290]: 37 advance Story 100%
                - button "View all" [ref=f1e295]
            - generic [ref=f1e296]:
              - heading "Recommended Next" [level=2] [ref=f1e301]
              - button "Story 100% 0 / 200 Base Model Vehicles Scanned Scan 200 of 277 unique base-model vehicles using the WAiNK app." [ref=f1e302]:
                - generic [ref=f1e303]:
                  - generic [ref=f1e304]: Story 100%
                  - generic [ref=f1e305]: 0 / 200
                - generic [ref=f1e306]: Base Model Vehicles Scanned
                - paragraph [ref=f1e307]: Scan 200 of 277 unique base-model vehicles using the WAiNK app.
              - button "Trophy · bronze Chapter 1 (balcony) → Post-Game Positive Mental Attitude Complete every meditation spot across Leonida with both Jason and Lucia." [ref=f1e308]:
                - generic [ref=f1e309]:
                  - generic [ref=f1e310]: Trophy · bronze
                  - generic [ref=f1e311]: Chapter 1 (balcony) → Post-Game
                - generic [ref=f1e312]: Positive Mental Attitude
                - paragraph [ref=f1e316]: Complete every meditation spot across Leonida with both Jason and Lucia.
          - generic [ref=f1e318]:
            - generic [ref=f1e319]:
              - heading "Recent Activity" [level=2] [ref=f1e320]
              - button "View History" [ref=f1e321]
            - generic [ref=f1e322]: No progress logged yet. Start checking off goals or unlocking trophies.
        - generic [ref=f1e323]:
          - generic [ref=f1e324]: Saved on this device. Sign in to sync.
          - button "Sign In" [ref=f1e325]
        - generic [ref=f1e326]:
          - generic [ref=f1e327]: Unofficial fan-made companion · Not affiliated with Rockstar Games.
          - generic [ref=f1e328]:
            - button "Design System" [ref=f1e329]
            - button "Privacy & Legal" [ref=f1e330]
    - navigation "Primary Navigation":
      - generic [ref=f1e331]:
        - button "Home" [ref=f1e332]
        - button "Fast" [ref=f1e339]
        - button "Play" [ref=f1e343]
        - button "100%" [ref=f1e347]
        - button "Trophies" [ref=f1e352]
        - button "Map" [ref=f1e360]
  - iframe [aria-hidden] [ref=f1e364]:
    - /baseURI: https://gta6-tracker-ns26.firebaseapp.com/__/auth/iframe?apiKey=AIzaSyA2MY5cmy86eZTrEXWkM7p56y4zoMcTWqM&appName=%5BDEFAULT%5D&v=13.5.0&eid=p&usegapi=1&jsh=m%3B%2F_%2Fscs%2Fabc-static%2F_%2Fjs%2Fk%3Dgapi.lb.en.smUXTMp7CeY.O%2Fd%3D1%2Frs%3DAHpOoo_-UMASGI-dbLvJPxfO6N46l3l46A%2Fm%3D__features__#id=I0_1798183526418&_gfid=I0_1798183526418&parent=http%3A%2F%2F127.0.0.1%3A4199&pfname=&rpctoken=46533288
```

# Test source

```ts
  1   | import AxeBuilder from '@axe-core/playwright';
  2   | import { expect, test, type Page } from '@playwright/test';
  3   | 
  4   | async function prepareGuest(page: Page, theme: 'dark' | 'light' = 'dark', url = '/') {
  5   |   await page.emulateMedia({ colorScheme: theme });
  6   |   await page.goto(url);
  7   |   await page.evaluate((t) => {
  8   |     for (const k of Object.keys(localStorage)) {
  9   |       if (k.includes('guest') || k.includes('gta6')) {
  10  |         try {
  11  |           const obj = JSON.parse(localStorage.getItem(k) || '{}');
  12  |           if (obj && obj.settings) {
  13  |             obj.settings.onboardingCompleted = true;
  14  |             obj.settings.theme = t;
  15  |             localStorage.setItem(k, JSON.stringify(obj));
  16  |           }
  17  |         } catch {
  18  |           // ignore
  19  |         }
  20  |       }
  21  |     }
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
> 46  |     await page.goto('/?tab=fast');
      |                ^ Error: page.goto: net::ERR_ABORTED at http://127.0.0.1:4199/?tab=fast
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
  122 |     await page.goto('/');
  123 |     await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
  124 |   });
  125 | });
  126 | 
```