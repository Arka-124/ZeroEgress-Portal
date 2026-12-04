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
  WEB_APP_URL,
  getBinaryReleases,
} from '../src/data/releases.ts';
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

  await t.test('uses canonical zeroegress.is-a.dev domain and synced version', () => {
    assert.equal(WEB_APP_URL, 'https://zeroegress.is-a.dev/');
    assert.match(APP_VERSION, /^v\d+\.\d+$/);

    const releases = getBinaryReleases(APP_VERSION);
    assert.ok(releases.length >= 4);
    for (const rel of releases) {
      assert.ok(rel.fileName.includes(APP_VERSION));
      assert.notEqual(rel.platform, 'android' as string);
    }
    assert.equal(BINARY_RELEASES.some((r) => (r.platform as string) === 'android'), false);
  });

  await t.test('detectUserOS defaults cleanly without browser window', () => {
    const os = detectUserOS(APP_VERSION);
    assert.equal(os.platform, 'windows');
    assert.ok(os.defaultFileName.includes(APP_VERSION));
  });

  await t.test('contains zero external Google Fonts, raw GitHub fetches, or stale ₹99/CLI claims', async () => {
    const html = await fs.readFile(path.join(PORTAL_ROOT, 'index.html'), 'utf8');
    assert.equal(html.includes('fonts.googleapis.com'), false);
    assert.equal(html.includes('fonts.gstatic.com'), false);

    const hookSrc = await fs.readFile(path.join(PORTAL_ROOT, 'src/hooks/useAppVersion.ts'), 'utf8');
    assert.equal(hookSrc.includes('raw.githubusercontent.com'), false);

    const releasesSrc = await fs.readFile(path.join(PORTAL_ROOT, 'src/data/releases.ts'), 'utf8');
    assert.equal(releasesSrc.includes('zero-egress.vercel.app'), false);
    assert.equal(releasesSrc.includes('zeroegress convert'), false);
    assert.equal(releasesSrc.includes('₹99'), false);
  });
});
