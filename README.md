# KeepUp Website

Static marketing, store-redirect, legal, support, and self-service account deletion website for the **KeepUp** mobile app (`com.ifg.keepup`).

KeepUp is developed and operated by **Isaac Fajardo Gregorio**, an independent software developer using the **IFG** brand.

- **Production Website:** `https://www.thekeepupapp.com/`
- **Official Contact Emails:**
  - `support@thekeepupapp.com` — General support, technical issues, billing inquiries, community safety/moderation, Help Center, and Terms of Service
  - `privacy@thekeepupapp.com` — Privacy Policy, privacy inquiries, personal data access requests, and applicable privacy rights
  - `delete@thekeepupapp.com` — Account deletion and data deletion assistance (`/delete-account/`)
- **Monetization Model:** KeepUp does **not** sell anything directly inside the app, and the **Google Play Store version is strictly non-monetary** (no paid Coin packs, no paid passes, and no paid subscriptions; all Coins, XP, characters, outfits, and chat themes are earned free through habit challenges). See [OVERVIEW.md](./OVERVIEW.md) for the full legal & store compliance summary.

## Pages & Routes

| Path | Purpose |
| --- | --- |
| `/` | Main KeepUp landing page |
| `/appstore/` | Dedicated Apple App Store redirect link |
| `/playstore/` | Dedicated Google Play Store redirect link (`com.ifg.keepup`) |
| `/download/` | Smart OS-detecting download page (iOS -> App Store, Android -> Play Store, Desktop -> both) |
| `/help/` | Help, Support & FAQ (Store Support URL) |
| `/terms/` | Terms of Service & End User License Agreement (EULA) |
| `/privacy/` | Privacy Policy (Apple Health, Health Connect, Screen Time, Contacts, Supabase) |
| `/delete-account/` | Self-service web account deletion (Google Sign-In, Email & Password, and verified email requests) |
| `/accessibility/` | Accessibility Statement (WCAG 2.1 Level AA) |

## Quick Configuration (`js/config.js`)

All store links, developer metadata, contact emails, and Supabase public settings live in one file: **`js/config.js`**.

1. **Apple App Store URL:** Replace `appleAppStoreUrl` with your live App Store link and set `appleAppStoreLive: true`.
2. **Google Play Store URL:** Pre-configured for `com.ifg.keepup`. Set `googlePlayStoreLive: true` once published.
3. **Contact Emails:** Configured in `js/config.js` across three active addresses: `supportEmail` (`support@thekeepupapp.com`), `privacyEmail` / `legalEmail` (`privacy@thekeepupapp.com`), and `deletionEmail` (`delete@thekeepupapp.com`).
4. **Google Sign-In Account Deletion (Supabase Auth Redirect URL):**
   In **Supabase Dashboard -> Authentication -> URL Configuration -> Redirect URLs**, ensure the deployed account deletion URLs are registered:
   - `https://www.thekeepupapp.com/delete-account/`
   - `https://thekeepupapp.com/delete-account/`
   - `http://localhost:4173/delete-account/` (for local testing)

   The `/delete-account/` page authenticates via Supabase PKCE OAuth (`provider: 'google'`) or Email/Password and invokes the live `delete-account` Supabase Edge Function.

## Local Preview

Because this is a pure static website with no build step required, you can preview it with any static server:

```sh
python3 -m http.server 4173
```

Then open <http://localhost:4173>.

## Deployment

Configured for Cloudflare Workers Static Assets (`wrangler.json` + `_headers`), or any static host serving `.` (repository root). Do not deploy unapproved changes to production without review.
