import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

export type AdminAuthMode = "env" | "claimed" | "unclaimed";

export interface AdminAuthStatus {
  isConfigured: boolean;
  needsSetup: boolean;
  authMode: AdminAuthMode;
  canChangePassword: boolean;
}

interface StoredClaimedCredential {
  salt: string;
  hash: string;
  updatedAt: string;
}

interface SessionPayload {
  role: "admin";
  iat: number;
  exp: number;
  nonce: string;
}

declare global {
  var __portfolioAdminSessionSecret: string | undefined;
  var __portfolioAdminClaimedCredential: StoredClaimedCredential | undefined;
}

const DATA_DIR = path.resolve(process.cwd(), ".data");
const CREDENTIAL_FILE = path.resolve(DATA_DIR, "admin-auth.json");
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret) return envSecret;

  if (!globalThis.__portfolioAdminSessionSecret) {
    globalThis.__portfolioAdminSessionSecret = randomBytes(32).toString("hex");
  }
  return globalThis.__portfolioAdminSessionSecret;
}

function getEnvPasscode(): string {
  return process.env.ADMIN_PASSCODE?.trim() || "";
}

function readClaimedCredential(): StoredClaimedCredential | null {
  if (globalThis.__portfolioAdminClaimedCredential) {
    return globalThis.__portfolioAdminClaimedCredential;
  }

  try {
    if (existsSync(CREDENTIAL_FILE)) {
      const raw = readFileSync(CREDENTIAL_FILE, "utf8");
      const parsed = JSON.parse(raw) as Partial<StoredClaimedCredential>;
      if (parsed && typeof parsed.salt === "string" && typeof parsed.hash === "string") {
        const record: StoredClaimedCredential = {
          salt: parsed.salt,
          hash: parsed.hash,
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
        globalThis.__portfolioAdminClaimedCredential = record;
        return record;
      }
    }
  } catch (error) {
    console.warn("Could not read claimed admin credential store:", error);
  }

  return null;
}

function writeClaimedCredential(record: StoredClaimedCredential): void {
  globalThis.__portfolioAdminClaimedCredential = record;

  try {
    if (!existsSync(DATA_DIR)) {
      mkdirSync(DATA_DIR, { recursive: true });
    }
    const resolvedTarget = path.resolve(CREDENTIAL_FILE);
    if (!resolvedTarget.startsWith(DATA_DIR + path.sep)) {
      throw new Error("Invalid credential store path");
    }
    writeFileSync(resolvedTarget, JSON.stringify(record, null, 2), { mode: 0o600 });
  } catch (error) {
    console.warn("Could not persist claimed admin credential to disk:", error);
  }
}

function hashPasswordWithSalt(password: string): StoredClaimedCredential {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return {
    salt,
    hash: derived,
    updatedAt: new Date().toISOString(),
  };
}

function verifyPasswordAgainstRecord(password: string, record: StoredClaimedCredential): boolean {
  try {
    const expectedBuf = Buffer.from(record.hash, "hex");
    const actualBuf = scryptSync(password, record.salt, 64);
    if (expectedBuf.length !== actualBuf.length) return false;
    return timingSafeEqual(expectedBuf, actualBuf);
  } catch {
    return false;
  }
}

function verifyEnvPasscode(candidate: string, envPasscode: string): boolean {
  const candidateDigest = createHash("sha256").update(candidate).digest();
  const expectedDigest = createHash("sha256").update(envPasscode).digest();
  return timingSafeEqual(candidateDigest, expectedDigest);
}

export function getAdminAuthStatus(): AdminAuthStatus {
  const envPass = getEnvPasscode();
  if (envPass) {
    return {
      isConfigured: true,
      needsSetup: false,
      authMode: "env",
      canChangePassword: false,
    };
  }

  const claimed = readClaimedCredential();
  if (claimed) {
    return {
      isConfigured: true,
      needsSetup: false,
      authMode: "claimed",
      canChangePassword: true,
    };
  }

  return {
    isConfigured: false,
    needsSetup: true,
    authMode: "unclaimed",
    canChangePassword: false,
  };
}

export function issueAdminSessionToken(): string {
  const now = Date.now();
  const payload: SessionPayload = {
    role: "admin",
    iat: now,
    exp: now + SESSION_TTL_MS,
    nonce: randomBytes(8).toString("hex"),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = createHmac("sha256", getSessionSecret()).update(payloadB64).digest("base64url");
  return `${payloadB64}.${signature}`;
}

export function verifyAdminSessionToken(token: string | null | undefined): boolean {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;

  try {
    const expectedSig = createHmac("sha256", getSessionSecret())
      .update(payloadB64)
      .digest("base64url");
    const actualBuf = Buffer.from(sigB64, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (actualBuf.length !== expectedBuf.length || !timingSafeEqual(actualBuf, expectedBuf)) {
      return false;
    }

    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8"),
    ) as Partial<SessionPayload>;

    if (parsed.role !== "admin" || typeof parsed.exp !== "number") {
      return false;
    }
    return parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function claimInitialAdminPassword(
  password: string,
  confirmPassword: string,
): { success: boolean; token?: string; error?: string; status: AdminAuthStatus } {
  const status = getAdminAuthStatus();
  if (!status.needsSetup) {
    return {
      success: false,
      error: "Admin password is already configured. Please sign in with your password.",
      status,
    };
  }

  if (password.length < 8) {
    return {
      success: false,
      error: "Password must be at least 8 characters long.",
      status,
    };
  }

  if (password !== confirmPassword) {
    return {
      success: false,
      error: "Passwords do not match.",
      status,
    };
  }

  const record = hashPasswordWithSalt(password);
  writeClaimedCredential(record);

  return {
    success: true,
    token: issueAdminSessionToken(),
    status: getAdminAuthStatus(),
  };
}

export function loginWithAdminPassword(password: string): {
  success: boolean;
  token?: string;
  error?: string;
  status: AdminAuthStatus;
} {
  const status = getAdminAuthStatus();
  if (status.needsSetup) {
    return {
      success: false,
      error: "No admin password is set yet. Please create your password first.",
      status,
    };
  }

  const envPass = getEnvPasscode();
  if (envPass) {
    if (verifyEnvPasscode(password, envPass)) {
      return {
        success: true,
        token: issueAdminSessionToken(),
        status,
      };
    }
    return {
      success: false,
      error: "Incorrect admin password.",
      status,
    };
  }

  const claimed = readClaimedCredential();
  if (claimed && verifyPasswordAgainstRecord(password, claimed)) {
    return {
      success: true,
      token: issueAdminSessionToken(),
      status,
    };
  }

  return {
    success: false,
    error: "Incorrect admin password.",
    status,
  };
}

export function changeClaimedAdminPassword(
  token: string,
  currentPassword: string,
  newPassword: string,
  confirmPassword: string,
): { success: boolean; token?: string; error?: string; status: AdminAuthStatus } {
  const status = getAdminAuthStatus();
  if (!verifyAdminSessionToken(token)) {
    return {
      success: false,
      error: "Admin session expired. Please sign in again.",
      status,
    };
  }

  if (status.authMode === "env") {
    return {
      success: false,
      error: "Password is managed via the ADMIN_PASSCODE environment variable.",
      status,
    };
  }

  const claimed = readClaimedCredential();
  if (!claimed || !verifyPasswordAgainstRecord(currentPassword, claimed)) {
    return {
      success: false,
      error: "Current password is incorrect.",
      status,
    };
  }

  if (newPassword.length < 8) {
    return {
      success: false,
      error: "New password must be at least 8 characters long.",
      status,
    };
  }

  if (newPassword !== confirmPassword) {
    return {
      success: false,
      error: "New passwords do not match.",
      status,
    };
  }

  const updated = hashPasswordWithSalt(newPassword);
  writeClaimedCredential(updated);

  return {
    success: true,
    token: issueAdminSessionToken(),
    status: getAdminAuthStatus(),
  };
}
