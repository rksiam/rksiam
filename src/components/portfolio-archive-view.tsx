import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePortfolio } from "@/lib/portfolio-context";
import {
  ACHIEVEMENT_FILTER_OPTIONS,
  PROJECT_FILTER_OPTIONS,
  filterAchievementsByAward,
  filterProjectsByCategory,
  usePortfolioTheme,
} from "@/lib/portfolio-filters";
import type { GalleryImageItem } from "@/lib/types";
import {
  AchievementCard,
  ParticleField,
  PortfolioFooter,
  PortfolioHeader,
  PortfolioModals,
  ProjectCard,
  SectionTitle,
} from "@/components/portfolio-shared";

export function PortfolioArchiveView({
  kind,
  initialFilter = "All",
}: {
  kind: "project" | "achievement";
  initialFilter?: string;
}) {
  const navigate = useNavigate();
  const { state, editMode, isAdminAuthenticated, openManager, setEditingCard } = usePortfolio();
  const { projects, achievements } = state;
  const activeEditMode = editMode && isAdminAuthenticated;

  const { dark, toggleTheme } = usePortfolioTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [selected, setSelected] = useState<{
    kind: "project" | "achievement";
    id: string;
  } | null>(null);
  const [activeLightbox, setActiveLightbox] = useState<{
    title: string;
    images: GalleryImageItem[];
    index: number;
  } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState<string>(initialFilter || "All");

  useEffect(() => {
    setLoaded(true);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [kind]);

  useEffect(() => {
    setFilter(initialFilter || "All");
  }, [initialFilter]);

  const handleSelectFilter = (nextFilter: string) => {
    setFilter(nextFilter);
    navigate({
      to: kind === "project" ? "/all-projects" : "/all-achievements",
      search: nextFilter !== "All" ? { filter: nextFilter } : {},
      replace: true,
    });
  };

  const handleNavigateSection = (sectionId: string) => {
    setMenuOpen(false);
    if (sectionId === "projects") {
      navigate({ to: "/projects" });
    } else if (sectionId === "achievements") {
      navigate({ to: "/achievements" });
    } else if (sectionId === "top") {
      navigate({ to: "/" });
    } else {
      navigate({ to: "/", hash: sectionId });
    }
  };

  const filterOptions = kind === "project" ? PROJECT_FILTER_OPTIONS : ACHIEVEMENT_FILTER_OPTIONS;
  const totalCount = kind === "project" ? projects.length : achievements.length;

  const filteredProjects = kind === "project" ? filterProjectsByCategory(projects, filter) : [];
  const filteredAchievements =
    kind === "achievement" ? filterAchievementsByAward(achievements, filter) : [];

  const filteredCount = kind === "project" ? filteredProjects.length : filteredAchievements.length;

  return (
    <div
      className={`portfolio ${dark ? "theme-dark" : "theme-light"} ${loaded ? "is-loaded" : ""}`}
    >
      <ParticleField dark={dark} />

      <PortfolioHeader
        dark={dark}
        toggleTheme={toggleTheme}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        onNavigateSection={handleNavigateSection}
      />

      <main>
        <section className="section archive-page-section">
          <div className="container relative">
            <div className="archive-top-controls">
              <button
                type="button"
                className="archive-back-link"
                onClick={() => navigate({ to: kind === "project" ? "/projects" : "/achievements" })}
              >
                <ArrowLeft size={15} /> Back to Portfolio
              </button>

              <div className="flex items-center gap-3">
                <span className="archive-count-text tabular-nums">
                  Showing {filteredCount} of {totalCount}{" "}
                  {kind === "project" ? "projects" : "achievements"}
                </span>
                {activeEditMode && (
                  <button
                    className="card-edit-btn !static"
                    onClick={() => openManager(kind === "project" ? "projects" : "achievements")}
                  >
                    <Pencil size={12} /> Manage All{" "}
                    {kind === "project" ? "Projects" : "Achievements"}
                  </button>
                )}
              </div>
            </div>

            <SectionTitle
              number={kind === "project" ? "03" : "04"}
              eyebrow={kind === "project" ? "FULL PROJECT ARCHIVE" : "FULL RECOGNITION ARCHIVE"}
              title={kind === "project" ? "All things I’ve built." : "All moments that matter."}
              description={
                kind === "project"
                  ? "Complete collection of hardware, robotics, embedded systems, and software builds."
                  : "Complete record of national competitions, awards, and recognitions."
              }
              actions={
                <div
                  className="section-filter-bar"
                  role="tablist"
                  aria-label={
                    kind === "project" ? "Project category filters" : "Achievement award filters"
                  }
                >
                  {filterOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      role="tab"
                      aria-selected={filter === opt}
                      className={`filter-tab-btn ${filter === opt ? "active" : ""}`}
                      onClick={() => handleSelectFilter(opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              }
            />

            {kind === "project" ? (
              <div className="projects-grid">
                {filteredProjects.length === 0 ? (
                  <div className="col-span-full py-12 text-center border border-dashed border-border rounded-lg bg-card/30">
                    <p className="text-sm text-muted-foreground">
                      No projects found matching the &quot;{filter}&quot; filter.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3 text-xs"
                      onClick={() => handleSelectFilter("All")}
                    >
                      Show All Projects
                    </Button>
                  </div>
                ) : (
                  filteredProjects.map((project, index) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      index={index}
                      totalCount={projects.length}
                      editMode={activeEditMode}
                      immediate
                      onEdit={() => setEditingCard({ kind: "project", id: project.id })}
                      onSelect={() => setSelected({ kind: "project", id: project.id })}
                    />
                  ))
                )}
              </div>
            ) : (
              <div className="achievement-grid">
                {filteredAchievements.length === 0 ? (
                  <div className="col-span-full py-12 text-center border border-dashed border-border rounded-lg bg-card/30">
                    <p className="text-sm text-muted-foreground">
                      No achievements found for &quot;{filter}&quot;.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3 text-xs"
                      onClick={() => handleSelectFilter("All")}
                    >
                      Show All Achievements
                    </Button>
                  </div>
                ) : (
                  filteredAchievements.map((item) => (
                    <AchievementCard
                      key={item.id}
                      item={item}
                      editMode={activeEditMode}
                      immediate
                      onEdit={() => setEditingCard({ kind: "achievement", id: item.id })}
                      onSelect={() => setSelected({ kind: "achievement", id: item.id })}
                    />
                  ))
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      <PortfolioFooter onNavigateSection={handleNavigateSection} />

      <PortfolioModals
        dark={dark}
        selected={selected}
        setSelected={setSelected}
        activeLightbox={activeLightbox}
        setActiveLightbox={setActiveLightbox}
      />
    </div>
  );
}
