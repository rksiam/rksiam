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
import {
  generateSupabaseSQL,
  getSupabaseConfig,
  saveSupabaseConfig,
  uploadImageToSupabase,
} from "@/lib/supabase";
import {
  Database,
  User,
  FolderGit2,
  Trophy,
  Sliders,
  Sparkles,
  Award,
  Upload,
  Check,
  Copy,
  RefreshCw,
  Plus,
  Trash2,
  RotateCcw,
  Download,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

export function ContentManagerDialog() {
  const {
    isManagerOpen,
    closeManager,
    activeManagerTab,
    openManager,
    state,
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
    supabaseStatus,
    statusMessage,
    isSyncing,
  } = usePortfolio();

  // Supabase tab local state
  const config = getSupabaseConfig();
  const [supabaseUrl, setSupabaseUrl] = useState(config.url);
  const [supabaseKey, setSupabaseKey] = useState(config.anonKey);
  const [copiedSql, setCopiedSql] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string>("");

  // Projects local new project form toggle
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

  // Achievements new form
  const [showNewAchievement, setShowNewAchievement] = useState(false);
  const [newAchievement, setNewAchievement] = useState({
    title: "",
    position: "1st Place",
    participants: "30+ Teams",
    description: "",
    detail: "",
    imageUrl: "",
  });

  // Services new form
  const [showNewService, setShowNewService] = useState(false);
  const [newService, setNewService] = useState({
    number: `0${state.services.length + 1}`,
    title: "",
    description: "",
    icon: "layers",
  });

  // Certifications new form
  const [showNewCert, setShowNewCert] = useState(false);
  const [newCert, setNewCert] = useState({
    title: "",
    organization: "",
    year: new Date().getFullYear().toString(),
    credentialUrl: "",
  });

  // Testimonials new form
  const [showNewTestimonial, setShowNewTestimonial] = useState(false);
  const [newTestimonial, setNewTestimonial] = useState({
    quote: "",
    name: "",
    role: "",
  });

  // JSON import string
  const [jsonInput, setJsonInput] = useState("");
  const [importStatus, setImportStatus] = useState("");

  const handleSaveSupabaseConfig = async () => {
    saveSupabaseConfig(supabaseUrl, supabaseKey);
    setIsTesting(true);
    await checkSupabase();
    setIsTesting(false);
    setTestResult({
      success: supabaseStatus === "connected",
      message: statusMessage,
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

  const handleAddProject = () => {
    if (!newProject.name) return;
    const techArr = newProject.technologies
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const nextId = (state.projects.length + 1).toString().padStart(2, "0");

    upsertProject({
      id: nextId,
      name: newProject.name,
      category: newProject.category || "ROBOTICS",
      description: newProject.description,
      detail: newProject.detail || newProject.description,
      technologies: techArr,
      icon: newProject.icon,
      imageUrl: newProject.imageUrl || undefined,
      liveUrl: newProject.liveUrl || undefined,
      githubUrl: newProject.githubUrl || undefined,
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
  };

  const handleAddAchievement = () => {
    if (!newAchievement.title) return;
    const nextId = (state.achievements.length + 1).toString().padStart(2, "0");

    upsertAchievement({
      id: nextId,
      title: newAchievement.title,
      position: newAchievement.position,
      participants: newAchievement.participants,
      description: newAchievement.description,
      detail: newAchievement.detail || newAchievement.description,
      imageUrl: newAchievement.imageUrl || undefined,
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
  };

  return (
    <Dialog open={isManagerOpen} onOpenChange={(open) => !open && closeManager()}>
      <DialogContent className="max-h-[92vh] max-w-4xl overflow-hidden flex flex-col p-0 gap-0 bg-card text-card-foreground border-border shadow-2xl">
        <DialogHeader className="p-6 pb-4 border-b border-border bg-muted/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                <Database size={20} />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold tracking-tight">
                  Portfolio Data &amp; Supabase Manager
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Update cards, media, profile info, and connect to Supabase for dynamic cloud
                  persistence.
                </DialogDescription>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`text-xs px-2.5 py-1 rounded-full font-medium inline-flex items-center gap-1.5 ${
                  supabaseStatus === "connected"
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                    : supabaseStatus === "error"
                      ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
                      : "bg-muted text-muted-foreground border border-border"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    supabaseStatus === "connected"
                      ? "bg-emerald-500 animate-pulse"
                      : supabaseStatus === "error"
                        ? "bg-amber-500"
                        : "bg-muted-foreground"
                  }`}
                />
                {supabaseStatus === "connected"
                  ? "Supabase Live"
                  : supabaseStatus === "error"
                    ? "Supabase Issue"
                    : "Local Storage Mode"}
              </span>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <Tabs value={activeManagerTab} onValueChange={(t) => openManager(t)}>
            <TabsList className="grid grid-cols-7 mb-6 w-full h-auto p-1 bg-muted/50 rounded-lg border border-border">
              <TabsTrigger
                value="supabase"
                className="text-xs py-2 gap-1.5 data-[state=active]:bg-background"
              >
                <Database size={13} /> Supabase
              </TabsTrigger>
              <TabsTrigger
                value="profile"
                className="text-xs py-2 gap-1.5 data-[state=active]:bg-background"
              >
                <User size={13} /> Profile
              </TabsTrigger>
              <TabsTrigger
                value="projects"
                className="text-xs py-2 gap-1.5 data-[state=active]:bg-background"
              >
                <FolderGit2 size={13} /> Projects ({state.projects.length})
              </TabsTrigger>
              <TabsTrigger
                value="achievements"
                className="text-xs py-2 gap-1.5 data-[state=active]:bg-background"
              >
                <Trophy size={13} /> Awards ({state.achievements.length})
              </TabsTrigger>
              <TabsTrigger
                value="skills"
                className="text-xs py-2 gap-1.5 data-[state=active]:bg-background"
              >
                <Sliders size={13} /> Skills
              </TabsTrigger>
              <TabsTrigger
                value="services"
                className="text-xs py-2 gap-1.5 data-[state=active]:bg-background"
              >
                <Sparkles size={13} /> Services
              </TabsTrigger>
              <TabsTrigger
                value="credentials"
                className="text-xs py-2 gap-1.5 data-[state=active]:bg-background"
              >
                <Award size={13} /> Reviews &amp; Certs
              </TabsTrigger>
            </TabsList>

            {/* TAB: SUPABASE */}
            <TabsContent value="supabase" className="space-y-6 m-0">
              <div className="rounded-lg border border-border bg-card p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-base flex items-center gap-2">
                      <Database className="text-primary" size={17} /> Supabase Cloud Database
                      Connection
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Connect your Supabase project using your Project URL and public Anon API Key.
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 text-xs"
                    onClick={() => window.open("https://supabase.com/dashboard", "_blank")}
                  >
                    Open Supabase Dashboard <ExternalLink size={12} />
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
                      alert(res.message);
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
                      alert(res.message);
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
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-sm">Supabase Database Setup Script (SQL)</h3>
                    <p className="text-xs text-muted-foreground">
                      Run this script in your Supabase SQL Editor to create all required tables, RLS
                      policies, and storage bucket.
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
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={resetToDefaults}
                    className="gap-1.5 text-xs"
                  >
                    <RotateCcw size={14} /> Reset Cards to Default
                  </Button>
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
                  {importStatus && <p className="text-xs text-muted-foreground">{importStatus}</p>}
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
            </TabsContent>

            {/* TAB: PROJECTS */}
            <TabsContent value="projects" className="space-y-4 m-0">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Dynamic Project Cards</h3>
                  <p className="text-xs text-muted-foreground">
                    Manage and edit your showcased projects.
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => setShowNewProject(!showNewProject)}
                  className="gap-1.5 text-xs"
                >
                  <Plus size={14} /> Add Project
                </Button>
              </div>

              {showNewProject && (
                <div className="p-4 rounded-lg border border-primary/30 bg-primary/5 space-y-3">
                  <h4 className="font-semibold text-xs text-primary uppercase tracking-wider">
                    New Project Card
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      placeholder="Project Name *"
                      value={newProject.name}
                      onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                    />
                    <Input
                      placeholder="Category (e.g. ROBOTICS)"
                      value={newProject.category}
                      onChange={(e) => setNewProject({ ...newProject, category: e.target.value })}
                    />
                  </div>
                  <Textarea
                    placeholder="Short summary (shown on card)"
                    rows={2}
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                  />
                  <Textarea
                    placeholder="Full project details (shown in modal)"
                    rows={3}
                    value={newProject.detail}
                    onChange={(e) => setNewProject({ ...newProject, detail: e.target.value })}
                  />
                  <div className="grid grid-cols-3 gap-3">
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
                      onChange={(e) => setNewProject({ ...newProject, githubUrl: e.target.value })}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setShowNewProject(false)}>
                      Cancel
                    </Button>
                    <Button size="sm" onClick={handleAddProject}>
                      Save Project Card
                    </Button>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                {state.projects.map((project, idx) => (
                  <div
                    key={project.id}
                    className="flex items-center justify-between p-3 rounded-md border border-border bg-card hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-muted-foreground w-6">
                        #{project.id}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <strong className="text-sm">{project.name}</strong>
                          <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-semibold">
                            {project.category}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {project.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const newName = prompt("Edit project name:", project.name);
                          if (newName !== null) {
                            upsertProject({ ...project, name: newName });
                          }
                        }}
                      >
                        Rename
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => deleteProject(project.id)}
                      >
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* TAB: ACHIEVEMENTS */}
            <TabsContent value="achievements" className="space-y-4 m-0">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Dynamic Achievements &amp; Awards</h3>
                  <p className="text-xs text-muted-foreground">
                    Manage competition rankings, certificates, and recognition.
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => setShowNewAchievement(!showNewAchievement)}
                  className="gap-1.5 text-xs"
                >
                  <Plus size={14} /> Add Achievement
                </Button>
              </div>

              {showNewAchievement && (
                <div className="p-4 rounded-lg border border-primary/30 bg-primary/5 space-y-3">
                  <h4 className="font-semibold text-xs text-primary uppercase tracking-wider">
                    New Achievement Card
                  </h4>
                  <Input
                    placeholder="Achievement Title *"
                    value={newAchievement.title}
                    onChange={(e) =>
                      setNewAchievement({ ...newAchievement, title: e.target.value })
                    }
                  />
                  <div className="grid grid-cols-2 gap-3">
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
                    rows={3}
                    value={newAchievement.detail}
                    onChange={(e) =>
                      setNewAchievement({ ...newAchievement, detail: e.target.value })
                    }
                  />
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setShowNewAchievement(false)}>
                      Cancel
                    </Button>
                    <Button size="sm" onClick={handleAddAchievement}>
                      Save Achievement
                    </Button>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                {state.achievements.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 rounded-md border border-border bg-card"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <strong className="text-sm">{item.title}</strong>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                          {item.position} · {item.participants}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {item.description}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:bg-destructive/10"
                      onClick={() => deleteAchievement(item.id)}
                    >
                      <Trash2 size={15} />
                    </Button>
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* TAB: SKILLS */}
            <TabsContent value="skills" className="space-y-4 m-0">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Skill Groups &amp; Percentages</h3>
                  <p className="text-xs text-muted-foreground">
                    Dynamic mastery sliders and categories.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {state.skillGroups.map((group) => (
                  <div
                    key={group.id}
                    className="p-4 rounded-lg border border-border bg-card space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <strong className="text-sm font-semibold">{group.title}</strong>
                      <Button
                        variant="ghost"
                        size="xs"
                        className="text-xs"
                        onClick={() => {
                          const skillName = prompt("New skill name:");
                          if (skillName) {
                            const level = parseInt(prompt("Skill level (1-100):") || "80", 10);
                            upsertSkillGroup({
                              ...group,
                              skills: [
                                ...group.skills,
                                { name: skillName, level: isNaN(level) ? 80 : level },
                              ],
                            });
                          }
                        }}
                      >
                        + Add Skill
                      </Button>
                    </div>

                    <div className="space-y-2">
                      {group.skills.map((skill, sIdx) => (
                        <div key={sIdx} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span>{skill.name}</span>
                            <span className="font-mono text-muted-foreground">{skill.level}%</span>
                          </div>
                          <input
                            type="range"
                            min="10"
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
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* TAB: SERVICES */}
            <TabsContent value="services" className="space-y-4 m-0">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Services Offered</h3>
                  <p className="text-xs text-muted-foreground">
                    Add or update collaboration services.
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    const title = prompt("Service Title:");
                    if (!title) return;
                    const description = prompt("Service Description:") || "";
                    const num = `0${state.services.length + 1}`;
                    upsertService({
                      id: `service_${Date.now()}`,
                      number: num,
                      title,
                      description,
                      icon: "layers",
                    });
                  }}
                  className="gap-1.5 text-xs"
                >
                  <Plus size={14} /> Add Service
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {state.services.map((service) => (
                  <div
                    key={service.id}
                    className="p-3 rounded border border-border bg-card flex justify-between items-start"
                  >
                    <div>
                      <span className="text-[11px] font-mono text-muted-foreground">
                        {service.number}
                      </span>
                      <h4 className="text-sm font-bold">{service.title}</h4>
                      <p className="text-xs text-muted-foreground">{service.description}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive h-7 w-7"
                      onClick={() => deleteService(service.id)}
                    >
                      <Trash2 size={13} />
                    </Button>
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* TAB: CREDENTIALS */}
            <TabsContent value="credentials" className="space-y-4 m-0">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold">Certifications</h3>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => {
                      const title = prompt("Certificate Title:");
                      if (!title) return;
                      const org = prompt("Issuing Organization:") || "Online / Academy";
                      const year = prompt("Year:") || new Date().getFullYear().toString();
                      upsertCertification({
                        id: `cert_${Date.now()}`,
                        title,
                        organization: org,
                        year,
                      });
                    }}
                  >
                    + Add Certificate
                  </Button>
                </div>
                <div className="space-y-2">
                  {state.certifications.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between p-2.5 rounded border border-border text-xs"
                    >
                      <div>
                        <strong>{c.title}</strong> — {c.organization} ({c.year})
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-destructive"
                        onClick={() => deleteCertification(c.id)}
                      >
                        <Trash2 size={12} />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold">Testimonials</h3>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => {
                      const name = prompt("Name:");
                      if (!name) return;
                      const role = prompt("Role / Org:") || "";
                      const quote = prompt("Testimonial Quote:") || "";
                      upsertTestimonial({
                        id: `test_${Date.now()}`,
                        name,
                        role,
                        quote,
                      });
                    }}
                  >
                    + Add Testimonial
                  </Button>
                </div>
                <div className="space-y-2">
                  {state.testimonials.map((t) => (
                    <div key={t.id} className="p-3 rounded border border-border text-xs space-y-1">
                      <p className="italic text-muted-foreground">"{t.quote}"</p>
                      <div className="flex items-center justify-between font-semibold">
                        <span>
                          {t.name} — {t.role}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-destructive"
                          onClick={() => deleteTestimonial(t.id)}
                        >
                          <Trash2 size={12} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
