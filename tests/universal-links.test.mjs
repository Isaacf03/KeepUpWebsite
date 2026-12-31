import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import http from 'node:http';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { KEEPUP_CONFIG } from '../js/config.js';
import {
  CANONICAL_INVITE_ORIGIN,
  CANONICAL_INVITE_PATH,
  SUPPORTED_INVITE_HOSTS,
  buildCanonicalInvitationUrl,
  buildCustomSchemeInvitationUrl,
  buildRelativeFallbackUrl,
  isValidInviteToken,
  parseInvitationLocation,
} from '../js/challenge-invite.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const ANDROID_DEBUG_SHA256 =
  'FA:C6:17:45:DC:09:03:78:6F:B9:ED:E6:2A:96:2B:39:9F:73:48:F0:BB:6F:89:9B:83:32:66:75:91:03:3B:9C';
const SHA256_FINGERPRINT_PATTERN = /^[0-9A-F]{2}(:[0-9A-F]{2}){31}$/;

function readRepoFile(relPath) {
  return readFileSync(join(ROOT, relPath), 'utf8');
}

function listAllSourceFiles(dir = ROOT) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'tests') continue;
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listAllSourceFiles(fullPath));
    } else if (/\.(html|js|css|json)$/i.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

test('iOS AASA file uses BTUC7XQW4A.com.ifg.keepup, has no .json extension, and scopes strictly to /challenge/join', () => {
  const aasaPath = join(ROOT, '.well-known/apple-app-site-association');
  assert.equal(existsSync(aasaPath), true, 'AASA file must exist without .json extension');
  assert.equal(
    existsSync(`${aasaPath}.json`),
    false,
    'AASA must not have a .json extension duplicate',
  );

  const raw = readRepoFile('.well-known/apple-app-site-association');
  assert.ok(Buffer.byteLength(raw, 'utf8') < 128 * 1024, 'AASA must be < 128 KB uncompressed');

  const aasa = JSON.parse(raw);
  assert.ok(aasa.applinks && Array.isArray(aasa.applinks.details), 'applinks.details must exist');
  assert.equal(aasa.applinks.details.length, 1);

  const detail = aasa.applinks.details[0];
  assert.deepEqual(detail.appIDs, ['BTUC7XQW4A.com.ifg.keepup']);
  assert.equal(
    'appID' in detail || 'paths' in detail,
    false,
    'Must not mix legacy appID/paths into modern appIDs/components block (Apple TN3155)',
  );

  const matchedPatterns = detail.components.map((entry) => entry['/']);
  assert.deepEqual(matchedPatterns, ['/challenge/join', '/challenge/join/', '/challenge/join/*']);
});

test('Android assetlinks.json uses com.ifg.keepup and never publishes debug or malformed fingerprints', () => {
  const raw = readRepoFile('.well-known/assetlinks.json');
  const statements = JSON.parse(raw);
  assert.ok(Array.isArray(statements) && statements.length === 1);

  const statement = statements[0];
  assert.deepEqual(statement.relation, ['delegate_permission/common.handle_all_urls']);
  assert.equal(statement.target.namespace, 'android_app');
  assert.equal(statement.target.package_name, 'com.ifg.keepup');
  assert.ok(Array.isArray(statement.target.sha256_cert_fingerprints));

  for (const fingerprint of statement.target.sha256_cert_fingerprints) {
    assert.match(
      fingerprint,
      SHA256_FINGERPRINT_PATTERN,
      `Fingerprint must be uppercase colon-separated SHA-256 hex: ${fingerprint}`,
    );
    assert.notEqual(
      fingerprint.toUpperCase(),
      ANDROID_DEBUG_SHA256,
      'Debug signing fingerprint must never be published on the production domain',
    );
  }
});

test('Cloudflare configuration supports both www and apex hosts without redirects or extra paid bindings', () => {
  const wrangler = JSON.parse(readRepoFile('wrangler.json'));
  assert.equal(wrangler.assets.directory, '.');
  assert.equal(wrangler.assets.html_handling, 'auto-trailing-slash');
  assert.equal(wrangler.assets.not_found_handling, '404-page');

  const routeDomains = wrangler.routes
    .filter((route) => route.custom_domain === true)
    .map((route) => route.pattern)
    .sort();
  assert.deepEqual(routeDomains, ['thekeepupapp.com', 'www.thekeepupapp.com']);

  for (const paidOrExtraBinding of [
    'kv_namespaces',
    'd1_databases',
    'r2_buckets',
    'durable_objects',
    'queues',
    'hyperdrive',
    'ai',
  ]) {
    assert.equal(
      paidOrExtraBinding in wrangler,
      false,
      `wrangler.json must not introduce additional paid service binding: ${paidOrExtraBinding}`,
    );
  }

  assert.equal(
    existsSync(join(ROOT, '_redirects')),
    false,
    'No _redirects file should redirect /.well-known/* endpoints',
  );

  const assetsIgnore = readRepoFile('.assetsignore')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  assert.equal(assetsIgnore.includes('.well-known'), false, '.well-known must be published');
  assert.equal(assetsIgnore.includes('.well-known/'), false, '.well-known/ must be published');
  assert.equal(assetsIgnore.includes('tests'), true, 'tests directory must not be deployed');

  const headers = readRepoFile('_headers');
  assert.match(
    headers,
    /\/\.well-known\/apple-app-site-association\s+Content-Type:\s*application\/json;\s*charset=utf-8/m,
  );
  assert.match(
    headers,
    /\/\.well-known\/assetlinks\.json\s+Content-Type:\s*application\/json;\s*charset=utf-8/m,
  );
  assert.match(
    headers,
    /\/challenge\/join\*\s+!\s+Referrer-Policy\s+Referrer-Policy:\s*no-referrer/m,
  );
});

test('Store configuration updates Apple App Store ID to 6824146685 while keeping live flags disabled', () => {
  assert.equal(KEEPUP_CONFIG.appleAppStoreId, '6824146685');
  assert.equal(KEEPUP_CONFIG.appleAppStoreUrl, 'https://apps.apple.com/app/keepup/id6824146685');
  assert.equal(KEEPUP_CONFIG.appleAppStoreLive, false);
  assert.equal(
    KEEPUP_CONFIG.googlePlayStoreUrl,
    'https://play.google.com/store/apps/details?id=com.ifg.keepup',
  );
  assert.equal(KEEPUP_CONFIG.googlePlayStoreLive, false);
  assert.equal(KEEPUP_CONFIG.canonicalInviteOrigin, 'https://www.thekeepupapp.com');
  assert.deepEqual(KEEPUP_CONFIG.supportedInviteHosts, [
    'www.thekeepupapp.com',
    'thekeepupapp.com',
  ]);
});

test('Challenge invitation token parser and URL builders preserve valid tokens and reject invalid ones', () => {
  const mixedCaseUuid = '550E8400-E29B-41D4-A716-446655440000';
  const lowerUuid = mixedCaseUuid.toLowerCase();

  assert.equal(CANONICAL_INVITE_ORIGIN, 'https://www.thekeepupapp.com');
  assert.equal(CANONICAL_INVITE_PATH, '/challenge/join');
  assert.deepEqual(SUPPORTED_INVITE_HOSTS, ['www.thekeepupapp.com', 'thekeepupapp.com']);

  assert.equal(isValidInviteToken(mixedCaseUuid), true);
  assert.equal(isValidInviteToken(lowerUuid), true);
  for (const invalid of ['', 'not-a-uuid', `${lowerUuid}&evil=1`, '<script>', null, undefined]) {
    assert.equal(isValidInviteToken(invalid), false);
    assert.throws(() => buildCanonicalInvitationUrl(invalid));
    assert.throws(() => buildCustomSchemeInvitationUrl(invalid));
  }

  assert.equal(
    buildCanonicalInvitationUrl(`  ${mixedCaseUuid}  `),
    `https://www.thekeepupapp.com/challenge/join?token=${lowerUuid}`,
  );
  assert.equal(
    buildCustomSchemeInvitationUrl(mixedCaseUuid),
    `keepup://challenge/join?token=${lowerUuid}`,
  );
  assert.equal(
    buildRelativeFallbackUrl(mixedCaseUuid),
    `/challenge/join/?token=${lowerUuid}`,
  );

  // Query param on /challenge/join and /challenge/join/
  assert.deepEqual(
    parseInvitationLocation({
      pathname: '/challenge/join',
      search: `?token=${mixedCaseUuid}`,
    }),
    {
      isInviteRoute: true,
      token: lowerUuid,
      rawToken: mixedCaseUuid,
      hasPathSegment: false,
    },
  );
  assert.deepEqual(
    parseInvitationLocation({
      pathname: '/challenge/join/',
      search: `?token=${lowerUuid}`,
    }),
    {
      isInviteRoute: true,
      token: lowerUuid,
      rawToken: lowerUuid,
      hasPathSegment: false,
    },
  );

  // Path-token variant (/challenge/join/<uuid> and /challenge/join/<uuid>/)
  assert.deepEqual(
    parseInvitationLocation({
      pathname: `/challenge/join/${mixedCaseUuid}`,
      search: '',
    }),
    {
      isInviteRoute: true,
      token: lowerUuid,
      rawToken: mixedCaseUuid,
      hasPathSegment: true,
    },
  );
  assert.deepEqual(
    parseInvitationLocation({
      pathname: `/challenge/join/${mixedCaseUuid}/`,
      search: '',
    }),
    {
      isInviteRoute: true,
      token: lowerUuid,
      rawToken: mixedCaseUuid,
      hasPathSegment: true,
    },
  );

  // Invalid / missing / duplicate / conflicting tokens on /challenge/join
  assert.deepEqual(parseInvitationLocation({ pathname: '/challenge/join/', search: '' }), {
    isInviteRoute: true,
    token: null,
    rawToken: null,
    hasPathSegment: false,
  });
  assert.deepEqual(
    parseInvitationLocation({ pathname: '/challenge/join', search: '?token=expired-bad' }),
    {
      isInviteRoute: true,
      token: null,
      rawToken: 'expired-bad',
      hasPathSegment: false,
    },
  );
  assert.deepEqual(
    parseInvitationLocation({
      pathname: '/challenge/join',
      search: `?token=${lowerUuid}&token=${lowerUuid}`,
    }),
    {
      isInviteRoute: true,
      token: null,
      rawToken: '',
      hasPathSegment: false,
    },
  );
  assert.deepEqual(
    parseInvitationLocation({
      pathname: `/challenge/join/${lowerUuid}`,
      search: '?token=11111111-1111-4111-8111-111111111111',
    }),
    {
      isInviteRoute: true,
      token: null,
      rawToken: '',
      hasPathSegment: true,
    },
  );

  // Non-invite website routes must be ignored
  for (const nonInvitePath of ['/', '/privacy/', '/terms/', '/delete-account/', '/download/']) {
    assert.equal(parseInvitationLocation({ pathname: nonInvitePath, search: '' }).isInviteRoute, false);
  }
});

test('Fallback page assets exist and website never reads the user clipboard', () => {
  const fallbackHtmlPath = join(ROOT, 'challenge/join/index.html');
  assert.equal(existsSync(fallbackHtmlPath), true);
  const html = readRepoFile('challenge/join/index.html');

  assert.match(html, /<link rel="canonical" href="https:\/\/www\.thekeepupapp\.com\/challenge\/join"\s*\/>/);
  assert.match(html, /<meta name="robots" content="noindex, nofollow"\s*\/>/);
  assert.match(html, /<meta name="referrer" content="no-referrer"\s*\/>/);
  assert.match(html, /tap the invitation link again/i);

  // Verify [hidden] overrides display: flex rules in styles.css so hidden invite blocks never leak
  const stylesCss = readRepoFile('css/styles.css');
  assert.match(stylesCss, /\[hidden\]\s*\{\s*display:\s*none\s*!important;\s*\}/);

  // Verify 404.html (used to forward /challenge/join/<uuid>) sets no-referrer before redirecting
  const notFoundHtml = readRepoFile('404.html');
  assert.match(notFoundHtml, /<meta name="referrer" content="no-referrer"\s*\/>/);

  // Verify every relative asset & page target referenced by challenge/join/index.html exists
  for (const relTarget of [
    '../../assets/brand/favicon.png',
    '../../assets/brand/keep-up-logo.png',
    '../../assets/characters/star.png',
    '../../assets/characters/cloud.png',
    '../../css/styles.css',
    '../../js/config.js',
    '../../js/challenge-invite.js',
    '../../appstore/index.html',
    '../../playstore/index.html',
    '../../download/index.html',
    '../../help/index.html',
    '../../terms/index.html',
    '../../privacy/index.html',
    '../../delete-account/index.html',
  ]) {
    const resolvedTarget = resolve(dirname(fallbackHtmlPath), relTarget);
    assert.equal(existsSync(resolvedTarget), true, `Missing referenced file: ${relTarget}`);
  }

  // Strictly enforce zero clipboard reads across the entire website repository
  for (const file of listAllSourceFiles()) {
    const content = readFileSync(file, 'utf8');
    assert.doesNotMatch(
      content,
      /clipboard\.read(?:Text)?\s*\(/,
      `Clipboard reading is prohibited: ${file}`,
    );
  }
});

function parseCloudflareHeadersFile(raw) {
  const rules = [];
  let current = null;
  for (const line of raw.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      current = { pattern: line.trim(), operations: [] };
      rules.push(current);
    } else if (current) {
      const trimmed = line.trim();
      if (trimmed.startsWith('!')) {
        assert.match(
          trimmed,
          /^!\s+[A-Za-z0-9-]+$/,
          `Cloudflare header detach syntax requires a space after "!": ${trimmed}`,
        );
        const detachedKey = trimmed.slice(1).trim().toLowerCase();
        current.operations.push({ type: 'detach', key: detachedKey });
        continue;
      }
      const idx = trimmed.indexOf(':');
      if (idx > 0) {
        const key = trimmed.slice(0, idx).trim().toLowerCase();
        const val = trimmed.slice(idx + 1).trim();
        current.operations.push({ type: 'set', key, val });
      }
    }
  }
  return rules;
}

function matchesHeaderPattern(pattern, pathname) {
  if (pattern === '/*') return true;
  if (pattern.endsWith('*')) {
    return pathname.startsWith(pattern.slice(0, -1));
  }
  return pathname === pattern;
}

test('Static HTTP server serves association endpoints with 200 OK, application/json, zero redirects, and preserves invite tokens', async () => {
  const headerRules = parseCloudflareHeadersFile(readRepoFile('_headers'));
  const mimeByExt = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
  };

  const server = http.createServer((req, res) => {
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    const safePath = normalize(url.pathname).replace(/^(\.\.(\/|\\|$))+/, '');
    let candidate = join(ROOT, safePath);

    // Mirror Cloudflare Static Assets `auto-trailing-slash` + `404-page` behavior
    if (existsSync(candidate) && !extname(candidate) && existsSync(join(candidate, 'index.html'))) {
      if (!url.pathname.endsWith('/')) {
        res.writeHead(308, { Location: `${url.pathname}/${url.search}` });
        res.end();
        return;
      }
      candidate = join(candidate, 'index.html');
    }

    let statusCode = 200;
    if (!existsSync(candidate)) {
      statusCode = 404;
      candidate = join(ROOT, '404.html');
    }

    const appliedHeaders = {
      'content-type': mimeByExt[extname(candidate)] || 'application/octet-stream',
    };
    for (const rule of headerRules) {
      if (matchesHeaderPattern(rule.pattern, url.pathname)) {
        for (const op of rule.operations) {
          if (op.type === 'detach') {
            delete appliedHeaders[op.key];
          } else if (op.key === 'content-type') {
            appliedHeaders[op.key] = op.val;
          } else if (appliedHeaders[op.key]) {
            appliedHeaders[op.key] = `${appliedHeaders[op.key]}, ${op.val}`;
          } else {
            appliedHeaders[op.key] = op.val;
          }
        }
      }
    }

    res.writeHead(statusCode, appliedHeaders);
    res.end(readFileSync(candidate));
  });

  await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. /.well-known/apple-app-site-association served directly with 200 OK (zero redirects) and application/json
    const aasaRes = await fetch(`${baseUrl}/.well-known/apple-app-site-association`, {
      redirect: 'manual',
    });
    assert.equal(aasaRes.status, 200);
    assert.match(aasaRes.headers.get('content-type') || '', /^application\/json/i);
    const aasaBody = await aasaRes.json();
    assert.deepEqual(aasaBody.applinks.details[0].appIDs, ['BTUC7XQW4A.com.ifg.keepup']);

    // 2. /.well-known/assetlinks.json served directly with 200 OK (zero redirects) and application/json
    const assetLinksRes = await fetch(`${baseUrl}/.well-known/assetlinks.json`, {
      redirect: 'manual',
    });
    assert.equal(assetLinksRes.status, 200);
    assert.match(assetLinksRes.headers.get('content-type') || '', /^application\/json/i);
    const assetLinksBody = await assetLinksRes.json();
    assert.equal(assetLinksBody[0].target.package_name, 'com.ifg.keepup');

    // 3. /challenge/join?token=<uuid> preserves ?token= query parameter and serves no-referrer + noindex headers
    const token = '12345678-1234-4234-8234-123456789abc';
    const joinNoSlash = await fetch(`${baseUrl}/challenge/join?token=${token}`, {
      redirect: 'manual',
    });
    assert.equal(joinNoSlash.status, 308);
    assert.equal(joinNoSlash.headers.get('location'), `/challenge/join/?token=${token}`);

    const joinRes = await fetch(`${baseUrl}/challenge/join/?token=${token}`, {
      redirect: 'manual',
    });
    assert.equal(joinRes.status, 200);
    assert.equal(joinRes.headers.get('referrer-policy'), 'no-referrer');
    assert.equal(joinRes.headers.get('x-robots-tag'), 'noindex, nofollow');
    const joinHtml = await joinRes.text();
    assert.match(joinHtml, /Open in KeepUp/);
    assert.match(joinHtml, /Copy invite link/);

    // 4. Path-token routes (/challenge/join/<uuid> and /challenge/join/<uuid>/) serve 404.html
    // with detached single-value Referrer-Policy: no-referrer and client-side token forwarding.
    for (const pathVariant of [`/challenge/join/${token}`, `/challenge/join/${token}/`]) {
      const pathRes = await fetch(`${baseUrl}${pathVariant}`, { redirect: 'manual' });
      assert.equal(pathRes.status, 404);
      assert.equal(pathRes.headers.get('referrer-policy'), 'no-referrer');
      assert.equal(pathRes.headers.get('x-robots-tag'), 'noindex, nofollow');
      const pathHtml = await pathRes.text();
      assert.match(pathHtml, /buildRelativeFallbackUrl/);
      assert.match(pathHtml, /<meta name="referrer" content="no-referrer"\s*\/>/);
    }
  } finally {
    await new Promise((resolveClose) => server.close(resolveClose));
  }
});
