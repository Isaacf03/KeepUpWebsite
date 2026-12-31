# KeepUp Website

Static marketing, store-redirect, legal, support, and self-service account deletion website for the **KeepUp** mobile app (`com.ifg.keepup`, developed under the **IFG** brand).

- **Production Website:** `https://www.thekeepupapp.com/`
- **Official Contact Emails:**
  - `support@thekeepupapp.com` — General support, technical issues, billing inquiries, community safety/moderation, Help Center, and Terms of Service
  - `privacy@thekeepupapp.com` — Privacy Policy, privacy inquiries, personal data access requests, and applicable privacy rights
  - `delete@thekeepupapp.com` — Account deletion and data deletion assistance (`/delete-account/`)
- **Platform Monetization:**
  - **iOS (Apple App Store):** Free core challenges and earned progression, with optional Apple App Store In-App Purchases (one-time consumable Coin Packs and non-renewing seasonal Pro Pass Ticket). App installation/usage license on iOS uses Apple's Standard EULA, paired with KeepUp's Terms of Service (`/terms/`).
  - **Android (Google Play):** Strictly non-monetary (no paid Coin packs, paid passes, or paid subscriptions inside the Android app).
  - See [OVERVIEW.md](./OVERVIEW.md) for the complete legal & store compliance summary.

## Pages & Routes

| Path | Purpose |
| --- | --- |
| `/` | Main KeepUp landing page |
| `/appstore/` | Dedicated Apple App Store redirect link |
| `/playstore/` | Dedicated Google Play Store redirect link (`com.ifg.keepup`) |
| `/download/` | Smart OS-detecting download page (iOS -> App Store, Android -> Play Store, Desktop -> both) |
| `/challenge/join/` | Challenge invitation Universal Link / App Link web fallback (`?token=<uuid>`, preserves token & post-install instructions) |
| `/.well-known/apple-app-site-association` | iOS Universal Links domain association (`BTUC7XQW4A.com.ifg.keepup`, `/challenge/join*`) |
| `/.well-known/assetlinks.json` | Android App Links Digital Asset Links association (`com.ifg.keepup`, release signing SHA-256 fingerprints only) |
| `/help/` | Help & Support FAQ (Store Support URL) |
| `/terms/` | Terms of Service (references Apple Standard EULA for iOS downloads) |
| `/privacy/` | Privacy Policy (vendor-agnostic infrastructure categories; Apple Health, Health Connect, Screen Time, Contacts, iOS IAPs) |
| `/delete-account/` | Self-service web account deletion (Google Sign-In, Email & Password, and verified email requests) |
| `/accessibility/` | Accessibility Statement (WCAG 2.1 Level AA) |

## Quick Configuration (`js/config.js`)

All store links, developer metadata, contact emails, and public auth settings live in **`js/config.js`**.

1. **Apple App Store URL:** Configured with App Store ID `6824146685` (`https://apps.apple.com/app/keepup/id6824146685`). Keep `appleAppStoreLive: false` until the public App Store listing is live, then set `appleAppStoreLive: true` (and uncomment the static `<meta name="apple-itunes-app" content="app-id=6824146685" />` tag in `challenge/join/index.html` `<head>` so iOS Safari renders the Smart App Banner).
2. **Google Play Store URL:** Pre-configured for `com.ifg.keepup`. Keep `googlePlayStoreLive: false` until published, then set `googlePlayStoreLive: true`.
3. **Universal Links & Android App Links (`/.well-known/`):**
   - **iOS (`/.well-known/apple-app-site-association`):** Configured for `BTUC7XQW4A.com.ifg.keepup` on `/challenge/join`, `/challenge/join/`, and `/challenge/join/*`, served directly with `Content-Type: application/json; charset=utf-8` on both `www.thekeepupapp.com` (canonical) and `thekeepupapp.com`.
   - **Android (`/.well-known/assetlinks.json`):** Configured for `com.ifg.keepup`. Once your production release keystore / Google Play App Signing key is provisioned (**Release → Setup → App Signing** in Google Play Console, or `npx eas-cli@latest credentials -p android`), add only verified **release** uppercase SHA-256 certificate fingerprints to `sha256_cert_fingerprints` (never publish debug signing fingerprints).
4. **Contact Emails:** Configured in `js/config.js` across three active addresses: `supportEmail` (`support@thekeepupapp.com`), `privacyEmail` / `legalEmail` (`privacy@thekeepupapp.com`), and `deletionEmail` (`delete@thekeepupapp.com`).
5. **Web Account Deletion Redirect URLs:**
   Ensure the deployed account deletion URLs are allowlisted in your backend Auth Redirect URLs configuration:
   - `https://www.thekeepupapp.com/delete-account/`
   - `https://thekeepupapp.com/delete-account/`
   - `http://localhost:4173/delete-account/` (for local testing)

## Verification

```sh
node --test tests/*.test.mjs
```

## Local Preview

```sh
python3 -m http.server 4173
```

Then open <http://localhost:4173>.

## Deployment

Configured for Cloudflare Workers Static Assets (`wrangler.json` + `_headers` + `.assetsignore`), or any static host serving `.` (repository root).
