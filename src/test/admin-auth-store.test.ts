import { existsSync, rmSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  changeClaimedAdminPassword,
  claimInitialAdminPassword,
  getAdminAuthStatus,
  loginWithAdminPassword,
  verifyAdminSessionToken,
} from "@/lib/admin-auth-store";

const DATA_DIR = path.resolve(process.cwd(), ".data");
const CREDENTIAL_FILE = path.resolve(DATA_DIR, "admin-auth.json");

function resetAuthTestState() {
  delete process.env.ADMIN_PASSCODE;
  delete globalThis.__portfolioAdminClaimedCredential;
  delete globalThis.__portfolioAdminSessionSecret;
  if (existsSync(CREDENTIAL_FILE)) {
    rmSync(CREDENTIAL_FILE, { force: true });
  }
}

describe("admin-auth-store", () => {
  beforeEach(() => {
    resetAuthTestState();
  });

  afterEach(() => {
    resetAuthTestState();
  });

  it("starts unclaimed when ADMIN_PASSCODE is unset and no credential exists", () => {
    const status = getAdminAuthStatus();
    expect(status.needsSetup).toBe(true);
    expect(status.isConfigured).toBe(false);
    expect(status.authMode).toBe("unclaimed");
  });

  it("claims an initial password once, signs in with scrypt verification, and blocks double-claim", () => {
    const claimRes = claimInitialAdminPassword("strongPass123!", "strongPass123!");
    expect(claimRes.success).toBe(true);
    expect(claimRes.token).toBeTruthy();
    expect(claimRes.status.authMode).toBe("claimed");
    expect(claimRes.status.canChangePassword).toBe(true);

    expect(verifyAdminSessionToken(claimRes.token)).toBe(true);
    expect(verifyAdminSessionToken(`${claimRes.token}tampered`)).toBe(false);

    const secondClaim = claimInitialAdminPassword("otherPass123!", "otherPass123!");
    expect(secondClaim.success).toBe(false);

    const badLogin = loginWithAdminPassword("wrongPass");
    expect(badLogin.success).toBe(false);
    expect(badLogin.token).toBeUndefined();

    const goodLogin = loginWithAdminPassword("strongPass123!");
    expect(goodLogin.success).toBe(true);
    expect(verifyAdminSessionToken(goodLogin.token)).toBe(true);
  });

  it("changes a claimed password when given a valid session token and current password", () => {
    const claimRes = claimInitialAdminPassword("initialPass99", "initialPass99");
    expect(claimRes.success).toBe(true);
    const token = claimRes.token!;

    const wrongCurrent = changeClaimedAdminPassword(
      token,
      "wrongCurrent",
      "updatedPass88",
      "updatedPass88",
    );
    expect(wrongCurrent.success).toBe(false);

    const changed = changeClaimedAdminPassword(
      token,
      "initialPass99",
      "updatedPass88",
      "updatedPass88",
    );
    expect(changed.success).toBe(true);
    expect(changed.token).toBeTruthy();

    expect(loginWithAdminPassword("initialPass99").success).toBe(false);
    expect(loginWithAdminPassword("updatedPass88").success).toBe(true);
  });

  it("prefers ADMIN_PASSCODE environment variable override when set", () => {
    process.env.ADMIN_PASSCODE = "envSecretPass42";
    const status = getAdminAuthStatus();
    expect(status.needsSetup).toBe(false);
    expect(status.authMode).toBe("env");
    expect(status.canChangePassword).toBe(false);

    expect(loginWithAdminPassword("wrong").success).toBe(false);
    const ok = loginWithAdminPassword("envSecretPass42");
    expect(ok.success).toBe(true);
    expect(verifyAdminSessionToken(ok.token)).toBe(true);
  });
});
