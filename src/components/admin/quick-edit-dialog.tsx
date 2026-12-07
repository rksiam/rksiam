import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { usePortfolio } from "@/lib/portfolio-context";
import { uploadImageToSupabase } from "@/lib/supabase";
import { normalizeImageUrl, normalizeGalleryItems, sanitizeExternalUrl } from "@/lib/image-utils";
import type { GalleryImageItem, SkillEntry } from "@/lib/types";
import { Upload, Trash2, Save, Plus, ArrowUp, ArrowDown, Image as ImageIcon } from "lucide-react";

const ICON_OPTIONS = [
  { value: "bot", label: "Bot (Robotics)" },
  { value: "home", label: "Home (IoT / Smart Home)" },
  { value: "phone", label: "Phone (Mobile / Flutter)" },
  { value: "eye", label: "Eye (Computer Vision)" },
  { value: "chart", label: "Chart (Data / Web)" },
  { value: "cpu", label: "Cpu (Hardware / Embedded)" },
  { value: "code", label: "Code (Programming)" },
  { value: "layers", label: "Layers (Systems)" },
  { value: "sparkles", label: "Sparkles (AI)" },
  { value: "wrench", label: "Wrench (Prototyping)" },
  { value: "handshake", label: "Handshake (Consulting)" },
  { value: "database", label: "Database (Backend)" },
];

export function QuickEditDialog() {
  const {
    editingCard,
    setEditingCard,
    isAdminAuthenticated,
    state,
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
  } = usePortfolio();

  const [projectForm, setProjectForm] = useState({
    id: "",
    name: "",
    category: "",
    description: "",
    detail: "",
    technologies: "",
    icon: "bot",
    imageUrl: "",
    liveUrl: "",
    githubUrl: "",
  });

  const [achievementForm, setAchievementForm] = useState({
    id: "",
    title: "",
    position: "",
    participants: "",
    description: "",
    detail: "",
    imageUrl: "",
  });

  const [skillGroupForm, setSkillGroupForm] = useState({
    id: "",
    title: "",
    icon: "cpu",
    skills: [] as SkillEntry[],
  });
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillLevel, setNewSkillLevel] = useState(80);

  const [serviceForm, setServiceForm] = useState({
    id: "",
    number: "01",
    title: "",
    description: "",
    icon: "layers",
  });

  const [certForm, setCertForm] = useState({
    id: "",
    title: "",
    organization: "",
    year: "",
    credentialUrl: "",
  });

  const [testimonialForm, setTestimonialForm] = useState({
    id: "",
    name: "",
    role: "",
    quote: "",
    avatarUrl: "",
  });

  const [galleryItems, setGalleryItems] = useState<GalleryImageItem[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!editingCard) return;
    setConfirmDelete(false);
    setUploadMsg("");
    setNewImageUrl("");
    setNewSkillName("");
    setNewSkillLevel(80);

    if (editingCard.kind === "project" && editingCard.id) {
      const p = state.projects.find((item) => item.id === editingCard.id);
      if (p) {
        setProjectForm({
          id: p.id,
          name: p.name,
          category: p.category,
          description: p.description,
          detail: p.detail,
          technologies: p.technologies.join(", "),
          icon: p.icon || "bot",
          imageUrl: p.imageUrl || "",
          liveUrl: p.liveUrl || "",
          githubUrl: p.githubUrl || "",
        });
        setGalleryItems(normalizeGalleryItems(p.images));
      }
    } else if (editingCard.kind === "achievement" && editingCard.id) {
      const a = state.achievements.find((item) => item.id === editingCard.id);
      if (a) {
        setAchievementForm({
          id: a.id,
          title: a.title,
          position: a.position,
          participants: a.participants,
          description: a.description,
          detail: a.detail,
          imageUrl: a.imageUrl || "",
        });
        setGalleryItems(normalizeGalleryItems(a.images));
      }
    } else if (editingCard.kind === "skill" && editingCard.id) {
      const sg = state.skillGroups.find((item) => item.id === editingCard.id);
      if (sg) {
        setSkillGroupForm({
          id: sg.id,
          title: sg.title,
          icon: sg.icon || "cpu",
          skills: sg.skills.map((s) => ({ ...s })),
        });
      }
    } else if (editingCard.kind === "service" && editingCard.id) {
      const srv = state.services.find((item) => item.id === editingCard.id);
      if (srv) {
        setServiceForm({
          id: srv.id,
          number: srv.number,
          title: srv.title,
          description: srv.description,
          icon: srv.icon || "layers",
        });
      }
    } else if (editingCard.kind === "cert" && editingCard.id) {
      const cert = state.certifications.find((item) => item.id === editingCard.id);
      if (cert) {
        setCertForm({
          id: cert.id,
          title: cert.title,
          organization: cert.organization,
          year: cert.year,
          credentialUrl: cert.credentialUrl || "",
        });
      }
    } else if (editingCard.kind === "testimonial" && editingCard.id) {
      const test = state.testimonials.find((item) => item.id === editingCard.id);
      if (test) {
        setTestimonialForm({
          id: test.id,
          name: test.name,
          role: test.role,
          quote: test.quote,
          avatarUrl: test.avatarUrl || "",
        });
      }
    }
  }, [editingCard, state]);

  if (!editingCard || !isAdminAuthenticated) return null;

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadMsg("Uploading cover image...");
    const res = await uploadImageToSupabase(file);
    setIsUploading(false);

    if (res.success && res.url) {
      if (editingCard.kind === "project") {
        setProjectForm((prev) => ({ ...prev, imageUrl: res.url || "" }));
      } else if (editingCard.kind === "achievement") {
        setAchievementForm((prev) => ({ ...prev, imageUrl: res.url || "" }));
      }
      setUploadMsg("Cover image attached!");
    } else {
      setUploadMsg(res.message);
    }
  };

  const handleGalleryFilesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadMsg(`Uploading ${files.length} gallery image(s)...`);

    const newItems: GalleryImageItem[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const res = await uploadImageToSupabase(file);
      if (res.success && res.url) {
        newItems.push({
          url: res.url,
          title: file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "),
        });
      }
    }

    setIsUploading(false);
    if (newItems.length > 0) {
      setGalleryItems((prev) => [...prev, ...newItems]);
      setUploadMsg(`Added ${newItems.length} image(s) to gallery!`);
    } else {
      setUploadMsg("Could not process selected files.");
    }
    e.target.value = "";
  };

  const handleAddUrlToGallery = () => {
    const normalized = normalizeImageUrl(newImageUrl);
    if (!normalized) return;
    setGalleryItems((prev) => [...prev, { url: normalized }]);
    setNewImageUrl("");
  };

  const handleUpdateGalleryItem = (index: number, field: keyof GalleryImageItem, val: string) => {
    setGalleryItems((prev) => {
      const updated = [...prev];
      if (field === "url") {
        updated[index] = { ...updated[index], url: normalizeImageUrl(val) };
      } else {
        updated[index] = { ...updated[index], [field]: val };
      }
      return updated;
    });
  };

  const handleRemoveGalleryItem = (index: number) => {
    setGalleryItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMoveGalleryItem = (index: number, direction: "up" | "down") => {
    setGalleryItems((prev) => {
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIndex];
      copy[targetIndex] = temp;
      return copy;
    });
  };

  const handleMoveSkillRow = (index: number, direction: "up" | "down") => {
    setSkillGroupForm((prev) => {
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.skills.length) return prev;
      const copy = [...prev.skills];
      const temp = copy[index];
      copy[index] = copy[targetIndex];
      copy[targetIndex] = temp;
      return { ...prev, skills: copy };
    });
  };

  const handleAddSkillRow = () => {
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    setSkillGroupForm((prev) => ({
      ...prev,
      skills: [
        ...prev.skills,
        { name: trimmed, level: Math.min(100, Math.max(0, Number(newSkillLevel) || 80)) },
      ],
    }));
    setNewSkillName("");
    setNewSkillLevel(80);
  };

  const handleSave = () => {
    if (editingCard.kind === "project") {
      const techArray = projectForm.technologies
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      upsertProject({
        id: projectForm.id,
        name: projectForm.name || "Untitled Project",
        category: projectForm.category || "ROBOTICS",
        description: projectForm.description,
        detail: projectForm.detail,
        technologies: techArray.length > 0 ? techArray : ["Robotics"],
        icon: projectForm.icon,
        imageUrl: normalizeImageUrl(projectForm.imageUrl) || undefined,
        images: galleryItems.length > 0 ? galleryItems : undefined,
        liveUrl: sanitizeExternalUrl(projectForm.liveUrl),
        githubUrl: sanitizeExternalUrl(projectForm.githubUrl),
      });
    } else if (editingCard.kind === "achievement") {
      upsertAchievement({
        id: achievementForm.id,
        title: achievementForm.title || "Untitled Achievement",
        position: achievementForm.position,
        participants: achievementForm.participants,
        description: achievementForm.description,
        detail: achievementForm.detail,
        imageUrl: normalizeImageUrl(achievementForm.imageUrl) || undefined,
        images: galleryItems.length > 0 ? galleryItems : undefined,
      });
    } else if (editingCard.kind === "skill") {
      upsertSkillGroup({
        id: skillGroupForm.id,
        title: skillGroupForm.title || "Skill Group",
        icon: skillGroupForm.icon || "cpu",
        skills: skillGroupForm.skills,
      });
    } else if (editingCard.kind === "service") {
      upsertService({
        id: serviceForm.id,
        number: serviceForm.number || "01",
        title: serviceForm.title || "Untitled Service",
        description: serviceForm.description,
        icon: serviceForm.icon || "layers",
      });
    } else if (editingCard.kind === "cert") {
      upsertCertification({
        id: certForm.id,
        title: certForm.title || "Untitled Certificate",
        organization: certForm.organization,
        year: certForm.year,
        credentialUrl: sanitizeExternalUrl(certForm.credentialUrl),
      });
    } else if (editingCard.kind === "testimonial") {
      upsertTestimonial({
        id: testimonialForm.id,
        name: testimonialForm.name || "Anonymous",
        role: testimonialForm.role,
        quote: testimonialForm.quote,
        avatarUrl: normalizeImageUrl(testimonialForm.avatarUrl) || undefined,
      });
    }
    setEditingCard(null);
  };

  const handleConfirmDelete = () => {
    if (!editingCard.id) return;
    if (editingCard.kind === "project") deleteProject(editingCard.id);
    else if (editingCard.kind === "achievement") deleteAchievement(editingCard.id);
    else if (editingCard.kind === "skill") deleteSkillGroup(editingCard.id);
    else if (editingCard.kind === "service") deleteService(editingCard.id);
    else if (editingCard.kind === "cert") deleteCertification(editingCard.id);
    else if (editingCard.kind === "testimonial") deleteTestimonial(editingCard.id);
    setConfirmDelete(false);
    setEditingCard(null);
  };

  const titleLabel =
    editingCard.kind === "project"
      ? "Project Card"
      : editingCard.kind === "achievement"
        ? "Achievement Card"
        : editingCard.kind === "skill"
          ? "Skill Group Card"
          : editingCard.kind === "service"
            ? "Service Card"
            : editingCard.kind === "cert"
              ? "Certificate Card"
              : "Testimonial Card";

  return (
    <Dialog open={editingCard !== null} onOpenChange={(open) => !open && setEditingCard(null)}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto bg-card text-card-foreground border border-border">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold font-mono">Edit {titleLabel}</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Changes update immediately and sync automatically with Supabase when connected.
          </DialogDescription>
        </DialogHeader>

        {/* PROJECT EDITOR */}
        {editingCard.kind === "project" && (
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label htmlFor="proj-name">Project Name</Label>
                <Input
                  id="proj-name"
                  value={projectForm.name}
                  onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
                  placeholder="Project Name"
                />
              </div>
              <div>
                <Label htmlFor="proj-cat">Category (e.g. IoT, Automation, App)</Label>
                <Input
                  id="proj-cat"
                  value={projectForm.category}
                  onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })}
                  placeholder="e.g. IoT, Automation, App"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="proj-desc">Short Description (Card summary)</Label>
              <Textarea
                id="proj-desc"
                rows={2}
                value={projectForm.description}
                onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                placeholder="Brief summary shown on the card"
              />
            </div>

            <div>
              <Label htmlFor="proj-detail">Extended Detail (Modal story)</Label>
              <Textarea
                id="proj-detail"
                rows={3}
                value={projectForm.detail}
                onChange={(e) => setProjectForm({ ...projectForm, detail: e.target.value })}
                placeholder="Full background, architecture, and outcomes..."
              />
            </div>

            <div>
              <Label htmlFor="proj-tech">Technologies (comma-separated)</Label>
              <Input
                id="proj-tech"
                value={projectForm.technologies}
                onChange={(e) => setProjectForm({ ...projectForm, technologies: e.target.value })}
                placeholder="Arduino, C++, ROS, Flutter, OpenCV"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label htmlFor="proj-icon">Icon Key</Label>
                <select
                  id="proj-icon"
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs"
                  value={projectForm.icon}
                  onChange={(e) => setProjectForm({ ...projectForm, icon: e.target.value })}
                >
                  {ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="proj-img">Card Cover Image (Google Drive link or URL)</Label>
                <div className="flex gap-2">
                  <Input
                    id="proj-img"
                    value={projectForm.imageUrl}
                    onChange={(e) =>
                      setProjectForm({
                        ...projectForm,
                        imageUrl: normalizeImageUrl(e.target.value),
                      })
                    }
                    placeholder="https://... or drive.google.com/..."
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-input bg-background hover:bg-accent cursor-pointer shrink-0">
                    <Upload size={13} />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleCoverUpload}
                      disabled={isUploading}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label htmlFor="proj-live">Live Demo URL</Label>
                <Input
                  id="proj-live"
                  value={projectForm.liveUrl}
                  onChange={(e) => setProjectForm({ ...projectForm, liveUrl: e.target.value })}
                  placeholder="https://example.com"
                />
              </div>
              <div>
                <Label htmlFor="proj-github">GitHub Repository URL</Label>
                <Input
                  id="proj-github"
                  value={projectForm.githubUrl}
                  onChange={(e) => setProjectForm({ ...projectForm, githubUrl: e.target.value })}
                  placeholder="https://github.com/..."
                />
              </div>
            </div>
          </div>
        )}

        {/* ACHIEVEMENT EDITOR */}
        {editingCard.kind === "achievement" && (
          <div className="space-y-4 py-2">
            <div>
              <Label htmlFor="ach-title">Achievement Title</Label>
              <Input
                id="ach-title"
                value={achievementForm.title}
                onChange={(e) => setAchievementForm({ ...achievementForm, title: e.target.value })}
                placeholder="Robotics Competition / Award"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label htmlFor="ach-pos">Position / Ranking</Label>
                <Input
                  id="ach-pos"
                  value={achievementForm.position}
                  onChange={(e) =>
                    setAchievementForm({ ...achievementForm, position: e.target.value })
                  }
                  placeholder="Champion / 1st Runner-Up / Finalist"
                />
              </div>
              <div>
                <Label htmlFor="ach-part">Teams / Scope</Label>
                <Input
                  id="ach-part"
                  value={achievementForm.participants}
                  onChange={(e) =>
                    setAchievementForm({ ...achievementForm, participants: e.target.value })
                  }
                  placeholder="45 Teams Nationwide"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="ach-desc">Short Summary</Label>
              <Textarea
                id="ach-desc"
                rows={2}
                value={achievementForm.description}
                onChange={(e) =>
                  setAchievementForm({ ...achievementForm, description: e.target.value })
                }
                placeholder="Brief achievement overview"
              />
            </div>

            <div>
              <Label htmlFor="ach-detail">Full Story &amp; Details</Label>
              <Textarea
                id="ach-detail"
                rows={3}
                value={achievementForm.detail}
                onChange={(e) => setAchievementForm({ ...achievementForm, detail: e.target.value })}
                placeholder="Event details, your solution, judges feedback..."
              />
            </div>

            <div>
              <Label htmlFor="ach-img">Certificate / Crest Image (Primary Grid)</Label>
              <div className="flex gap-2">
                <Input
                  id="ach-img"
                  value={achievementForm.imageUrl}
                  onChange={(e) =>
                    setAchievementForm({
                      ...achievementForm,
                      imageUrl: normalizeImageUrl(e.target.value),
                    })
                  }
                  placeholder="https://... or Google Drive share link"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-input bg-background hover:bg-accent cursor-pointer shrink-0">
                  <Upload size={13} />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleCoverUpload}
                    disabled={isUploading}
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* SKILL GROUP EDITOR */}
        {editingCard.kind === "skill" && (
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label htmlFor="qe-sg-title">Group Title</Label>
                <Input
                  id="qe-sg-title"
                  value={skillGroupForm.title}
                  onChange={(e) => setSkillGroupForm({ ...skillGroupForm, title: e.target.value })}
                  placeholder="e.g. Robotics & Hardware"
                />
              </div>
              <div>
                <Label htmlFor="qe-sg-icon">Icon Key</Label>
                <select
                  id="qe-sg-icon"
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                  value={skillGroupForm.icon}
                  onChange={(e) => setSkillGroupForm({ ...skillGroupForm, icon: e.target.value })}
                >
                  {ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-border">
              <Label className="text-xs font-semibold">Skills in this Group</Label>
              {skillGroupForm.skills.map((skill, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2 rounded border border-border bg-muted/20"
                >
                  <Input
                    value={skill.name}
                    onChange={(e) => {
                      const updated = [...skillGroupForm.skills];
                      updated[idx] = { ...skill, name: e.target.value };
                      setSkillGroupForm({ ...skillGroupForm, skills: updated });
                    }}
                    className="h-8 text-xs sm:col-span-5"
                  />
                  <div className="sm:col-span-4 flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={skill.level}
                      onChange={(e) => {
                        const updated = [...skillGroupForm.skills];
                        updated[idx] = { ...skill, level: parseInt(e.target.value, 10) };
                        setSkillGroupForm({ ...skillGroupForm, skills: updated });
                      }}
                      className="w-full accent-primary h-1.5"
                    />
                    <span className="font-mono text-xs tabular-nums w-9 text-right">
                      {skill.level}%
                    </span>
                  </div>
                  <div className="sm:col-span-3 flex justify-end gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      disabled={idx === 0}
                      onClick={() => handleMoveSkillRow(idx, "up")}
                    >
                      <ArrowUp size={12} />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      disabled={idx === skillGroupForm.skills.length - 1}
                      onClick={() => handleMoveSkillRow(idx, "down")}
                    >
                      <ArrowDown size={12} />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-destructive"
                      onClick={() =>
                        setSkillGroupForm({
                          ...skillGroupForm,
                          skills: skillGroupForm.skills.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      <Trash2 size={12} />
                    </Button>
                  </div>
                </div>
              ))}

              <div className="flex flex-wrap gap-2 pt-2">
                <Input
                  placeholder="New skill name..."
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  className="h-8 text-xs flex-1 min-w-[140px]"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSkillRow();
                    }
                  }}
                />
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={newSkillLevel}
                  onChange={(e) => setNewSkillLevel(parseInt(e.target.value, 10) || 0)}
                  className="h-8 text-xs w-20"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 text-xs gap-1"
                  disabled={!newSkillName.trim()}
                  onClick={handleAddSkillRow}
                >
                  <Plus size={13} /> Add Skill
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* SERVICE EDITOR */}
        {editingCard.kind === "service" && (
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <Label htmlFor="qe-srv-num">Display Number</Label>
                <Input
                  id="qe-srv-num"
                  value={serviceForm.number}
                  onChange={(e) => setServiceForm({ ...serviceForm, number: e.target.value })}
                  placeholder="01"
                />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="qe-srv-icon">Icon Key</Label>
                <select
                  id="qe-srv-icon"
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                  value={serviceForm.icon}
                  onChange={(e) => setServiceForm({ ...serviceForm, icon: e.target.value })}
                >
                  {ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <Label htmlFor="qe-srv-title">Service Title</Label>
              <Input
                id="qe-srv-title"
                value={serviceForm.title}
                onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="qe-srv-desc">Description</Label>
              <Textarea
                id="qe-srv-desc"
                rows={3}
                value={serviceForm.description}
                onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
              />
            </div>
          </div>
        )}

        {/* CERTIFICATION EDITOR */}
        {editingCard.kind === "cert" && (
          <div className="space-y-4 py-2">
            <div>
              <Label htmlFor="qe-cert-title">Certificate Title</Label>
              <Input
                id="qe-cert-title"
                value={certForm.title}
                onChange={(e) => setCertForm({ ...certForm, title: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label htmlFor="qe-cert-org">Issuing Organization</Label>
                <Input
                  id="qe-cert-org"
                  value={certForm.organization}
                  onChange={(e) => setCertForm({ ...certForm, organization: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="qe-cert-year">Year</Label>
                <Input
                  id="qe-cert-year"
                  value={certForm.year}
                  onChange={(e) => setCertForm({ ...certForm, year: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="qe-cert-url">Credential URL (optional)</Label>
              <Input
                id="qe-cert-url"
                value={certForm.credentialUrl}
                onChange={(e) => setCertForm({ ...certForm, credentialUrl: e.target.value })}
                placeholder="https://..."
              />
            </div>
          </div>
        )}

        {/* TESTIMONIAL EDITOR */}
        {editingCard.kind === "testimonial" && (
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label htmlFor="qe-test-name">Person Name</Label>
                <Input
                  id="qe-test-name"
                  value={testimonialForm.name}
                  onChange={(e) => setTestimonialForm({ ...testimonialForm, name: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="qe-test-role">Role / Organization</Label>
                <Input
                  id="qe-test-role"
                  value={testimonialForm.role}
                  onChange={(e) => setTestimonialForm({ ...testimonialForm, role: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="qe-test-quote">Testimonial Quote</Label>
              <Textarea
                id="qe-test-quote"
                rows={3}
                value={testimonialForm.quote}
                onChange={(e) => setTestimonialForm({ ...testimonialForm, quote: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="qe-test-avatar">Avatar Image URL (optional)</Label>
              <Input
                id="qe-test-avatar"
                value={testimonialForm.avatarUrl}
                onChange={(e) =>
                  setTestimonialForm({ ...testimonialForm, avatarUrl: e.target.value })
                }
                placeholder="https://..."
              />
            </div>
          </div>
        )}

        {/* GALLERY SECTION FOR PROJECTS & ACHIEVEMENTS */}
        {(editingCard.kind === "project" || editingCard.kind === "achievement") && (
          <div className="pt-4 border-t border-border space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h4 className="text-sm font-semibold flex items-center gap-1.5">
                  <ImageIcon size={16} /> Detail Gallery Images ({galleryItems.length})
                </h4>
                <p className="text-xs text-muted-foreground">
                  Shown in a responsive 2-column gallery with blur-expand text overlays and
                  fullscreen lightbox.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-input bg-background hover:bg-accent cursor-pointer">
                  <Upload size={13} /> Upload Images
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={handleGalleryFilesUpload}
                    disabled={isUploading}
                  />
                </label>
              </div>
            </div>

            <div className="flex gap-2">
              <Input
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Paste Google Drive share link or direct image URL..."
                className="text-xs"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddUrlToGallery();
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddUrlToGallery}
                disabled={!newImageUrl.trim()}
                className="gap-1 shrink-0 text-xs"
              >
                <Plus size={14} /> Add URL
              </Button>
            </div>

            {uploadMsg && (
              <p className="text-xs text-muted-foreground animate-pulse font-mono">{uploadMsg}</p>
            )}

            {galleryItems.length === 0 ? (
              <div className="py-6 text-center border border-dashed border-border rounded-md bg-muted/20">
                <p className="text-xs text-muted-foreground">
                  No gallery images added yet. Click <strong>Upload Images</strong> or paste a
                  Google Drive link above.
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {galleryItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-3 rounded-lg border border-border bg-card/60 hover:bg-card transition-colors"
                  >
                    <div className="relative w-16 h-16 rounded overflow-hidden border border-border shrink-0 bg-muted flex items-center justify-center">
                      <img
                        src={item.url}
                        alt={item.title || `Gallery item ${idx + 1}`}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    <div className="flex-1 space-y-1.5 min-w-0">
                      <Input
                        value={item.url}
                        onChange={(e) => handleUpdateGalleryItem(idx, "url", e.target.value)}
                        placeholder="Image URL or Google Drive link"
                        className="text-xs h-7"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        <Input
                          value={item.title || ""}
                          onChange={(e) => handleUpdateGalleryItem(idx, "title", e.target.value)}
                          placeholder="Optional Title (e.g. Field Trial)"
                          className="text-xs h-7"
                        />
                        <Input
                          value={item.description || ""}
                          onChange={(e) =>
                            handleUpdateGalleryItem(idx, "description", e.target.value)
                          }
                          placeholder="Optional description..."
                          className="text-xs h-7"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1 shrink-0">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => handleMoveGalleryItem(idx, "up")}
                        disabled={idx === 0}
                        title="Move Up"
                      >
                        <ArrowUp size={12} />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => handleMoveGalleryItem(idx, "down")}
                        disabled={idx === galleryItems.length - 1}
                        title="Move Down"
                      >
                        <ArrowDown size={12} />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-destructive hover:bg-destructive/10"
                        onClick={() => handleRemoveGalleryItem(idx)}
                        title="Remove Image"
                      >
                        <Trash2 size={12} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <DialogFooter className="flex items-center justify-between sm:justify-between pt-4 border-t border-border">
          {!confirmDelete ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setConfirmDelete(true)}
              className="gap-1.5"
            >
              <Trash2 size={15} /> Delete Card
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button type="button" variant="destructive" size="sm" onClick={handleConfirmDelete}>
                Confirm Delete
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </Button>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setEditingCard(null)}>
              Cancel
            </Button>
            <Button type="button" size="sm" onClick={handleSave} className="gap-1.5">
              <Save size={15} /> Save Changes
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
