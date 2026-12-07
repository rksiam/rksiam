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
import {
  changeAdminPasswordFn,
  claimAdminPasswordFn,
  getAdminAuthStatusFn,
  loginAdminPasswordFn,
  type AdminAuthStatus,
} from "./admin-auth";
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

export type EditableCardTarget = {
  kind: "project" | "achievement" | "skill" | "service" | "cert" | "testimonial" | "profile";
  id?: string;
};

interface PortfolioContextType {
  state: PortfolioDataState;
  isLoading: boolean;
  isSyncing: boolean;
  isHydrated: boolean;
  supabaseStatus: "connected" | "disconnected" | "local_only" | "error";
  statusMessage: string;
  isSupabaseConfigured: boolean;
  // Admin Password Auth (session token kept strictly in React memory)
  isAdminAuthenticated: boolean;
  adminAuthStatus: AdminAuthStatus | null;
  isAuthChecking: boolean;
  refreshAdminAuthStatus: () => Promise<void>;
  claimAdminPassword: (
    password: string,
    confirmPassword: string,
  ) => Promise<{ success: boolean; error?: string }>;
  loginAdmin: (password: string) => Promise<{ success: boolean; error?: string }>;
  changeAdminPassword: (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
  ) => Promise<{ success: boolean; error?: string }>;
  logoutAdmin: () => void;
  // Edit Mode & Manager Modal
  editMode: boolean;
  setEditMode: (val: boolean) => void;
  toggleEditMode: () => void;
  isManagerOpen: boolean;
  activeManagerTab: string;
  openManager: (tab?: string) => void;
  closeManager: () => void;
  editingCard: EditableCardTarget | null;
  setEditingCard: (card: EditableCardTarget | null) => void;
  // CRUD
  updateProfile: (profile: Partial<ProfileInfo>) => void;
  upsertProject: (project: ProjectItem) => void;
  deleteProject: (id: string) => void;
  reorderProjects: (fromIndex: number, toIndex: number) => void;
  upsertAchievement: (achievement: AchievementItem) => void;
  deleteAchievement: (id: string) => void;
  reorderAchievements: (fromIndex: number, toIndex: number) => void;
  upsertSkillGroup: (group: SkillGroupItem) => void;
  deleteSkillGroup: (id: string) => void;
  reorderSkillGroups: (fromIndex: number, toIndex: number) => void;
  reorderSkillItems: (groupId: string, fromIndex: number, toIndex: number) => void;
  upsertService: (service: ServiceItem) => void;
  deleteService: (id: string) => void;
  reorderServices: (fromIndex: number, toIndex: number) => void;
  upsertCertification: (cert: CertificationItem) => void;
  deleteCertification: (id: string) => void;
  reorderCertifications: (fromIndex: number, toIndex: number) => void;
  upsertTestimonial: (test: TestimonialItem) => void;
  deleteTestimonial: (id: string) => void;
  reorderTestimonials: (fromIndex: number, toIndex: number) => void;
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
      imageUrl: p.imageUrl || undefined,
      images: p.images || [],
      liveUrl: undefined,
      githubUrl: undefined,
    })),
    achievements: defaultAchievements.map((a) => ({
      ...a,
      imageUrl: a.imageUrl || undefined,
      images: a.images || [],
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
  const [editMode, setEditModeState] = useState<boolean>(false);
  const [isManagerOpen, setIsManagerOpen] = useState<boolean>(false);
  const [activeManagerTab, setActiveManagerTab] = useState<string>("supabase");
  const [editingCard, setEditingCardState] = useState<EditableCardTarget | null>(null);

  // Admin Password Auth State (token strictly kept in React state memory)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminAuthStatus, setAdminAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(false);
  const isAdminAuthenticated = Boolean(adminToken);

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
          // Filter out dummy unsplash images if cached from previous turn
          const isDummyUnsplash = (url?: string) =>
            Boolean(
              url &&
              url.includes("images.unsplash.com") &&
              (url.includes("1485827404703") ||
                url.includes("1558002038") ||
                url.includes("1551650975") ||
                url.includes("1507146426") ||
                url.includes("1551288049") ||
                url.includes("1518770660") ||
                url.includes("1567427017") ||
                url.includes("1589829545") ||
                url.includes("1579389083")),
            );

          const cleanedProjects = parsed.projects.map((p) => {
            const hasDummyCover = isDummyUnsplash(p.imageUrl);
            const cleanedImages = (p.images || []).filter((img) => {
              const url = typeof img === "string" ? img : img.url;
              return !isDummyUnsplash(url);
            });
            return {
              ...p,
              imageUrl: hasDummyCover ? undefined : p.imageUrl,
              images: cleanedImages,
            };
          });

          const cleanedAchievements = (parsed.achievements || []).map((a) => {
            const hasDummyCover = isDummyUnsplash(a.imageUrl);
            const cleanedImages = (a.images || []).filter((img) => {
              const url = typeof img === "string" ? img : img.url;
              return !isDummyUnsplash(url);
            });
            return {
              ...a,
              imageUrl: hasDummyCover ? undefined : a.imageUrl,
              images: cleanedImages,
            };
          });

          setState({
            ...parsed,
            projects: cleanedProjects,
            achievements: cleanedAchievements,
          });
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
            setState((prev) => {
              const mergedProjects = (remoteData.projects || prev.projects).map((rp) => {
                const localMatch = prev.projects.find((lp) => lp.id === rp.id);
                const images = rp.images && rp.images.length > 0 ? rp.images : localMatch?.images;
                return {
                  ...rp,
                  imageUrl:
                    rp.imageUrl ||
                    (images && images[0]
                      ? typeof images[0] === "string"
                        ? images[0]
                        : images[0].url
                      : undefined),
                  images,
                };
              });

              const mergedAchievements = (remoteData.achievements || prev.achievements).map(
                (ra) => {
                  const localMatch = prev.achievements.find((la) => la.id === ra.id);
                  const images = ra.images && ra.images.length > 0 ? ra.images : localMatch?.images;
                  return {
                    ...ra,
                    imageUrl:
                      ra.imageUrl ||
                      (images && images[0]
                        ? typeof images[0] === "string"
                          ? images[0]
                          : images[0].url
                        : undefined),
                    images,
                  };
                },
              );

              return {
                ...prev,
                ...remoteData,
                projects: mergedProjects,
                achievements: mergedAchievements,
              };
            });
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

  const refreshAdminAuthStatus = async () => {
    setIsAuthChecking(true);
    try {
      const status = await getAdminAuthStatusFn();
      setAdminAuthStatus(status);
    } catch (err) {
      console.warn("Could not fetch admin auth status:", err);
    } finally {
      setIsAuthChecking(false);
    }
  };

  useEffect(() => {
    if (isManagerOpen && !adminAuthStatus) {
      void refreshAdminAuthStatus();
    }
  }, [isManagerOpen, adminAuthStatus]);

  const claimAdminPassword = async (password: string, confirmPassword: string) => {
    try {
      const res = await claimAdminPasswordFn({ data: { password, confirmPassword } });
      if (res.status) setAdminAuthStatus(res.status);
      if (res.success && res.token) {
        setAdminToken(res.token);
        return { success: true };
      }
      return { success: false, error: res.error || "Failed to set admin password." };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to set admin password.";
      return { success: false, error: msg };
    }
  };

  const loginAdmin = async (password: string) => {
    try {
      const res = await loginAdminPasswordFn({ data: { password } });
      if (res.status) setAdminAuthStatus(res.status);
      if (res.success && res.token) {
        setAdminToken(res.token);
        return { success: true };
      }
      return { success: false, error: res.error || "Incorrect admin password." };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Sign in failed.";
      return { success: false, error: msg };
    }
  };

  const changeAdminPassword = async (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
  ) => {
    if (!adminToken) {
      return { success: false, error: "You must be signed in to change the password." };
    }
    try {
      const res = await changeAdminPasswordFn({
        data: { token: adminToken, currentPassword, newPassword, confirmPassword },
      });
      if (res.status) setAdminAuthStatus(res.status);
      if (res.success && res.token) {
        setAdminToken(res.token);
        return { success: true };
      }
      return { success: false, error: res.error || "Failed to update password." };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update password.";
      return { success: false, error: msg };
    }
  };

  const logoutAdmin = () => {
    setAdminToken(null);
    setEditModeState(false);
    setEditingCardState(null);
  };

  const openManager = (tab?: string) => {
    if (tab) setActiveManagerTab(tab);
    setIsManagerOpen(true);
    void refreshAdminAuthStatus();
  };

  const closeManager = () => setIsManagerOpen(false);

  const setEditMode = (val: boolean) => {
    if (val && !adminToken) return;
    setEditModeState(val);
  };

  const toggleEditMode = () => {
    if (!adminToken) return;
    setEditModeState((prev) => !prev);
  };

  const setEditingCard = (card: EditableCardTarget | null) => {
    if (card !== null && !adminToken) return;
    setEditingCardState(card);
  };

  // Immutable array reorder helper
  const moveItem = <T,>(list: T[], fromIndex: number, toIndex: number): T[] => {
    if (
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= list.length ||
      toIndex >= list.length ||
      fromIndex === toIndex
    ) {
      return list;
    }
    const copy = [...list];
    const [removed] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, removed);
    return copy;
  };

  // Auto-sync helper if configured
  const tryAutoSync = (updatedState: PortfolioDataState) => {
    const config = getSupabaseConfig();
    if (config.isConfigured) {
      syncAllToSupabase(updatedState).catch((err) =>
        console.warn("Background sync to Supabase failed:", err),
      );
    }
  };

  // CRUD & Reorder Operations (Guarded by authenticated admin session)
  const updateProfile = (profileUpdate: Partial<ProfileInfo>) => {
    if (!adminToken) return;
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
    if (!adminToken) return;
    setState((prev) => {
      const exists = prev.projects.some((p) => p.id === project.id);
      const updated = exists
        ? prev.projects.map((p) => (p.id === project.id ? project : p))
        : [project, ...prev.projects];
      const next = { ...prev, projects: updated };
      tryAutoSync(next);
      return next;
    });
  };

  const deleteProject = (id: string) => {
    if (!adminToken) return;
    setState((prev) => {
      const next = {
        ...prev,
        projects: prev.projects.filter((p) => p.id !== id),
      };
      tryAutoSync(next);
      return next;
    });
  };

  const reorderProjects = (fromIndex: number, toIndex: number) => {
    if (!adminToken) return;
    setState((prev) => {
      const updated = moveItem(prev.projects, fromIndex, toIndex);
      if (updated === prev.projects) return prev;
      const next = { ...prev, projects: updated };
      tryAutoSync(next);
      return next;
    });
  };

  const upsertAchievement = (achievement: AchievementItem) => {
    if (!adminToken) return;
    setState((prev) => {
      const exists = prev.achievements.some((a) => a.id === achievement.id);
      const updated = exists
        ? prev.achievements.map((a) => (a.id === achievement.id ? achievement : a))
        : [achievement, ...prev.achievements];
      const next = { ...prev, achievements: updated };
      tryAutoSync(next);
      return next;
    });
  };

  const deleteAchievement = (id: string) => {
    if (!adminToken) return;
    setState((prev) => {
      const next = {
        ...prev,
        achievements: prev.achievements.filter((a) => a.id !== id),
      };
      tryAutoSync(next);
      return next;
    });
  };

  const reorderAchievements = (fromIndex: number, toIndex: number) => {
    if (!adminToken) return;
    setState((prev) => {
      const updated = moveItem(prev.achievements, fromIndex, toIndex);
      if (updated === prev.achievements) return prev;
      const next = { ...prev, achievements: updated };
      tryAutoSync(next);
      return next;
    });
  };

  const upsertSkillGroup = (group: SkillGroupItem) => {
    if (!adminToken) return;
    setState((prev) => {
      const exists = prev.skillGroups.some((s) => s.id === group.id);
      const updated = exists
        ? prev.skillGroups.map((s) => (s.id === group.id ? group : s))
        : [...prev.skillGroups, group];
      const next = { ...prev, skillGroups: updated };
      tryAutoSync(next);
      return next;
    });
  };

  const deleteSkillGroup = (id: string) => {
    if (!adminToken) return;
    setState((prev) => {
      const next = {
        ...prev,
        skillGroups: prev.skillGroups.filter((s) => s.id !== id),
      };
      tryAutoSync(next);
      return next;
    });
  };

  const reorderSkillGroups = (fromIndex: number, toIndex: number) => {
    if (!adminToken) return;
    setState((prev) => {
      const updated = moveItem(prev.skillGroups, fromIndex, toIndex);
      if (updated === prev.skillGroups) return prev;
      const next = { ...prev, skillGroups: updated };
      tryAutoSync(next);
      return next;
    });
  };

  const reorderSkillItems = (groupId: string, fromIndex: number, toIndex: number) => {
    if (!adminToken) return;
    setState((prev) => {
      const updatedGroups = prev.skillGroups.map((group) => {
        if (group.id !== groupId) return group;
        const nextSkills = moveItem(group.skills, fromIndex, toIndex);
        return { ...group, skills: nextSkills };
      });
      const next = { ...prev, skillGroups: updatedGroups };
      tryAutoSync(next);
      return next;
    });
  };

  const upsertService = (service: ServiceItem) => {
    if (!adminToken) return;
    setState((prev) => {
      const exists = prev.services.some((s) => s.id === service.id);
      const updated = exists
        ? prev.services.map((s) => (s.id === service.id ? service : s))
        : [...prev.services, service];
      const next = { ...prev, services: updated };
      tryAutoSync(next);
      return next;
    });
  };

  const deleteService = (id: string) => {
    if (!adminToken) return;
    setState((prev) => {
      const next = {
        ...prev,
        services: prev.services.filter((s) => s.id !== id),
      };
      tryAutoSync(next);
      return next;
    });
  };

  const reorderServices = (fromIndex: number, toIndex: number) => {
    if (!adminToken) return;
    setState((prev) => {
      const updated = moveItem(prev.services, fromIndex, toIndex);
      if (updated === prev.services) return prev;
      const next = { ...prev, services: updated };
      tryAutoSync(next);
      return next;
    });
  };

  const upsertCertification = (cert: CertificationItem) => {
    if (!adminToken) return;
    setState((prev) => {
      const exists = prev.certifications.some((c) => c.id === cert.id);
      const updated = exists
        ? prev.certifications.map((c) => (c.id === cert.id ? cert : c))
        : [...prev.certifications, cert];
      const next = { ...prev, certifications: updated };
      tryAutoSync(next);
      return next;
    });
  };

  const deleteCertification = (id: string) => {
    if (!adminToken) return;
    setState((prev) => {
      const next = {
        ...prev,
        certifications: prev.certifications.filter((c) => c.id !== id),
      };
      tryAutoSync(next);
      return next;
    });
  };

  const reorderCertifications = (fromIndex: number, toIndex: number) => {
    if (!adminToken) return;
    setState((prev) => {
      const updated = moveItem(prev.certifications, fromIndex, toIndex);
      if (updated === prev.certifications) return prev;
      const next = { ...prev, certifications: updated };
      tryAutoSync(next);
      return next;
    });
  };

  const upsertTestimonial = (test: TestimonialItem) => {
    if (!adminToken) return;
    setState((prev) => {
      const exists = prev.testimonials.some((t) => t.id === test.id);
      const updated = exists
        ? prev.testimonials.map((t) => (t.id === test.id ? test : t))
        : [...prev.testimonials, test];
      const next = { ...prev, testimonials: updated };
      tryAutoSync(next);
      return next;
    });
  };

  const deleteTestimonial = (id: string) => {
    if (!adminToken) return;
    setState((prev) => {
      const next = {
        ...prev,
        testimonials: prev.testimonials.filter((t) => t.id !== id),
      };
      tryAutoSync(next);
      return next;
    });
  };

  const reorderTestimonials = (fromIndex: number, toIndex: number) => {
    if (!adminToken) return;
    setState((prev) => {
      const updated = moveItem(prev.testimonials, fromIndex, toIndex);
      if (updated === prev.testimonials) return prev;
      const next = { ...prev, testimonials: updated };
      tryAutoSync(next);
      return next;
    });
  };

  // Push / Pull
  const pushToSupabase = async () => {
    if (!adminToken) {
      return { success: false, message: "Authentication required." };
    }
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
    if (!adminToken) {
      return { success: false, message: "Authentication required." };
    }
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
    if (!adminToken) return;
    const defaults = getDefaultState();
    setState(defaults);
    tryAutoSync(defaults);
  };

  const exportBackupJson = () => {
    return JSON.stringify(state, null, 2);
  };

  const importBackupJson = (jsonStr: string) => {
    if (!adminToken) {
      return {
        success: false,
        message: "Authentication required.",
      };
    }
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
        isAdminAuthenticated,
        adminAuthStatus,
        isAuthChecking,
        refreshAdminAuthStatus,
        claimAdminPassword,
        loginAdmin,
        changeAdminPassword,
        logoutAdmin,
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
        reorderProjects,
        upsertAchievement,
        deleteAchievement,
        reorderAchievements,
        upsertSkillGroup,
        deleteSkillGroup,
        reorderSkillGroups,
        reorderSkillItems,
        upsertService,
        deleteService,
        reorderServices,
        upsertCertification,
        deleteCertification,
        reorderCertifications,
        upsertTestimonial,
        deleteTestimonial,
        reorderTestimonials,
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
