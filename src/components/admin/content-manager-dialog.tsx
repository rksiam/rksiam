import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { usePortfolio } from "@/lib/portfolio-context";
import { generateSupabaseSQL, getSupabaseConfig, saveSupabaseConfig } from "@/lib/supabase";
import { normalizeImageUrl, sanitizeExternalUrl } from "@/lib/image-utils";
import type {
  AchievementItem,
  CertificationItem,
  ProjectItem,
  ServiceItem,
  SkillGroupItem,
  TestimonialItem,
} from "@/lib/types";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Award,
  Check,
  Copy,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FolderGit2,
  GripVertical,
  KeyRound,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Sliders,
  Sparkles,
  Trash2,
  Trophy,
  User,
  X,
} from "lucide-react";

const ICON_OPTIONS = [
  { value: "bot", label: "Bot (Robotics)" },
  { value: "cpu", label: "Cpu (Embedded / Hardware)" },
  { value: "home", label: "Home (IoT / Smart Home)" },
  { value: "phone", label: "Phone (Mobile / Flutter)" },
  { value: "eye", label: "Eye (Computer Vision)" },
  { value: "chart", label: "Chart (Data / Web)" },
  { value: "code", label: "Code (Programming)" },
  { value: "layers", label: "Layers (Systems / Full-Stack)" },
  { value: "sparkles", label: "Sparkles (AI)" },
  { value: "wrench", label: "Wrench (Prototyping)" },
  { value: "handshake", label: "Handshake (Consulting)" },
  { value: "database", label: "Database (Backend)" },
];

export function ContentManagerDialog() {
  const {
    isManagerOpen,
    closeManager,
    activeManagerTab,
    openManager,
    state,
    isAdminAuthenticated,
    adminAuthStatus,
    isAuthChecking,
    claimAdminPassword,
    loginAdmin,
    changeAdminPassword,
    logoutAdmin,
    editMode,
    toggleEditMode,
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
    supabaseStatus,
    statusMessage,
    isSyncing,
  } = usePortfolio();

  // Auth Gate Form States
  const [loginPassword, setLoginPassword] = useState("");
  const [claimPassword, setClaimPassword] = useState("");
  const [claimConfirmPassword, setClaimConfirmPassword] = useState("");
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");

  // Change Password Inline Panel
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currentPasswordInput, setCurrentPasswordInput] = useState("");
  const [newPasswordInput, setNewPasswordInput] = useState("");
  const [confirmNewPasswordInput, setConfirmNewPasswordInput] = useState("");
  const [changePassFeedback, setChangePassFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Global inline feedback banner (replaces alert/confirm)
  const [actionBanner, setActionBanner] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [confirmResetPending, setConfirmResetPending] = useState(false);

  // Two-step inline delete confirmations
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  // Drag-and-drop state (enabled strictly when pointer grabs grip handle)
  const [dragArmedKey, setDragArmedKey] = useState<string | null>(null);
  const [dragState, setDragState] = useState<{
    listKey: string;
    fromIndex: number;
  } | null>(null);
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);

  // Supabase tab local state
  const config = getSupabaseConfig();
  const [supabaseUrl, setSupabaseUrl] = useState(config.url);
  const [supabaseKey, setSupabaseKey] = useState(config.anonKey);
  const [copiedSql, setCopiedSql] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  // Projects inline create & edit states
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProject, setNewProject] = useState({
    name: "",
    category: "ROBOTICS",
    description: "",
    detail: "",
    technologies: "C++, ROS, Sensors",
    icon: "bot",
    imageUrl: "",
    liveUrl: "",
    githubUrl: "",
  });
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectDraft, setProjectDraft] = useState<ProjectItem | null>(null);

  // Achievements inline create & edit states
  const [showNewAchievement, setShowNewAchievement] = useState(false);
  const [newAchievement, setNewAchievement] = useState({
    title: "",
    position: "1st Place",
    participants: "30+ Teams",
    description: "",
    detail: "",
    imageUrl: "",
  });
  const [editingAchievementId, setEditingAchievementId] = useState<string | null>(null);
  const [achievementDraft, setAchievementDraft] = useState<AchievementItem | null>(null);

  // Skills inline create states (Groups & Individual Skills)
  const [showNewSkillGroup, setShowNewSkillGroup] = useState(false);
  const [newSkillGroup, setNewSkillGroup] = useState({
    title: "",
    icon: "cpu",
    firstSkillName: "",
    firstSkillLevel: 85,
  });
  const [addingSkillToGroupId, setAddingSkillToGroupId] = useState<string | null>(null);
  const [newSkillDraft, setNewSkillDraft] = useState({ name: "", level: 80 });

  // Services inline create & edit states
  const [showNewService, setShowNewService] = useState(false);
  const [newService, setNewService] = useState({
    number: "",
    title: "",
    description: "",
    icon: "layers",
  });
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [serviceDraft, setServiceDraft] = useState<ServiceItem | null>(null);

  // Certifications inline create & edit states
  const [showNewCert, setShowNewCert] = useState(false);
  const [newCert, setNewCert] = useState({
    title: "",
    organization: "",
    year: new Date().getFullYear().toString(),
    credentialUrl: "",
  });
  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [certDraft, setCertDraft] = useState<CertificationItem | null>(null);

  // Testimonials inline create & edit states
  const [showNewTestimonial, setShowNewTestimonial] = useState(false);
  const [newTestimonial, setNewTestimonial] = useState({
    quote: "",
    name: "",
    role: "",
    avatarUrl: "",
  });
  const [editingTestimonialId, setEditingTestimonialId] = useState<string | null>(null);
  const [testimonialDraft, setTestimonialDraft] = useState<TestimonialItem | null>(null);

  // JSON import string
  const [jsonInput, setJsonInput] = useState("");
  const [importStatus, setImportStatus] = useState("");

  // Auth Handlers
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (!loginPassword) {
      setAuthError("Please enter your admin password.");
      return;
    }
    setAuthSubmitting(true);
    const res = await loginAdmin(loginPassword);
    setAuthSubmitting(false);
    if (res.success) {
      setLoginPassword("");
      setAuthError("");
    } else {
      setAuthError(res.error || "Incorrect admin password.");
    }
  };

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (claimPassword.length < 8) {
      setAuthError("Password must be at least 8 characters long.");
      return;
    }
    if (claimPassword !== claimConfirmPassword) {
      setAuthError("Passwords do not match.");
      return;
    }
    setAuthSubmitting(true);
    const res = await claimAdminPassword(claimPassword, claimConfirmPassword);
    setAuthSubmitting(false);
    if (res.success) {
      setClaimPassword("");
      setClaimConfirmPassword("");
      setAuthError("");
      setActionBanner({
        type: "success",
        text: "Admin password saved on the server and workspace unlocked.",
      });
    } else {
      setAuthError(res.error || "Could not set admin password.");
    }
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangePassFeedback(null);
    const res = await changeAdminPassword(
      currentPasswordInput,
      newPasswordInput,
      confirmNewPasswordInput,
    );
    if (res.success) {
      setCurrentPasswordInput("");
      setNewPasswordInput("");
      setConfirmNewPasswordInput("");
      setChangePassFeedback({ type: "success", text: "Password updated successfully." });
      setTimeout(() => {
        setShowChangePassword(false);
        setChangePassFeedback(null);
      }, 1500);
    } else {
      setChangePassFeedback({
        type: "error",
        text: res.error || "Could not update password.",
      });
    }
  };

  // Drag Helpers
  const makeDragProps = (
    listKey: string,
    index: number,
    onReorder: (fromIndex: number, toIndex: number) => void,
  ) => {
    const itemKey = `${listKey}:${index}`;
    const isArmed = dragArmedKey === itemKey;
    const isOver = dragOverKey === itemKey && dragState?.listKey === listKey;
    return {
      draggable: isArmed,
      onDragStart: (e: React.DragEvent) => {
        if (!isArmed) {
          e.preventDefault();
          return;
        }
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", String(index));
        setDragState({ listKey, fromIndex: index });
      },
      onDragOver: (e: React.DragEvent) => {
        if (dragState?.listKey !== listKey) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        if (dragOverKey !== itemKey) {
          setDragOverKey(itemKey);
        }
      },
      onDrop: (e: React.DragEvent) => {
        if (dragState?.listKey !== listKey) return;
        e.preventDefault();
        const from = dragState.fromIndex;
        setDragState(null);
        setDragOverKey(null);
        setDragArmedKey(null);
        if (from !== index) {
          onReorder(from, index);
        }
      },
      onDragEnd: () => {
        setDragState(null);
        setDragOverKey(null);
        setDragArmedKey(null);
      },
      isOver,
      isDragging: dragState?.listKey === listKey && dragState.fromIndex === index,
    };
  };

  // Supabase & Backup Handlers
  const handleSaveSupabaseConfig = async () => {
    saveSupabaseConfig(supabaseUrl, supabaseKey);
    setIsTesting(true);
    await checkSupabase();
    setIsTesting(false);
    setActionBanner({
      type: "info",
      text: "Supabase connection configuration saved and tested.",
    });
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(generateSupabaseSQL());
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const handleExportBackup = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(exportBackupJson());
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute(
      "download",
      `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`,
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportBackup = () => {
    if (!jsonInput.trim()) return;
    const res = importBackupJson(jsonInput);
    setImportStatus(res.message);
  };

  // CRUD Submission Handlers
  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.name.trim()) return;
    const techArr = newProject.technologies
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const nextId = `proj_${Date.now()}`;

    upsertProject({
      id: nextId,
      name: newProject.name.trim(),
      category: newProject.category.trim() || "ROBOTICS",
      description: newProject.description.trim(),
      detail: (newProject.detail || newProject.description).trim(),
      technologies: techArr.length > 0 ? techArr : ["Robotics"],
      icon: newProject.icon,
      imageUrl: normalizeImageUrl(newProject.imageUrl) || undefined,
      liveUrl: sanitizeExternalUrl(newProject.liveUrl),
      githubUrl: sanitizeExternalUrl(newProject.githubUrl),
    });

    setNewProject({
      name: "",
      category: "ROBOTICS",
      description: "",
      detail: "",
      technologies: "C++, ROS, Sensors",
      icon: "bot",
      imageUrl: "",
      liveUrl: "",
      githubUrl: "",
    });
    setShowNewProject(false);
    setActionBanner({ type: "success", text: "New project added." });
  };

  const handleAddAchievement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAchievement.title.trim()) return;
    const nextId = `ach_${Date.now()}`;

    upsertAchievement({
      id: nextId,
      title: newAchievement.title.trim(),
      position: newAchievement.position.trim() || "Awardee",
      participants: newAchievement.participants.trim() || "National Event",
      description: newAchievement.description.trim(),
      detail: (newAchievement.detail || newAchievement.description).trim(),
      imageUrl: normalizeImageUrl(newAchievement.imageUrl) || undefined,
    });

    setNewAchievement({
      title: "",
      position: "1st Place",
      participants: "30+ Teams",
      description: "",
      detail: "",
      imageUrl: "",
    });
    setShowNewAchievement(false);
    setActionBanner({ type: "success", text: "New achievement added." });
  };

  const handleAddSkillGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillGroup.title.trim()) return;
    const initialSkills = newSkillGroup.firstSkillName.trim()
      ? [
          {
            name: newSkillGroup.firstSkillName.trim(),
            level: Math.min(100, Math.max(0, Number(newSkillGroup.firstSkillLevel) || 80)),
          },
        ]
      : [];

    upsertSkillGroup({
      id: `skill_${Date.now()}`,
      title: newSkillGroup.title.trim(),
      icon: newSkillGroup.icon,
      skills: initialSkills,
    });

    setNewSkillGroup({ title: "", icon: "cpu", firstSkillName: "", firstSkillLevel: 85 });
    setShowNewSkillGroup(false);
    setActionBanner({ type: "success", text: "New skill group created." });
  };

  const handleAddSkillToGroup = (group: SkillGroupItem) => {
    const trimmed = newSkillDraft.name.trim();
    if (!trimmed) return;
    const clampedLevel = Math.min(100, Math.max(0, Number(newSkillDraft.level) || 80));
    upsertSkillGroup({
      ...group,
      skills: [...group.skills, { name: trimmed, level: clampedLevel }],
    });
    setNewSkillDraft({ name: "", level: 80 });
    setAddingSkillToGroupId(null);
    setActionBanner({ type: "success", text: `Added "${trimmed}" to ${group.title}.` });
  };

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newService.title.trim()) return;
    const num = newService.number.trim() || String(state.services.length + 1).padStart(2, "0");
    upsertService({
      id: `service_${Date.now()}`,
      number: num,
      title: newService.title.trim(),
      description: newService.description.trim(),
      icon: newService.icon,
    });
    setNewService({ number: "", title: "", description: "", icon: "layers" });
    setShowNewService(false);
    setActionBanner({ type: "success", text: "New service added." });
  };

  const handleAddCertification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCert.title.trim()) return;
    upsertCertification({
      id: `cert_${Date.now()}`,
      title: newCert.title.trim(),
      organization: newCert.organization.trim() || "Online Academy",
      year: newCert.year.trim() || new Date().getFullYear().toString(),
      credentialUrl: sanitizeExternalUrl(newCert.credentialUrl),
    });
    setNewCert({
      title: "",
      organization: "",
      year: new Date().getFullYear().toString(),
      credentialUrl: "",
    });
    setShowNewCert(false);
    setActionBanner({ type: "success", text: "New certificate added." });
  };

  const handleAddTestimonial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTestimonial.name.trim() || !newTestimonial.quote.trim()) return;
    upsertTestimonial({
      id: `test_${Date.now()}`,
      name: newTestimonial.name.trim(),
      role: newTestimonial.role.trim(),
      quote: newTestimonial.quote.trim(),
      avatarUrl: normalizeImageUrl(newTestimonial.avatarUrl) || undefined,
    });
    setNewTestimonial({ quote: "", name: "", role: "", avatarUrl: "" });
    setShowNewTestimonial(false);
    setActionBanner({ type: "success", text: "New testimonial added." });
  };

  return (
    <Dialog open={isManagerOpen} onOpenChange={(open) => !open && closeManager()}>
      <DialogContent
        className={`max-h-[92vh] ${
          isAdminAuthenticated ? "max-w-4xl" : "max-w-md"
        } overflow-hidden flex flex-col p-0 gap-0 bg-card text-card-foreground border-border shadow-2xl`}
      >
        <DialogHeader className="p-5 sm:p-6 pb-4 border-b border-border bg-muted/30">
          <div className="flex flex-wrap items-center justify-between gap-3 pr-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                {isAdminAuthenticated ? <Database size={18} /> : <Lock size={18} />}
              </div>
              <div>
                <DialogTitle className="text-lg sm:text-xl font-bold tracking-tight">
                  {isAdminAuthenticated
                    ? "Portfolio Admin Manager"
                    : adminAuthStatus?.needsSetup
                      ? "Set Admin Password"
                      : "Admin Sign In"}
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  {isAdminAuthenticated
                    ? "Manage cards, toggle on-page Edit Mode, reorder sections, and sync Supabase."
                    : adminAuthStatus?.needsSetup
                      ? "Create a password on the server to protect your portfolio admin controls."
                      : "Enter your admin password to manage portfolio cards and database settings."}
                </DialogDescription>
              </div>
            </div>

            {isAdminAuthenticated && (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={editMode ? "default" : "outline"}
                  onClick={toggleEditMode}
                  className={`h-8 text-xs font-semibold gap-1.5 whitespace-nowrap ${
                    editMode
                      ? "bg-amber-500 hover:bg-amber-600 text-slate-950 border-amber-500"
                      : ""
                  }`}
                >
                  <Pencil size={13} />
                  {editMode ? "Edit Mode: ON" : "Edit Mode: OFF"}
                </Button>

                {adminAuthStatus?.canChangePassword && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setShowChangePassword((v) => !v);
                      setChangePassFeedback(null);
                    }}
                    className="h-8 text-xs gap-1.5 whitespace-nowrap"
                    title="Change Admin Password"
                  >
                    <KeyRound size={13} /> Password
                  </Button>
                )}

                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={logoutAdmin}
                  className="h-8 text-xs gap-1.5 text-muted-foreground hover:text-foreground whitespace-nowrap"
                  title="Lock Admin Panel"
                >
                  <LogOut size={13} /> Lock
                </Button>
              </div>
            )}
          </div>
        </DialogHeader>

        {/* AUTH GATE WHEN NOT AUTHENTICATED */}
        {!isAdminAuthenticated ? (
          <div className="p-6 space-y-4">
            {isAuthChecking && !adminAuthStatus ? (
              <div className="py-8 flex flex-col items-center justify-center gap-2 text-xs text-muted-foreground">
                <RefreshCw size={18} className="animate-spin text-primary" />
                <span>Checking server authentication status...</span>
              </div>
            ) : adminAuthStatus?.needsSetup ? (
              <form onSubmit={handleClaimSubmit} className="space-y-4">
                <div className="p-3 rounded-md border border-border bg-muted/40 text-xs text-muted-foreground leading-relaxed">
                  First-time setup: no environment passcode is configured yet. Choose a strong
                  password (min 8 characters) to lock admin editing and database sync.
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="claim-password" className="text-xs font-semibold">
                    New Admin Password
                  </Label>
                  <div className="relative">
                    <Input
                      id="claim-password"
                      type={showAuthPassword ? "text" : "password"}
                      value={claimPassword}
                      onChange={(e) => setClaimPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      autoFocus
                      required
                      minLength={8}
                      className="pr-9"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAuthPassword((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      aria-label={showAuthPassword ? "Hide password" : "Show password"}
                    >
                      {showAuthPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="claim-password-confirm" className="text-xs font-semibold">
                    Confirm Admin Password
                  </Label>
                  <Input
                    id="claim-password-confirm"
                    type={showAuthPassword ? "text" : "password"}
                    value={claimConfirmPassword}
                    onChange={(e) => setClaimConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    required
                    minLength={8}
                  />
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="text-xs p-2.5 rounded-md border border-destructive/40 bg-destructive/10 text-destructive flex items-center gap-2"
                  >
                    <AlertCircle size={14} className="shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  <Button type="button" variant="ghost" size="sm" onClick={closeManager}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={authSubmitting} className="gap-1.5">
                    {authSubmitting ? (
                      <RefreshCw size={14} className="animate-spin" />
                    ) : (
                      <KeyRound size={14} />
                    )}
                    Set Password &amp; Unlock
                  </Button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="admin-password" className="text-xs font-semibold">
                    Admin Password
                  </Label>
                  <div className="relative">
                    <Input
                      id="admin-password"
                      type={showAuthPassword ? "text" : "password"}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter admin password"
                      autoFocus
                      required
                      className="pr-9"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAuthPassword((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      aria-label={showAuthPassword ? "Hide password" : "Show password"}
                    >
                      {showAuthPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="text-xs p-2.5 rounded-md border border-destructive/40 bg-destructive/10 text-destructive flex items-center gap-2"
                  >
                    <AlertCircle size={14} className="shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  <Button type="button" variant="ghost" size="sm" onClick={closeManager}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={authSubmitting} className="gap-1.5">
                    {authSubmitting ? (
                      <RefreshCw size={14} className="animate-spin" />
                    ) : (
                      <Lock size={14} />
                    )}
                    Unlock Admin Panel
                  </Button>
                </div>
              </form>
            )}
          </div>
        ) : (
          /* AUTHENTICATED ADMIN WORKSPACE */
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
            {/* Inline Change Password Drawer */}
            {showChangePassword && adminAuthStatus?.canChangePassword && (
              <form
                onSubmit={handleChangePasswordSubmit}
                className="p-4 rounded-lg border border-border bg-muted/30 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold flex items-center gap-1.5">
                    <KeyRound size={13} /> Change Admin Password
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowChangePassword(false)}
                    className="text-muted-foreground hover:text-foreground"
                    aria-label="Close password form"
                  >
                    <X size={14} />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <Input
                    type="password"
                    placeholder="Current password"
                    value={currentPasswordInput}
                    onChange={(e) => setCurrentPasswordInput(e.target.value)}
                    required
                    className="h-8 text-xs"
                  />
                  <Input
                    type="password"
                    placeholder="New password (min 8)"
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    required
                    minLength={8}
                    className="h-8 text-xs"
                  />
                  <Input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmNewPasswordInput}
                    onChange={(e) => setConfirmNewPasswordInput(e.target.value)}
                    required
                    minLength={8}
                    className="h-8 text-xs"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs">
                    {changePassFeedback && (
                      <span
                        className={
                          changePassFeedback.type === "success"
                            ? "text-emerald-500"
                            : "text-destructive"
                        }
                      >
                        {changePassFeedback.text}
                      </span>
                    )}
                  </div>
                  <Button type="submit" size="sm" className="h-7 text-xs">
                    Update Password
                  </Button>
                </div>
              </form>
            )}

            {/* Inline Status Feedback Banner */}
            {actionBanner && (
              <div
                role="status"
                className={`text-xs px-3 py-2 rounded-md border flex items-center justify-between gap-2 ${
                  actionBanner.type === "error"
                    ? "bg-destructive/10 border-destructive/30 text-destructive"
                    : actionBanner.type === "success"
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                      : "bg-muted/60 border-border text-foreground"
                }`}
              >
                <span className="flex items-center gap-2">
                  {actionBanner.type === "success" ? (
                    <Check size={14} />
                  ) : (
                    <AlertCircle size={14} />
                  )}
                  {actionBanner.text}
                </span>
                <button
                  type="button"
                  onClick={() => setActionBanner(null)}
                  className="opacity-70 hover:opacity-100"
                  aria-label="Dismiss message"
                >
                  <X size={13} />
                </button>
              </div>
            )}

            <Tabs value={activeManagerTab} onValueChange={(t) => openManager(t)}>
              <TabsList className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 mb-5 w-full h-auto p-1 bg-muted/50 rounded-lg border border-border gap-1">
                <TabsTrigger
                  value="supabase"
                  className="text-xs py-2 gap-1.5 data-[state=active]:bg-background whitespace-nowrap"
                >
                  <Database size={13} /> Supabase
                </TabsTrigger>
                <TabsTrigger
                  value="profile"
                  className="text-xs py-2 gap-1.5 data-[state=active]:bg-background whitespace-nowrap"
                >
                  <User size={13} /> Profile
                </TabsTrigger>
                <TabsTrigger
                  value="projects"
                  className="text-xs py-2 gap-1.5 data-[state=active]:bg-background whitespace-nowrap"
                >
                  <FolderGit2 size={13} /> Projects ({state.projects.length})
                </TabsTrigger>
                <TabsTrigger
                  value="achievements"
                  className="text-xs py-2 gap-1.5 data-[state=active]:bg-background whitespace-nowrap"
                >
                  <Trophy size={13} /> Awards ({state.achievements.length})
                </TabsTrigger>
                <TabsTrigger
                  value="skills"
                  className="text-xs py-2 gap-1.5 data-[state=active]:bg-background whitespace-nowrap"
                >
                  <Sliders size={13} /> Skills ({state.skillGroups.length})
                </TabsTrigger>
                <TabsTrigger
                  value="services"
                  className="text-xs py-2 gap-1.5 data-[state=active]:bg-background whitespace-nowrap"
                >
                  <Sparkles size={13} /> Services ({state.services.length})
                </TabsTrigger>
                <TabsTrigger
                  value="credentials"
                  className="text-xs py-2 gap-1.5 data-[state=active]:bg-background whitespace-nowrap"
                >
                  <Award size={13} /> Certs &amp; Reviews
                </TabsTrigger>
              </TabsList>

              {/* TAB: SUPABASE */}
              <TabsContent value="supabase" className="space-y-6 m-0">
                <div className="rounded-lg border border-border bg-card p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-base flex items-center gap-2">
                        <Database className="text-primary" size={17} /> Supabase Cloud Database
                        Connection
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Status:{" "}
                        <strong>
                          {supabaseStatus === "connected"
                            ? "Connected"
                            : supabaseStatus === "error"
                              ? "Sync Issue"
                              : "Local Storage Mode"}
                        </strong>{" "}
                        · Card order and edits sync automatically when connected.
                      </p>
                    </div>
                    <Button variant="outline" size="sm" asChild className="gap-1.5 text-xs">
                      <a
                        href="https://supabase.com/dashboard"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open Supabase Dashboard <ExternalLink size={12} />
                      </a>
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="supabase-url" className="text-xs font-semibold">
                        Project URL
                      </Label>
                      <Input
                        id="supabase-url"
                        placeholder="https://xyzcompany.supabase.co"
                        value={supabaseUrl}
                        onChange={(e) => setSupabaseUrl(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="supabase-key" className="text-xs font-semibold">
                        Anon / Public API Key
                      </Label>
                      <Input
                        id="supabase-key"
                        type="password"
                        placeholder="eyJhbGciOiJIUzI1NiIsIn..."
                        value={supabaseKey}
                        onChange={(e) => setSupabaseKey(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    <Button
                      size="sm"
                      onClick={handleSaveSupabaseConfig}
                      disabled={isTesting}
                      className="gap-1.5"
                    >
                      <Check size={14} /> Save &amp; Test Connection
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        const res = await pushToSupabase();
                        setActionBanner({
                          type: res.success ? "success" : "error",
                          text: res.message,
                        });
                      }}
                      disabled={isSyncing}
                      className="gap-1.5"
                    >
                      <RefreshCw size={14} className={isSyncing ? "animate-spin" : ""} /> Push All
                      Local Cards to Supabase
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        const res = await pullFromSupabase();
                        setActionBanner({
                          type: res.success ? "success" : "error",
                          text: res.message,
                        });
                      }}
                      disabled={isSyncing}
                      className="gap-1.5"
                    >
                      <Download size={14} /> Pull Latest from Supabase
                    </Button>
                  </div>

                  {statusMessage && (
                    <div className="text-xs p-3 rounded-md bg-muted/60 border border-border flex items-start gap-2">
                      <AlertCircle size={15} className="text-primary mt-0.5 shrink-0" />
                      <span>{statusMessage}</span>
                    </div>
                  )}
                </div>

                {/* SQL Schema Generator */}
                <div className="rounded-lg border border-border bg-card p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-sm">
                        Supabase Database Setup Script (SQL)
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Run this script in your Supabase SQL Editor to create all required tables,
                        RLS policies, and storage bucket.
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleCopySql}
                      className="gap-1.5 text-xs"
                    >
                      {copiedSql ? (
                        <Check size={14} className="text-emerald-500" />
                      ) : (
                        <Copy size={14} />
                      )}
                      {copiedSql ? "Copied to Clipboard!" : "Copy SQL Script"}
                    </Button>
                  </div>
                  <div className="bg-muted p-3 rounded font-mono text-[11px] max-h-40 overflow-y-auto text-muted-foreground whitespace-pre leading-relaxed">
                    {generateSupabaseSQL()}
                  </div>
                </div>

                {/* Backups and Local State Management */}
                <div className="rounded-lg border border-border bg-card p-5 space-y-4">
                  <h3 className="font-semibold text-sm">Offline Backup &amp; Data Reset</h3>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleExportBackup}
                      className="gap-1.5 text-xs"
                    >
                      <Download size={14} /> Export Backup (JSON)
                    </Button>

                    {!confirmResetPending ? (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setConfirmResetPending(true)}
                        className="gap-1.5 text-xs"
                      >
                        <RotateCcw size={14} /> Reset Cards to Default
                      </Button>
                    ) : (
                      <div className="flex items-center gap-2 bg-destructive/10 border border-destructive/30 px-2.5 py-1 rounded-md">
                        <span className="text-xs text-destructive font-medium">
                          Reset all cards?
                        </span>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="h-6 text-xs px-2"
                          onClick={() => {
                            resetToDefaults();
                            setConfirmResetPending(false);
                            setActionBanner({
                              type: "info",
                              text: "Portfolio data restored to defaults.",
                            });
                          }}
                        >
                          Confirm Reset
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 text-xs px-2"
                          onClick={() => setConfirmResetPending(false)}
                        >
                          Cancel
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 pt-2">
                    <Label className="text-xs font-semibold">Restore / Import Data from JSON</Label>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Paste exported portfolio JSON here..."
                        value={jsonInput}
                        onChange={(e) => setJsonInput(e.target.value)}
                      />
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={handleImportBackup}
                        className="shrink-0"
                      >
                        Import JSON
                      </Button>
                    </div>
                    {importStatus && (
                      <p className="text-xs text-muted-foreground">{importStatus}</p>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* TAB: PROFILE & HERO */}
              <TabsContent value="profile" className="space-y-5 m-0">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="prof-name">Full Name</Label>
                    <Input
                      id="prof-name"
                      value={state.profile.name}
                      onChange={(e) => updateProfile({ name: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="prof-avail">Availability Badge</Label>
                    <Input
                      id="prof-avail"
                      value={state.profile.availability}
                      onChange={(e) => updateProfile({ availability: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="prof-roles">Roles (comma-separated for hero title)</Label>
                    <Input
                      id="prof-roles"
                      value={state.profile.roles.join(", ")}
                      onChange={(e) =>
                        updateProfile({
                          roles: e.target.value
                            .split(",")
                            .map((r) => r.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="prof-tagline">Typing Tagline</Label>
                    <Input
                      id="prof-tagline"
                      value={state.profile.tagline}
                      onChange={(e) => updateProfile({ tagline: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-border">
                  <h4 className="text-sm font-semibold">About Section Content</h4>
                  <div>
                    <Label htmlFor="prof-lead">About Lead Line (bold opening)</Label>
                    <Input
                      id="prof-lead"
                      value={state.profile.aboutLead}
                      onChange={(e) => updateProfile({ aboutLead: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="prof-p1">First Paragraph</Label>
                    <Textarea
                      id="prof-p1"
                      rows={3}
                      value={state.profile.aboutParagraph1}
                      onChange={(e) => updateProfile({ aboutParagraph1: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="prof-p2">Second Paragraph</Label>
                    <Textarea
                      id="prof-p2"
                      rows={3}
                      value={state.profile.aboutParagraph2}
                      onChange={(e) => updateProfile({ aboutParagraph2: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border">
                  <div>
                    <Label htmlFor="prof-email">Contact Email</Label>
                    <Input
                      id="prof-email"
                      value={state.profile.contactEmail}
                      onChange={(e) => updateProfile({ contactEmail: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="prof-loc">Location</Label>
                    <Input
                      id="prof-loc"
                      value={state.profile.contactLocation}
                      onChange={(e) => updateProfile({ contactLocation: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="prof-resume">Resume PDF Link</Label>
                    <Input
                      id="prof-resume"
                      value={state.profile.resumeUrl}
                      onChange={(e) => updateProfile({ resumeUrl: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="prof-hero-img">Custom Hero Background Image URL</Label>
                    <Input
                      id="prof-hero-img"
                      placeholder="Leave empty to use default workshop robotics hero"
                      value={state.profile.heroImageUrl}
                      onChange={(e) => updateProfile({ heroImageUrl: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-border">
                  <h4 className="text-sm font-semibold">Social Links</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(
                      [
                        ["github", "GitHub URL"],
                        ["linkedin", "LinkedIn URL"],
                        ["instagram", "Instagram URL"],
                        ["twitter", "X / Twitter URL"],
                        ["youtube", "YouTube URL"],
                        ["portfolio", "Portfolio Website URL"],
                      ] as const
                    ).map(([key, label]) => (
                      <div key={key}>
                        <Label htmlFor={`prof-soc-${key}`} className="text-xs">
                          {label}
                        </Label>
                        <Input
                          id={`prof-soc-${key}`}
                          placeholder="https://..."
                          value={state.profile.socialLinks?.[key] || ""}
                          onChange={(e) =>
                            updateProfile({
                              socialLinks: {
                                ...state.profile.socialLinks,
                                [key]: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>

              {/* TAB: PROJECTS (WITH DRAG & DROP + ARROWS + INLINE EDIT) */}
              <TabsContent value="projects" className="space-y-4 m-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold">Dynamic Project Cards</h3>
                    <p className="text-xs text-muted-foreground">
                      Drag handles or use arrows to reorder. Positions #01–#08 lead on the main
                      grid.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setShowNewProject((v) => !v)}
                    className="gap-1.5 text-xs"
                  >
                    <Plus size={14} /> Add Project
                  </Button>
                </div>

                {showNewProject && (
                  <form
                    onSubmit={handleAddProject}
                    className="p-4 rounded-lg border border-primary/30 bg-primary/5 space-y-3"
                  >
                    <h4 className="font-semibold text-xs text-primary uppercase tracking-wider">
                      New Project Card
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <Input
                        required
                        placeholder="Project Name *"
                        value={newProject.name}
                        onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                      />
                      <Input
                        placeholder="Category (e.g. ROBOTICS)"
                        value={newProject.category}
                        onChange={(e) => setNewProject({ ...newProject, category: e.target.value })}
                      />
                      <select
                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                        value={newProject.icon}
                        onChange={(e) => setNewProject({ ...newProject, icon: e.target.value })}
                      >
                        {ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Textarea
                      placeholder="Short summary (shown on card)"
                      rows={2}
                      value={newProject.description}
                      onChange={(e) =>
                        setNewProject({ ...newProject, description: e.target.value })
                      }
                    />
                    <Textarea
                      placeholder="Full project details (shown in modal)"
                      rows={2}
                      value={newProject.detail}
                      onChange={(e) => setNewProject({ ...newProject, detail: e.target.value })}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <Input
                        placeholder="Technologies (comma separated)"
                        value={newProject.technologies}
                        onChange={(e) =>
                          setNewProject({ ...newProject, technologies: e.target.value })
                        }
                      />
                      <Input
                        placeholder="Live Demo URL"
                        value={newProject.liveUrl}
                        onChange={(e) => setNewProject({ ...newProject, liveUrl: e.target.value })}
                      />
                      <Input
                        placeholder="GitHub URL"
                        value={newProject.githubUrl}
                        onChange={(e) =>
                          setNewProject({ ...newProject, githubUrl: e.target.value })
                        }
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowNewProject(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" size="sm">
                        Save Project Card
                      </Button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {state.projects.map((project, idx) => {
                    const dragProps = makeDragProps("projects", idx, reorderProjects);
                    const isEditing = editingProjectId === project.id && projectDraft;
                    const deleteKey = `project:${project.id}`;
                    return (
                      <div
                        key={project.id}
                        draggable={dragProps.draggable}
                        onDragStart={dragProps.onDragStart}
                        onDragOver={dragProps.onDragOver}
                        onDrop={dragProps.onDrop}
                        onDragEnd={dragProps.onDragEnd}
                        className={`rounded-md border bg-card transition-colors ${
                          dragProps.isOver
                            ? "border-primary bg-primary/5"
                            : "border-border hover:bg-muted/20"
                        } ${dragProps.isDragging ? "opacity-50" : ""}`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 p-3">
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <button
                              type="button"
                              onPointerDown={() => setDragArmedKey(`projects:${idx}`)}
                              onPointerUp={() => setDragArmedKey(null)}
                              className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground p-1 rounded"
                              title="Drag to reorder"
                              aria-label={`Drag to reorder ${project.name}`}
                            >
                              <GripVertical size={15} />
                            </button>

                            <span className="font-mono text-xs tabular-nums text-muted-foreground w-7 shrink-0">
                              #{String(idx + 1).padStart(2, "0")}
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <strong className="text-sm truncate">{project.name}</strong>
                                <span className="text-[11px] uppercase text-muted-foreground font-semibold">
                                  {project.category}
                                </span>
                                {state.projects.length > 8 && (
                                  <span className="text-[10px] font-mono text-muted-foreground">
                                    · {idx < 8 ? "Main 3×3" : "Archive"}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground line-clamp-1">
                                {project.description}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={idx === 0}
                              onClick={() => reorderProjects(idx, idx - 1)}
                              title="Move Up"
                            >
                              <ArrowUp size={13} />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={idx === state.projects.length - 1}
                              onClick={() => reorderProjects(idx, idx + 1)}
                              title="Move Down"
                            >
                              <ArrowDown size={13} />
                            </Button>

                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs px-2"
                              onClick={() => {
                                if (isEditing) {
                                  setEditingProjectId(null);
                                  setProjectDraft(null);
                                } else {
                                  setEditingProjectId(project.id);
                                  setProjectDraft({ ...project });
                                }
                              }}
                            >
                              {isEditing ? "Close" : "Edit"}
                            </Button>

                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-7 text-xs px-2"
                              onClick={() => setEditingCard({ kind: "project", id: project.id })}
                              title="Edit Gallery & Cover Media"
                            >
                              Media
                            </Button>

                            {confirmDeleteKey === deleteKey ? (
                              <div className="flex items-center gap-1 ml-1">
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  className="h-7 text-[11px] px-2"
                                  onClick={() => {
                                    deleteProject(project.id);
                                    setConfirmDeleteKey(null);
                                  }}
                                >
                                  Delete
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 text-[11px] px-1.5"
                                  onClick={() => setConfirmDeleteKey(null)}
                                >
                                  No
                                </Button>
                              </div>
                            ) : (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-destructive hover:bg-destructive/10"
                                onClick={() => setConfirmDeleteKey(deleteKey)}
                                title="Delete project"
                              >
                                <Trash2 size={14} />
                              </Button>
                            )}
                          </div>
                        </div>

                        {isEditing && projectDraft && (
                          <div className="border-t border-border p-3 bg-muted/20 space-y-2.5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <Input
                                value={projectDraft.name}
                                onChange={(e) =>
                                  setProjectDraft({ ...projectDraft, name: e.target.value })
                                }
                                placeholder="Project Name"
                                className="h-8 text-xs"
                              />
                              <Input
                                value={projectDraft.category}
                                onChange={(e) =>
                                  setProjectDraft({ ...projectDraft, category: e.target.value })
                                }
                                placeholder="Category"
                                className="h-8 text-xs"
                              />
                            </div>
                            <Input
                              value={projectDraft.description}
                              onChange={(e) =>
                                setProjectDraft({ ...projectDraft, description: e.target.value })
                              }
                              placeholder="Short description"
                              className="h-8 text-xs"
                            />
                            <Textarea
                              rows={2}
                              value={projectDraft.detail}
                              onChange={(e) =>
                                setProjectDraft({ ...projectDraft, detail: e.target.value })
                              }
                              placeholder="Detailed overview"
                              className="text-xs"
                            />
                            <div className="flex justify-end gap-2">
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="h-7 text-xs"
                                onClick={() => {
                                  setEditingProjectId(null);
                                  setProjectDraft(null);
                                }}
                              >
                                Cancel
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                className="h-7 text-xs gap-1"
                                onClick={() => {
                                  upsertProject(projectDraft);
                                  setEditingProjectId(null);
                                  setProjectDraft(null);
                                  setActionBanner({
                                    type: "success",
                                    text: `Updated "${projectDraft.name}".`,
                                  });
                                }}
                              >
                                <Save size={12} /> Save
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </TabsContent>

              {/* TAB: ACHIEVEMENTS (WITH DRAG & DROP + ARROWS + INLINE EDIT) */}
              <TabsContent value="achievements" className="space-y-4 m-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold">Dynamic Achievements &amp; Awards</h3>
                    <p className="text-xs text-muted-foreground">
                      Drag handles or use arrows to set display order. Positions #01–#08 lead on the
                      main grid.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setShowNewAchievement((v) => !v)}
                    className="gap-1.5 text-xs"
                  >
                    <Plus size={14} /> Add Achievement
                  </Button>
                </div>

                {showNewAchievement && (
                  <form
                    onSubmit={handleAddAchievement}
                    className="p-4 rounded-lg border border-primary/30 bg-primary/5 space-y-3"
                  >
                    <h4 className="font-semibold text-xs text-primary uppercase tracking-wider">
                      New Achievement Card
                    </h4>
                    <Input
                      required
                      placeholder="Achievement Title *"
                      value={newAchievement.title}
                      onChange={(e) =>
                        setNewAchievement({ ...newAchievement, title: e.target.value })
                      }
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Input
                        placeholder="Position / Award (e.g. Champion)"
                        value={newAchievement.position}
                        onChange={(e) =>
                          setNewAchievement({ ...newAchievement, position: e.target.value })
                        }
                      />
                      <Input
                        placeholder="Participants / Teams (e.g. 50 Teams)"
                        value={newAchievement.participants}
                        onChange={(e) =>
                          setNewAchievement({ ...newAchievement, participants: e.target.value })
                        }
                      />
                    </div>
                    <Textarea
                      placeholder="Summary"
                      rows={2}
                      value={newAchievement.description}
                      onChange={(e) =>
                        setNewAchievement({ ...newAchievement, description: e.target.value })
                      }
                    />
                    <Textarea
                      placeholder="Full Details & Story"
                      rows={2}
                      value={newAchievement.detail}
                      onChange={(e) =>
                        setNewAchievement({ ...newAchievement, detail: e.target.value })
                      }
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowNewAchievement(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" size="sm">
                        Save Achievement
                      </Button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {state.achievements.map((item, idx) => {
                    const dragProps = makeDragProps("achievements", idx, reorderAchievements);
                    const isEditing = editingAchievementId === item.id && achievementDraft;
                    const deleteKey = `ach:${item.id}`;
                    return (
                      <div
                        key={item.id}
                        draggable={dragProps.draggable}
                        onDragStart={dragProps.onDragStart}
                        onDragOver={dragProps.onDragOver}
                        onDrop={dragProps.onDrop}
                        onDragEnd={dragProps.onDragEnd}
                        className={`rounded-md border bg-card transition-colors ${
                          dragProps.isOver
                            ? "border-primary bg-primary/5"
                            : "border-border hover:bg-muted/20"
                        } ${dragProps.isDragging ? "opacity-50" : ""}`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 p-3">
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <button
                              type="button"
                              onPointerDown={() => setDragArmedKey(`achievements:${idx}`)}
                              onPointerUp={() => setDragArmedKey(null)}
                              className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground p-1 rounded"
                              title="Drag to reorder"
                              aria-label={`Drag to reorder ${item.title}`}
                            >
                              <GripVertical size={15} />
                            </button>

                            <span className="font-mono text-xs tabular-nums text-muted-foreground w-7 shrink-0">
                              #{String(idx + 1).padStart(2, "0")}
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <strong className="text-sm truncate">{item.title}</strong>
                                <span className="text-[11px] text-muted-foreground">
                                  {item.position} · {item.participants}
                                </span>
                                {state.achievements.length > 8 && (
                                  <span className="text-[10px] font-mono text-muted-foreground">
                                    · {idx < 8 ? "Main 3×3" : "Archive"}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground line-clamp-1">
                                {item.description}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={idx === 0}
                              onClick={() => reorderAchievements(idx, idx - 1)}
                              title="Move Up"
                            >
                              <ArrowUp size={13} />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={idx === state.achievements.length - 1}
                              onClick={() => reorderAchievements(idx, idx + 1)}
                              title="Move Down"
                            >
                              <ArrowDown size={13} />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs px-2"
                              onClick={() => {
                                if (isEditing) {
                                  setEditingAchievementId(null);
                                  setAchievementDraft(null);
                                } else {
                                  setEditingAchievementId(item.id);
                                  setAchievementDraft({ ...item });
                                }
                              }}
                            >
                              {isEditing ? "Close" : "Edit"}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-7 text-xs px-2"
                              onClick={() => setEditingCard({ kind: "achievement", id: item.id })}
                              title="Edit Gallery & Cover Media"
                            >
                              Media
                            </Button>

                            {confirmDeleteKey === deleteKey ? (
                              <div className="flex items-center gap-1 ml-1">
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  className="h-7 text-[11px] px-2"
                                  onClick={() => {
                                    deleteAchievement(item.id);
                                    setConfirmDeleteKey(null);
                                  }}
                                >
                                  Delete
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 text-[11px] px-1.5"
                                  onClick={() => setConfirmDeleteKey(null)}
                                >
                                  No
                                </Button>
                              </div>
                            ) : (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-destructive hover:bg-destructive/10"
                                onClick={() => setConfirmDeleteKey(deleteKey)}
                                title="Delete achievement"
                              >
                                <Trash2 size={14} />
                              </Button>
                            )}
                          </div>
                        </div>

                        {isEditing && achievementDraft && (
                          <div className="border-t border-border p-3 bg-muted/20 space-y-2.5">
                            <Input
                              value={achievementDraft.title}
                              onChange={(e) =>
                                setAchievementDraft({ ...achievementDraft, title: e.target.value })
                              }
                              placeholder="Achievement Title"
                              className="h-8 text-xs"
                            />
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <Input
                                value={achievementDraft.position}
                                onChange={(e) =>
                                  setAchievementDraft({
                                    ...achievementDraft,
                                    position: e.target.value,
                                  })
                                }
                                placeholder="Position / Award"
                                className="h-8 text-xs"
                              />
                              <Input
                                value={achievementDraft.participants}
                                onChange={(e) =>
                                  setAchievementDraft({
                                    ...achievementDraft,
                                    participants: e.target.value,
                                  })
                                }
                                placeholder="Participants"
                                className="h-8 text-xs"
                              />
                            </div>
                            <Input
                              value={achievementDraft.description}
                              onChange={(e) =>
                                setAchievementDraft({
                                  ...achievementDraft,
                                  description: e.target.value,
                                })
                              }
                              placeholder="Short summary"
                              className="h-8 text-xs"
                            />
                            <Textarea
                              rows={2}
                              value={achievementDraft.detail}
                              onChange={(e) =>
                                setAchievementDraft({
                                  ...achievementDraft,
                                  detail: e.target.value,
                                })
                              }
                              placeholder="Full details"
                              className="text-xs"
                            />
                            <div className="flex justify-end gap-2">
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="h-7 text-xs"
                                onClick={() => {
                                  setEditingAchievementId(null);
                                  setAchievementDraft(null);
                                }}
                              >
                                Cancel
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                className="h-7 text-xs gap-1"
                                onClick={() => {
                                  upsertAchievement(achievementDraft);
                                  setEditingAchievementId(null);
                                  setAchievementDraft(null);
                                  setActionBanner({
                                    type: "success",
                                    text: `Updated "${achievementDraft.title}".`,
                                  });
                                }}
                              >
                                <Save size={12} /> Save
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </TabsContent>

              {/* TAB: SKILLS (ADD GROUP, INLINE ADD SKILL, REORDER GROUPS & SKILLS) */}
              <TabsContent value="skills" className="space-y-4 m-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold">Skill Groups &amp; Percentages</h3>
                    <p className="text-xs text-muted-foreground">
                      Add groups or individual skills, drag handles or use arrows to reorder cards.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setShowNewSkillGroup((v) => !v)}
                    className="gap-1.5 text-xs"
                  >
                    <Plus size={14} /> Add Skill Group
                  </Button>
                </div>

                {showNewSkillGroup && (
                  <form
                    onSubmit={handleAddSkillGroup}
                    className="p-4 rounded-lg border border-primary/30 bg-primary/5 space-y-3"
                  >
                    <h4 className="font-semibold text-xs text-primary uppercase tracking-wider">
                      New Skill Group Card
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Input
                        required
                        placeholder="Group Title * (e.g. Embedded Systems)"
                        value={newSkillGroup.title}
                        onChange={(e) =>
                          setNewSkillGroup({ ...newSkillGroup, title: e.target.value })
                        }
                      />
                      <select
                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                        value={newSkillGroup.icon}
                        onChange={(e) =>
                          setNewSkillGroup({ ...newSkillGroup, icon: e.target.value })
                        }
                      >
                        {ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                      <Input
                        placeholder="First Skill (optional, e.g. STM32)"
                        value={newSkillGroup.firstSkillName}
                        onChange={(e) =>
                          setNewSkillGroup({ ...newSkillGroup, firstSkillName: e.target.value })
                        }
                        className="sm:col-span-2"
                      />
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          value={newSkillGroup.firstSkillLevel}
                          onChange={(e) =>
                            setNewSkillGroup({
                              ...newSkillGroup,
                              firstSkillLevel: parseInt(e.target.value, 10) || 0,
                            })
                          }
                        />
                        <span className="text-xs text-muted-foreground">%</span>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowNewSkillGroup(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" size="sm">
                        Create Skill Group
                      </Button>
                    </div>
                  </form>
                )}

                <div className="space-y-4">
                  {state.skillGroups.map((group, gIdx) => {
                    const groupDragProps = makeDragProps("skillGroups", gIdx, reorderSkillGroups);
                    const deleteGroupKey = `skillGroup:${group.id}`;
                    const isAddingSkillHere = addingSkillToGroupId === group.id;

                    return (
                      <div
                        key={group.id}
                        draggable={groupDragProps.draggable}
                        onDragStart={groupDragProps.onDragStart}
                        onDragOver={groupDragProps.onDragOver}
                        onDrop={groupDragProps.onDrop}
                        onDragEnd={groupDragProps.onDragEnd}
                        className={`p-4 rounded-lg border bg-card space-y-3 transition-colors ${
                          groupDragProps.isOver ? "border-primary bg-primary/5" : "border-border"
                        } ${groupDragProps.isDragging ? "opacity-50" : ""}`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border/60">
                          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                            <button
                              type="button"
                              onPointerDown={() => setDragArmedKey(`skillGroups:${gIdx}`)}
                              onPointerUp={() => setDragArmedKey(null)}
                              className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground p-1 rounded"
                              title="Drag group to reorder"
                            >
                              <GripVertical size={15} />
                            </button>
                            <span className="font-mono text-xs tabular-nums text-muted-foreground">
                              #{String(gIdx + 1).padStart(2, "0")}
                            </span>
                            <Input
                              value={group.title}
                              onChange={(e) =>
                                upsertSkillGroup({ ...group, title: e.target.value })
                              }
                              className="h-8 text-sm font-semibold max-w-xs"
                              aria-label="Skill group title"
                            />
                            <select
                              className="flex h-8 rounded-md border border-input bg-background px-2 text-xs"
                              value={group.icon}
                              onChange={(e) => upsertSkillGroup({ ...group, icon: e.target.value })}
                              aria-label="Skill group icon"
                            >
                              {ICON_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.value}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={gIdx === 0}
                              onClick={() => reorderSkillGroups(gIdx, gIdx - 1)}
                              title="Move Group Up"
                            >
                              <ArrowUp size={13} />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={gIdx === state.skillGroups.length - 1}
                              onClick={() => reorderSkillGroups(gIdx, gIdx + 1)}
                              title="Move Group Down"
                            >
                              <ArrowDown size={13} />
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-7 text-xs gap-1"
                              onClick={() => {
                                if (isAddingSkillHere) {
                                  setAddingSkillToGroupId(null);
                                } else {
                                  setAddingSkillToGroupId(group.id);
                                  setNewSkillDraft({ name: "", level: 80 });
                                }
                              }}
                            >
                              <Plus size={12} /> Add Skill
                            </Button>

                            {confirmDeleteKey === deleteGroupKey ? (
                              <div className="flex items-center gap-1 ml-1">
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  className="h-7 text-[11px] px-2"
                                  onClick={() => {
                                    deleteSkillGroup(group.id);
                                    setConfirmDeleteKey(null);
                                  }}
                                >
                                  Delete
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 text-[11px] px-1.5"
                                  onClick={() => setConfirmDeleteKey(null)}
                                >
                                  No
                                </Button>
                              </div>
                            ) : (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-destructive hover:bg-destructive/10"
                                onClick={() => setConfirmDeleteKey(deleteGroupKey)}
                                title="Delete skill group"
                              >
                                <Trash2 size={14} />
                              </Button>
                            )}
                          </div>
                        </div>

                        {/* Inline Add Skill Form */}
                        {isAddingSkillHere && (
                          <div className="p-3 rounded-md border border-primary/30 bg-primary/5 flex flex-wrap items-center gap-2">
                            <Input
                              placeholder="Skill name (e.g. KiCad PCB)"
                              value={newSkillDraft.name}
                              onChange={(e) =>
                                setNewSkillDraft({ ...newSkillDraft, name: e.target.value })
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleAddSkillToGroup(group);
                                }
                              }}
                              className="h-8 text-xs flex-1 min-w-[160px]"
                              autoFocus
                            />
                            <div className="flex items-center gap-1.5">
                              <Input
                                type="number"
                                min={0}
                                max={100}
                                value={newSkillDraft.level}
                                onChange={(e) =>
                                  setNewSkillDraft({
                                    ...newSkillDraft,
                                    level: parseInt(e.target.value, 10) || 0,
                                  })
                                }
                                className="h-8 text-xs w-16"
                              />
                              <span className="text-xs text-muted-foreground">%</span>
                            </div>
                            <Button
                              type="button"
                              size="sm"
                              className="h-8 text-xs"
                              disabled={!newSkillDraft.name.trim()}
                              onClick={() => handleAddSkillToGroup(group)}
                            >
                              Save Skill
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-8 text-xs"
                              onClick={() => setAddingSkillToGroupId(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        )}

                        <div className="space-y-2">
                          {group.skills.map((skill, sIdx) => {
                            const skillListKey = `skills:${group.id}`;
                            const skillDragProps = makeDragProps(skillListKey, sIdx, (from, to) =>
                              reorderSkillItems(group.id, from, to),
                            );
                            return (
                              <div
                                key={`${group.id}-skill-${sIdx}`}
                                draggable={skillDragProps.draggable}
                                onDragStart={skillDragProps.onDragStart}
                                onDragOver={skillDragProps.onDragOver}
                                onDrop={skillDragProps.onDrop}
                                onDragEnd={skillDragProps.onDragEnd}
                                className={`grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2 rounded border ${
                                  skillDragProps.isOver
                                    ? "border-primary bg-primary/5"
                                    : "border-border/50 bg-muted/20"
                                }`}
                              >
                                <div className="sm:col-span-5 flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onPointerDown={() => setDragArmedKey(`${skillListKey}:${sIdx}`)}
                                    onPointerUp={() => setDragArmedKey(null)}
                                    className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground p-0.5 rounded shrink-0"
                                    title="Drag skill to reorder"
                                  >
                                    <GripVertical size={13} />
                                  </button>
                                  <Input
                                    value={skill.name}
                                    onChange={(e) => {
                                      const newSkills = [...group.skills];
                                      newSkills[sIdx] = { ...skill, name: e.target.value };
                                      upsertSkillGroup({ ...group, skills: newSkills });
                                    }}
                                    className="h-7 text-xs"
                                    aria-label="Skill name"
                                  />
                                </div>

                                <div className="sm:col-span-4 flex items-center gap-2">
                                  <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={skill.level}
                                    onChange={(e) => {
                                      const nextLevel = parseInt(e.target.value, 10);
                                      const newSkills = [...group.skills];
                                      newSkills[sIdx] = { ...skill, level: nextLevel };
                                      upsertSkillGroup({ ...group, skills: newSkills });
                                    }}
                                    className="w-full accent-primary h-1.5 bg-muted rounded cursor-pointer"
                                  />
                                  <span className="font-mono text-xs tabular-nums text-muted-foreground w-9 text-right shrink-0">
                                    {skill.level}%
                                  </span>
                                </div>

                                <div className="sm:col-span-3 flex items-center justify-end gap-0.5">
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6"
                                    disabled={sIdx === 0}
                                    onClick={() => reorderSkillItems(group.id, sIdx, sIdx - 1)}
                                    title="Move Skill Up"
                                  >
                                    <ArrowUp size={12} />
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6"
                                    disabled={sIdx === group.skills.length - 1}
                                    onClick={() => reorderSkillItems(group.id, sIdx, sIdx + 1)}
                                    title="Move Skill Down"
                                  >
                                    <ArrowDown size={12} />
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 text-destructive hover:bg-destructive/10"
                                    onClick={() => {
                                      const newSkills = group.skills.filter((_, i) => i !== sIdx);
                                      upsertSkillGroup({ ...group, skills: newSkills });
                                    }}
                                    title="Remove Skill"
                                  >
                                    <Trash2 size={12} />
                                  </Button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </TabsContent>

              {/* TAB: SERVICES (INLINE ADD/EDIT + REORDER) */}
              <TabsContent value="services" className="space-y-4 m-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold">Services Offered</h3>
                    <p className="text-xs text-muted-foreground">
                      Add, edit, and reorder collaboration services.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setShowNewService((v) => !v)}
                    className="gap-1.5 text-xs"
                  >
                    <Plus size={14} /> Add Service
                  </Button>
                </div>

                {showNewService && (
                  <form
                    onSubmit={handleAddService}
                    className="p-4 rounded-lg border border-primary/30 bg-primary/5 space-y-3"
                  >
                    <h4 className="font-semibold text-xs text-primary uppercase tracking-wider">
                      New Service Card
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <Input
                        placeholder={`Number (e.g. 0${state.services.length + 1})`}
                        value={newService.number}
                        onChange={(e) => setNewService({ ...newService, number: e.target.value })}
                      />
                      <Input
                        required
                        placeholder="Service Title *"
                        value={newService.title}
                        onChange={(e) => setNewService({ ...newService, title: e.target.value })}
                        className="sm:col-span-2"
                      />
                      <select
                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                        value={newService.icon}
                        onChange={(e) => setNewService({ ...newService, icon: e.target.value })}
                      >
                        {ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Textarea
                      rows={2}
                      placeholder="Service description..."
                      value={newService.description}
                      onChange={(e) =>
                        setNewService({ ...newService, description: e.target.value })
                      }
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowNewService(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" size="sm">
                        Save Service
                      </Button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {state.services.map((service, idx) => {
                    const dragProps = makeDragProps("services", idx, reorderServices);
                    const isEditing = editingServiceId === service.id && serviceDraft;
                    const deleteKey = `service:${service.id}`;
                    return (
                      <div
                        key={service.id}
                        draggable={dragProps.draggable}
                        onDragStart={dragProps.onDragStart}
                        onDragOver={dragProps.onDragOver}
                        onDrop={dragProps.onDrop}
                        onDragEnd={dragProps.onDragEnd}
                        className={`rounded-md border bg-card transition-colors ${
                          dragProps.isOver ? "border-primary bg-primary/5" : "border-border"
                        } ${dragProps.isDragging ? "opacity-50" : ""}`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 p-3">
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <button
                              type="button"
                              onPointerDown={() => setDragArmedKey(`services:${idx}`)}
                              onPointerUp={() => setDragArmedKey(null)}
                              className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground p-1 rounded"
                              title="Drag to reorder"
                            >
                              <GripVertical size={15} />
                            </button>
                            <span className="font-mono text-xs tabular-nums text-muted-foreground w-7 shrink-0">
                              #{String(idx + 1).padStart(2, "0")}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs text-muted-foreground">
                                  {service.number}
                                </span>
                                <strong className="text-sm truncate">{service.title}</strong>
                              </div>
                              <p className="text-xs text-muted-foreground line-clamp-1">
                                {service.description}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={idx === 0}
                              onClick={() => reorderServices(idx, idx - 1)}
                              title="Move Up"
                            >
                              <ArrowUp size={13} />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={idx === state.services.length - 1}
                              onClick={() => reorderServices(idx, idx + 1)}
                              title="Move Down"
                            >
                              <ArrowDown size={13} />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs px-2"
                              onClick={() => {
                                if (isEditing) {
                                  setEditingServiceId(null);
                                  setServiceDraft(null);
                                } else {
                                  setEditingServiceId(service.id);
                                  setServiceDraft({ ...service });
                                }
                              }}
                            >
                              {isEditing ? "Close" : "Edit"}
                            </Button>
                            {confirmDeleteKey === deleteKey ? (
                              <div className="flex items-center gap-1 ml-1">
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  className="h-7 text-[11px] px-2"
                                  onClick={() => {
                                    deleteService(service.id);
                                    setConfirmDeleteKey(null);
                                  }}
                                >
                                  Delete
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 text-[11px] px-1.5"
                                  onClick={() => setConfirmDeleteKey(null)}
                                >
                                  No
                                </Button>
                              </div>
                            ) : (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-destructive hover:bg-destructive/10"
                                onClick={() => setConfirmDeleteKey(deleteKey)}
                                title="Delete service"
                              >
                                <Trash2 size={14} />
                              </Button>
                            )}
                          </div>
                        </div>

                        {isEditing && serviceDraft && (
                          <div className="border-t border-border p-3 bg-muted/20 space-y-2.5">
                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                              <Input
                                value={serviceDraft.number}
                                onChange={(e) =>
                                  setServiceDraft({ ...serviceDraft, number: e.target.value })
                                }
                                placeholder="01"
                                className="h-8 text-xs"
                              />
                              <Input
                                value={serviceDraft.title}
                                onChange={(e) =>
                                  setServiceDraft({ ...serviceDraft, title: e.target.value })
                                }
                                placeholder="Title"
                                className="h-8 text-xs sm:col-span-2"
                              />
                              <select
                                className="flex h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
                                value={serviceDraft.icon}
                                onChange={(e) =>
                                  setServiceDraft({ ...serviceDraft, icon: e.target.value })
                                }
                              >
                                {ICON_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <Textarea
                              rows={2}
                              value={serviceDraft.description}
                              onChange={(e) =>
                                setServiceDraft({ ...serviceDraft, description: e.target.value })
                              }
                              placeholder="Service description"
                              className="text-xs"
                            />
                            <div className="flex justify-end gap-2">
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="h-7 text-xs"
                                onClick={() => {
                                  setEditingServiceId(null);
                                  setServiceDraft(null);
                                }}
                              >
                                Cancel
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                className="h-7 text-xs gap-1"
                                onClick={() => {
                                  upsertService(serviceDraft);
                                  setEditingServiceId(null);
                                  setServiceDraft(null);
                                  setActionBanner({
                                    type: "success",
                                    text: `Updated "${serviceDraft.title}".`,
                                  });
                                }}
                              >
                                <Save size={12} /> Save
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </TabsContent>

              {/* TAB: CERTIFICATIONS & TESTIMONIALS (INLINE ADD/EDIT + REORDER) */}
              <TabsContent value="credentials" className="space-y-6 m-0">
                {/* CERTIFICATIONS */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold">Certifications</h3>
                      <p className="text-xs text-muted-foreground">
                        Add, edit, or reorder your verified credentials.
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setShowNewCert((v) => !v)}
                      className="gap-1.5 text-xs"
                    >
                      <Plus size={14} /> Add Certificate
                    </Button>
                  </div>

                  {showNewCert && (
                    <form
                      onSubmit={handleAddCertification}
                      className="p-4 rounded-lg border border-primary/30 bg-primary/5 space-y-3"
                    >
                      <h4 className="font-semibold text-xs text-primary uppercase tracking-wider">
                        New Certificate
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Input
                          required
                          placeholder="Certificate Title *"
                          value={newCert.title}
                          onChange={(e) => setNewCert({ ...newCert, title: e.target.value })}
                        />
                        <Input
                          placeholder="Issuing Organization (e.g. Coursera)"
                          value={newCert.organization}
                          onChange={(e) => setNewCert({ ...newCert, organization: e.target.value })}
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <Input
                          placeholder="Year (e.g. 2025)"
                          value={newCert.year}
                          onChange={(e) => setNewCert({ ...newCert, year: e.target.value })}
                        />
                        <Input
                          placeholder="Credential URL (optional)"
                          value={newCert.credentialUrl}
                          onChange={(e) =>
                            setNewCert({ ...newCert, credentialUrl: e.target.value })
                          }
                          className="sm:col-span-2"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowNewCert(false)}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" size="sm">
                          Save Certificate
                        </Button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-2">
                    {state.certifications.map((cert, idx) => {
                      const dragProps = makeDragProps("certs", idx, reorderCertifications);
                      const isEditing = editingCertId === cert.id && certDraft;
                      const deleteKey = `cert:${cert.id}`;
                      return (
                        <div
                          key={cert.id}
                          draggable={dragProps.draggable}
                          onDragStart={dragProps.onDragStart}
                          onDragOver={dragProps.onDragOver}
                          onDrop={dragProps.onDrop}
                          onDragEnd={dragProps.onDragEnd}
                          className={`rounded border bg-card transition-colors ${
                            dragProps.isOver ? "border-primary bg-primary/5" : "border-border"
                          } ${dragProps.isDragging ? "opacity-50" : ""}`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 text-xs">
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <button
                                type="button"
                                onPointerDown={() => setDragArmedKey(`certs:${idx}`)}
                                onPointerUp={() => setDragArmedKey(null)}
                                className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground p-0.5 rounded"
                                title="Drag to reorder"
                              >
                                <GripVertical size={14} />
                              </button>
                              <span className="font-mono text-muted-foreground tabular-nums">
                                #{String(idx + 1).padStart(2, "0")}
                              </span>
                              <div className="min-w-0 truncate">
                                <strong>{cert.title}</strong> — {cert.organization} ({cert.year})
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                disabled={idx === 0}
                                onClick={() => reorderCertifications(idx, idx - 1)}
                                title="Move Up"
                              >
                                <ArrowUp size={12} />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                disabled={idx === state.certifications.length - 1}
                                onClick={() => reorderCertifications(idx, idx + 1)}
                                title="Move Down"
                              >
                                <ArrowDown size={12} />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-6 text-xs px-2"
                                onClick={() => {
                                  if (isEditing) {
                                    setEditingCertId(null);
                                    setCertDraft(null);
                                  } else {
                                    setEditingCertId(cert.id);
                                    setCertDraft({ ...cert });
                                  }
                                }}
                              >
                                {isEditing ? "Close" : "Edit"}
                              </Button>
                              {confirmDeleteKey === deleteKey ? (
                                <div className="flex items-center gap-1 ml-1">
                                  <Button
                                    type="button"
                                    variant="destructive"
                                    size="sm"
                                    className="h-6 text-[11px] px-2"
                                    onClick={() => {
                                      deleteCertification(cert.id);
                                      setConfirmDeleteKey(null);
                                    }}
                                  >
                                    Delete
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 text-[11px] px-1.5"
                                    onClick={() => setConfirmDeleteKey(null)}
                                  >
                                    No
                                  </Button>
                                </div>
                              ) : (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6 text-destructive"
                                  onClick={() => setConfirmDeleteKey(deleteKey)}
                                  title="Delete certificate"
                                >
                                  <Trash2 size={12} />
                                </Button>
                              )}
                            </div>
                          </div>

                          {isEditing && certDraft && (
                            <div className="border-t border-border p-3 bg-muted/20 space-y-2">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <Input
                                  value={certDraft.title}
                                  onChange={(e) =>
                                    setCertDraft({ ...certDraft, title: e.target.value })
                                  }
                                  placeholder="Certificate Title"
                                  className="h-8 text-xs"
                                />
                                <Input
                                  value={certDraft.organization}
                                  onChange={(e) =>
                                    setCertDraft({ ...certDraft, organization: e.target.value })
                                  }
                                  placeholder="Organization"
                                  className="h-8 text-xs"
                                />
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                <Input
                                  value={certDraft.year}
                                  onChange={(e) =>
                                    setCertDraft({ ...certDraft, year: e.target.value })
                                  }
                                  placeholder="Year"
                                  className="h-8 text-xs"
                                />
                                <Input
                                  value={certDraft.credentialUrl || ""}
                                  onChange={(e) =>
                                    setCertDraft({
                                      ...certDraft,
                                      credentialUrl: e.target.value,
                                    })
                                  }
                                  placeholder="Credential URL"
                                  className="h-8 text-xs sm:col-span-2"
                                />
                              </div>
                              <div className="flex justify-end gap-2">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 text-xs"
                                  onClick={() => {
                                    setEditingCertId(null);
                                    setCertDraft(null);
                                  }}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  className="h-7 text-xs gap-1"
                                  onClick={() => {
                                    upsertCertification({
                                      ...certDraft,
                                      credentialUrl: sanitizeExternalUrl(certDraft.credentialUrl),
                                    });
                                    setEditingCertId(null);
                                    setCertDraft(null);
                                    setActionBanner({
                                      type: "success",
                                      text: `Updated "${certDraft.title}".`,
                                    });
                                  }}
                                >
                                  <Save size={12} /> Save
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* TESTIMONIALS */}
                <div className="pt-4 border-t border-border space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold">Testimonials</h3>
                      <p className="text-xs text-muted-foreground">
                        Add, edit, or reorder endorsements and collaborator quotes.
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setShowNewTestimonial((v) => !v)}
                      className="gap-1.5 text-xs"
                    >
                      <Plus size={14} /> Add Testimonial
                    </Button>
                  </div>

                  {showNewTestimonial && (
                    <form
                      onSubmit={handleAddTestimonial}
                      className="p-4 rounded-lg border border-primary/30 bg-primary/5 space-y-3"
                    >
                      <h4 className="font-semibold text-xs text-primary uppercase tracking-wider">
                        New Testimonial
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Input
                          required
                          placeholder="Person Name *"
                          value={newTestimonial.name}
                          onChange={(e) =>
                            setNewTestimonial({ ...newTestimonial, name: e.target.value })
                          }
                        />
                        <Input
                          placeholder="Role / Organization"
                          value={newTestimonial.role}
                          onChange={(e) =>
                            setNewTestimonial({ ...newTestimonial, role: e.target.value })
                          }
                        />
                      </div>
                      <Textarea
                        required
                        rows={2}
                        placeholder="Testimonial Quote *"
                        value={newTestimonial.quote}
                        onChange={(e) =>
                          setNewTestimonial({ ...newTestimonial, quote: e.target.value })
                        }
                      />
                      <Input
                        placeholder="Avatar Image URL (optional)"
                        value={newTestimonial.avatarUrl}
                        onChange={(e) =>
                          setNewTestimonial({ ...newTestimonial, avatarUrl: e.target.value })
                        }
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowNewTestimonial(false)}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" size="sm">
                          Save Testimonial
                        </Button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-2">
                    {state.testimonials.map((t, idx) => {
                      const dragProps = makeDragProps("testimonials", idx, reorderTestimonials);
                      const isEditing = editingTestimonialId === t.id && testimonialDraft;
                      const deleteKey = `test:${t.id}`;
                      return (
                        <div
                          key={t.id}
                          draggable={dragProps.draggable}
                          onDragStart={dragProps.onDragStart}
                          onDragOver={dragProps.onDragOver}
                          onDrop={dragProps.onDrop}
                          onDragEnd={dragProps.onDragEnd}
                          className={`rounded border bg-card transition-colors ${
                            dragProps.isOver ? "border-primary bg-primary/5" : "border-border"
                          } ${dragProps.isDragging ? "opacity-50" : ""}`}
                        >
                          <div className="p-3 text-xs space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-start gap-2 min-w-0 flex-1">
                                <button
                                  type="button"
                                  onPointerDown={() => setDragArmedKey(`testimonials:${idx}`)}
                                  onPointerUp={() => setDragArmedKey(null)}
                                  className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground p-0.5 rounded mt-0.5"
                                  title="Drag to reorder"
                                >
                                  <GripVertical size={14} />
                                </button>
                                <span className="font-mono text-muted-foreground tabular-nums mt-0.5">
                                  #{String(idx + 1).padStart(2, "0")}
                                </span>
                                <div className="min-w-0 flex-1 space-y-1">
                                  <p className="italic text-muted-foreground">"{t.quote}"</p>
                                  <div className="font-semibold">
                                    {t.name} {t.role ? `— ${t.role}` : ""}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  disabled={idx === 0}
                                  onClick={() => reorderTestimonials(idx, idx - 1)}
                                  title="Move Up"
                                >
                                  <ArrowUp size={12} />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  disabled={idx === state.testimonials.length - 1}
                                  onClick={() => reorderTestimonials(idx, idx + 1)}
                                  title="Move Down"
                                >
                                  <ArrowDown size={12} />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 text-xs px-2"
                                  onClick={() => {
                                    if (isEditing) {
                                      setEditingTestimonialId(null);
                                      setTestimonialDraft(null);
                                    } else {
                                      setEditingTestimonialId(t.id);
                                      setTestimonialDraft({ ...t });
                                    }
                                  }}
                                >
                                  {isEditing ? "Close" : "Edit"}
                                </Button>
                                {confirmDeleteKey === deleteKey ? (
                                  <div className="flex items-center gap-1 ml-1">
                                    <Button
                                      type="button"
                                      variant="destructive"
                                      size="sm"
                                      className="h-6 text-[11px] px-2"
                                      onClick={() => {
                                        deleteTestimonial(t.id);
                                        setConfirmDeleteKey(null);
                                      }}
                                    >
                                      Delete
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      className="h-6 text-[11px] px-1.5"
                                      onClick={() => setConfirmDeleteKey(null)}
                                    >
                                      No
                                    </Button>
                                  </div>
                                ) : (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 text-destructive"
                                    onClick={() => setConfirmDeleteKey(deleteKey)}
                                    title="Delete testimonial"
                                  >
                                    <Trash2 size={12} />
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>

                          {isEditing && testimonialDraft && (
                            <div className="border-t border-border p-3 bg-muted/20 space-y-2">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <Input
                                  value={testimonialDraft.name}
                                  onChange={(e) =>
                                    setTestimonialDraft({
                                      ...testimonialDraft,
                                      name: e.target.value,
                                    })
                                  }
                                  placeholder="Person Name"
                                  className="h-8 text-xs"
                                />
                                <Input
                                  value={testimonialDraft.role}
                                  onChange={(e) =>
                                    setTestimonialDraft({
                                      ...testimonialDraft,
                                      role: e.target.value,
                                    })
                                  }
                                  placeholder="Role / Organization"
                                  className="h-8 text-xs"
                                />
                              </div>
                              <Textarea
                                rows={2}
                                value={testimonialDraft.quote}
                                onChange={(e) =>
                                  setTestimonialDraft({
                                    ...testimonialDraft,
                                    quote: e.target.value,
                                  })
                                }
                                placeholder="Quote"
                                className="text-xs"
                              />
                              <Input
                                value={testimonialDraft.avatarUrl || ""}
                                onChange={(e) =>
                                  setTestimonialDraft({
                                    ...testimonialDraft,
                                    avatarUrl: e.target.value,
                                  })
                                }
                                placeholder="Avatar URL (optional)"
                                className="h-8 text-xs"
                              />
                              <div className="flex justify-end gap-2">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 text-xs"
                                  onClick={() => {
                                    setEditingTestimonialId(null);
                                    setTestimonialDraft(null);
                                  }}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  className="h-7 text-xs gap-1"
                                  onClick={() => {
                                    upsertTestimonial({
                                      ...testimonialDraft,
                                      avatarUrl:
                                        normalizeImageUrl(testimonialDraft.avatarUrl) || undefined,
                                    });
                                    setEditingTestimonialId(null);
                                    setTestimonialDraft(null);
                                    setActionBanner({
                                      type: "success",
                                      text: `Updated testimonial by ${testimonialDraft.name}.`,
                                    });
                                  }}
                                >
                                  <Save size={12} /> Save
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
