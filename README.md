<div align="center">

# ZeroEgress Portal

### The download site for [ZeroEgress](https://github.com/Arka-124/ZeroEgress): private PDF & file tools. Your files never leave your device.

[![License: MIT](https://img.shields.io/badge/license-MIT-10b981)](LICENSE)
[![CI](https://github.com/Arka-124/ZeroEgress-Portal/actions/workflows/ci.yml/badge.svg)](https://github.com/Arka-124/ZeroEgress-Portal/actions/workflows/ci.yml)

**[zero-egress-portal.vercel.app](https://zero-egress-portal.vercel.app/)** ·
[Open the web app](https://zero-egress.vercel.app/) ·
[App source](https://github.com/Arka-124/ZeroEgress)

<img src="docs/screenshots/portal-home.png" width="900" alt="The ZeroEgress website: Private PDF and file tools. Your files never leave your device." />

</div>

---

ZeroEgress does the work of iLovePDF and CloudConvert (merge, compress, convert, sign, OCR, 114 file formats) on
your own computer. Everyday tools run in the browser; OCR, verified redaction, Compare, Workflows and unlimited file
sizes come in the free desktop app for Windows, macOS and Linux. This repo is the website that explains the
difference and hands out the installers.

| How it compares | Downloads and checksums |
|---|---|
| <img src="docs/screenshots/portal-compare.png" alt="Comparison of ZeroEgress with cloud converters" /> | <img src="docs/screenshots/portal-downloads.png" alt="Installers for every platform with file size and SHA-256" /> |

## What the site does

- **Detects your system** (Windows, macOS on Apple silicon or Intel, Linux) and offers the matching installer.
- **Lists every installer of the latest release** with its file name, size and SHA-256, plus ready-to-paste
  `Get-FileHash` and `shasum` commands, and says plainly that the installers are not code-signed yet and how to get
  past SmartScreen and Gatekeeper.
- **Makes no outbound requests of its own.** Fonts are self-hosted (`@fontsource`), there are no analytics, and the
  release data is bundled at build time rather than fetched from GitHub when you visit.

## After publishing a desktop release

```bash
npm run sync-release   # rewrites src/data/publishedRelease.ts from the latest GitHub release and its SHA256SUMS.txt
```

Commit the result. The site never calls GitHub at runtime; this script runs only on a developer machine.

## Develop

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # Node's test runner
npm run lint    # Oxlint
npm run build
```

Built with [Vite](https://vite.dev/), [React 19](https://react.dev/), TypeScript and
[Tailwind CSS v4](https://tailwindcss.com/).

## License

[MIT](LICENSE) © Arka Datta
