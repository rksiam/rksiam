export interface ProfileInfo {
  name: string;
  overline: string;
  roles: string[];
  tagline: string;
  aboutLead: string;
  aboutParagraph1: string;
  aboutParagraph2: string;
  aboutTags: string[];
  availability: string;
  heroImageUrl: string;
  avatarUrl: string;
  resumeUrl: string;
  contactEmail: string;
  contactLocation: string;
  socialLinks: {
    github: string;
    linkedin: string;
    instagram: string;
    twitter: string;
    youtube: string;
    portfolio: string;
  };
}

export interface GalleryImageItem {
  url: string;
  title?: string;
  description?: string;
}

export type GalleryEntry = string | GalleryImageItem;

export interface ProjectItem {
  id: string;
  name: string;
  category: string;
  description: string;
  detail: string;
  technologies: string[];
  icon: string;
  imageUrl?: string;
  images?: GalleryEntry[];
  liveUrl?: string;
  githubUrl?: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  position: string;
  participants: string;
  description: string;
  detail: string;
  imageUrl?: string;
  images?: GalleryEntry[];
}

export interface SkillEntry {
  name: string;
  level: number;
}

export interface SkillGroupItem {
  id: string;
  title: string;
  icon: string;
  skills: SkillEntry[];
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
  icon: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  organization: string;
  year: string;
  credentialUrl?: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  role: string;
  avatarUrl?: string;
}

export interface PortfolioDataState {
  profile: ProfileInfo;
  projects: ProjectItem[];
  achievements: AchievementItem[];
  skillGroups: SkillGroupItem[];
  services: ServiceItem[];
  certifications: CertificationItem[];
  testimonials: TestimonialItem[];
}
