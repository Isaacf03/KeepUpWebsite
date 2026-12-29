# KeepUp Website

Static marketing, store-redirect, legal, and self-service account deletion website for the **KeepUp** mobile app (`com.ifg.keepup`).

## Pages & Routes

| Path | Purpose |
| --- | --- |
| `/` | Main KeepUp landing page (Stompers-inspired playful illustrated style) |
| `/appstore/` | Dedicated Apple App Store redirect link |
| `/playstore/` | Dedicated Google Play Store redirect link (`com.ifg.keepup`) |
| `/download/` | Smart OS-detecting download page (iOS -> App Store, Android -> Play Store, Desktop -> both) |
| `/help/` | Help & FAQ |
| `/terms/` | Terms of Service |
| `/privacy/` | Privacy Policy (Apple Health, Health Connect, Screen Time, Contacts, Supabase) |
| `/delete-account/` | Self-service web account deletion with Google Sign-In & Email login |

## Quick Configuration (`js/config.js`)

All store links, contact emails, and Supabase public settings live in one file: **`js/config.js`**.

1. **Apple App Store URL:** Replace `appleAppStoreUrl` with your live App Store link and set `appleAppStoreLive: true`.
2. **Google Play Store URL:** Pre-configured for `com.ifg.keepup`. Toggle `googlePlayStoreLive` if needed before launch.
3. **Contact Emails:** Update `supportEmail` and `legalEmail` to your real inbox.
4. **Google Sign-In Account Deletion (Supabase Auth Redirect URL):**
   In your **Supabase Dashboard -> Authentication -> URL Configuration -> Redirect URLs**, add your deployed account deletion URL, for example:
   - `https://your-domain.com/delete-account/`
   - `http://localhost:4173/delete-account/` (for local testing)

   The `/delete-account/` page authenticates via Supabase PKCE OAuth (`provider: 'google'`) or Email/Password and invokes the live `delete-account` Supabase Edge Function.

## Local Preview

Because this is a pure static website with no build step required, you can preview it with any static server:

```sh
python3 -m http.server 4173
```

Then open <http://localhost:4173>.

## Deployment

Deploy the repository root directly to any static host, with zero build command needed:

- **Cloudflare Pages** / **Netlify** / **Vercel**: Publish directory `.` (root)
- **GitHub Pages**: Deploy from `main` branch `/` (root)

Every route uses directory indexes (`terms/index.html`, `delete-account/index.html`, etc.), so clean URLs like `/terms`, `/privacy`, `/appstore`, `/playstore`, and `/delete-account` work out of the box everywhere.
