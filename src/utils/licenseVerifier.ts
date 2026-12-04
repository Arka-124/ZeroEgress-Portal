/**
 * ZeroEgress Portal — Offline RFC 8032 Ed25519 License Verifier
 * Matches ZeroEgress app verification logic using ONLY the public key.
 */

export const ROOT_PUBLIC_KEY_HEX =
  '077aa4b7fc3a0e4eee848f5a74f885545ab50b96fe8c97bf8f92a90edcdac624';

/**
 * Pre-signed valid Pro Developer perpetual license key (signed by ZeroEgress Root Authority).
 * Accepted by both this portal validator and the ZeroEgress app.
 */
export const SAMPLE_PRO_KEY =
  'ZE-PRO.eyJpZCI6ImxpY196ZXJvZWdyZXNzX3Byb19kZXZlbG9wZXIiLCJsaWNlbnNlZSI6IlNlY3VyaXR5IFJlc2VhcmNoIFRlYW0iLCJvcmdhbml6YXRpb24iOiJaZXJvRWdyZXNzIFJlc2VhcmNoIiwidGllciI6InBybyIsImlzc3VlZEF0IjoiMjAyNi0xMC0xMFQwMDowMDowMFoiLCJleHBpcmVzQXQiOm51bGwsImVudGl0bGVtZW50cyI6WyJ2ZWN0b3JfcGRmX3JlZGFjdGlvbiIsIm9uX2RldmljZV9vY3IiLCJhdXRvbWF0ZWRfd2F0Y2hfZm9sZGVycyJdLCJhaXJHYXBwZWRWZXJpZmllZCI6dHJ1ZX0.ehHj7Qt-jXhciiSCCL1viE__qKEf8fbrR7hdt0JHt-4cdhJsX7wN3NOvZaTiRrSmKaxvx7l7cje4CTBFKM07Cg';

export interface PortalLicensePayload {
  id: string;
  licensee: string;
  organization?: string;
  tier: string;
  issuedAt: string;
  expiresAt: string | null;
  entitlements: string[];
  airGappedVerified: boolean;
}

export interface PortalLicenseVerificationResult {
  valid: boolean;
  status: 'valid' | 'expired' | 'invalid_signature' | 'malformed';
  message: string;
  payload?: PortalLicensePayload;
}

function hexToBytes(hex: string): Uint8Array {
  const cleanHex = hex.replace(/[^0-9a-fA-F]/g, '');
  const bytes = new Uint8Array(cleanHex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(cleanHex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

function base64UrlDecode(input: string): Uint8Array {
  let base64 = input.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Verifies a `ZE-PRO.<base64url(payload)>.<base64url(signature)>` key
 * using WebCrypto RFC 8032 Ed25519 against the embedded root public key.
 */
export async function verifyPortalLicenseKey(
  rawKey: string
): Promise<PortalLicenseVerificationResult> {
  const trimmed = rawKey.trim();
  if (!trimmed) {
    return {
      valid: false,
      status: 'malformed',
      message: 'Please enter a license key in ZE-PRO.<payload>.<signature> format.',
    };
  }

  const parts = trimmed.split('.');
  if (parts.length !== 3 || parts[0] !== 'ZE-PRO' || !parts[1] || !parts[2]) {
    return {
      valid: false,
      status: 'malformed',
      message: 'Invalid key format. Expected ZE-PRO.<payload>.<signature>.',
    };
  }

  let payloadBytes: Uint8Array;
  let signatureBytes: Uint8Array;
  try {
    payloadBytes = base64UrlDecode(parts[1]);
    signatureBytes = base64UrlDecode(parts[2]);
  } catch {
    return {
      valid: false,
      status: 'malformed',
      message: 'Malformed Base64URL encoding in license payload or signature.',
    };
  }

  if (signatureBytes.length !== 64) {
    return {
      valid: false,
      status: 'invalid_signature',
      message: `Invalid Ed25519 signature length (${signatureBytes.length} bytes; expected 64).`,
    };
  }

  const cryptoSubtle = typeof crypto !== 'undefined' ? crypto.subtle : null;
  if (!cryptoSubtle) {
    return {
      valid: false,
      status: 'invalid_signature',
      message: 'WebCrypto Ed25519 verification is unavailable in this browser context.',
    };
  }

  let isSignatureValid = false;
  try {
    const pubKeyBytes = hexToBytes(ROOT_PUBLIC_KEY_HEX);
    const publicKey = await cryptoSubtle.importKey(
      'raw',
      pubKeyBytes as Uint8Array<ArrayBuffer>,
      { name: 'Ed25519' },
      false,
      ['verify']
    );
    isSignatureValid = await cryptoSubtle.verify(
      'Ed25519',
      publicKey,
      signatureBytes as Uint8Array<ArrayBuffer>,
      payloadBytes as Uint8Array<ArrayBuffer>
    );
  } catch {
    return {
      valid: false,
      status: 'invalid_signature',
      message: 'Ed25519 signature verification failed.',
    };
  }

  if (!isSignatureValid) {
    return {
      valid: false,
      status: 'invalid_signature',
      message: 'Invalid Ed25519 cryptographic signature. Key may be forged or tampered with.',
    };
  }

  let payload: PortalLicensePayload;
  try {
    const decoded = new TextDecoder().decode(payloadBytes);
    payload = JSON.parse(decoded) as PortalLicensePayload;
    if (!payload.id || !payload.licensee || !payload.tier || !Array.isArray(payload.entitlements)) {
      return {
        valid: false,
        status: 'malformed',
        message: 'License payload is missing required fields (id, licensee, tier, entitlements).',
      };
    }
  } catch {
    return {
      valid: false,
      status: 'malformed',
      message: 'Failed to parse JSON payload inside license key.',
    };
  }

  if (payload.expiresAt) {
    const expiry = Date.parse(payload.expiresAt);
    if (!Number.isNaN(expiry) && expiry < Date.now()) {
      return {
        valid: false,
        status: 'expired',
        message: `Ed25519 signature is authentic, but license expired on ${payload.expiresAt}.`,
        payload,
      };
    }
  }

  return {
    valid: true,
    status: 'valid',
    message: `Valid Ed25519 Signature · Tier: ${payload.tier.toUpperCase()} · Licensee: ${payload.licensee}`,
    payload,
  };
}
