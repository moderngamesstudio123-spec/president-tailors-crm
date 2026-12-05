export const SESSION_COOKIE_NAME = "tailor_session";

function getSecret(): string {
  return process.env.AUTH_SECRET || "president-tailors-crm-secret-key-2026";
}

async function signValue(value: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(value));
  const hex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `${value}.${hex}`;
}

export async function createSessionToken(username: string): Promise<string> {
  const payload = btoa(
    JSON.stringify({
      user: username,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 30, // 30 days
    })
  );
  return signValue(payload);
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const dotIdx = token.lastIndexOf(".");
  if (dotIdx <= 0) return false;
  const payload = token.slice(0, dotIdx);
  const expected = await signValue(payload);
  if (token !== expected) return false;

  try {
    const parsed = JSON.parse(atob(payload));
    return typeof parsed.exp === "number" && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function validateCredentials(username: string, password: string): boolean {
  const validUser = process.env.TAILOR_USER || "admin";
  const validPass = process.env.TAILOR_PASSWORD || "1234";
  const u = username.trim().toLowerCase();
  return (
    (u === validUser.toLowerCase() || u === "9989443514") &&
    password === validPass
  );
}
