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
import { Upload, Trash2, Save } from "lucide-react";

export function QuickEditDialog() {
  const {
    editingCard,
    setEditingCard,
    state,
    upsertProject,
    deleteProject,
    upsertAchievement,
    deleteAchievement,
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

  const [isUploading, setIsUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");

  useEffect(() => {
    if (!editingCard) return;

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
      }
    }
    setUploadMsg("");
  }, [editingCard, state]);

  if (!editingCard) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadMsg("Uploading image...");
    const res = await uploadImageToSupabase(file);
    setIsUploading(false);

    if (res.success && res.url) {
      if (editingCard.kind === "project") {
        setProjectForm((prev) => ({ ...prev, imageUrl: res.url || "" }));
      } else if (editingCard.kind === "achievement") {
        setAchievementForm((prev) => ({ ...prev, imageUrl: res.url || "" }));
      }
      setUploadMsg("Image attached!");
    } else {
      setUploadMsg(res.message);
    }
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
        imageUrl: projectForm.imageUrl || undefined,
        liveUrl: projectForm.liveUrl || undefined,
        githubUrl: projectForm.githubUrl || undefined,
      });
    } else if (editingCard.kind === "achievement") {
      upsertAchievement({
        id: achievementForm.id,
        title: achievementForm.title || "Untitled Achievement",
        position: achievementForm.position,
        participants: achievementForm.participants,
        description: achievementForm.description,
        detail: achievementForm.detail,
        imageUrl: achievementForm.imageUrl || undefined,
      });
    }
    setEditingCard(null);
  };

  const handleDelete = () => {
    if (typeof window !== "undefined" && !window.confirm("Delete this card?")) return;

    if (editingCard.kind === "project" && editingCard.id) {
      deleteProject(editingCard.id);
    } else if (editingCard.kind === "achievement" && editingCard.id) {
      deleteAchievement(editingCard.id);
    }
    setEditingCard(null);
  };

  return (
    <Dialog open={editingCard !== null} onOpenChange={(open) => !open && setEditingCard(null)}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto bg-card text-card-foreground border border-border">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold font-mono">
            Edit {editingCard.kind === "project" ? "Project Card" : "Achievement Card"}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Changes update instantly in the UI and automatically sync with Supabase when connected.
          </DialogDescription>
        </DialogHeader>

        {editingCard.kind === "project" && (
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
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
                <Label htmlFor="proj-cat">Category</Label>
                <Input
                  id="proj-cat"
                  value={projectForm.category}
                  onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })}
                  placeholder="e.g. ROBOTICS"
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
                rows={4}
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
                placeholder="Arduino, C++, ROS, OpenCV"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="proj-icon">Icon Key</Label>
                <select
                  id="proj-icon"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={projectForm.icon}
                  onChange={(e) => setProjectForm({ ...projectForm, icon: e.target.value })}
                >
                  <option value="bot">Bot (Robotics)</option>
                  <option value="home">Home (IoT/Smart Home)</option>
                  <option value="phone">Phone (Mobile/Flutter)</option>
                  <option value="eye">Eye (Computer Vision)</option>
                  <option value="chart">Chart (Data/Web)</option>
                  <option value="cpu">Cpu (Hardware/Embedded)</option>
                  <option value="code">Code (Programming)</option>
                  <option value="layers">Layers (Systems)</option>
                  <option value="sparkles">Sparkles (AI)</option>
                </select>
              </div>

              <div>
                <Label htmlFor="proj-img">Custom Image URL</Label>
                <Input
                  id="proj-img"
                  value={projectForm.imageUrl}
                  onChange={(e) => setProjectForm({ ...projectForm, imageUrl: e.target.value })}
                  placeholder="https://... or upload below"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Upload Card Image</Label>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md border border-input bg-background hover:bg-accent cursor-pointer">
                  <Upload size={14} /> Choose Image
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileUpload}
                    disabled={isUploading}
                  />
                </label>
                {isUploading && (
                  <span className="text-xs text-muted-foreground animate-pulse">Uploading...</span>
                )}
                {uploadMsg && <span className="text-xs text-muted-foreground">{uploadMsg}</span>}
              </div>
              {projectForm.imageUrl && (
                <div className="mt-2 relative w-24 h-16 rounded overflow-hidden border border-border">
                  <img
                    src={projectForm.imageUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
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

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="ach-pos">Position / Ranking</Label>
                <Input
                  id="ach-pos"
                  value={achievementForm.position}
                  onChange={(e) =>
                    setAchievementForm({ ...achievementForm, position: e.target.value })
                  }
                  placeholder="Champion / 1st Runner Up"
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
              <Label htmlFor="ach-detail">Full Story & Details</Label>
              <Textarea
                id="ach-detail"
                rows={4}
                value={achievementForm.detail}
                onChange={(e) => setAchievementForm({ ...achievementForm, detail: e.target.value })}
                placeholder="Event details, your solution, judges feedback..."
              />
            </div>

            <div>
              <Label htmlFor="ach-img">Certificate / Crest Image URL</Label>
              <div className="flex gap-2">
                <Input
                  id="ach-img"
                  value={achievementForm.imageUrl}
                  onChange={(e) =>
                    setAchievementForm({ ...achievementForm, imageUrl: e.target.value })
                  }
                  placeholder="https://... or upload"
                />
                <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-md border border-input bg-background hover:bg-accent cursor-pointer shrink-0">
                  <Upload size={14} /> Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileUpload}
                    disabled={isUploading}
                  />
                </label>
              </div>
              {uploadMsg && (
                <span className="text-xs text-muted-foreground mt-1 block">{uploadMsg}</span>
              )}
            </div>
          </div>
        )}

        <DialogFooter className="flex items-center justify-between sm:justify-between pt-4 border-t border-border">
          <Button variant="destructive" size="sm" onClick={handleDelete} className="gap-1.5">
            <Trash2 size={15} /> Delete Card
          </Button>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditingCard(null)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSave} className="gap-1.5">
              <Save size={15} /> Save Changes
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
