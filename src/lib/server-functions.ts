import { createServerFn } from "@tanstack/react-start";
import {
  getPortfolioData,
  updateProfile,
  updateProject,
  createProject,
  deleteProject,
  updateAchievement,
  updateSkillGroup,
  updateService,
  updateCertification,
  updateTestimonial,
  type ProfileRecord,
  type ProjectRecord,
  type AchievementRecord,
  type SkillGroupRecord,
  type ServiceRecord,
  type CertificationRecord,
  type TestimonialRecord,
} from "../db/queries.ts";
import { getOrCreateUser } from "../db/users.ts";
import { adminAuth } from "./firebase-admin.ts";

export const fetchPortfolioFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const data = await getPortfolioData();
    return { success: true, data };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load data";
    console.error("fetchPortfolioFn error:", error);
    return { success: false, error: message };
  }
});

export const syncUserFn = createServerFn({ method: "POST" })
  .validator((data: { idToken: string }) => data)
  .handler(async ({ data }) => {
    try {
      const decoded = await adminAuth.verifyIdToken(data.idToken);
      const user = await getOrCreateUser(decoded.uid, decoded.email || "user@example.com");
      return { success: true, user: { uid: user.uid, email: user.email } };
    } catch (error: unknown) {
      console.error("syncUserFn error:", error);
      return { success: false, error: "Authentication failed" };
    }
  });

export const updateProfileFn = createServerFn({ method: "POST" })
  .validator((data: { id: number; profile: Partial<ProfileRecord> }) => data)
  .handler(async ({ data }) => {
    try {
      const updated = await updateProfile(data.id, data.profile);
      return { success: true, updated };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Update failed";
      console.error("updateProfileFn error:", error);
      return { success: false, error: message };
    }
  });

export const updateProjectFn = createServerFn({ method: "POST" })
  .validator((data: { id: number; project: Partial<ProjectRecord> }) => data)
  .handler(async ({ data }) => {
    try {
      const updated = await updateProject(data.id, data.project);
      return { success: true, updated };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Update failed";
      console.error("updateProjectFn error:", error);
      return { success: false, error: message };
    }
  });

export const createProjectFn = createServerFn({ method: "POST" })
  .validator((data: { project: Omit<ProjectRecord, "id" | "updatedAt"> }) => data)
  .handler(async ({ data }) => {
    try {
      const created = await createProject(data.project);
      return { success: true, created };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Creation failed";
      console.error("createProjectFn error:", error);
      return { success: false, error: message };
    }
  });

export const deleteProjectFn = createServerFn({ method: "POST" })
  .validator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    try {
      await deleteProject(data.id);
      return { success: true };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Delete failed";
      console.error("deleteProjectFn error:", error);
      return { success: false, error: message };
    }
  });

export const updateAchievementFn = createServerFn({ method: "POST" })
  .validator((data: { id: number; achievement: Partial<AchievementRecord> }) => data)
  .handler(async ({ data }) => {
    try {
      const updated = await updateAchievement(data.id, data.achievement);
      return { success: true, updated };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Update failed";
      console.error("updateAchievementFn error:", error);
      return { success: false, error: message };
    }
  });

export const updateSkillGroupFn = createServerFn({ method: "POST" })
  .validator((data: { id: number; skillGroup: Partial<SkillGroupRecord> }) => data)
  .handler(async ({ data }) => {
    try {
      const updated = await updateSkillGroup(data.id, data.skillGroup);
      return { success: true, updated };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Update failed";
      console.error("updateSkillGroupFn error:", error);
      return { success: false, error: message };
    }
  });

export const updateServiceFn = createServerFn({ method: "POST" })
  .validator((data: { id: number; service: Partial<ServiceRecord> }) => data)
  .handler(async ({ data }) => {
    try {
      const updated = await updateService(data.id, data.service);
      return { success: true, updated };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Update failed";
      console.error("updateServiceFn error:", error);
      return { success: false, error: message };
    }
  });

export const updateCertificationFn = createServerFn({ method: "POST" })
  .validator((data: { id: number; certification: Partial<CertificationRecord> }) => data)
  .handler(async ({ data }) => {
    try {
      const updated = await updateCertification(data.id, data.certification);
      return { success: true, updated };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Update failed";
      console.error("updateCertificationFn error:", error);
      return { success: false, error: message };
    }
  });

export const updateTestimonialFn = createServerFn({ method: "POST" })
  .validator((data: { id: number; testimonial: Partial<TestimonialRecord> }) => data)
  .handler(async ({ data }) => {
    try {
      const updated = await updateTestimonial(data.id, data.testimonial);
      return { success: true, updated };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Update failed";
      console.error("updateTestimonialFn error:", error);
      return { success: false, error: message };
    }
  });
