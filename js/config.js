/**
 * KeepUp Website Configuration
 * ----------------------------
 * Update store URLs, contact info, or Supabase settings in this single file.
 * All pages (landing page, /appstore, /playstore, /download, /terms, /privacy,
 * /accessibility, /help, and /delete-account) read from here automatically.
 *
 * Developer identity: KeepUp is developed and operated by Isaac Fajardo Gregorio,
 * an independent software developer using the IFG brand (not a corporation or LLC).
 */
export const KEEPUP_CONFIG = {
  appName: 'KeepUp',
  developerName: 'Isaac Fajardo Gregorio',
  developerBrand: 'IFG',
  // Kept for backward compatibility; IFG is an independent developer brand, not a corporate entity.
  companyName: 'Isaac Fajardo Gregorio (IFG)',
  websiteUrl: 'https://www.thekeepupapp.com/',
  tagline: 'Turn daily habits into friendly challenges with your crew.',

  // Store links (set live flags to true once App Store & Google Play listings are published)
  appleAppStoreUrl: 'https://apps.apple.com/app/keepup/id0000000000',
  appleAppStoreLive: false, // Set to true once the real App Store listing is published

  googlePlayStoreUrl: 'https://play.google.com/store/apps/details?id=com.ifg.keepup',
  googlePlayStoreLive: false, // Set to true once the real Google Play listing is published

  // Official active contact email addresses:
  // - support@thekeepupapp.com: General support, technical issues, billing, community safety, Terms of Service
  // - privacy@thekeepupapp.com: Privacy Policy, privacy inquiries, personal data access & privacy rights
  // - delete@thekeepupapp.com: Account deletion & data deletion assistance
  supportEmail: 'support@thekeepupapp.com',
  privacyEmail: 'privacy@thekeepupapp.com',
  legalEmail: 'privacy@thekeepupapp.com',
  deletionEmail: 'delete@thekeepupapp.com',

  // Legal revision / effective date shown on /terms, /privacy, and /accessibility
  legalEffectiveDate: 'December 30, 2026',

  // Public Supabase client credentials (safe to expose in static web apps;
  // protected by Row Level Security and authenticated JWT verification).
  // Ensure https://www.thekeepupapp.com/delete-account/ (and non-www if needed)
  // is listed in Supabase Auth -> URL Configuration -> Redirect URLs.
  supabaseUrl: 'https://vbqdlldxwjiuotgiicoi.supabase.co',
  supabasePublishableKey: 'sb_publishable_7VPKdbXGFDTPfxXGz9dm-Q_HJW1JM-n',
};

/**
 * Returns the detected mobile OS ('ios' | 'android' | 'other') for smart download routing.
 */
export function detectPlatform() {
  const ua = navigator.userAgent || navigator.vendor || '';
  if (/android/i.test(ua)) return 'android';
  if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    return 'ios';
  }
  return 'other';
}
