import React, { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  achievements as defaultAchievements,
  certifications as defaultCertifications,
  defaultProfile,
  projects as defaultProjects,
  services as defaultServices,
  skillGroups as defaultSkillGroups,
  testimonials as defaultTestimonials,
} from "./portfolio-data";
import {
  fetchRemotePortfolioData,
  getSupabaseConfig,
  syncAllToSupabase,
  testSupabaseConnection,
} from "./supabase";
import type {
  AchievementItem,
  CertificationItem,
  PortfolioDataState,
  ProfileInfo,
  ProjectItem,
  ServiceItem,
  SkillGroupItem,
  TestimonialItem,
} from "./types";

const LOCAL_STORAGE_DATA_KEY = "portfolio_dynamic_data_v1";

interface PortfolioContextType {
  state: PortfolioDataState;
  isLoading: boolean;
  isSyncing: boolean;
  isHydrated: boolean;
  supabaseStatus: "connected" | "disconnected" | "local_only" | "error";
  statusMessage: string;
  isSupabaseConfigured: boolean;
  editMode: boolean;
  setEditMode: (val: boolean) => void;
  toggleEditMode: () => void;
  isManagerOpen: boolean;
  activeManagerTab: string;
  openManager: (tab?: string) => void;
  closeManager: () => void;
  editingCard: {
    kind: "project" | "achievement" | "skill" | "service" | "cert" | "testimonial" | "profile";
    id?: string;
  } | null;
  setEditingCard: (
    card: {
      kind: "project" | "achievement" | "skill" | "service" | "cert" | "testimonial" | "profile";
      id?: string;
    } | null,
  ) => void;
  // CRUD
  updateProfile: (profile: Partial<ProfileInfo>) => void;
  upsertProject: (project: ProjectItem) => void;
  deleteProject: (id: string) => void;
  upsertAchievement: (achievement: AchievementItem) => void;
  deleteAchievement: (id: string) => void;
  upsertSkillGroup: (group: SkillGroupItem) => void;
  deleteSkillGroup: (id: string) => void;
  upsertService: (service: ServiceItem) => void;
  deleteService: (id: string) => void;
  upsertCertification: (cert: CertificationItem) => void;
  deleteCertification: (id: string) => void;
  upsertTestimonial: (test: TestimonialItem) => void;
  deleteTestimonial: (id: string) => void;
  // Supabase & Backups
  pushToSupabase: () => Promise<{ success: boolean; message: string }>;
  pullFromSupabase: () => Promise<{ success: boolean; message: string }>;
  checkSupabase: () => Promise<void>;
  resetToDefaults: () => void;
  exportBackupJson: () => string;
  importBackupJson: (json: string) => { success: boolean; message: string };
}

const PortfolioContext = createContext<PortfolioContextType | null>(null);

function getDefaultState(): PortfolioDataState {
  return {
    profile: defaultProfile,
    projects: defaultProjects.map((p) => ({
      ...p,
      imageUrl: undefined,
      liveUrl: undefined,
      githubUrl: undefined,
    })),
    achievements: defaultAchievements.map((a) => ({
      ...a,
      imageUrl: undefined,
    })),
    skillGroups: defaultSkillGroups.map((s, idx) => ({
      id: `skill_${idx + 1}`,
      ...s,
    })),
    services: defaultServices.map((s, idx) => ({
      id: `service_${idx + 1}`,
      ...s,
    })),
    certifications: defaultCertifications.map((c, idx) => ({
      id: `cert_${idx + 1}`,
      ...c,
      credentialUrl: undefined,
    })),
    testimonials: defaultTestimonials.map((t, idx) => ({
      id: `test_${idx + 1}`,
      ...t,
      avatarUrl: undefined,
    })),
  };
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  // Always initialize with deterministic default state for identical SSR & initial client render
  const [state, setState] = useState<PortfolioDataState>(getDefaultState);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isSupabaseConfigured, setIsSupabaseConfigured] = useState<boolean>(false);
  const [supabaseStatus, setSupabaseStatus] = useState<
    "connected" | "disconnected" | "local_only" | "error"
  >("local_only");
  const [statusMessage, setStatusMessage] = useState<string>("Local reactive storage active.");
  const [editMode, setEditMode] = useState<boolean>(false);
  const [isManagerOpen, setIsManagerOpen] = useState<boolean>(false);
  const [activeManagerTab, setActiveManagerTab] = useState<string>("supabase");
  const [editingCard, setEditingCard] = useState<{
    kind: "project" | "achievement" | "skill" | "service" | "cert" | "testimonial" | "profile";
    id?: string;
  } | null>(null);

  // Check Supabase status and load remote data if configured
  const checkSupabase = async () => {
    const config = getSupabaseConfig();
    setIsSupabaseConfigured(config.isConfigured);
    if (!config.isConfigured) {
      setSupabaseStatus("local_only");
      setStatusMessage("Supabase is not configured yet. Changes are stored in local storage.");
      return;
    }

    const test = await testSupabaseConnection();
    if (test.success) {
      setSupabaseStatus("connected");
      setStatusMessage(test.message);
    } else {
      setSupabaseStatus("error");
      setStatusMessage(test.message);
    }
  };

  // Safe client-side hydration: load cached localStorage and Supabase after mount
  useEffect(() => {
    setIsHydrated(true);

    // Read cached localStorage data on client
    try {
      const stored = window.localStorage.getItem(LOCAL_STORAGE_DATA_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as PortfolioDataState;
        if (parsed.profile && parsed.projects) {
          setState(parsed);
        }
      }
    } catch (e) {
      console.warn("Failed to read cached portfolio data:", e);
    }

    let mounted = true;

    async function initData() {
      setIsLoading(true);
      const config = getSupabaseConfig();
      setIsSupabaseConfigured(config.isConfigured);

      if (config.isConfigured) {
        await checkSupabase();
        try {
          const remoteData = await fetchRemotePortfolioData();
          if (remoteData && mounted) {
            setState((prev) => ({
              ...prev,
              ...remoteData,
            }));
          }
        } catch (err) {
          console.warn("Failed fetching from Supabase:", err);
        }
      } else {
        setSupabaseStatus("local_only");
      }
      if (mounted) setIsLoading(false);
    }

    initData();

    return () => {
      mounted = false;
    };
  }, []);

  // Save to localStorage ONLY after hydration has completed
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(LOCAL_STORAGE_DATA_KEY, JSON.stringify(state));
    } catch (err) {
      console.error("Could not write portfolio data to localStorage", err);
    }
  }, [state, isHydrated]);

  const openManager = (tab?: string) => {
    if (tab) setActiveManagerTab(tab);
    setIsManagerOpen(true);
  };

  const closeManager = () => setIsManagerOpen(false);

  const toggleEditMode = () => setEditMode((prev) => !prev);

  // Auto-sync helper if connected
  const tryAutoSync = (updatedState: PortfolioDataState) => {
    const config = getSupabaseConfig();
    if (config.isConfigured && supabaseStatus === "connected") {
      syncAllToSupabase(updatedState).catch((err) =>
        console.warn("Background sync to Supabase failed:", err),
      );
    }
  };

  // CRUD Operations
  const updateProfile = (profileUpdate: Partial<ProfileInfo>) => {
    setState((prev) => {
      const next = {
        ...prev,
        profile: { ...prev.profile, ...profileUpdate },
      };
      tryAutoSync(next);
      return next;
    });
  };

  const upsertProject = (project: ProjectItem) => {
    setState((prev) => {
      const exists = prev.projects.some((p) => p.id === project.id);
      let updated: ProjectItem[];
      if (exists) {
        updated = prev.projects.map((p) => (p.id === project.id ? project : p));
      } else {
        updated = [project, ...prev.projects];
      }
      const next = { ...prev, projects: updated };
      tryAutoSync(next);
      return next;
    });
  };

  const deleteProject = (id: string) => {
    setState((prev) => {
      const next = {
        ...prev,
        projects: prev.projects.filter((p) => p.id !== id),
      };
      tryAutoSync(next);
      return next;
    });
  };

  const upsertAchievement = (achievement: AchievementItem) => {
    setState((prev) => {
      const exists = prev.achievements.some((a) => a.id === achievement.id);
      let updated: AchievementItem[];
      if (exists) {
        updated = prev.achievements.map((a) => (a.id === achievement.id ? achievement : a));
      } else {
        updated = [achievement, ...prev.achievements];
      }
      const next = { ...prev, achievements: updated };
      tryAutoSync(next);
      return next;
    });
  };

  const deleteAchievement = (id: string) => {
    setState((prev) => {
      const next = {
        ...prev,
        achievements: prev.achievements.filter((a) => a.id !== id),
      };
      tryAutoSync(next);
      return next;
    });
  };

  const upsertSkillGroup = (group: SkillGroupItem) => {
    setState((prev) => {
      const exists = prev.skillGroups.some((s) => s.id === group.id);
      let updated: SkillGroupItem[];
      if (exists) {
        updated = prev.skillGroups.map((s) => (s.id === group.id ? group : s));
      } else {
        updated = [...prev.skillGroups, group];
      }
      const next = { ...prev, skillGroups: updated };
      tryAutoSync(next);
      return next;
    });
  };

  const deleteSkillGroup = (id: string) => {
    setState((prev) => {
      const next = {
        ...prev,
        skillGroups: prev.skillGroups.filter((s) => s.id !== id),
      };
      tryAutoSync(next);
      return next;
    });
  };

  const upsertService = (service: ServiceItem) => {
    setState((prev) => {
      const exists = prev.services.some((s) => s.id === service.id);
      let updated: ServiceItem[];
      if (exists) {
        updated = prev.services.map((s) => (s.id === service.id ? service : s));
      } else {
        updated = [...prev.services, service];
      }
      const next = { ...prev, services: updated };
      tryAutoSync(next);
      return next;
    });
  };

  const deleteService = (id: string) => {
    setState((prev) => {
      const next = {
        ...prev,
        services: prev.services.filter((s) => s.id !== id),
      };
      tryAutoSync(next);
      return next;
    });
  };

  const upsertCertification = (cert: CertificationItem) => {
    setState((prev) => {
      const exists = prev.certifications.some((c) => c.id === cert.id);
      let updated: CertificationItem[];
      if (exists) {
        updated = prev.certifications.map((c) => (c.id === cert.id ? cert : c));
      } else {
        updated = [...prev.certifications, cert];
      }
      const next = { ...prev, certifications: updated };
      tryAutoSync(next);
      return next;
    });
  };

  const deleteCertification = (id: string) => {
    setState((prev) => {
      const next = {
        ...prev,
        certifications: prev.certifications.filter((c) => c.id !== id),
      };
      tryAutoSync(next);
      return next;
    });
  };

  const upsertTestimonial = (test: TestimonialItem) => {
    setState((prev) => {
      const exists = prev.testimonials.some((t) => t.id === test.id);
      let updated: TestimonialItem[];
      if (exists) {
        updated = prev.testimonials.map((t) => (t.id === test.id ? test : t));
      } else {
        updated = [...prev.testimonials, test];
      }
      const next = { ...prev, testimonials: updated };
      tryAutoSync(next);
      return next;
    });
  };

  const deleteTestimonial = (id: string) => {
    setState((prev) => {
      const next = {
        ...prev,
        testimonials: prev.testimonials.filter((t) => t.id !== id),
      };
      tryAutoSync(next);
      return next;
    });
  };

  // Push / Pull
  const pushToSupabase = async () => {
    setIsSyncing(true);
    try {
      const res = await syncAllToSupabase(state);
      if (res.success) {
        setSupabaseStatus("connected");
        setStatusMessage(res.message);
      } else {
        setSupabaseStatus("error");
        setStatusMessage(res.message);
      }
      return res;
    } finally {
      setIsSyncing(false);
    }
  };

  const pullFromSupabase = async () => {
    setIsSyncing(true);
    try {
      const remote = await fetchRemotePortfolioData();
      if (remote) {
        setState((prev) => ({ ...prev, ...remote }));
        setSupabaseStatus("connected");
        setStatusMessage("Successfully fetched latest data from Supabase!");
        return { success: true, message: "Successfully synced from Supabase!" };
      }
      return {
        success: false,
        message: "No remote data found or tables are empty.",
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { success: false, message: `Failed to fetch: ${msg}` };
    } finally {
      setIsSyncing(false);
    }
  };

  const resetToDefaults = () => {
    if (
      typeof window !== "undefined" &&
      window.confirm(
        "Are you sure you want to reset all portfolio cards and profile data to defaults?",
      )
    ) {
      const defaults = getDefaultState();
      setState(defaults);
      tryAutoSync(defaults);
    }
  };

  const exportBackupJson = () => {
    return JSON.stringify(state, null, 2);
  };

  const importBackupJson = (jsonStr: string) => {
    try {
      const parsed = JSON.parse(jsonStr) as PortfolioDataState;
      if (!parsed.profile || !parsed.projects) {
        return {
          success: false,
          message: "Invalid JSON format: missing profile or projects object.",
        };
      }
      setState(parsed);
      tryAutoSync(parsed);
      return {
        success: true,
        message: "Successfully imported portfolio data!",
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { success: false, message: `Failed to parse JSON: ${msg}` };
    }
  };

  return (
    <PortfolioContext.Provider
      value={{
        state,
        isLoading,
        isSyncing,
        isHydrated,
        supabaseStatus,
        statusMessage,
        isSupabaseConfigured,
        editMode,
        setEditMode,
        toggleEditMode,
        isManagerOpen,
        activeManagerTab,
        openManager,
        closeManager,
        editingCard,
        setEditingCard,
        updateProfile,
        upsertProject,
        deleteProject,
        upsertAchievement,
        deleteAchievement,
        upsertSkillGroup,
        deleteSkillGroup,
        upsertService,
        deleteService,
        upsertCertification,
        deleteCertification,
        upsertTestimonial,
        deleteTestimonial,
        pushToSupabase,
        pullFromSupabase,
        checkSupabase,
        resetToDefaults,
        exportBackupJson,
        importBackupJson,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio(): PortfolioContextType {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error("usePortfolio must be used within a PortfolioProvider");
  }
  return context;
}
