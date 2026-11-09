import { pgTable, serial, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";

// Users table for Firebase Auth UID mapping
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(),
  email: text("email").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Profile / Bio / Hero information
export const profileInfo = pgTable("profile_info", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  headline: text("headline").notNull(),
  status: text("status").notNull().default("AVAILABLE FOR WORK"),
  heroOverline: text("hero_overline").notNull(),
  heroRole: text("hero_role").notNull(),
  heroTagline: text("hero_tagline").notNull(),
  aboutBio: text("about_bio").notNull(),
  location: text("location").notNull(),
  email: text("email").notNull(),
  githubUrl: text("github_url").default(""),
  linkedinUrl: text("linkedin_url").default(""),
  twitterUrl: text("twitter_url").default(""),
  instagramUrl: text("instagram_url").default(""),
  youtubeUrl: text("youtube_url").default(""),
  yearsExperience: text("years_experience").default("3+"),
  completedProjects: text("completed_projects").default("15+"),
  awardsCount: text("awards_count").default("6+"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Projects card details
export const projectsTable = pgTable("projects", {
  id: serial("id").primaryKey(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  detail: text("detail").notNull(),
  technologies: jsonb("technologies").$type<string[]>().notNull(),
  icon: text("icon").notNull().default("bot"),
  displayOrder: integer("display_order").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Achievements and awards
export const achievementsTable = pgTable("achievements", {
  id: serial("id").primaryKey(),
  code: text("code").notNull(),
  title: text("title").notNull(),
  position: text("position").notNull(),
  participants: text("participants").notNull(),
  description: text("description").notNull(),
  detail: text("detail").notNull(),
  displayOrder: integer("display_order").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Skill groups
export const skillGroupsTable = pgTable("skill_groups", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  icon: text("icon").notNull(),
  skills: jsonb("skills").$type<{ name: string; level: number }[]>().notNull(),
  displayOrder: integer("display_order").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Services
export const servicesTable = pgTable("services", {
  id: serial("id").primaryKey(),
  number: text("number").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  displayOrder: integer("display_order").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Certifications
export const certificationsTable = pgTable("certifications", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  organization: text("organization").notNull(),
  year: text("year").notNull(),
  displayOrder: integer("display_order").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Testimonials
export const testimonialsTable = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  quote: text("quote").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  displayOrder: integer("display_order").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow(),
});
