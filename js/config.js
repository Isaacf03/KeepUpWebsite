/**
 * KeepUp Website Configuration
 * ----------------------------
 * Update store URLs, contact info, or Supabase settings in this single file.
 * All pages (landing page, /appstore, /playstore, /download, /terms, /privacy,
 * /help, and /delete-account) read from here automatically.
 */
export const KEEPUP_CONFIG = {
  appName: 'KeepUp',
  companyName: 'KeepUp',
  tagline: 'Turn daily habits into friendly challenges with your crew.',

  // Store links (placeholders until App Store & Google Play listings are live)
  appleAppStoreUrl: 'https://apps.apple.com/app/keepup/id0000000000',
  appleAppStoreLive: false, // Set to true once the real App Store listing is published

  googlePlayStoreUrl: 'https://play.google.com/store/apps/details?id=com.ifg.keepup',
  googlePlayStoreLive: false, // Set to true once the real Google Play listing is published

  // Contact & Support (placeholders until real inboxes are live)
  supportEmail: 'support@thekeepupapp.com',
  legalEmail: 'privacy@thekeepupapp.com',
  deletionEmail: 'delete@thekeepupapp.com',

  // Legal effective date shown on /terms and /privacy
  legalEffectiveDate: 'December 29, 2026',

  // Public Supabase client credentials (safe to expose in static web apps;
  // protected by Row Level Security and authenticated JWT verification).
  // Remember to add your deployed `/delete-account/` URL to Supabase Auth ->
  // URL Configuration -> Redirect URLs so Google OAuth returns here cleanly.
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
