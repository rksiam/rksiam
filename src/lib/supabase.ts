import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  AchievementItem,
  CertificationItem,
  GalleryImageItem,
  PortfolioDataState,
  ProfileInfo,
  ProjectItem,
  ServiceItem,
  SkillGroupItem,
  TestimonialItem,
} from "./types";
import { normalizeGalleryItems } from "./image-utils";

const LOCAL_STORAGE_KEY_URL = "portfolio_supabase_url";
const LOCAL_STORAGE_KEY_KEY = "portfolio_supabase_anon_key";

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConfigured: boolean;
}

export function getSupabaseConfig(): SupabaseConfig {
  const envUrl = (import.meta.env.VITE_SUPABASE_URL as string) || "";
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string) || "";

  const storedUrl =
    typeof window !== "undefined" ? window.localStorage.getItem(LOCAL_STORAGE_KEY_URL) || "" : "";
  const storedKey =
    typeof window !== "undefined" ? window.localStorage.getItem(LOCAL_STORAGE_KEY_KEY) || "" : "";

  const url = storedUrl.trim() || envUrl.trim();
  const anonKey = storedKey.trim() || envKey.trim();

  return {
    url,
    anonKey,
    isConfigured: Boolean(url && anonKey && url.startsWith("http")),
  };
}

export function saveSupabaseConfig(url: string, anonKey: string): void {
  if (typeof window !== "undefined") {
    if (url.trim()) {
      window.localStorage.setItem(LOCAL_STORAGE_KEY_URL, url.trim());
    } else {
      window.localStorage.removeItem(LOCAL_STORAGE_KEY_URL);
    }
    if (anonKey.trim()) {
      window.localStorage.setItem(LOCAL_STORAGE_KEY_KEY, anonKey.trim());
    } else {
      window.localStorage.removeItem(LOCAL_STORAGE_KEY_KEY);
    }
  }
  cachedClient = null;
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  const { url, anonKey, isConfigured } = getSupabaseConfig();
  if (!isConfigured) return null;

  if (cachedClient) return cachedClient;

  try {
    cachedClient = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
    return cachedClient;
  } catch (error) {
    console.error("Failed to initialize Supabase client:", error);
    return null;
  }
}

export async function testSupabaseConnection(): Promise<{
  success: boolean;
  message: string;
}> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      success: false,
      message: "Supabase URL and Anon Key are missing or invalid.",
    };
  }

  try {
    // Attempt to query profile table or check health
    const { error } = await client.from("portfolio_profile").select("id").limit(1);
    if (error) {
      if (error.code === "42P01") {
        return {
          success: true,
          message:
            "Connected to Supabase! Tables need to be created using the SQL setup script below.",
        };
      }
      return {
        success: false,
        message: `Connected with error: ${error.message} (Code: ${error.code})`,
      };
    }
    return {
      success: true,
      message: "Successfully connected to Supabase database!",
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return {
      success: false,
      message: `Connection failed: ${errorMsg}`,
    };
  }
}

// Helper to deserialize gallery images from images column or JSON-serialized image_url
function deserializeItemImages(
  imagesCol: unknown,
  imageUrlCol: string | null | undefined,
): {
  imageUrl?: string;
  images?: GalleryImageItem[];
} {
  let gallery: GalleryImageItem[] = [];
  let primaryUrl: string | undefined = undefined;

  if (imageUrlCol) {
    const trimmed = imageUrlCol.trim();
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          gallery = normalizeGalleryItems(parsed);
          primaryUrl = gallery[0]?.url;
        } else if (parsed && typeof parsed === "object") {
          primaryUrl = parsed.primary || (parsed.gallery && parsed.gallery[0]?.url);
          gallery = normalizeGalleryItems(parsed.gallery || parsed.images);
        }
      } catch {
        primaryUrl = trimmed;
      }
    } else {
      primaryUrl = trimmed;
    }
  }

  if (Array.isArray(imagesCol) && imagesCol.length > 0) {
    const fromCol = normalizeGalleryItems(imagesCol as (string | GalleryImageItem)[]);
    if (fromCol.length > 0) {
      gallery = fromCol;
    }
  }

  if (!primaryUrl && gallery.length > 0) {
    primaryUrl = gallery[0].url;
  }

  return {
    imageUrl: primaryUrl,
    images: gallery.length > 0 ? gallery : undefined,
  };
}

// Helper to serialize gallery items into both images column and JSON string inside image_url
function serializeItemImages(
  images?: (string | GalleryImageItem)[],
  primaryUrl?: string,
): {
  primaryUrl?: string;
  encodedImageUrl: string | null;
  normalizedImages: GalleryImageItem[];
} {
  const normalizedImages = normalizeGalleryItems(images);
  const effectivePrimary =
    primaryUrl || (normalizedImages.length > 0 ? normalizedImages[0].url : undefined);

  // If there are multiple images OR any image has title/description, serialize to JSON
  let encodedImageUrl: string | null = effectivePrimary || null;
  if (normalizedImages.length > 1 || normalizedImages.some((img) => img.title || img.description)) {
    encodedImageUrl = JSON.stringify({
      primary: effectivePrimary,
      gallery: normalizedImages,
    });
  }

  return {
    primaryUrl: effectivePrimary,
    encodedImageUrl,
    normalizedImages,
  };
}

export async function fetchRemotePortfolioData(): Promise<Partial<PortfolioDataState> | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const [
      profileRes,
      projectsRes,
      achievementsRes,
      skillsRes,
      servicesRes,
      certificationsRes,
      testimonialsRes,
    ] = await Promise.all([
      client.from("portfolio_profile").select("*"),
      client.from("portfolio_projects").select("*").order("sort_order", { ascending: true }),
      client.from("portfolio_achievements").select("*").order("sort_order", { ascending: true }),
      client.from("portfolio_skills").select("*").order("sort_order", { ascending: true }),
      client.from("portfolio_services").select("*").order("sort_order", { ascending: true }),
      client.from("portfolio_certifications").select("*").order("sort_order", { ascending: true }),
      client.from("portfolio_testimonials").select("*").order("sort_order", { ascending: true }),
    ]);

    const result: Partial<PortfolioDataState> = {};

    let backupData: Partial<PortfolioDataState> | null = null;
    if (profileRes.data && Array.isArray(profileRes.data)) {
      const mainProfile = profileRes.data.find((p) => p.id === "main");
      if (mainProfile && mainProfile.data) {
        result.profile = mainProfile.data as ProfileInfo;
      }
      const fullPortfolio = profileRes.data.find((p) => p.id === "full_portfolio");
      if (fullPortfolio && fullPortfolio.data) {
        backupData = fullPortfolio.data as Partial<PortfolioDataState>;
      }
    }

    if (projectsRes.data && projectsRes.data.length > 0) {
      result.projects = projectsRes.data.map((p) => {
        const { imageUrl, images } = deserializeItemImages(p.images, p.image_url);
        // Fallback to backup images if table was missing images column
        const backupProj = backupData?.projects?.find((bp) => bp.id === p.id);
        const resolvedImages = images || backupProj?.images;
        return {
          id: p.id,
          name: p.name,
          category: p.category,
          description: p.description,
          detail: p.detail,
          technologies: Array.isArray(p.technologies) ? p.technologies : [],
          icon: p.icon || "bot",
          imageUrl: imageUrl || backupProj?.imageUrl,
          images: resolvedImages,
          liveUrl: p.live_url || undefined,
          githubUrl: p.github_url || undefined,
        };
      });
    } else if (backupData?.projects && backupData.projects.length > 0) {
      result.projects = backupData.projects;
    }

    if (achievementsRes.data && achievementsRes.data.length > 0) {
      result.achievements = achievementsRes.data.map((a) => {
        const { imageUrl, images } = deserializeItemImages(a.images, a.image_url);
        const backupAch = backupData?.achievements?.find((ba) => ba.id === a.id);
        const resolvedImages = images || backupAch?.images;
        return {
          id: a.id,
          title: a.title,
          position: a.position,
          participants: a.participants,
          description: a.description,
          detail: a.detail,
          imageUrl: imageUrl || backupAch?.imageUrl,
          images: resolvedImages,
        };
      });
    } else if (backupData?.achievements && backupData.achievements.length > 0) {
      result.achievements = backupData.achievements;
    }

    if (skillsRes.data && skillsRes.data.length > 0) {
      result.skillGroups = skillsRes.data.map((s) => ({
        id: s.id,
        title: s.title,
        icon: s.icon || "code",
        skills: Array.isArray(s.skills) ? s.skills : [],
      }));
    }

    if (servicesRes.data && servicesRes.data.length > 0) {
      result.services = servicesRes.data.map((s) => ({
        id: s.id,
        number: s.number,
        title: s.title,
        description: s.description,
        icon: s.icon || "layers",
      }));
    }

    if (certificationsRes.data && certificationsRes.data.length > 0) {
      result.certifications = certificationsRes.data.map((c) => ({
        id: c.id,
        title: c.title,
        organization: c.organization,
        year: c.year,
        credentialUrl: c.credential_url || undefined,
      }));
    }

    if (testimonialsRes.data && testimonialsRes.data.length > 0) {
      result.testimonials = testimonialsRes.data.map((t) => ({
        id: t.id,
        quote: t.quote,
        name: t.name,
        role: t.role,
        avatarUrl: t.avatar_url || undefined,
      }));
    }

    return Object.keys(result).length > 0 ? result : null;
  } catch (error) {
    console.error("Error fetching data from Supabase:", error);
    return null;
  }
}

export async function syncAllToSupabase(state: PortfolioDataState): Promise<{
  success: boolean;
  message: string;
}> {
  const client = getSupabaseClient();
  if (!client) {
    return { success: false, message: "Supabase is not configured." };
  }

  try {
    // 1. Profile & Full Backup (guarantees zero data loss across reloads)
    await client.from("portfolio_profile").upsert([
      {
        id: "main",
        data: state.profile,
        updated_at: new Date().toISOString(),
      },
      {
        id: "full_portfolio",
        data: {
          profile: state.profile,
          projects: state.projects,
          achievements: state.achievements,
          skillGroups: state.skillGroups,
          services: state.services,
          certifications: state.certifications,
          testimonials: state.testimonials,
        },
        updated_at: new Date().toISOString(),
      },
    ]);

    // 2. Projects (with both JSON column and image_url JSON serialization)
    if (state.projects.length > 0) {
      const projectPayloads = state.projects.map((p, idx) => {
        const { encodedImageUrl, normalizedImages } = serializeItemImages(p.images, p.imageUrl);
        return {
          id: p.id,
          name: p.name,
          category: p.category,
          description: p.description,
          detail: p.detail,
          technologies: p.technologies,
          icon: p.icon,
          image_url: encodedImageUrl,
          images: normalizedImages,
          live_url: p.liveUrl || null,
          github_url: p.githubUrl || null,
          sort_order: idx + 1,
        };
      });

      const { error: projErr } = await client.from("portfolio_projects").upsert(projectPayloads);
      if (projErr) {
        console.warn(
          "Supabase projects upsert with images column failed, retrying without images column:",
          projErr,
        );
        const fallbackPayloads = projectPayloads.map(({ images: _omitted, ...rest }) => rest);
        await client.from("portfolio_projects").upsert(fallbackPayloads);
      }
    }

    // 3. Achievements (with both JSON column and image_url JSON serialization)
    if (state.achievements.length > 0) {
      const achievementPayloads = state.achievements.map((a, idx) => {
        const { encodedImageUrl, normalizedImages } = serializeItemImages(a.images, a.imageUrl);
        return {
          id: a.id,
          title: a.title,
          position: a.position,
          participants: a.participants,
          description: a.description,
          detail: a.detail,
          image_url: encodedImageUrl,
          images: normalizedImages,
          sort_order: idx + 1,
        };
      });

      const { error: achErr } = await client
        .from("portfolio_achievements")
        .upsert(achievementPayloads);
      if (achErr) {
        console.warn(
          "Supabase achievements upsert with images column failed, retrying without images column:",
          achErr,
        );
        const fallbackPayloads = achievementPayloads.map(({ images: _omitted, ...rest }) => rest);
        await client.from("portfolio_achievements").upsert(fallbackPayloads);
      }
    }

    // 4. Skills
    if (state.skillGroups.length > 0) {
      const skillPayloads = state.skillGroups.map((s, idx) => ({
        id: s.id || `skill_${idx + 1}`,
        title: s.title,
        icon: s.icon,
        skills: s.skills,
        sort_order: idx + 1,
      }));
      await client.from("portfolio_skills").upsert(skillPayloads);
    }

    // 5. Services
    if (state.services.length > 0) {
      const servicePayloads = state.services.map((s, idx) => ({
        id: s.id || `service_${idx + 1}`,
        number: s.number,
        title: s.title,
        description: s.description,
        icon: s.icon,
        sort_order: idx + 1,
      }));
      await client.from("portfolio_services").upsert(servicePayloads);
    }

    // 6. Certifications
    if (state.certifications.length > 0) {
      const certPayloads = state.certifications.map((c, idx) => ({
        id: c.id || `cert_${idx + 1}`,
        title: c.title,
        organization: c.organization,
        year: c.year,
        credential_url: c.credentialUrl || null,
        sort_order: idx + 1,
      }));
      await client.from("portfolio_certifications").upsert(certPayloads);
    }

    // 7. Testimonials
    if (state.testimonials.length > 0) {
      const testPayloads = state.testimonials.map((t, idx) => ({
        id: t.id || `test_${idx + 1}`,
        quote: t.quote,
        name: t.name,
        role: t.role,
        avatar_url: t.avatarUrl || null,
        sort_order: idx + 1,
      }));
      await client.from("portfolio_testimonials").upsert(testPayloads);
    }

    return {
      success: true,
      message: "All portfolio content successfully synced to Supabase!",
    };
  } catch (error: unknown) {
    console.error("Sync error:", error);
    const msg = error instanceof Error ? error.message : String(error);
    return {
      success: false,
      message: `Sync failed: ${msg}`,
    };
  }
}

export async function uploadImageToSupabase(file: File): Promise<{
  success: boolean;
  url?: string;
  message: string;
}> {
  const client = getSupabaseClient();
  if (!client) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve({
          success: true,
          url: reader.result as string,
          message: "Loaded image locally as data URI (Supabase not configured).",
        });
      };
      reader.onerror = () => {
        resolve({ success: false, message: "Failed to read local image file." });
      };
      reader.readAsDataURL(file);
    });
  }

  try {
    const ext = file.name.split(".").pop() || "png";
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${ext}`;
    const filePath = `uploads/${fileName}`;

    const { error: uploadError } = await client.storage
      .from("portfolio-images")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: true,
      });

    if (uploadError) {
      // Fallback to local Data URI if storage bucket doesn't exist
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve({
            success: true,
            url: reader.result as string,
            message: `Bucket upload error (${uploadError.message}). Loaded image inline as Data URI instead.`,
          });
        };
        reader.readAsDataURL(file);
      });
    }

    const { data } = client.storage.from("portfolio-images").getPublicUrl(filePath);
    return {
      success: true,
      url: data.publicUrl,
      message: "Image successfully uploaded to Supabase Storage!",
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return { success: false, message: `Upload failed: ${msg}` };
  }
}

export function generateSupabaseSQL(): string {
  return `-- ==========================================
-- SUPABASE SCHEMA FOR PORTFOLIO
-- Run this in your Supabase SQL Editor
-- ==========================================

-- 1. Profile Info Table
create table if not exists public.portfolio_profile (
  id text primary key,
  data jsonb not null,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- 2. Projects Table
create table if not exists public.portfolio_projects (
  id text primary key,
  name text not null,
  category text not null,
  description text,
  detail text,
  technologies jsonb default '[]'::jsonb,
  icon text default 'bot',
  image_url text,
  images jsonb default '[]'::jsonb,
  live_url text,
  github_url text,
  sort_order integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 3. Achievements Table
create table if not exists public.portfolio_achievements (
  id text primary key,
  title text not null,
  position text,
  participants text,
  description text,
  detail text,
  image_url text,
  images jsonb default '[]'::jsonb,
  sort_order integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 4. Skills Table
create table if not exists public.portfolio_skills (
  id text primary key,
  title text not null,
  icon text default 'code',
  skills jsonb default '[]'::jsonb,
  sort_order integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 5. Services Table
create table if not exists public.portfolio_services (
  id text primary key,
  number text not null,
  title text not null,
  description text,
  icon text default 'layers',
  sort_order integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 6. Certifications Table
create table if not exists public.portfolio_certifications (
  id text primary key,
  title text not null,
  organization text,
  year text,
  credential_url text,
  sort_order integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 7. Testimonials Table
create table if not exists public.portfolio_testimonials (
  id text primary key,
  quote text not null,
  name text not null,
  role text,
  avatar_url text,
  sort_order integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable Row Level Security (RLS)
alter table public.portfolio_profile enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.portfolio_achievements enable row level security;
alter table public.portfolio_skills enable row level security;
alter table public.portfolio_services enable row level security;
alter table public.portfolio_certifications enable row level security;
alter table public.portfolio_testimonials enable row level security;

-- Create policies allowing public read & writes for the portfolio
create policy "Allow public read on profile" on public.portfolio_profile for select using (true);
create policy "Allow public upsert on profile" on public.portfolio_profile for all using (true) with check (true);

create policy "Allow public read on projects" on public.portfolio_projects for select using (true);
create policy "Allow public write on projects" on public.portfolio_projects for all using (true) with check (true);

create policy "Allow public read on achievements" on public.portfolio_achievements for select using (true);
create policy "Allow public write on achievements" on public.portfolio_achievements for all using (true) with check (true);

create policy "Allow public read on skills" on public.portfolio_skills for select using (true);
create policy "Allow public write on skills" on public.portfolio_skills for all using (true) with check (true);

create policy "Allow public read on services" on public.portfolio_services for select using (true);
create policy "Allow public write on services" on public.portfolio_services for all using (true) with check (true);

create policy "Allow public read on certifications" on public.portfolio_certifications for select using (true);
create policy "Allow public write on certifications" on public.portfolio_certifications for all using (true) with check (true);

create policy "Allow public read on testimonials" on public.portfolio_testimonials for select using (true);
create policy "Allow public write on testimonials" on public.portfolio_testimonials for all using (true) with check (true);

-- Optional: Create Storage Bucket for Portfolio Images
insert into storage.buckets (id, name, public)
values ('portfolio-images', 'portfolio-images', true)
on conflict (id) do nothing;

create policy "Public images read" on storage.objects for select using (bucket_id = 'portfolio-images');
create policy "Public images upload" on storage.objects for insert with check (bucket_id = 'portfolio-images');
create policy "Public images update" on storage.objects for update using (bucket_id = 'portfolio-images');
`;
}
