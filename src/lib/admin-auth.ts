import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type { AdminAuthMode, AdminAuthStatus } from "./admin-auth-store";

export const getAdminAuthStatusFn = createServerFn({ method: "GET" }).handler(async () => {
  const { getAdminAuthStatus } = await import("./admin-auth-store");
  return getAdminAuthStatus();
});

const claimSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters."),
  confirmPassword: z.string().min(8, "Confirm password must be at least 8 characters."),
});

export const claimAdminPasswordFn = createServerFn({ method: "POST" })
  .inputValidator((data: z.infer<typeof claimSchema>) => claimSchema.parse(data))
  .handler(async ({ data }) => {
    const { claimInitialAdminPassword } = await import("./admin-auth-store");
    return claimInitialAdminPassword(data.password, data.confirmPassword);
  });

const loginSchema = z.object({
  password: z.string().min(1, "Password is required."),
});

export const loginAdminPasswordFn = createServerFn({ method: "POST" })
  .inputValidator((data: z.infer<typeof loginSchema>) => loginSchema.parse(data))
  .handler(async ({ data }) => {
    const { loginWithAdminPassword } = await import("./admin-auth-store");
    return loginWithAdminPassword(data.password);
  });

const verifyTokenSchema = z.object({
  token: z.string(),
});

export const verifyAdminSessionFn = createServerFn({ method: "POST" })
  .inputValidator((data: z.infer<typeof verifyTokenSchema>) => verifyTokenSchema.parse(data))
  .handler(async ({ data }) => {
    const { verifyAdminSessionToken, getAdminAuthStatus } = await import("./admin-auth-store");
    return {
      valid: verifyAdminSessionToken(data.token),
      status: getAdminAuthStatus(),
    };
  });

const changePasswordSchema = z.object({
  token: z.string().min(1),
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, "New password must be at least 8 characters."),
  confirmPassword: z.string().min(8),
});

export const changeAdminPasswordFn = createServerFn({ method: "POST" })
  .inputValidator((data: z.infer<typeof changePasswordSchema>) => changePasswordSchema.parse(data))
  .handler(async ({ data }) => {
    const { changeClaimedAdminPassword } = await import("./admin-auth-store");
    return changeClaimedAdminPassword(
      data.token,
      data.currentPassword,
      data.newPassword,
      data.confirmPassword,
    );
  });
