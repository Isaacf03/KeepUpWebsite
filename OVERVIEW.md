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

Standard developer identification statement used across legal documents and footers:
> "KeepUp is developed and operated by Isaac Fajardo Gregorio, an independent software developer using the IFG brand."

## 2. Non-Monetary App & Google Play Store Model

- **No Direct In-App Sales:** KeepUp does **not** sell virtual currency, digital items, passes, or subscriptions directly inside the application, and never collects or stores payment card or banking credentials.
- **Strictly Non-Monetary Google Play Release:** The Google Play Store version of KeepUp is completely **non-monetary**—there are no paid Coin packs, paid seasonal passes, or paid subscriptions. All virtual Coins, XP, characters, outfits, and chat backgrounds/themes are earned free through habit challenge participation and milestones and hold zero real-world monetary value.
- **Non-Monetary Friendly Stakes Only:** Optional friendly stakes text in challenges (e.g., bragging rights or buying coffee) is strictly informal and social; KeepUp never facilitates, escrows, or processes real-money wagering, gambling, or cash prizes.
- **Future Store-Billing Safeguard:** The Terms of Service (`/terms/`), Privacy Policy (`/privacy/`), and Help Center (`/help/`) accurately state that KeepUp sells nothing directly in the app and is non-monetary on Google Play, while clarifying that if optional platform store-billed features are ever introduced on a supported app store in the future, billing, restoration, cancellation, and refund rules would be handled exclusively through Apple App Store In-App Purchase or Google Play Billing.

## 3. Official Contact Email Mapping

KeepUp maintains three active `@thekeepupapp.com` addresses (configured centrally in `js/config.js` and hydrated via `js/site.js`, with zero internal Gmail addresses exposed publicly):

| Email Address | Purpose & Mapped Pages |
| --- | --- |
| `support@thekeepupapp.com` | General support, technical issues, billing inquiries, community safety & moderation inquiries, Help Center (`/help/`), Accessibility (`/accessibility/`), Landing Footer (`/`), and Terms of Service (`/terms/`) |
| `privacy@thekeepupapp.com` | Privacy Policy (`/privacy/`), privacy inquiries, child-privacy notices, personal data access requests, and applicable regional privacy rights (CCPA/CPRA, GDPR/UK GDPR) |
| `delete@thekeepupapp.com` | Account Deletion page (`/delete-account/`) and supplemental email account/data deletion assistance (processed within 7 days; supplements immediate in-app and self-service web deletion) |

## 4. Store Submission URLs

| Store Field | Production URL |
| --- | --- |
| **Marketing / Website URL** | `https://www.thekeepupapp.com/` |
| **Support URL** (App Store Connect & Google Play) | `https://www.thekeepupapp.com/help/` |
| **Privacy Policy URL** (App Store Connect & Google Play) | `https://www.thekeepupapp.com/privacy/` |
| **Terms of Service / Custom EULA URL** | `https://www.thekeepupapp.com/terms/` |
| **Web Account Deletion URL** (Google Play Data Safety) | `https://www.thekeepupapp.com/delete-account/` |

## 5. Mobile Repository Cross-Check Checklist

Before final store submission, verify alignment with the mobile application repository:
1. **Non-Monetary / Free Distribution Settings:** Confirm Google Play Console pricing & distribution is set to **Free** with `"Contains in-app purchases"` unchecked/false for the non-monetary Play Store build (and confirm RevenueCat or IAP SDKs are disabled/inactive in non-monetary builds so Google Play Data Safety does not need purchase-history declarations).
2. **Analytics / Diagnostics SDKs:** Confirm any product diagnostics SDK (such as PostHog) in the mobile build operates anonymously without linking `email`, `@username`, health/screen-time totals, or chat content.
3. **Push Notification Routing:** Confirm whether push tokens route via Expo Push Service alongside APNs/FCM as disclosed in `/privacy/`.
4. **In-App Contact Emails & Legal URLs:** Confirm mobile app Settings, Help, Privacy, Moderation, and Delete Account screens link to `https://www.thekeepupapp.com/terms/`, `https://www.thekeepupapp.com/privacy/`, `https://www.thekeepupapp.com/help/`, and use `support@`, `privacy@`, and `delete@` consistently.
5. **Supabase Auth Redirect URLs:** Confirm `https://www.thekeepupapp.com/delete-account/` and `https://thekeepupapp.com/delete-account/` are registered in **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs**.
6. **Live Store Links (`js/config.js`):** Once published, update `appleAppStoreUrl` (replacing placeholder `id0000000000`) and set `appleAppStoreLive: true` and `googlePlayStoreLive: true`.
