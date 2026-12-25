# Owner Actions (5 minutes, Firebase/Cloudflare consoles)

Only Nikunj can do these — they need console access Muse doesn't have.

## 1. Restrict Firebase API key (~2 min)
Full detail: `docs/firebase-api-key-security.md`.
1. Google Cloud Console → APIs & Services → Credentials → browser key for `gta6-tracker-ns26`.
2. Application restrictions → Websites → add:
   - `https://gta-6-tracker.nikk22.workers.dev/*`
   - `https://gta6-tracker-ns26.firebaseapp.com/*`
   - `http://localhost:5173/*`
3. API restrictions → Restrict key → Identity Toolkit, Token Service, Cloud Firestore, Firebase Installations only.
4. Save, wait 5 min, test sign-in + sync on live site.

## 2. Enable App Check (~3 min)
1. Firebase Console → project `gta6-tracker-ns26` → App Check → Register web app.
2. Provider: reCAPTCHA Enterprise (or v3); create site key for `gta-6-tracker.nikk22.workers.dev`.
3. Add site key to app config (`VITE_FIREBASE_APPCHECK_SITE_KEY`) — ask Muse to wire `initializeAppCheck` once key exists; do not enforce before the client sends tokens.
4. Monitor App Check metrics 24h, then Enforce for Firestore + Auth.

## 3. Cloudflare Workers Builds check
Production deploys succeed (live bundle matches main), but the PR/commit
"Workers Builds" check intermittently fails in ~43s with no annotations.
If it persists: Cloudflare dashboard → Workers → gta-6-tracker → Settings →
Builds: confirm build command `npm run build`, deploy `npx wrangler deploy`,
root `/`, Node 22 (`.nvmrc` now pins it). Open a failed build's log and
share the error line with Muse.
