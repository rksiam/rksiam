import { useState, useEffect } from "react";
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
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { signInWithPopup, signOut, onAuthStateChanged, type User } from "firebase/auth";
import { auth, googleAuthProvider } from "@/lib/firebase";
import {
  syncUserFn,
  updateProfileFn,
  updateProjectFn,
  createProjectFn,
  deleteProjectFn,
  updateAchievementFn,
  updateSkillGroupFn,
  updateServiceFn,
  updateCertificationFn,
  updateTestimonialFn,
} from "@/lib/server-functions";
import type {
  FullPortfolioData,
  ProfileRecord,
  ProjectRecord,
  AchievementRecord,
  SkillGroupRecord,
  ServiceRecord,
  CertificationRecord,
  TestimonialRecord,
} from "@/db/queries";
import {
  User as UserIcon,
  FolderGit2,
  Trophy,
  Sliders,
  Briefcase,
  MessageSquare,
  Save,
  Plus,
  Trash2,
  LogIn,
  LogOut,
  RefreshCw,
  Sparkles,
} from "lucide-react";

interface PortfolioAdminModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  portfolioData: FullPortfolioData;
  onDataUpdated: (newData: FullPortfolioData) => void;
}

export function PortfolioAdminModal({
  open,
  onOpenChange,
  portfolioData,
  onDataUpdated,
}: PortfolioAdminModalProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState("profile");
  const [saving, setSaving] = useState(false);

  // Local draft states
  const [profileForm, setProfileForm] = useState<Partial<ProfileRecord>>(
    portfolioData?.profile || {},
  );
  const [projectsList, setProjectsList] = useState<ProjectRecord[]>(portfolioData?.projects || []);
  const [achievementsList, setAchievementsList] = useState<AchievementRecord[]>(
    portfolioData?.achievements || [],
  );
  const [skillGroupsList, setSkillGroupsList] = useState<SkillGroupRecord[]>(
    portfolioData?.skillGroups || [],
  );
  const [servicesList, setServicesList] = useState<ServiceRecord[]>(portfolioData?.services || []);
  const [certificationsList, setCertificationsList] = useState<CertificationRecord[]>(
    portfolioData?.certifications || [],
  );
  const [testimonialsList, setTestimonialsList] = useState<TestimonialRecord[]>(
    portfolioData?.testimonials || [],
  );

  // Sync draft states when portfolioData changes
  useEffect(() => {
    if (portfolioData?.profile) setProfileForm(portfolioData.profile);
    if (portfolioData?.projects) setProjectsList(portfolioData.projects);
    if (portfolioData?.achievements) setAchievementsList(portfolioData.achievements);
    if (portfolioData?.skillGroups) setSkillGroupsList(portfolioData.skillGroups);
    if (portfolioData?.services) setServicesList(portfolioData.services);
    if (portfolioData?.certifications) setCertificationsList(portfolioData.certifications);
    if (portfolioData?.testimonials) setTestimonialsList(portfolioData.testimonials);
  }, [portfolioData]);

  // Firebase auth state observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const token = await user.getIdToken();
          await syncUserFn({ data: { idToken: token } });
        } catch (err) {
          console.error("Auth sync error:", err);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);
      const token = await result.user.getIdToken();
      await syncUserFn({ data: { idToken: token } });
      toast.success(`Signed in as ${result.user.displayName || result.user.email}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to sign in with Google";
      console.error(err);
      toast.error(msg);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      toast.info("Signed out");
    } catch {
      toast.error("Sign out failed");
    }
  };

  // Save Profile
  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const id = profileForm.id || 1;
      const res = await updateProfileFn({
        data: {
          id,
          profile: {
            name: profileForm.name || "Md. Rezaul Karim Siam",
            headline: profileForm.headline || "Robotics & Flutter Developer",
            status: profileForm.status || "AVAILABLE FOR WORK",
            heroOverline: profileForm.heroOverline || "HELLO, I'M",
            heroRole: profileForm.heroRole || "Robotics Engineer / Flutter Developer",
            heroTagline: profileForm.heroTagline || "Building ideas into reality.",
            aboutBio: profileForm.aboutBio || "",
            location: profileForm.location || "Dhaka, Bangladesh",
            email: profileForm.email || "rksiam969@gmail.com",
            githubUrl: profileForm.githubUrl || "",
            linkedinUrl: profileForm.linkedinUrl || "",
            twitterUrl: profileForm.twitterUrl || "",
            instagramUrl: profileForm.instagramUrl || "",
            youtubeUrl: profileForm.youtubeUrl || "",
            yearsExperience: profileForm.yearsExperience || "3+",
            completedProjects: profileForm.completedProjects || "15+",
            awardsCount: profileForm.awardsCount || "6+",
          },
        },
      });

      if (res.success && res.updated) {
        toast.success("Profile information updated in Cloud SQL!");
        onDataUpdated({ ...portfolioData, profile: { ...profileForm, ...res.updated } });
      } else {
        toast.error(res.error || "Failed to save profile");
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Error saving profile";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  // Save specific project
  const handleSaveProject = async (proj: ProjectRecord) => {
    setSaving(true);
    try {
      const res = await updateProjectFn({
        data: {
          id: proj.id,
          project: {
            code: proj.code,
            name: proj.name,
            category: proj.category,
            description: proj.description,
            detail: proj.detail,
            technologies: proj.technologies,
            icon: proj.icon || "bot",
          },
        },
      });
      if (res.success && res.updated) {
        toast.success(`Project "${proj.name}" updated!`);
        const updatedList = projectsList.map((p) => (p.id === proj.id ? res.updated : p));
        setProjectsList(updatedList);
        onDataUpdated({ ...portfolioData, projects: updatedList });
      } else {
        toast.error(res.error || "Failed to update project");
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Error updating project";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  // Add new project
  const handleAddNewProject = async () => {
    setSaving(true);
    try {
      const nextNum = projectsList.length + 1;
      const code = nextNum < 10 ? `0${nextNum}` : `${nextNum}`;
      const newProj = {
        code,
        name: `New Robotics Project ${code}`,
        category: "HARDWARE / AI",
        description: "New innovative build and real-time controller.",
        detail:
          "Detailed background of the project, including sensor architecture, motor drivers, and performance testing.",
        technologies: ["C++", "ROS2", "Sensors"],
        icon: "bot",
        displayOrder: nextNum,
      };

      const res = await createProjectFn({ data: { project: newProj } });
      if (res.success && res.created) {
        toast.success("New project card added to database!");
        const updated = [...projectsList, res.created];
        setProjectsList(updated);
        onDataUpdated({ ...portfolioData, projects: updated });
      } else {
        toast.error(res.error || "Failed to create project");
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Error creating project";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  // Delete project
  const handleDeleteProject = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    setSaving(true);
    try {
      const res = await deleteProjectFn({ data: { id } });
      if (res.success) {
        toast.success("Project card removed");
        const filtered = projectsList.filter((p) => p.id !== id);
        setProjectsList(filtered);
        onDataUpdated({ ...portfolioData, projects: filtered });
      } else {
        toast.error(res.error || "Failed to delete project");
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Error deleting project";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  // Save Achievement
  const handleSaveAchievement = async (ach: AchievementRecord) => {
    setSaving(true);
    try {
      const res = await updateAchievementFn({
        data: {
          id: ach.id,
          achievement: {
            title: ach.title,
            position: ach.position,
            participants: ach.participants,
            description: ach.description,
            detail: ach.detail,
          },
        },
      });
      if (res.success && res.updated) {
        toast.success(`Achievement "${ach.title}" updated!`);
        const updatedList = achievementsList.map((a) => (a.id === ach.id ? res.updated : a));
        setAchievementsList(updatedList);
        onDataUpdated({ ...portfolioData, achievements: updatedList });
      } else {
        toast.error(res.error || "Failed to update achievement");
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Error updating achievement";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  // Save Skill Group
  const handleSaveSkillGroup = async (sg: SkillGroupRecord) => {
    setSaving(true);
    try {
      const res = await updateSkillGroupFn({
        data: {
          id: sg.id,
          skillGroup: {
            title: sg.title,
            icon: sg.icon,
            skills: sg.skills,
          },
        },
      });
      if (res.success && res.updated) {
        toast.success(`Skill group "${sg.title}" updated!`);
        const updatedList = skillGroupsList.map((s) => (s.id === sg.id ? res.updated : s));
        setSkillGroupsList(updatedList);
        onDataUpdated({ ...portfolioData, skillGroups: updatedList });
      } else {
        toast.error(res.error || "Failed to update skill group");
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Error updating skill group";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  // Save Service
  const handleSaveService = async (srv: ServiceRecord) => {
    setSaving(true);
    try {
      const res = await updateServiceFn({
        data: {
          id: srv.id,
          service: {
            title: srv.title,
            description: srv.description,
            icon: srv.icon,
          },
        },
      });
      if (res.success && res.updated) {
        toast.success(`Service "${srv.title}" updated!`);
        const updatedList = servicesList.map((s) => (s.id === srv.id ? res.updated : s));
        setServicesList(updatedList);
        onDataUpdated({ ...portfolioData, services: updatedList });
      } else {
        toast.error(res.error || "Failed to update service");
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Error updating service";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  // Save Certification
  const handleSaveCertification = async (cert: CertificationRecord) => {
    setSaving(true);
    try {
      const res = await updateCertificationFn({
        data: {
          id: cert.id,
          certification: {
            title: cert.title,
            organization: cert.organization,
            year: cert.year,
          },
        },
      });
      if (res.success && res.updated) {
        toast.success(`Certification updated!`);
        const updatedList = certificationsList.map((c) => (c.id === cert.id ? res.updated : c));
        setCertificationsList(updatedList);
        onDataUpdated({ ...portfolioData, certifications: updatedList });
      } else {
        toast.error(res.error || "Failed to update certification");
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Error updating certification";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  // Save Testimonial
  const handleSaveTestimonial = async (item: TestimonialRecord) => {
    setSaving(true);
    try {
      const res = await updateTestimonialFn({
        data: {
          id: item.id,
          testimonial: {
            quote: item.quote,
            name: item.name,
            role: item.role,
          },
        },
      });
      if (res.success && res.updated) {
        toast.success(`Testimonial by ${item.name} updated!`);
        const updatedList = testimonialsList.map((t) => (t.id === item.id ? res.updated : t));
        setTestimonialsList(updatedList);
        onDataUpdated({ ...portfolioData, testimonials: updatedList });
      } else {
        toast.error(res.error || "Failed to update testimonial");
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Error updating testimonial";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-card text-card-foreground border border-border p-6 shadow-2xl">
        <DialogHeader className="border-b border-border pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                <Sparkles className="text-amber-500 w-5 h-5" /> Portfolio Database Manager
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground mt-1">
                Edit cards, stories, skill levels, and profile information live in Cloud SQL
                PostgreSQL.
              </DialogDescription>
            </div>
            <div className="flex items-center gap-2">
              {currentUser ? (
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs bg-muted">
                    {currentUser.displayName || currentUser.email}
                  </Badge>
                  <Button variant="ghost" size="sm" onClick={handleSignOut} title="Sign Out">
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleGoogleSignIn}
                  className="gap-2 text-xs"
                >
                  <LogIn className="w-4 h-4" /> Sign In with Google
                </Button>
              )}
            </div>
          </div>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
          <TabsList className="grid grid-cols-3 sm:grid-cols-6 gap-1 bg-muted/60 p-1 rounded-md">
            <TabsTrigger value="profile" className="text-xs flex items-center gap-1.5">
              <UserIcon className="w-3.5 h-3.5" /> Profile
            </TabsTrigger>
            <TabsTrigger value="projects" className="text-xs flex items-center gap-1.5">
              <FolderGit2 className="w-3.5 h-3.5" /> Projects ({projectsList.length})
            </TabsTrigger>
            <TabsTrigger value="achievements" className="text-xs flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5" /> Awards
            </TabsTrigger>
            <TabsTrigger value="skills" className="text-xs flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" /> Skills
            </TabsTrigger>
            <TabsTrigger value="services" className="text-xs flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5" /> Services
            </TabsTrigger>
            <TabsTrigger value="testimonials" className="text-xs flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" /> Reviews
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: PROFILE INFO */}
          <TabsContent value="profile" className="space-y-4 pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase">
                  Full Name
                </label>
                <Input
                  value={profileForm.name || ""}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  placeholder="e.g. Md. Rezaul Karim Siam"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase">
                  Headline / Profession
                </label>
                <Input
                  value={profileForm.headline || ""}
                  onChange={(e) => setProfileForm({ ...profileForm, headline: e.target.value })}
                  placeholder="e.g. Robotics & Flutter Developer"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase">
                  Availability Status Badge
                </label>
                <Input
                  value={profileForm.status || ""}
                  onChange={(e) => setProfileForm({ ...profileForm, status: e.target.value })}
                  placeholder="e.g. AVAILABLE FOR WORK"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase">
                  Hero Overline
                </label>
                <Input
                  value={profileForm.heroOverline || ""}
                  onChange={(e) => setProfileForm({ ...profileForm, heroOverline: e.target.value })}
                  placeholder="e.g. HELLO, I'M"
                  className="mt-1"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase">
                  Hero Roles (displayed below name)
                </label>
                <Input
                  value={profileForm.heroRole || ""}
                  onChange={(e) => setProfileForm({ ...profileForm, heroRole: e.target.value })}
                  placeholder="e.g. Robotics Engineer / Flutter Developer / Automation"
                  className="mt-1"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase">
                  Tagline / Animated Typing Bio
                </label>
                <Input
                  value={profileForm.heroTagline || ""}
                  onChange={(e) => setProfileForm({ ...profileForm, heroTagline: e.target.value })}
                  placeholder="e.g. Building intelligent machines and connected systems."
                  className="mt-1"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase">
                  About Me Story / Bio
                </label>
                <Textarea
                  rows={4}
                  value={profileForm.aboutBio || ""}
                  onChange={(e) => setProfileForm({ ...profileForm, aboutBio: e.target.value })}
                  placeholder="Tell your story, passion for robotics, and work journey..."
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase">
                  Location
                </label>
                <Input
                  value={profileForm.location || ""}
                  onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                  placeholder="e.g. Dhaka, Bangladesh"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase">
                  Email Address
                </label>
                <Input
                  value={profileForm.email || ""}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  placeholder="e.g. rksiam969@gmail.com"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase">
                  GitHub Profile URL
                </label>
                <Input
                  value={profileForm.githubUrl || ""}
                  onChange={(e) => setProfileForm({ ...profileForm, githubUrl: e.target.value })}
                  placeholder="https://github.com/username"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase">
                  LinkedIn Profile URL
                </label>
                <Input
                  value={profileForm.linkedinUrl || ""}
                  onChange={(e) => setProfileForm({ ...profileForm, linkedinUrl: e.target.value })}
                  placeholder="https://linkedin.com/in/username"
                  className="mt-1"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <Button
                onClick={handleSaveProfile}
                disabled={saving}
                className="gap-2 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold"
              >
                {saving ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save Profile Information
              </Button>
            </div>
          </TabsContent>

          {/* TAB 2: PROJECTS CARDS */}
          <TabsContent value="projects" className="space-y-6 pt-4">
            <div className="flex justify-between items-center">
              <p className="text-xs text-muted-foreground">
                Manage project cards, technology tags, and modal pop-up story details.
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={handleAddNewProject}
                disabled={saving}
                className="gap-1.5 text-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Add Project
              </Button>
            </div>

            <div className="space-y-6">
              {projectsList.map((proj, idx) => (
                <div
                  key={proj.id || idx}
                  className="border border-border/70 rounded-lg p-4 bg-muted/20 space-y-3 relative group"
                >
                  <div className="flex justify-between items-center border-b border-border/40 pb-2">
                    <span className="text-xs font-mono font-bold text-amber-500">
                      PROJECT #{proj.code || idx + 1}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteProject(proj.id)}
                      className="text-destructive hover:bg-destructive/10 h-8 w-8"
                      title="Delete card"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-medium text-muted-foreground">
                        Project Name
                      </label>
                      <Input
                        value={proj.name}
                        onChange={(e) => {
                          const val = e.target.value;
                          setProjectsList((prev) =>
                            prev.map((p) => (p.id === proj.id ? { ...p, name: val } : p)),
                          );
                        }}
                        className="mt-1 h-9"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Category</label>
                      <Input
                        value={proj.category}
                        onChange={(e) => {
                          const val = e.target.value;
                          setProjectsList((prev) =>
                            prev.map((p) => (p.id === proj.id ? { ...p, category: val } : p)),
                          );
                        }}
                        className="mt-1 h-9"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-muted-foreground">
                      Card Short Description
                    </label>
                    <Input
                      value={proj.description}
                      onChange={(e) => {
                        const val = e.target.value;
                        setProjectsList((prev) =>
                          prev.map((p) => (p.id === proj.id ? { ...p, description: val } : p)),
                        );
                      }}
                      className="mt-1 h-9"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-muted-foreground">
                      Full Modal Case-Study / Detail
                    </label>
                    <Textarea
                      rows={2}
                      value={proj.detail}
                      onChange={(e) => {
                        const val = e.target.value;
                        setProjectsList((prev) =>
                          prev.map((p) => (p.id === proj.id ? { ...p, detail: val } : p)),
                        );
                      }}
                      className="mt-1"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">
                        Technologies (comma separated)
                      </label>
                      <Input
                        value={
                          Array.isArray(proj.technologies)
                            ? proj.technologies.join(", ")
                            : proj.technologies || ""
                        }
                        onChange={(e) => {
                          const tags = e.target.value
                            .split(",")
                            .map((t) => t.trim())
                            .filter(Boolean);
                          setProjectsList((prev) =>
                            prev.map((p) => (p.id === proj.id ? { ...p, technologies: tags } : p)),
                          );
                        }}
                        className="mt-1 h-9"
                      />
                    </div>
                    <div className="flex justify-end">
                      <Button
                        size="sm"
                        onClick={() => handleSaveProject(proj)}
                        disabled={saving}
                        className="gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-semibold"
                      >
                        <Save className="w-3.5 h-3.5" /> Save Project #{proj.code}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* TAB 3: ACHIEVEMENTS */}
          <TabsContent value="achievements" className="space-y-4 pt-4">
            <p className="text-xs text-muted-foreground">
              Update competitions, hackathons, and awards with position details and case notes.
            </p>
            <div className="space-y-4">
              {achievementsList.map((ach) => (
                <div
                  key={ach.id}
                  className="border border-border/70 rounded-lg p-4 bg-muted/20 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-medium text-muted-foreground">
                        Competition / Event Title
                      </label>
                      <Input
                        value={ach.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setAchievementsList((prev) =>
                            prev.map((a) => (a.id === ach.id ? { ...a, title: val } : a)),
                          );
                        }}
                        className="mt-1 h-9"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">
                        Position / Award
                      </label>
                      <Input
                        value={ach.position}
                        onChange={(e) => {
                          const val = e.target.value;
                          setAchievementsList((prev) =>
                            prev.map((a) => (a.id === ach.id ? { ...a, position: val } : a)),
                          );
                        }}
                        className="mt-1 h-9"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">
                        Participants / Competitors
                      </label>
                      <Input
                        value={ach.participants}
                        onChange={(e) => {
                          const val = e.target.value;
                          setAchievementsList((prev) =>
                            prev.map((a) => (a.id === ach.id ? { ...a, participants: val } : a)),
                          );
                        }}
                        className="mt-1 h-9"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Summary</label>
                      <Input
                        value={ach.description}
                        onChange={(e) => {
                          const val = e.target.value;
                          setAchievementsList((prev) =>
                            prev.map((a) => (a.id === ach.id ? { ...a, description: val } : a)),
                          );
                        }}
                        className="mt-1 h-9"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-muted-foreground">
                      Full Story / Details (shown in dialog)
                    </label>
                    <Textarea
                      rows={2}
                      value={ach.detail}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAchievementsList((prev) =>
                          prev.map((a) => (a.id === ach.id ? { ...a, detail: val } : a)),
                        );
                      }}
                      className="mt-1"
                    />
                  </div>

                  <div className="flex justify-end pt-1">
                    <Button
                      size="sm"
                      onClick={() => handleSaveAchievement(ach)}
                      disabled={saving}
                      className="gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-semibold"
                    >
                      <Save className="w-3.5 h-3.5" /> Save Achievement
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* TAB 4: SKILLS */}
          <TabsContent value="skills" className="space-y-4 pt-4">
            <p className="text-xs text-muted-foreground">
              Adjust skill groups, individual technologies, and proficiency percentages (0 - 100).
            </p>
            <div className="space-y-4">
              {skillGroupsList.map((sg) => (
                <div
                  key={sg.id}
                  className="border border-border/70 rounded-lg p-4 bg-muted/20 space-y-3"
                >
                  <div className="flex justify-between items-center border-b border-border/40 pb-2">
                    <span className="text-sm font-semibold text-foreground">{sg.title}</span>
                    <Button
                      size="sm"
                      onClick={() => handleSaveSkillGroup(sg)}
                      disabled={saving}
                      className="gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-semibold text-xs h-8"
                    >
                      <Save className="w-3 h-3" /> Save {sg.title}
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {sg.skills?.map((sk, sIdx) => (
                      <div
                        key={sk.name || sIdx}
                        className="grid grid-cols-3 sm:grid-cols-4 gap-2 items-center"
                      >
                        <Input
                          value={sk.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            const newSkills = [...sg.skills];
                            const current = newSkills[sIdx];
                            if (current) {
                              newSkills[sIdx] = { ...current, name: val };
                              setSkillGroupsList((prev) =>
                                prev.map((item) =>
                                  item.id === sg.id ? { ...item, skills: newSkills } : item,
                                ),
                              );
                            }
                          }}
                          className="h-8 text-xs sm:col-span-2"
                          placeholder="Skill name"
                        />
                        <div className="flex items-center gap-1.5">
                          <Input
                            type="number"
                            min={0}
                            max={100}
                            value={sk.level}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 0;
                              const newSkills = [...sg.skills];
                              const current = newSkills[sIdx];
                              if (current) {
                                newSkills[sIdx] = { ...current, level: val };
                                setSkillGroupsList((prev) =>
                                  prev.map((item) =>
                                    item.id === sg.id ? { ...item, skills: newSkills } : item,
                                  ),
                                );
                              }
                            }}
                            className="h-8 text-xs w-16"
                          />
                          <span className="text-xs text-muted-foreground">%</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const newSkills = sg.skills.filter((_, i: number) => i !== sIdx);
                            setSkillGroupsList((prev) =>
                              prev.map((item) =>
                                item.id === sg.id ? { ...item, skills: newSkills } : item,
                              ),
                            );
                          }}
                          className="h-8 text-xs text-destructive hover:bg-destructive/10"
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const newSkills = [...(sg.skills || []), { name: "New Skill", level: 80 }];
                        setSkillGroupsList((prev) =>
                          prev.map((item) =>
                            item.id === sg.id ? { ...item, skills: newSkills } : item,
                          ),
                        );
                      }}
                      className="text-xs h-7 gap-1 mt-1"
                    >
                      <Plus className="w-3 h-3" /> Add Skill Item
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* TAB 5: SERVICES */}
          <TabsContent value="services" className="space-y-4 pt-4">
            <p className="text-xs text-muted-foreground">
              Services offered in robotics, embedded systems, and mobile engineering.
            </p>
            <div className="space-y-4">
              {servicesList.map((srv) => (
                <div
                  key={srv.id}
                  className="border border-border/70 rounded-lg p-4 bg-muted/20 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-medium text-muted-foreground">
                        Service Title
                      </label>
                      <Input
                        value={srv.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setServicesList((prev) =>
                            prev.map((s) => (s.id === srv.id ? { ...s, title: val } : s)),
                          );
                        }}
                        className="mt-1 h-9"
                      />
                    </div>
                    <div className="flex justify-end items-end">
                      <Button
                        size="sm"
                        onClick={() => handleSaveService(srv)}
                        disabled={saving}
                        className="gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-semibold text-xs h-9"
                      >
                        <Save className="w-3.5 h-3.5" /> Save Service
                      </Button>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Description</label>
                    <Input
                      value={srv.description}
                      onChange={(e) => {
                        const val = e.target.value;
                        setServicesList((prev) =>
                          prev.map((s) => (s.id === srv.id ? { ...s, description: val } : s)),
                        );
                      }}
                      className="mt-1 h-9"
                    />
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* TAB 6: TESTIMONIALS */}
          <TabsContent value="testimonials" className="space-y-4 pt-4">
            <p className="text-xs text-muted-foreground">
              Testimonials, client endorsements, and collaborator recommendations.
            </p>
            <div className="space-y-4">
              {testimonialsList.map((item) => (
                <div
                  key={item.id}
                  className="border border-border/70 rounded-lg p-4 bg-muted/20 space-y-3"
                >
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Quote</label>
                    <Textarea
                      rows={2}
                      value={item.quote}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTestimonialsList((prev) =>
                          prev.map((t) => (t.id === item.id ? { ...t, quote: val } : t)),
                        );
                      }}
                      className="mt-1"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">
                        Person Name
                      </label>
                      <Input
                        value={item.name}
                        onChange={(e) => {
                          const val = e.target.value;
                          setTestimonialsList((prev) =>
                            prev.map((t) => (t.id === item.id ? { ...t, name: val } : t)),
                          );
                        }}
                        className="mt-1 h-9"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">
                        Role / Organization
                      </label>
                      <Input
                        value={item.role}
                        onChange={(e) => {
                          const val = e.target.value;
                          setTestimonialsList((prev) =>
                            prev.map((t) => (t.id === item.id ? { ...t, role: val } : t)),
                          );
                        }}
                        className="mt-1 h-9"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <Button
                      size="sm"
                      onClick={() => handleSaveTestimonial(item)}
                      disabled={saving}
                      className="gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-semibold text-xs"
                    >
                      <Save className="w-3.5 h-3.5" /> Save Testimonial
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
