# ZeroEgress Portal

> **Air-Gapped File Utilities. Running Locally on Your Machine.**  
> 100% Free & Open Source Web PWA and Tauri v2 Native Desktop builds with zero server uploads.

Official showcase and release portal for **ZeroEgress** desktop and web distributions.

🌐 **Live Web App**: [https://zero-egress.vercel.app/](https://zero-egress.vercel.app/)

---

## ⚡ Core Architecture & Guarantees

- **Zero Outbound Requests**: Self-hosted Geist & Geist Mono fonts (`@fontsource`), bundled release metadata, zero external version fetches, and zero analytics SDKs.
- **Dynamic OS Detection**: Identifies Windows, macOS (Apple Silicon / Intel), and Linux visitors and downloads the matching desktop installer directly.
- **Release & Checksums Matrix**: Every installer of the latest published release with its exact file name, size, SHA-256 and a direct download, plus ready-to-paste PowerShell (`Get-FileHash`) and Unix (`shasum` / `sha256sum`) checks. The data comes from `src/data/publishedRelease.ts`.

### After publishing a desktop release

```bash
npm run sync-release   # rewrites src/data/publishedRelease.ts from the latest GitHub release and its SHA256SUMS.txt
```

Commit the result. The portal never calls GitHub at runtime; this script runs only on a developer machine.
- **Offline Ed25519 Compliance Validator**: Verifies `ZE-PRO.<payload>.<signature>` keys client-side using WebCrypto RFC 8032 Ed25519 against the shared ZeroEgress root public key (`src/utils/rootPublicKey.json`).

---

## 🛠 Tech Stack

- **Framework**: [Vite](https://vite.dev/) + [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`)
- **Fonts**: Self-hosted `@fontsource/geist` and `@fontsource/geist-mono`
- **Testing & Linting**: Node native test runner (`npm test`) + [Oxlint](https://oxc.rs/)

---

## 🚀 Getting Started

```bash
npm install
npm test
npm run lint
npm run build
```
