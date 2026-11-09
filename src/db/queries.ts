import { asc, eq } from "drizzle-orm";
import { db } from "./index.ts";
import {
  achievementsTable,
  certificationsTable,
  profileInfo,
  projectsTable,
  servicesTable,
  skillGroupsTable,
  testimonialsTable,
} from "./schema.ts";

export type ProfileRecord = typeof profileInfo.$inferSelect;
export type ProjectRecord = typeof projectsTable.$inferSelect;
export type AchievementRecord = typeof achievementsTable.$inferSelect;
export type SkillGroupRecord = typeof skillGroupsTable.$inferSelect;
export type ServiceRecord = typeof servicesTable.$inferSelect;
export type CertificationRecord = typeof certificationsTable.$inferSelect;
export type TestimonialRecord = typeof testimonialsTable.$inferSelect;

export interface FullPortfolioData {
  profile: ProfileRecord | null;
  projects: ProjectRecord[];
  achievements: AchievementRecord[];
  skillGroups: SkillGroupRecord[];
  services: ServiceRecord[];
  certifications: CertificationRecord[];
  testimonials: TestimonialRecord[];
}

export async function getPortfolioData(): Promise<FullPortfolioData> {
  try {
    const [profileList, projectList, achievementList, skillList, serviceList, certList, testList] =
      await Promise.all([
        db.select().from(profileInfo).limit(1),
        db.select().from(projectsTable).orderBy(asc(projectsTable.displayOrder)),
        db.select().from(achievementsTable).orderBy(asc(achievementsTable.displayOrder)),
        db.select().from(skillGroupsTable).orderBy(asc(skillGroupsTable.displayOrder)),
        db.select().from(servicesTable).orderBy(asc(servicesTable.displayOrder)),
        db.select().from(certificationsTable).orderBy(asc(certificationsTable.displayOrder)),
        db.select().from(testimonialsTable).orderBy(asc(testimonialsTable.displayOrder)),
      ]);

    return {
      profile: profileList[0] ?? null,
      projects: projectList,
      achievements: achievementList,
      skillGroups: skillList,
      services: serviceList,
      certifications: certList,
      testimonials: testList,
    };
  } catch (error) {
    console.error("Database query failed in getPortfolioData:", error);
    throw new Error("Failed to load portfolio details from database.", { cause: error });
  }
}

export async function updateProfile(id: number, data: Partial<typeof profileInfo.$inferInsert>) {
  try {
    const updated = await db
      .update(profileInfo)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(profileInfo.id, id))
      .returning();
    return updated[0];
  } catch (error) {
    console.error("Database query failed in updateProfile:", error);
    throw new Error("Failed to update profile information.", { cause: error });
  }
}

export async function updateProject(id: number, data: Partial<typeof projectsTable.$inferInsert>) {
  try {
    const updated = await db
      .update(projectsTable)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(projectsTable.id, id))
      .returning();
    return updated[0];
  } catch (error) {
    console.error("Database query failed in updateProject:", error);
    throw new Error("Failed to update project card.", { cause: error });
  }
}

export async function createProject(data: typeof projectsTable.$inferInsert) {
  try {
    const inserted = await db.insert(projectsTable).values(data).returning();
    return inserted[0];
  } catch (error) {
    console.error("Database query failed in createProject:", error);
    throw new Error("Failed to create new project card.", { cause: error });
  }
}

export async function deleteProject(id: number) {
  try {
    await db.delete(projectsTable).where(eq(projectsTable.id, id));
    return { success: true };
  } catch (error) {
    console.error("Database query failed in deleteProject:", error);
    throw new Error("Failed to delete project card.", { cause: error });
  }
}

export async function updateAchievement(
  id: number,
  data: Partial<typeof achievementsTable.$inferInsert>,
) {
  try {
    const updated = await db
      .update(achievementsTable)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(achievementsTable.id, id))
      .returning();
    return updated[0];
  } catch (error) {
    console.error("Database query failed in updateAchievement:", error);
    throw new Error("Failed to update achievement card.", { cause: error });
  }
}

export async function updateSkillGroup(
  id: number,
  data: Partial<typeof skillGroupsTable.$inferInsert>,
) {
  try {
    const updated = await db
      .update(skillGroupsTable)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(skillGroupsTable.id, id))
      .returning();
    return updated[0];
  } catch (error) {
    console.error("Database query failed in updateSkillGroup:", error);
    throw new Error("Failed to update skills group.", { cause: error });
  }
}

export async function updateService(id: number, data: Partial<typeof servicesTable.$inferInsert>) {
  try {
    const updated = await db
      .update(servicesTable)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(servicesTable.id, id))
      .returning();
    return updated[0];
  } catch (error) {
    console.error("Database query failed in updateService:", error);
    throw new Error("Failed to update service card.", { cause: error });
  }
}

export async function updateCertification(
  id: number,
  data: Partial<typeof certificationsTable.$inferInsert>,
) {
  try {
    const updated = await db
      .update(certificationsTable)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(certificationsTable.id, id))
      .returning();
    return updated[0];
  } catch (error) {
    console.error("Database query failed in updateCertification:", error);
    throw new Error("Failed to update certification.", { cause: error });
  }
}

export async function updateTestimonial(
  id: number,
  data: Partial<typeof testimonialsTable.$inferInsert>,
) {
  try {
    const updated = await db
      .update(testimonialsTable)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(testimonialsTable.id, id))
      .returning();
    return updated[0];
  } catch (error) {
    console.error("Database query failed in updateTestimonial:", error);
    throw new Error("Failed to update testimonial.", { cause: error });
  }
}
