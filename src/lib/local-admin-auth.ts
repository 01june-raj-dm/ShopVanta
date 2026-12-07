export const LOCAL_ADMIN_COOKIE_NAME = "sv_local_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const PBKDF2_ITERATIONS = 100_000;

const encoder = new TextEncoder();

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function fromHex(hex: string): Uint8Array | null {
  if (!hex || hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) {
    return null;
  }
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function getLocalAdminConfig() {
  const email = process.env.LOCAL_ADMIN_EMAIL?.trim().toLowerCase() || "";
  const passwordHash = process.env.LOCAL_ADMIN_PASSWORD_HASH?.trim() || "";
  const sessionSecret = process.env.LOCAL_ADMIN_SESSION_SECRET?.trim() || "";
  return { email, passwordHash, sessionSecret };
}

export function isLocalAdminConfigured(): boolean {
  const { email, passwordHash, sessionSecret } = getLocalAdminConfig();
  return Boolean(email && passwordHash.includes(":") && sessionSecret.length >= 16);
}

async function derivePbkdf2Hex(password: string, saltHex: string): Promise<string | null> {
  const saltBytes = fromHex(saltHex);
  if (!saltBytes) return null;

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const derived = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBytes as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );

  return toHex(new Uint8Array(derived));
}

export async function verifyLocalAdminCredentials(
  emailInput: string,
  passwordInput: string
): Promise<boolean> {
  if (!isLocalAdminConfigured()) return false;

  const { email, passwordHash } = getLocalAdminConfig();
  if (emailInput.trim().toLowerCase() !== email) {
    return false;
  }

  const [saltHex, expectedHashHex] = passwordHash.split(":");
  if (!saltHex || !expectedHashHex) return false;

  const derivedHex = await derivePbkdf2Hex(passwordInput, saltHex);
  if (!derivedHex) return false;

  const derivedBytes = fromHex(derivedHex);
  const expectedBytes = fromHex(expectedHashHex);
  if (!derivedBytes || !expectedBytes) return false;

  return timingSafeEqualBytes(derivedBytes, expectedBytes);
}

async function importHmacKey(secret: string, usage: KeyUsage[]) {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    usage
  );
}

export async function createLocalAdminSessionToken(email: string): Promise<string> {
  const { sessionSecret } = getLocalAdminConfig();
  if (!sessionSecret) {
    throw new Error("LOCAL_ADMIN_SESSION_SECRET is not configured.");
  }

  const payload = JSON.stringify({
    email: email.trim().toLowerCase(),
    role: "admin",
    exp: Date.now() + SESSION_TTL_MS,
  });
  const payloadHex = toHex(encoder.encode(payload));
  const key = await importHmacKey(sessionSecret, ["sign"]);
  const sigBuffer = await crypto.subtle.sign("HMAC", key, encoder.encode(payloadHex));
  const sigHex = toHex(new Uint8Array(sigBuffer));

  return `${payloadHex}.${sigHex}`;
}

export async function verifyLocalAdminSessionToken(
  token: string | undefined
): Promise<{ valid: true; email: string } | { valid: false }> {
  if (!token || !isLocalAdminConfigured()) {
    return { valid: false };
  }

  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false };

  const [payloadHex, sigHex] = parts;
  const sigBytes = fromHex(sigHex);
  const payloadBytes = fromHex(payloadHex);
  if (!sigBytes || !payloadBytes) return { valid: false };

  const { email, sessionSecret } = getLocalAdminConfig();
  const key = await importHmacKey(sessionSecret, ["verify"]);
  const isSignatureValid = await crypto.subtle.verify(
    "HMAC",
    key,
    sigBytes as BufferSource,
    encoder.encode(payloadHex)
  );
  if (!isSignatureValid) return { valid: false };

  try {
    const parsed = JSON.parse(new TextDecoder().decode(payloadBytes)) as {
      email?: string;
      role?: string;
      exp?: number;
    };
    if (
      parsed.role !== "admin" ||
      !parsed.email ||
      parsed.email.toLowerCase() !== email ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= Date.now()
    ) {
      return { valid: false };
    }
    return { valid: true, email: parsed.email };
  } catch {
    return { valid: false };
  }
}
