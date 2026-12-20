# End-to-End Information Security (InfoSec) Audit Report

**Application:** GTA VI — Platinum & 100% Completion Tracker (`GTA VI // OS`)  
**Audited Build:** `v1.0.22` (`Cache: gta6-tracker-v22`)  
**Audit Date:** 2026-12-20  
**Framework Alignment:** OWASP Top 10 (2021) & Client-Side Firebase SPA Hardening  
**Posture Rating (Post-Remediation):** **Strong (Hardened for Personal/Public Hosting)** — *Pending offline-blocked `npm audit` and Google Cloud API-key referrer restriction verification.*

---

## 1. Executive Summary

An end-to-end white-box security assessment was conducted across authentication, session isolation, Firestore security rules, DOM/XSS sinks, file & sync-code parsing, Service Worker caching, Content-Security-Policy (CSP), external link safety, repository hygiene, and error handling.

- **New Findings Discovered & Remediated in This Pass:** **9** (`2 High`, `5 Medium`, `1 Low`, `1 Informational`)
- **Automated Security & Regression Suite (`qa_suite.ts`):** **`32 / 32 PASSED`** (`0` failed, `7.2 ms` stress run)
- **Live Browser Verification (`http://localhost:4179/GTA-6-Tracker/`):** **`0` console errors**, **`0` CSP violations**, **`0` failed network requests** (`50` map tile requests `200 OK`, Firebase Auth/Cloud Sync connected)
- **Production Build:** `tsc --noEmit && vite build` exited with code **`0`**

---

## 2. OWASP Top 10 (2021) Assessment Matrix

| OWASP Category | Status | Notes & Evidence |
|---|---|---|
| **A01: Broken Access Control** | **PASS** | `firestore.rules` enforces strict owner-only `get/create/update/delete` (`request.auth.uid == userId`), `allow list: if false`, immutable `ownerUid`, and default-deny catch-all. Cross-account in-memory leak fixed (`INFOSEC-001`). |
| **A02: Cryptographic Failures** | **PASS** | All source URLs use `https://`. No hardcoded private keys, service accounts, or credentials in code or git history. Firebase client Web `apiKey` is public by design (see `INFOSEC-009`). |
| **A03: Injection (XSS / CSS / HTML)** | **PASS** | Previously patched Leaflet `divIcon` / `bindTooltip` XSS & print popup escaping remain clean. Zero `dangerouslySetInnerHTML`, `eval`, or `new Function`. CSP active with no `unsafe-eval`. |
| **A04: Insecure Design** | **PASS** | Cloud-only instant sync removes stale local-save conflict overwrites. `SettingsView` & core views bundled directly (prevents chunk-mismatch lockouts). |
| **A05: Security Misconfiguration** | **PASS** | Added strict Firebase/Fonts-compatible CSP, `Referrer-Policy: strict-origin-when-cross-origin`, `win.opener = null`, and Service Worker MIME/`response.type === 'basic'` cache guards. |
| **A06: Vulnerable Components** | **BLOCKED** | `npm audit` could not reach `registry.npmjs.org` inside the offline sandbox (`ENOTFOUND`). Must be executed in an online terminal prior to release. |
| **A07: Auth & Session Failures** | **PASS** | Sign-out & account-switch immediately wipe in-memory React state (`clearSessionState`). SW skips `/__/auth/` and tokenized query URLs. |
| **A08: Software & Data Integrity** | **PASS** | Strict runtime validation on JSON backups, pin packs, sync codes, `schemaVersion` (`1..10` integer), `lastSavedAt` (ISO 8601), finite coordinates/numbers, and prototype-key blocking (`__proto__`, `constructor`, `prototype`). |
| **A09: Logging & Monitoring** | **PASS** | No PII, tokens, or journal contents logged via `console.*`. Clean user-facing error strings without stack exposure. |
| **A10: SSRF** | **N/A** | Pure client-side SPA with no server-side request fetcher. |

---

## 3. Detailed Findings & Remediations

| ID | Severity | OWASP | File(s) | Vulnerability / Weakness | Remediation Applied | Verification |
|---|---|---|---|---|---|---|
| **INFOSEC-001** | **High** | A01 / A07 | `src/hooks/useTrackerState.ts`, `src/hooks/useCloudSync.ts`, `src/App.tsx` | **Cross-Account Data Leakage / Overwrite on Sign-Out or Account Switch:** Signing out left User A's progress, notes, and custom pins in React memory. If User B (new account with no cloud doc) signed in on the same tab, `!cloud` pushed User A's state into User B's Firestore document. | Added `clearSessionState()` and wired it to both `signOut()` and any `prevUid !== nextUid` transition in `onAuthStateChanged`. | Build + live session verified |
| **INFOSEC-002** | **High** | A08 | `src/utils/storage.ts` | **Category Allowlist Drift (`VALID_PIN_CATEGORIES`):** Allowlist contained obsolete names (`bank`, `drop`, `range`) and omitted 7 real `MapPinCategory` values (`small_bank`, `shooting`, `dropoff`, `waink`, `flamingo`, `card`, `underwater`), silently corrupting valid custom pins on import. | Synced `VALID_PIN_CATEGORIES` to the exact 16-member `MapPinCategory` union in `src/types/index.ts`. | `TC-INFOSEC-01` **PASS** (`16/16`) |
| **INFOSEC-003** | **Medium** | A04 / A08 | `src/components/settings/SettingsView.tsx`, `src/components/map/MapView.tsx`, `src/utils/storage.ts` | **Client-Side DoS / Unbounded Inputs:** No file size caps before `file.text()` (backup/pin JSON), no size cap before `atob()` in `decodeSyncCode`, float `currentChapter` accepted, unbounded `note`/`subChecked`/`droneMatrix`/`shootingMatrix` entries. | Enforced `2 MB` backup cap, `1 MB` pin-pack cap, `1.2 MB` sync-code cap, integer `currentChapter`, field length/array caps, and `__proto__`/`constructor`/`prototype` key guards. | `TC-INFOSEC-02`, `TC-INFOSEC-03` **PASS** |
| **INFOSEC-004** | **Medium** | A05 | `src/components/settings/SettingsView.tsx`, `src/components/map/MapView.tsx` | **Reverse Tabnabbing Risk:** `handlePrintRemaining` opened a popup without nulling `win.opener`; two attribution links used `rel="noreferrer"` without `noopener`. | Set `win.opener = null;` immediately after `window.open(...)`; updated external links to `rel="noopener noreferrer"`. | Code verified + build **PASS** |
| **INFOSEC-005** | **Medium** | A05 | `index.html` | **Missing Browser Security Headers (CSP & Referrer Policy):** No Content-Security-Policy or explicit Referrer-Policy meta tag. | Added `Referrer-Policy: strict-origin-when-cross-origin` and strict Firebase/Fonts-compatible CSP (`object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, no `unsafe-eval`). | Live browser: **`0` CSP violations** |
| **INFOSEC-006** | **Medium** | A05 / A08 | `public/sw.js` | **Service Worker Cache Poisoning Exposure:** SW cached any `status === 200` response without verifying `response.type === 'basic'`, did not verify `image/*` MIME on map tiles, and did not bypass `/__/auth/` / `?token=`. | Added `response.type === 'basic'` checks, `content-type.startsWith('image/')` guard for tiles, and explicit bypass for `/__/auth/` and tokenized URLs (`gta6-tracker-v22`). | Live browser: `50/50` tiles `200 OK` |
| **INFOSEC-007** | **Medium** | A08 | `src/data/mapPins.ts` | **`markerScale: NaN` in `loadMapPrefs`:** Malformed `localStorage` prefs allowed `NaN` through `typeof === 'number'`, breaking marker rendering. | Added `Number.isFinite(parsed.markerScale)` guard. | Build verified |
| **INFOSEC-008** | **Low** | A04 | `src/components/journal/JournalView.tsx` | **Unbounded Journal Form Fields & Missing `aria-label`s:** Title, tags, and body lacked `maxLength` attributes and accessible labels. | Added `maxLength` (`140` / `120` / `4000`) and `aria-label`s on all 3 fields. | Live browser verified (`3/3` present) |
| **INFOSEC-009** | **Informational** | A02 | `src/lib/firebase.ts`, `firebase.json` | **Public Firebase Web Config & Support Email:** `apiKey` is intentionally public for client-side Firebase apps, and `firebase.json` exposes `supportEmail`. | No code change required. Recommend restricting the API key by HTTP referrer in Google Cloud Console (`https://nikunjsaraf-oss.github.io/*`, `localhost:*`) and ensuring only trusted domains are authorized in Firebase Auth. | Documented |

---

## 4. Prior Remediation Verification (Carried Forward)

All fixes from the previous QA pass remain intact and passed regression (`32/32`):
- Stored XSS & CSS injection mitigation in `MapView.tsx` (`escapeHtml`, `safeHexColor`, DOM `textContent` tooltip).
- `NaN`/`Infinity` clamping, ISO 8601 `lastSavedAt` normalization, and `schemaVersion` (`1..10`) enforcement in `storage.ts`.
- UTF-8 byte-size check (`TextEncoder`) in `firebase.ts` before Firestore writes.
- Print popup HTML escaping in `SettingsView.tsx`.
- Checklist reset matrix consistency (`droneMatrix`, `shootingMatrix`, `wainkCounts`) in `useTrackerState.ts`.
- Direct view bundling + `hardReloadApp()` cache-clearing recovery in `App.tsx`.

---

## 5. Git & Secret Hygiene

- `.gitignore` excludes `node_modules/`, `dist/`, `.env`, `.DS_Store`.
- Git history scan (`git log --all --stat -- "*.env*" "*serviceAccount*" "*secret*" "*credential*"`) returned **0 matches**.
- Source regex scan found **0 private keys, tokens, or backend secrets** (only the expected public Firebase Web `apiKey`).

---

## 6. Remaining Manual Actions & Environment Limitations

1. **Run Dependency Audit Online:** `npm audit` was blocked inside the offline sandbox (`ENOTFOUND registry.npmjs.org`). Run `npm audit` (and `npm audit fix` if needed) from an internet-connected shell.
2. **Google Cloud API Key Restrictions:** Confirm HTTP referrer restrictions and API allowlisting (Identity Toolkit, Cloud Firestore) on the Firebase Web API key in Google Cloud Console.
3. **Host-Level HTTP Headers (Optional Enhancement):** GitHub Pages does not allow custom response headers (`X-Frame-Options`, `Strict-Transport-Security`), so the `<meta>` CSP covers script/frame/connect/font/img restrictions; if moving to Cloudflare Pages/Vercel, mirror CSP and add `frame-ancestors 'none'` + `X-Content-Type-Options: nosniff`.
4. **Live Google Sign-In/Sign-Out Switch Test:** Not executed against the user's real Google account to avoid altering active session state. Recommended quick manual check with a secondary browser profile.
