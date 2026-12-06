import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  APP_VERSION,
  BINARY_RELEASES,
  CHECKSUMS_URL,
  COMPARISON_DATA,
  DESKTOP_BUNDLES_FFMPEG,
  RELEASE_VERSION,
  VALUE_PILLARS,
  WEB_APP_LIMITS,
  WEB_APP_URL,
  formatFileSize,
  tauriFileName,
  versionAtLeast,
} from '../src/data/releases.ts';
import { PUBLISHED_RELEASE } from '../src/data/publishedRelease.ts';
import { detectUserOS } from '../src/utils/osDetection.ts';
import { parseHash } from '../src/hooks/useHashRoute.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORTAL_ROOT = path.resolve(__dirname, '..');

test('ZeroEgress Portal — Security, Consistency & Integrity Suite', async (t) => {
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

  await t.test('has no pricing section, demo checkout or license validator', async () => {
    for (const file of ['src/App.tsx', 'src/classified/DossierStrip.tsx', 'src/classified/DossierFooter.tsx']) {
      const src = await fs.readFile(path.join(PORTAL_ROOT, file), 'utf8');
      for (const gone of ['#pricing', 'PricingSection', 'LicenseModal', 'onOpenLicenseModal']) {
        assert.equal(src.includes(gone), false, `${file} still mentions ${gone}`);
      }
    }
    await assert.rejects(fs.access(path.join(PORTAL_ROOT, 'src/components/LicenseModal.tsx')));
    await assert.rejects(fs.access(path.join(PORTAL_ROOT, 'src/components/PricingSection.tsx')));
  });

  await t.test('makes no air-gapped, certification or made-up engine claims, and shares a PNG link preview', async () => {
    const html = await fs.readFile(path.join(PORTAL_ROOT, 'index.html'), 'utf8');
    assert.match(html, /<meta property="og:image" content="https:\/\/[^"]+\.png" \/>/);
    const files = ['index.html', 'src/data/releases.ts', 'src/classified/ClassifiedHome.tsx', 'src/classified/DossierStrip.tsx', 'src/classified/Appendix.tsx', 'src/classified/DossierFooter.tsx', 'src/classified/appendix/PartFeatures.tsx', 'src/classified/appendix/PartCompare.tsx', 'src/classified/appendix/PartDownloads.tsx', 'src/classified/appendix/PartBuild.tsx', 'src/components/DocumentationModal.tsx', 'src/components/LegalModal.tsx'];
    for (const file of files) {
      const src = await fs.readFile(path.join(PORTAL_ROOT, file), 'utf8');
      assert.equal(/air-gapped (file|core|local|&)|true air-gapped|SOC 2|ITAR/i.test(src), false, file);
      // Engines and formats the app does not use or write, and the old simulated pipeline demo.
      assert.equal(/Poppler|Neural OCR|crash dump|libvips|Parquet|SQLite|ProRes|RAM Pinned|Run Pipeline|SIMD/i.test(src), false, file);
    }
    // The hero shows a real screenshot that ships with the site.
    const hero = await fs.readFile(path.join(PORTAL_ROOT, 'src/classified/ClassifiedHome.tsx'), 'utf8');
    const shot = hero.match(/src="\/(screenshots\/[^"]+\.png)"/)?.[1];
    assert.ok(shot, 'hero screenshot');
    await fs.access(path.join(PORTAL_ROOT, 'public', shot));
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

    const copy = JSON.stringify({ VALUE_PILLARS, COMPARISON_DATA });
    assert.equal(copy.includes('FFmpeg included'), DESKTOP_BUNDLES_FFMPEG);
    assert.equal(copy.includes('~2 GB'), false, 'the old web size claim is gone');
  });

  await t.test('routes the appendix by hash and keeps every other hash on the home page', () => {
    assert.deepEqual(parseHash(''), { page: 'home', section: null });
    assert.deepEqual(parseHash('#release'), { page: 'home', section: 'release' });
    assert.deepEqual(parseHash('#/appendix'), { page: 'appendix', section: null });
    assert.deepEqual(parseHash('#/appendix/downloads'), { page: 'appendix', section: 'downloads' });
    assert.deepEqual(parseHash('#/appendixx'), { page: 'home', section: '/appendixx' });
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
    assert.equal(releasesSrc.includes('₹99'), false);
  });

  await t.test('describes shipped features only, without unmeasured benchmarks', () => {
    assert.ok(VALUE_PILLARS.some((p) => p.id === 'watch-folders'));
    assert.ok(VALUE_PILLARS.some((p) => p.id === 'all-in-one'));
    assert.ok(VALUE_PILLARS.some((p) => p.id === 'receipts'));
    assert.ok(COMPARISON_DATA.some((c) => c.category === 'Tools'));
    const copy = JSON.stringify({ VALUE_PILLARS, COMPARISON_DATA });
    for (const claim of ['18x', '10,000 files', 'Unlimited', 'AVX-512', 'Instant Convert']) {
      assert.equal(copy.includes(claim), false, `unverified claim: ${claim}`);
    }
    assert.ok(copy.includes('Content-Security-Policy'));
  });
});
