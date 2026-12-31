/**
 * KeepUp Challenge Invitation URL Helpers
 * ---------------------------------------
 * Coordinated 1:1 with KeepUp mobile `src/domain/inviteIntent.ts`.
 * - Supports both `www.thekeepupapp.com` (canonical) and `thekeepupapp.com`.
 * - Validates UUID invitation tokens strictly before constructing deep links.
 * - Never reads the user's clipboard.
 */

import { KEEPUP_CONFIG } from './config.js';

export const CANONICAL_INVITE_ORIGIN = KEEPUP_CONFIG.canonicalInviteOrigin;
export const CANONICAL_INVITE_PATH = '/challenge/join';
export const SUPPORTED_INVITE_HOSTS = KEEPUP_CONFIG.supportedInviteHosts;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Returns true if `value` is a syntactically valid UUID invitation token.
 * @param {unknown} value
 * @returns {value is string}
 */
export function isValidInviteToken(value) {
  return typeof value === 'string' && UUID_PATTERN.test(value);
}

/**
 * Builds the canonical HTTPS Universal Link / App Link on `www.thekeepupapp.com`.
 * @param {string} token
 * @returns {string}
 */
export function buildCanonicalInvitationUrl(token) {
  const normalized = typeof token === 'string' ? token.trim().toLowerCase() : '';
  if (!isValidInviteToken(normalized)) {
    throw new Error('Invalid challenge invite token.');
  }
  return `${CANONICAL_INVITE_ORIGIN}${CANONICAL_INVITE_PATH}?token=${normalized}`;
}

/**
 * Builds the legacy custom-scheme deep link (`keepup://challenge/join?token=<uuid>`)
 * for explicit user-tapped fallback when an in-app browser suppresses Universal Links.
 * @param {string} token
 * @returns {string}
 */
export function buildCustomSchemeInvitationUrl(token) {
  const normalized = typeof token === 'string' ? token.trim().toLowerCase() : '';
  if (!isValidInviteToken(normalized)) {
    throw new Error('Invalid challenge invite token.');
  }
  return `keepup://challenge/join?token=${normalized}`;
}

/**
 * Builds the relative fallback page path preserving `?token=` on the current host.
 * @param {string | null} rawOrValidToken
 * @returns {string}
 */
export function buildRelativeFallbackUrl(rawOrValidToken) {
  if (typeof rawOrValidToken !== 'string' || !rawOrValidToken.trim()) {
    return `${CANONICAL_INVITE_PATH}/`;
  }
  const normalized = isValidInviteToken(rawOrValidToken.trim())
    ? rawOrValidToken.trim().toLowerCase()
    : rawOrValidToken.trim();
  return `${CANONICAL_INVITE_PATH}/?token=${encodeURIComponent(normalized)}`;
}

/**
 * Parses a browser location (`pathname` + `search`) for `/challenge/join`,
 * `/challenge/join/`, and `/challenge/join/<token>`.
 * Rejects duplicate `?token=` query params or conflicting path + query tokens.
 *
 * @param {{ pathname?: string; search?: string }} locationLike
 * @returns {{
 *   isInviteRoute: boolean;
 *   token: string | null;
 *   rawToken: string | null;
 *   hasPathSegment: boolean;
 * }}
 */
export function parseInvitationLocation(locationLike) {
  const none = {
    isInviteRoute: false,
    token: null,
    rawToken: null,
    hasPathSegment: false,
  };
  if (!locationLike || typeof locationLike.pathname !== 'string') {
    return none;
  }

  const segments = locationLike.pathname
    .split('/')
    .map((segment) => segment.trim())
    .filter(Boolean);

  if (
    segments.length < 2 ||
    segments[0].toLowerCase() !== 'challenge' ||
    segments[1].toLowerCase() !== 'join' ||
    segments.length > 3
  ) {
    return none;
  }

  const hasPathSegment = segments.length === 3;
  const params = new URLSearchParams(
    typeof locationLike.search === 'string' ? locationLike.search : '',
  );
  const queryTokens = params.getAll('token');
  if (queryTokens.length > 1) {
    return {
      isInviteRoute: true,
      token: null,
      rawToken: '',
      hasPathSegment,
    };
  }

  let pathToken = null;
  if (hasPathSegment) {
    try {
      pathToken = decodeURIComponent(segments[2]);
    } catch {
      pathToken = '';
    }
  }

  const queryToken = queryTokens.length === 1 ? queryTokens[0] : null;
  if (
    queryToken !== null &&
    pathToken !== null &&
    queryToken.trim().toLowerCase() !== pathToken.trim().toLowerCase()
  ) {
    return {
      isInviteRoute: true,
      token: null,
      rawToken: '',
      hasPathSegment,
    };
  }

  const candidate = queryToken !== null ? queryToken : pathToken;
  const trimmed = candidate !== null ? candidate.trim() : null;
  const valid =
    trimmed !== null && isValidInviteToken(trimmed) ? trimmed.toLowerCase() : null;

  return {
    isInviteRoute: true,
    token: valid,
    rawToken: trimmed,
    hasPathSegment,
  };
}
