# KeepUp Website — Legal & Store Compliance Overview

Last Updated: December 30, 2026

## 1. Developer Identity & Business Structure

- **Application:** KeepUp (`com.ifg.keepup`)
- **Legal Developer & Operator:** Isaac Fajardo Gregorio
- **Developer Brand:** IFG
- **Business Structure:** Independent individual software developer (IFG is a developer brand, **not** an incorporated company, corporation, or LLC)
- **Governing Jurisdiction:** California, United States (preserving mandatory statutory consumer protection rights where applicable)
- **Copyright Notice:** `© 2026 Isaac Fajardo Gregorio (IFG)`
- **Canonical Website:** `https://www.thekeepupapp.com/`

- **Legal Placement (Low-Profile Option 1):** General marketing, Help, Accessibility, redirect/404 pages, `<meta>` tags, `js/config.js`, and all site footers use **KeepUp** / **IFG** without displaying the developer's personal name; the individual legal operator/controller identity (`Isaac Fajardo Gregorio`, independent software developer using the IFG brand, not an incorporated company or LLC) appears **only once** in a subtle muted footer note at the bottom of `/terms/`, `/privacy/`, and `/delete-account/` for contract, GDPR controller, and store-review compliance.

## 2. Platform Monetization Model (Matched 1:1 to `KeepUp` App Codebase)

- **Free Core Experience (iOS & Android):** KeepUp's daily habit challenges (Steps, Water Intake, Screen Time, Sleep Time, Reading), social group chats, free seasonal reward track, and earned Coin/XP progression are free to use on all platforms.
- **iOS (Apple App Store In-App Purchases):**
  - Offers optional paid digital items billed exclusively through **Apple App Store In-App Purchase**:
    1. **Consumable Coin Packs** (`100`, `600`, `1,500`, `3,200`, and `8,500` Coins in `Shop → Extras`).
    2. **Non-Renewing Seasonal Pro Pass** (`keepup_pass_season1` / `Pro Pass Ticket`, billed once per active season to unlock the premium seasonal reward track; **does not auto-renew**).
    3. **Purchase Restoration & Refunds:** `Restore Purchases` is available on the Pro Pass dialog and in `Profile → Settings → Subscription`; refunds are handled by Apple at `https://reportaproblem.apple.com`.
- **Android / Google Play (Strictly Non-Monetary):**
  - The Google Play version of KeepUp is completely **non-monetary**: Android sells no paid Coin packs, no paid passes, and no paid subscriptions (`com.android.vending.BILLING` is blocked in `app.json`, and `isPaidPurchasesSupportedPlatform('android') === false`).
- **No Direct Payment Card Collection & Anti-Gambling:** KeepUp never collects credit card or banking credentials directly, and optional friendly stakes descriptions in challenges are strictly informal/non-monetary (no gambling, wagering, escrow, or cash prizes).

## 3. Terms of Service & Apple Standard EULA Alignment

- `/terms/` is titled **Terms of Service** (not a custom EULA).
- For iOS/iPadOS downloads from the Apple App Store, `/terms/` explicitly references **Apple's Standard Licensed Application End User License Agreement (Apple Standard EULA)** (`https://www.apple.com/legal/internet-services/itunes/dev/stdeula/`) for the iOS application installation license, without redundant custom EULA Schedule 2 clauses, while preserving KeepUp's service-specific account rules, UGC/moderation standards, virtual currency rules, iOS purchase/restoration/refund disclosures, intellectual property protections, wellness disclaimers, California governing law, and liability limitations.

## 4. Security-Conscious Vendor-Agnostic Disclosures & Shipped Data Practices

- **Vendor-Agnostic Service Provider Categories:** Public-facing pages (`/privacy/`, `/terms/`, `/help/`, `/delete-account/`) disclose service providers strictly by **functional category** (cloud database/auth/compute/storage infrastructure, push notification routing providers, iOS purchase-validation/entitlement providers, and static website/CDN/font delivery providers) rather than exposing internal backend vendor names, naming only user-facing platform integrations (**Apple** and **Google**) that users directly sign into or authorize.
- **No Unshipped Analytics Claims:** Verified against `KeepUp/package.json` and `KeepUp/legalstuff.md` that no third-party product-analytics SDK (e.g., PostHog) is shipped in the current app binary or website; `/privacy/` and `/terms/` make zero unshipped analytics claims.
- **Verified App Data Practices Covered:**
  - Regional minimum age (13+ globally; 14–16+ in higher digital-consent regions), Apple Declared Age Range & Google Play Age Signals + neutral birthday fallback (no raw underage DOB stored; 30s local non-PII US retry cooldown).
  - Contextual read-only Apple HealthKit & Google Health Connect totals (Steps & Sleep) with Limited Use compliance.
  - Contextual aggregate daily Screen Time / Usage Access hours only (no app names or websites uploaded).
  - Strictly on-device RAM Contacts matching (`WRITE_CONTACTS` blocked; address books never uploaded).
  - Multi-surface Report & Block controls (chats, friend requests, recommendations, username search, challenge invites/join links, and shared challenges) with 24-hour moderation review target.

## 5. Official Contact Email Mapping

| Email Address | Purpose & Mapped Pages |
| --- | --- |
| `support@thekeepupapp.com` | General support, technical issues, billing inquiries, community safety & moderation inquiries, Help Center (`/help/`), Accessibility (`/accessibility/`), Landing Footer (`/`), and Terms of Service (`/terms/`) |
| `privacy@thekeepupapp.com` | Privacy Policy (`/privacy/`), privacy inquiries, child-privacy notices, personal data access requests, and applicable regional privacy rights (CCPA/CPRA, GDPR/UK GDPR) |
| `delete@thekeepupapp.com` | Account Deletion page (`/delete-account/`) and supplemental email account/data deletion assistance (processed within 7 days; supplements immediate in-app and self-service web deletion) |

## 6. Store Submission URLs

| Store Field | Production URL |
| --- | --- |
| **Marketing / Website URL** | `https://www.thekeepupapp.com/` |
| **Support URL** (App Store Connect & Google Play) | `https://www.thekeepupapp.com/help/` |
| **Privacy Policy URL** (App Store Connect & Google Play) | `https://www.thekeepupapp.com/privacy/` |
| **Terms of Service URL** (App Description / Links; select Apple Standard EULA in App Store Connect) | `https://www.thekeepupapp.com/terms/` |
| **Web Account Deletion URL** (Google Play Data Safety) | `https://www.thekeepupapp.com/delete-account/` |
