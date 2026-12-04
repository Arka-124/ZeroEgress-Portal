# ZeroEgress Portal

> **Air-Gapped File Utilities. Running Locally on Your Machine.**  
> Convert, merge, sanitize, and process gigabyte files with zero server uploads and zero subscriptions.

Official marketing and fast binary download portal for **ZeroEgress** desktop and mobile native distributions.

🌐 **Live Web App**: [https://zeroegress.is-a.dev/](https://zeroegress.is-a.dev/)

---

## ⚡ Core Philosophy & Architecture

- **Clean, Utilitarian Developer Design**: High-contrast dark mode (`#09090b`), zinc borders, and Geist typography inspired by Linear, Raycast, and Cursor.
- **Dynamic OS Detection**: Automatically identifies user OS (Windows, macOS, Linux) and links to official GitHub Releases.
- **Zero Outbound Telemetry**: Static portal with zero external version fetches, zero analytics SDKs, and zero cloud retention.
- **Release & Checksums Matrix**: Searchable distribution catalog with PowerShell/`shasum`/`sha256sum` verification commands against release `SHA256SUMS.txt`.
- **Offline Ed25519 License Validator**: Verifies `ZE-PRO.<payload>.<signature>` keys client-side using WebCrypto RFC 8032 Ed25519 against the ZeroEgress root public key (checkout tab is a UI preview only; no private signing key is shipped).

---

## 🛠 Tech Stack

- **Framework**: [Vite](https://vite.dev/) + [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Linter**: [Oxlint](https://oxc.rs/)

---

## 🚀 Getting Started

### Prerequisites

- Node.js `v20+` or `v24+`
- npm `v10+`

### Installation

```bash
# Clone the repository
git clone https://github.com/Arka-124/ZeroEgress-Portal.git
cd ZeroEgress-Portal

# Install dependencies
npm install

# Start development server
npm run dev
```

### Production Build

```bash
# Typecheck and build optimized bundle
npm run build

# Preview production build locally
npm run preview
```

### Linting

```bash
npm run lint
```

---

## 📦 Supported Distribution Targets

| Platform | Architecture | Package Format | Approximate Size |
| :--- | :--- | :--- | :--- |
| **Windows** | x86_64 | `.exe` (Setup) & `.msi` (Enterprise) | ~14.2 MB |
| **macOS** | Apple Silicon (M1–M4) | `.dmg` | ~13.6 MB |
| **macOS** | Intel x86_64 | `.dmg` | ~15.1 MB |
| **Linux** | x86_64 | `.AppImage` (Universal) & `.deb` | ~12.9–16.4 MB |
| **Android** | Universal ARM64/x86 | `.apk` | ~11.8 MB |

---

## 📄 License

Apache 2.0 / Commercial EULA. See portal footer for licensing terms.
