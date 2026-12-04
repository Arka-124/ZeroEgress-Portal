# ZeroEgress Portal

> **Air-Gapped File Utilities. Running Locally on Your Machine.**  
> 100% Free & Open Source Web PWA and Tauri v2 Native Desktop builds with zero server uploads.

Official showcase and release portal for **ZeroEgress** desktop and web distributions.

🌐 **Live Web App**: [https://zeroegress.is-a.dev/](https://zeroegress.is-a.dev/)

---

## ⚡ Core Architecture & Guarantees

- **Zero Outbound Requests**: Self-hosted Geist & Geist Mono fonts (`@fontsource`), bundled release metadata, zero external version fetches, and zero analytics SDKs.
- **Dynamic OS Detection**: Identifies Windows, macOS (Apple Silicon / Intel), and Linux visitors and points to the matching Tauri desktop release target on GitHub Releases.
- **Release & Checksums Guide**: Searchable desktop release matrix with PowerShell (`Get-FileHash`) and Unix (`shasum` / `sha256sum`) verification commands against CI-generated `SHA256SUMS.txt`.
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
