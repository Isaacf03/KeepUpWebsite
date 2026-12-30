import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0/+esm';
import { KEEPUP_CONFIG } from './config.js';

const els = {
  banner: document.getElementById('status-banner'),
  signedOutView: document.getElementById('signed-out-view'),
  signedInView: document.getElementById('signed-in-view'),
  deletedView: document.getElementById('deleted-view'),
  googleBtn: document.getElementById('google-signin-btn'),
  emailForm: document.getElementById('email-signin-form'),
  emailInput: document.getElementById('signin-email'),
  passwordInput: document.getElementById('signin-password'),
  emailSubmitBtn: document.getElementById('email-signin-btn'),
  accountEmail: document.getElementById('account-email'),
  accountMeta: document.getElementById('account-meta'),
  signOutBtn: document.getElementById('signout-btn'),
  confirmCheckbox: document.getElementById('confirm-checkbox'),
  confirmText: document.getElementById('confirm-text'),
  deleteBtn: document.getElementById('delete-account-btn'),
};

let supabase = null;
let activeUser = null;
let busy = false;

function showBanner(type, message) {
  if (!els.banner) return;
  if (!message) {
    els.banner.hidden = true;
    els.banner.textContent = '';
    els.banner.className = 'status-banner';
    return;
  }
  els.banner.hidden = false;
  els.banner.className = `status-banner status-banner--${type}`;
  els.banner.textContent = message;
  if (type === 'error' && typeof els.banner.scrollIntoView === 'function') {
    els.banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function formatAuthError(err, fallback) {
  const raw = (err?.message || '').trim();
  if (!raw) return fallback;
  if (/invalid login credentials/i.test(raw)) {
    return 'Incorrect email or password. Please check your credentials and try again, or use Request Deletion by Email below.';
  }
  if (/failed to fetch|networkerror|load failed/i.test(raw)) {
    return 'Could not reach KeepUp servers. Please check your internet connection and try again.';
  }
  return raw;
}

function setView(view) {
  els.signedOutView.hidden = view !== 'signed-out';
  els.signedInView.hidden = view !== 'signed-in';
  els.deletedView.hidden = view !== 'deleted';
}

function updateDeleteButtonState() {
  const checked = Boolean(els.confirmCheckbox?.checked);
  const typed = (els.confirmText?.value || '').trim().toUpperCase() === 'DELETE';
  els.deleteBtn.disabled = busy || !checked || !typed;
}

function formatProviders(user) {
  const providers = new Set();
  if (Array.isArray(user?.identities)) {
    user.identities.forEach((id) => {
      if (id?.provider) providers.add(id.provider);
    });
  }
  if (user?.app_metadata?.provider) {
    providers.add(user.app_metadata.provider);
  }
  if (providers.size === 0) return 'KeepUp account';
  return Array.from(providers)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(', ');
}

async function readInvokeErrorPayload(error) {
  if (!error || typeof error !== 'object' || !('context' in error)) return null;
  const context = error.context;
  if (!context || typeof context !== 'object' || typeof context.json !== 'function') {
    return null;
  }
  try {
    return await context.clone().json();
  } catch {
    return null;
  }
}

async function renderSignedInUser(user) {
  activeUser = user;
  els.accountEmail.textContent = user.email || 'Signed-in KeepUp account';
  const providers = formatProviders(user);
  els.accountMeta.textContent = `Signed in via ${providers}`;

  setView('signed-in');
  els.confirmCheckbox.checked = false;
  els.confirmText.value = '';
  updateDeleteButtonState();

  // Best-effort profile lookup so users can confirm their display name and @handle.
  try {
    const { data: profile } = await supabase
      .from('profiles')
      .select('display_name, handle')
      .eq('id', user.id)
      .maybeSingle();

    if (profile && (profile.display_name || profile.handle)) {
      const handlePart = profile.handle ? ` (@${profile.handle})` : '';
      els.accountMeta.textContent = `${profile.display_name || 'KeepUp member'}${handlePart} · Signed in via ${providers}`;
    }
  } catch {
    // Non-fatal: continue showing email and auth provider.
  }
}

function getOAuthRedirectUrl() {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  return url.toString();
}

function checkUrlAuthError() {
  const params = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const errorDesc =
    params.get('error_description') ||
    hashParams.get('error_description') ||
    params.get('error') ||
    hashParams.get('error');

  if (errorDesc) {
    showBanner('error', `Sign-in could not be completed: ${errorDesc}`);
    window.history.replaceState({}, document.title, getOAuthRedirectUrl());
    return true;
  }
  return false;
}

async function handleGoogleSignIn() {
  if (!supabase || busy) return;
  busy = true;
  showBanner('info', 'Redirecting to Google Sign-In…');
  els.googleBtn.disabled = true;

  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: getOAuthRedirectUrl(),
        queryParams: {
          prompt: 'select_account',
        },
      },
    });
    if (error) {
      throw error;
    }
  } catch (err) {
    busy = false;
    els.googleBtn.disabled = false;
    showBanner(
      'error',
      err?.message ||
        `Could not start Google Sign-In. Please try again or email ${KEEPUP_CONFIG.deletionEmail}.`,
    );
  }
}

async function handleEmailSignIn(event) {
  event.preventDefault();
  if (!supabase || busy) return;

  const email = (els.emailInput.value || '').trim();
  const password = els.passwordInput.value || '';
  if (!email || !password) {
    showBanner('error', 'Please enter both your email address and password.');
    return;
  }

  busy = true;
  els.emailSubmitBtn.disabled = true;
  els.emailSubmitBtn.textContent = 'Signing in…';
  showBanner('', '');

  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (!data?.user) {
      throw new Error('Could not verify your account. Please try again.');
    }
    await renderSignedInUser(data.user);
  } catch (err) {
    showBanner('error', formatAuthError(err, 'Invalid email or password. Please try again.'));
  } finally {
    busy = false;
    els.emailSubmitBtn.disabled = false;
    els.emailSubmitBtn.textContent = 'Sign in with Email';
  }
}

async function handleSignOut() {
  if (!supabase || busy) return;
  busy = true;
  try {
    await supabase.auth.signOut({ scope: 'local' });
    activeUser = null;
    showBanner('', '');
    setView('signed-out');
  } finally {
    busy = false;
  }
}

async function handleDeleteAccount() {
  if (!supabase || !activeUser || busy) return;
  if (!els.confirmCheckbox.checked || els.confirmText.value.trim().toUpperCase() !== 'DELETE') {
    return;
  }

  busy = true;
  updateDeleteButtonState();
  els.deleteBtn.textContent = 'Deleting account…';
  showBanner('info', 'Permanently deleting your KeepUp account and personal data…');

  try {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData?.user || authData.user.id !== activeUser.id) {
      throw new Error('Your session expired. Please sign in again before deleting your account.');
    }

    const { data, error } = await supabase.functions.invoke('delete-account', {
      body: { confirm: true },
    });

    if (error) {
      const payload = await readInvokeErrorPayload(error);
      if (payload?.code === 'apple_reauth_required') {
        throw new Error(
          `This account uses Sign in with Apple and requires one final Apple confirmation on iOS. Please open the KeepUp app on your iPhone (Profile -> Settings -> Delete account) or email ${KEEPUP_CONFIG.deletionEmail} for deletion assistance.`,
        );
      }
      const message =
        typeof payload?.error === 'string' && payload.error.trim()
          ? payload.error
          : error.message || 'Could not delete your account right now. Please try again.';
      throw new Error(message);
    }

    if (!data || data.deleted !== true) {
      const fallback =
        typeof data?.error === 'string'
          ? data.error
          : 'Account deletion could not be confirmed. Please try again.';
      throw new Error(fallback);
    }

    await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
    activeUser = null;
    showBanner('', '');
    setView('deleted');
    if (typeof els.deletedView?.scrollIntoView === 'function') {
      els.deletedView.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  } catch (err) {
    showBanner(
      'error',
      formatAuthError(
        err,
        'Could not delete your account right now. Please check your connection and try again.',
      ),
    );
  } finally {
    busy = false;
    els.deleteBtn.textContent = 'Delete My Account';
    updateDeleteButtonState();
  }
}

async function initAccountDeletion() {
  if (!KEEPUP_CONFIG.supabaseUrl || !KEEPUP_CONFIG.supabasePublishableKey) {
    showBanner(
      'error',
      `Web account deletion is not configured yet. Please delete your account inside the KeepUp app or email ${KEEPUP_CONFIG.deletionEmail}.`,
    );
    els.googleBtn.disabled = true;
    els.emailSubmitBtn.disabled = true;
    return;
  }

  if (window.location.protocol === 'file:') {
    showBanner(
      'info',
      'Previewing over file://. Serve this site over http:// or https:// to test Google Sign-In redirects.',
    );
  }

  supabase = createClient(KEEPUP_CONFIG.supabaseUrl, KEEPUP_CONFIG.supabasePublishableKey, {
    auth: {
      flowType: 'pkce',
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      storageKey: 'keepup-web-account-deletion',
    },
  });

  els.googleBtn?.addEventListener('click', handleGoogleSignIn);
  els.emailForm?.addEventListener('submit', handleEmailSignIn);
  els.signOutBtn?.addEventListener('click', handleSignOut);
  els.confirmCheckbox?.addEventListener('change', updateDeleteButtonState);
  els.confirmText?.addEventListener('input', updateDeleteButtonState);
  els.deleteBtn?.addEventListener('click', handleDeleteAccount);

  const hadUrlError = checkUrlAuthError();

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError && !hadUrlError) {
    showBanner('error', sessionError.message);
  }

  if (sessionData?.session?.user) {
    if (window.location.search.includes('code=')) {
      window.history.replaceState({}, document.title, getOAuthRedirectUrl());
    }
    await renderSignedInUser(sessionData.session.user);
  } else {
    setView('signed-out');
  }

  supabase.auth.onAuthStateChange(async (event, session) => {
    if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
      if (window.location.search.includes('code=')) {
        window.history.replaceState({}, document.title, getOAuthRedirectUrl());
      }
      showBanner('', '');
      await renderSignedInUser(session.user);
    } else if (event === 'SIGNED_OUT' && els.deletedView.hidden) {
      activeUser = null;
      setView('signed-out');
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAccountDeletion);
} else {
  initAccountDeletion();
}
