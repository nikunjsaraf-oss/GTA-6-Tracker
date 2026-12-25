# Firebase API Key Security Verification Checklist

The Firebase Web `apiKey` in `src/lib/firebase.ts` is a **public client identifier** (not a secret — access control is enforced by `firestore.rules`). Restricting it in Google Cloud Console provides free defence-in-depth against unauthorized quota abuse.

## 1. HTTP Referrer Restrictions
1. Open **Google Cloud Console → APIs & Services → Credentials**.
2. Select the browser API key used by project **`gta6-tracker-ns26`**.
3. Under **Application restrictions**, select **Websites (HTTP referrers)**.
4. Add these exact allowlisted referrers:
   - `https://gta-6-tracker.nikk22.workers.dev/*`
   - `https://gta6-tracker-ns26.firebaseapp.com/*`
   - `http://localhost:5173/*`
   - `http://localhost:4179/*`
   - `http://localhost:4180/*`

## 2. API Restrictions
Under **API restrictions → Restrict key**, allow only:
- **Identity Toolkit API** (Firebase Auth)
- **Token Service API** (Auth token refresh)
- **Cloud Firestore API** (User save storage)
- **Firebase Installations API** (if App Check/SDK initializes it)

## 3. Verification
- [ ] Save restrictions and wait ~5 minutes for propagation.
- [ ] Confirm Google Sign-In and Firestore sync work on `https://gta-6-tracker.nikk22.workers.dev`.
- [ ] Confirm requests from an unapproved origin are rejected with `403` / `API_KEY_HTTP_REFERRER_BLOCKED`.
- [ ] Confirm `firestore.rules` remains deployed and owner-only.

> Last documented: 2026-12-25 (Phase 2 — §0.7). Console verification must be performed by the project owner.
