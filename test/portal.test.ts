import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ROOT_PUBLIC_KEY_HEX,
  verifyPortalLicenseKey,
} from '../src/utils/licenseVerifier.ts';
import {
  APP_VERSION,
  BINARY_RELEASES,
  CHECKSUMS_URL,
  COMPARISON_DATA,
  DESKTOP_BUNDLES_FFMPEG,
  PRICING_PLANS,
  RELEASE_VERSION,
  SHOW_PRICING,
  VALUE_PILLARS,
  WEB_APP_LIMITS,
  WEB_APP_URL,
  formatFileSize,
  tauriFileName,
  versionAtLeast,
} from '../src/data/releases.ts';
import { PUBLISHED_RELEASE } from '../src/data/publishedRelease.ts';
import { detectUserOS } from '../src/utils/osDetection.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORTAL_ROOT = path.resolve(__dirname, '..');

test('ZeroEgress Portal — Security, Consistency & Integrity Suite', async (t) => {
  await t.test('verifies Ed25519 keys strictly and rejects legacy/forged formats', async () => {
    assert.equal(ROOT_PUBLIC_KEY_HEX.length, 64);
    assert.notEqual(
      ROOT_PUBLIC_KEY_HEX,
      '077aa4b7fc3a0e4eee848f5a74f885545ab50b96fe8c97bf8f92a90edcdac624',
      'Rotated public key must not match old leaked key'
    );

    const badFormat = await verifyPortalLicenseKey('ZE-9842-PRO-LOCAL-AIRGAP');
    assert.equal(badFormat.valid, false);
    assert.equal(badFormat.status, 'malformed');

    // Sign a test key with an unauthorized ephemeral keypair and verify rejection
    const { privateKey } = crypto.generateKeyPairSync('ed25519');
    const payload = Buffer.from(
      JSON.stringify({
        id: 'lic_rogue',
        licensee: 'Rogue User',
        tier: 'pro',
        issuedAt: '2026-12-01T00:00:00Z',
        expiresAt: null,
        entitlements: ['vector_pdf_redaction'],
        airGappedVerified: true,
      })
    );
    const sig = crypto.sign(null, payload, privateKey);
    const rogueKey = `ZE-PRO.${payload.toString('base64url')}.${sig.toString('base64url')}`;

    const badSig = await verifyPortalLicenseKey(rogueKey);
    assert.equal(badSig.valid, false);
    assert.equal(badSig.status, 'invalid_signature');
  });

  await t.test('links the live web app and a synced version', () => {
    // zeroegress.is-a.dev was never registered and redirects to is-a.dev's "available" page.
    assert.equal(WEB_APP_URL, 'https://zero-egress.vercel.app/');
    assert.match(APP_VERSION, /^v\d+\.\d+$/);

    assert.equal(BINARY_RELEASES.some((r) => (r.platform as string) === 'android'), false);
  });

  await t.test('download rows are the files of the published release, with direct links and hashes', () => {
    assert.equal(PUBLISHED_RELEASE.tag, `v${RELEASE_VERSION}`);
    assert.match(RELEASE_VERSION, /^\d+\.\d+\.\d+$/);
    // Every installer the release workflow builds is listed, Windows first.
    assert.deepEqual(
      BINARY_RELEASES.map((r) => r.id),
      ['win-exe', 'win-msi', 'mac-arm64', 'mac-x64', 'linux-appimage', 'linux-deb']
    );
    const base = `https://github.com/Arka-124/ZeroEgress/releases/download/${PUBLISHED_RELEASE.tag}/`;
    for (const rel of BINARY_RELEASES) {
      const asset = PUBLISHED_RELEASE.assets.find((a) => a.name === rel.fileName);
      assert.ok(asset, `${rel.fileName} is an uploaded file`);
      assert.equal(rel.downloadUrl, base + encodeURIComponent(rel.fileName), 'downloads the file itself, not the releases page');
      assert.equal(rel.sha256, asset.sha256);
      assert.match(rel.sha256, /^[0-9a-f]{64}$/);
      assert.equal(rel.fileSize, formatFileSize(asset.size));
    }
    assert.equal(BINARY_RELEASES[0].fileName, tauriFileName('nsis', RELEASE_VERSION));
    assert.equal(CHECKSUMS_URL, `${base}SHA256SUMS.txt`);
    assert.equal(formatFileSize(20813215), '19.8 MB');
  });

  await t.test('hides the Pricing section and every link to it while everything is free', async () => {
    assert.equal(SHOW_PRICING, false);
    for (const file of ['src/App.tsx', 'src/components/Header.tsx', 'src/components/Footer.tsx']) {
      const src = await fs.readFile(path.join(PORTAL_ROOT, file), 'utf8');
      for (const line of src.split(/\r?\n/).filter((l) => l.includes('#pricing') || l.includes('<PricingSection'))) {
        // Every remaining reference sits behind the switch (same line or the line above).
        const at = src.indexOf(line);
        assert.ok(src.slice(Math.max(0, at - 120), at + line.length).includes('SHOW_PRICING'), `${file}: ${line.trim()}`);
      }
    }
  });

  await t.test('states the web app limits, and claims bundled FFmpeg only once that release is published', () => {
    assert.deepEqual(WEB_APP_LIMITS, { maxFileSize: '512 MB', maxVideo: '720p', maxFiles: 20 });
    const size = COMPARISON_DATA.find((c) => c.feature === 'Maximum Single File Size');
    assert.equal(size?.webPwa, '512 MB per file, 20 files at a time');
    assert.ok(COMPARISON_DATA.some((c) => c.feature === 'Video Output Resolution' && String(c.webPwa).includes('720p')));

    assert.equal(versionAtLeast('3.8.0', '3.9.0'), false);
    assert.equal(versionAtLeast('3.9.0', '3.9.0'), true);
    assert.equal(versionAtLeast('3.10.0', '3.9.0'), true);
    assert.equal(versionAtLeast('4.0', '3.9.0'), true);
    assert.equal(DESKTOP_BUNDLES_FFMPEG, versionAtLeast(RELEASE_VERSION, '3.9.0'));

    const copy = JSON.stringify({ VALUE_PILLARS, COMPARISON_DATA, PRICING_PLANS });
    assert.equal(copy.includes('FFmpeg included'), DESKTOP_BUNDLES_FFMPEG);
    assert.equal(copy.includes('~2 GB'), false, 'the old web size claim is gone');
  });

  await t.test('detectUserOS defaults cleanly without browser window', () => {
    const os = detectUserOS();
    assert.equal(os.platform, 'windows');
    assert.equal(os.releaseId, 'win-exe');
    assert.ok(BINARY_RELEASES.some((r) => r.id === os.releaseId));
  });

  await t.test('contains zero external Google Fonts, raw GitHub fetches, or stale ₹99/CLI claims', async () => {
    const html = await fs.readFile(path.join(PORTAL_ROOT, 'index.html'), 'utf8');
    assert.equal(html.includes('fonts.googleapis.com'), false);
    assert.equal(html.includes('fonts.gstatic.com'), false);

    const hookSrc = await fs.readFile(path.join(PORTAL_ROOT, 'src/hooks/useAppVersion.ts'), 'utf8');
    assert.equal(hookSrc.includes('raw.githubusercontent.com'), false);

    const releasesSrc = await fs.readFile(path.join(PORTAL_ROOT, 'src/data/releases.ts'), 'utf8');
    assert.equal(releasesSrc.includes('is-a.dev'), false);
    assert.equal(releasesSrc.includes('zeroegress convert'), false);
    const licenseModalSrc = await fs.readFile(path.join(__dirname, '../src/components/LicenseModal.tsx'), 'utf8');
    assert.equal(licenseModalSrc.includes('zeroegress activate'), false);
    assert.equal(releasesSrc.includes('₹99'), false);
  });

  await t.test('describes shipped features only, without unmeasured benchmarks', () => {
    assert.ok(VALUE_PILLARS.some((p) => p.id === 'watch-folders'));
    assert.ok(VALUE_PILLARS.some((p) => p.id === 'all-in-one'));
    assert.ok(VALUE_PILLARS.some((p) => p.id === 'receipts'));
    assert.ok(COMPARISON_DATA.some((c) => c.category === 'Tools'));
    const copy = JSON.stringify({ VALUE_PILLARS, COMPARISON_DATA, PRICING_PLANS });
    for (const claim of ['18x', '10,000 files', 'Unlimited', 'AVX-512', 'Instant Convert']) {
      assert.equal(copy.includes(claim), false, `unverified claim: ${claim}`);
    }
    assert.ok(copy.includes('Content-Security-Policy'));
  });
});
