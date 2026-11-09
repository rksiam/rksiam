import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ComponentType } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  Bot,
  Braces,
  Check,
  Code2,
  Cpu,
  Database,
  Download,
  ExternalLink,
  Eye,
  Github,
  Handshake,
  Home,
  Instagram,
  Layers3,
  Linkedin,
  Mail,
  Menu,
  Moon,
  Send,
  Smartphone,
  Sparkles,
  Sun,
  Twitter,
  Wrench,
  X,
  Youtube,
  ChartNoAxesCombined,
  LayoutTemplate,
  MapPin,
  Pencil,
  Settings2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import heroImage from "@/assets/robotics-hero.jpg";
import { PortfolioProvider, usePortfolio } from "@/lib/portfolio-context";
import { ContentManagerDialog } from "@/components/admin/content-manager-dialog";
import { QuickEditDialog } from "@/components/admin/quick-edit-dialog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Md. Rezaul Karim Siam — Robotics & Flutter Developer" },
      {
        name: "description",
        content:
          "Portfolio of Md. Rezaul Karim Siam, exploring robotics, Flutter development, and hardware and software automation.",
      },
      { property: "og:title", content: "Md. Rezaul Karim Siam — Robotics & Flutter Developer" },
      {
        property: "og:description",
        content: "Exploring robotics, Flutter development, and hardware and software automation.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PortfolioApp,
});

type IconType = ComponentType<{ className?: string; size?: number; strokeWidth?: number }>;
const icons: Record<string, IconType> = {
  bot: Bot,
  home: Home,
  phone: Smartphone,
  eye: Eye,
  chart: ChartNoAxesCombined,
  cpu: Cpu,
  code: Code2,
  layout: LayoutTemplate,
  database: Database,
  wrench: Wrench,
  layers: Layers3,
  sparkles: Sparkles,
  braces: Braces,
  handshake: Handshake,
};

const iconFor = (name: string): IconType => icons[name] ?? Cpu;

const nav = [
  { label: "About", id: "about" },
  { label: "Skills", id: "skills" },
  { label: "Projects", id: "projects" },
  { label: "Achievements", id: "achievements" },
  { label: "Contact", id: "contact" },
];

function SectionTitle({
  number,
  eyebrow,
  title,
  description,
}: {
  number: string;
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="section-heading">
      <div className="section-kicker">
        <span>
          {number} / {eyebrow}
        </span>
        <span className="kicker-line" />
      </div>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

function PlaceholderArt({
  icon: Icon = Cpu,
  label,
  className = "",
}: {
  icon?: IconType;
  label: string;
  className?: string;
}) {
  return (
    <div
      className={`placeholder-art ${className}`}
      role="img"
      aria-label={`${label} image placeholder`}
    >
      <div className="art-grid" />
      <div className="art-symbol">
        <Icon size={42} strokeWidth={1.1} />
      </div>
      <span>{label} / IMAGE PLACEHOLDER</span>
    </div>
  );
}

function ParticleField({ dark }: { dark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let frame = 0;
    let particles: {
      x: number;
      y: number;
      radius: number;
      speed: number;
      drift: number;
      phase: number;
    }[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      particles = Array.from(
        { length: Math.min(65, Math.round((width * height) / 15000)) },
        (_, i) => ({
          x: (((i * 137.508) % 100) / 100) * width,
          y: (((i * 71.311) % 100) / 100) * height,
          radius: i % 7 === 0 ? 1.5 : 0.7,
          speed: 0.09 + (i % 5) * 0.035,
          drift: 3 + (i % 4) * 2,
          phase: i * 1.7,
        }),
      );
      if (reducedMotion) draw(0);
    };

    const draw = (time: number) => {
      context.clearRect(0, 0, width, height);
      for (const particle of particles) {
        const x = particle.x + Math.sin(time * 0.00035 + particle.phase) * particle.drift;
        const y =
          (particle.y - ((time * particle.speed * 0.015) % (height + 12)) + height + 12) %
          (height + 12);
        context.beginPath();
        context.arc(x, y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = dark ? "rgba(192, 215, 228, 0.42)" : "rgba(35, 61, 81, 0.28)";
        context.fill();
      }
      if (!reducedMotion) frame = requestAnimationFrame(draw);
    };

    resize();
    if (!reducedMotion) frame = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [dark]);

  return <canvas className="particle-field" ref={canvasRef} aria-hidden="true" />;
}

function PortfolioView() {
  const { state, editMode, toggleEditMode, openManager, setEditingCard, supabaseStatus } =
    usePortfolio();

  const { profile, projects, achievements, skillGroups, services, certifications, testimonials } =
    state;

  const [dark, setDark] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selected, setSelected] = useState<{
    kind: "project" | "achievement";
    id: string;
  } | null>(null);
  const [formState, setFormState] = useState<"idle" | "preview">("idle");
  const [typed, setTyped] = useState("");
  const [loaded, setLoaded] = useState(false);
  const observer = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    setLoaded(true);
    const stored = window.localStorage.getItem("siam-theme");
    if (stored === "light") setDark(false);

    const taglineText = profile.tagline || "Building ideas into reality.";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyped(taglineText);
      return;
    }

    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setTyped(taglineText.slice(0, index));
      if (index >= taglineText.length) window.clearInterval(timer);
    }, 65);
    return () => window.clearInterval(timer);
  }, [profile.tagline]);

  useEffect(() => {
    observer.current?.disconnect();
    observer.current = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.current?.unobserve(entry.target);
          }
        }),
      { threshold: 0.08 },
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.current?.observe(el));
    return () => observer.current?.disconnect();
  }, [projects, achievements, skillGroups]);

  const toggleTheme = () => {
    const next = !dark;
    window.localStorage.setItem("siam-theme", next ? "dark" : "light");
    setDark(next);
  };

  const scrollTo = (id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const activeProject =
    selected?.kind === "project" ? projects.find((p) => p.id === selected.id) : null;
  const activeAchievement =
    selected?.kind === "achievement" ? achievements.find((a) => a.id === selected.id) : null;

  const socialItems = [
    { label: "GitHub", Icon: Github, url: profile.socialLinks?.github },
    { label: "LinkedIn", Icon: Linkedin, url: profile.socialLinks?.linkedin },
    { label: "Instagram", Icon: Instagram, url: profile.socialLinks?.instagram },
    { label: "X", Icon: Twitter, url: profile.socialLinks?.twitter },
    { label: "YouTube", Icon: Youtube, url: profile.socialLinks?.youtube },
    { label: "Portfolio", Icon: ExternalLink, url: profile.socialLinks?.portfolio },
  ];

  return (
    <div
      className={`portfolio ${dark ? "theme-dark" : "theme-light"} ${loaded ? "is-loaded" : ""}`}
    >
      <ParticleField dark={dark} />

      {/* Floating Supabase & Edit Bar */}
      <div className="floating-admin-bar">
        <button
          onClick={() => openManager("supabase")}
          className="flex items-center gap-2 text-xs font-semibold cursor-pointer border-none bg-transparent"
          title="Open Database & Supabase Manager"
        >
          <span
            className={`status-indicator ${
              supabaseStatus === "connected"
                ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"
                : supabaseStatus === "error"
                  ? "bg-amber-500"
                  : "bg-blue-400"
            }`}
          />
          <span className="text-[11px] font-mono">
            {supabaseStatus === "connected"
              ? "Supabase Live"
              : supabaseStatus === "error"
                ? "Supabase Sync"
                : "Dynamic Data"}
          </span>
        </button>

        <span className="text-border">|</span>

        <button
          onClick={toggleEditMode}
          className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors border ${
            editMode
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-muted/80 text-muted-foreground border-border hover:bg-muted"
          }`}
        >
          {editMode ? "Edit Mode: ON" : "Edit Cards"}
        </button>

        <Button
          size="icon"
          variant="ghost"
          className="h-7 w-7 rounded-full"
          onClick={() => openManager()}
          title="Open Settings"
        >
          <Settings2 size={14} />
        </Button>
      </div>

      <header className="site-header">
        <div className="header-inner">
          <a
            className="wordmark"
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("top");
            }}
            aria-label="Siam, back to top"
          >
            <span className="wordmark-mark">
              S<span>.</span>
            </span>
            <span className="wordmark-name">
              SIAM<span className="wordmark-dot">.</span>
            </span>
          </a>

          <nav className="desktop-nav" aria-label="Main navigation">
            {nav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(item.id);
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <Button
              variant="ghost"
              size="icon"
              className="theme-button"
              onClick={() => openManager("supabase")}
              title="Supabase Database Manager"
              aria-label="Supabase Database Manager"
            >
              <Database size={17} />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="theme-button"
              onClick={toggleTheme}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              title={dark ? "Light mode" : "Dark mode"}
            >
              {dark ? <Sun /> : <Moon />}
            </Button>

            <Button className="header-contact" onClick={() => scrollTo("contact")}>
              Let’s talk <ArrowUp className="diagonal" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu-button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
            >
              {menuOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>

        {menuOpen && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {nav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(item.id);
                }}
              >
                {item.label}
                <ArrowRight size={16} />
              </a>
            ))}
            <div className="pt-2 border-t border-border/40 flex justify-between items-center">
              <Button size="sm" variant="outline" onClick={() => openManager()}>
                <Database size={14} className="mr-1.5" /> Database &amp; Cards
              </Button>
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="hero" id="top">
          <img
            className="hero-image"
            src={profile.heroImageUrl || heroImage}
            alt="Robotics workshop background"
            width={1600}
            height={1024}
            fetchPriority="high"
          />
          <div className="hero-shade" />
          <div className="hero-glow" />

          {editMode && (
            <button
              className="card-edit-btn absolute top-24 right-8 z-30"
              onClick={() => openManager("profile")}
            >
              <Pencil size={12} /> Edit Profile Info
            </button>
          )}

          <div className="hero-content container">
            <div className="availability">
              <span className="availability-pulse" /> {profile.availability}
            </div>

            <p className="hero-overline">{profile.overline}</p>
            <h1>
              {profile.name === "Md. Rezaul Karim Siam" ? (
                <>
                  Md. Rezaul
                  <br />
                  Karim <em>Siam.</em>
                </>
              ) : (
                (() => {
                  const parts = profile.name.trim().split(/\s+/);
                  if (parts.length >= 4) {
                    return (
                      <>
                        {parts.slice(0, 2).join(" ")}
                        <br />
                        {parts.slice(2, -1).join(" ")} <em>{parts[parts.length - 1]}.</em>
                      </>
                    );
                  }
                  if (parts.length === 3) {
                    return (
                      <>
                        {parts.slice(0, 2).join(" ")}
                        <br />
                        <em>{parts[2]}.</em>
                      </>
                    );
                  }
                  return (
                    <>
                      {parts[0]}
                      <br />
                      <em>{parts.slice(1).join(" ")}.</em>
                    </>
                  );
                })()
              )}
            </h1>

            <p className="hero-role">
              {profile.roles.map((role, idx) => (
                <span key={role} className="inline-block">
                  {role} {idx < profile.roles.length - 1 && <span className="opacity-60"> / </span>}
                </span>
              ))}
            </p>

            <p className="hero-tagline">
              {typed}
              <span className="typing-cursor" aria-hidden="true">
                |
              </span>
            </p>

            <div className="hero-buttons">
              <Button className="button-accent" onClick={() => scrollTo("contact")}>
                Hire Me <ArrowUp className="diagonal" />
              </Button>
              <Button className="button-glass" onClick={() => scrollTo("projects")}>
                View Projects <ArrowRight />
              </Button>
              <Button className="button-text-light" asChild>
                <a href={profile.resumeUrl || "/resume-placeholder.pdf"} download="Siam-Resume.pdf">
                  <Download /> Download Resume
                </a>
              </Button>
            </div>
          </div>

          <div className="hero-bottom container">
            <span>ENGINEERING WHAT'S NEXT</span>
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("about");
              }}
            >
              SCROLL TO EXPLORE <ArrowDown size={15} />
            </a>
            <span>01 / 09</span>
          </div>
        </section>

        {/* ABOUT SECTION */}
        <section id="about" className="section about-section">
          <div className="container relative">
            {editMode && (
              <button
                className="card-edit-btn absolute top-0 right-4"
                onClick={() => openManager("profile")}
              >
                <Pencil size={12} /> Edit About
              </button>
            )}

            <SectionTitle number="01" eyebrow="ABOUT ME" title="Curiosity meets creation." />
            <div className="about-layout reveal">
              <div>
                <p className="about-lead">{profile.aboutLead}</p>
                <div className="about-profile">
                  <div className="about-avatar">
                    {profile.avatarUrl ? (
                      <img
                        src={profile.avatarUrl}
                        alt={profile.name}
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      profile.name
                        .split(" ")
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join("")
                    )}
                  </div>
                  <div>
                    <strong>{profile.name}</strong>
                    <span>Robotics enthusiast &amp; developer</span>
                  </div>
                </div>
              </div>

              <div className="about-copy">
                <p>{profile.aboutParagraph1}</p>
                <p>{profile.aboutParagraph2}</p>
                <div className="about-tags">
                  {profile.aboutTags.map((tag) => (
                    <span key={tag}>
                      <Bot size={16} /> {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SKILLS SECTION */}
        <section id="skills" className="section section-muted">
          <div className="container relative">
            {editMode && (
              <button
                className="card-edit-btn absolute top-0 right-4"
                onClick={() => openManager("skills")}
              >
                <Pencil size={12} /> Edit Skills
              </button>
            )}

            <SectionTitle
              number="02"
              eyebrow="EXPERTISE"
              title="The tools behind the work."
              description="A cross-disciplinary toolkit for bringing complex ideas to life."
            />

            <div className="skills-grid">
              {skillGroups.map((group) => {
                const Icon = iconFor(group.icon);
                return (
                  <article className="skill-card reveal" key={group.id || group.title}>
                    <div className="card-top">
                      <span className="icon-tile">
                        <Icon size={22} strokeWidth={1.7} />
                      </span>
                      <ArrowUp size={18} className="diagonal muted-arrow" />
                    </div>
                    <h3>{group.title}</h3>
                    <div className="skill-list">
                      {group.skills.map((skill) => (
                        <div key={skill.name} className="skill-row">
                          <div>
                            <span>{skill.name}</span>
                            <small>{skill.level}%</small>
                          </div>
                          <div className="skill-track">
                            <div className="skill-fill" style={{ width: `${skill.level}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
            <p className="section-footnote">
              Skill levels are stored dynamically and update in real-time.
            </p>
          </div>
        </section>

        {/* PROJECTS SECTION */}
        <section id="projects" className="section">
          <div className="container relative">
            {editMode && (
              <div className="absolute top-0 right-4 flex gap-2">
                <button className="card-edit-btn" onClick={() => openManager("projects")}>
                  <Pencil size={12} /> Manage All Projects
                </button>
              </div>
            )}

            <SectionTitle
              number="03"
              eyebrow="SELECTED WORK"
              title="Things I’ve built."
              description="Ideas, experiments, and solutions at the intersection of code and the physical world."
            />

            <div className="projects-grid">
              {projects.map((project, index) => {
                const Icon = iconFor(project.icon);
                return (
                  <article className="project-card reveal" key={project.id}>
                    {editMode && (
                      <button
                        className="card-edit-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingCard({ kind: "project", id: project.id });
                        }}
                      >
                        <Pencil size={11} /> Edit
                      </button>
                    )}

                    {project.imageUrl ? (
                      <div className="project-cover-image">
                        <img src={project.imageUrl} alt={project.name} loading="lazy" />
                      </div>
                    ) : (
                      <PlaceholderArt
                        icon={Icon}
                        label={project.category}
                        className={`art-${index % 3}`}
                      />
                    )}

                    <div className="project-body">
                      <div className="project-meta">
                        <span>{project.category}</span>
                        <span>
                          {project.id} / {String(projects.length).padStart(2, "0")}
                        </span>
                      </div>
                      <h3>{project.name}</h3>
                      <p>{project.description}</p>
                      <div className="chip-row">
                        {project.technologies.map((tech) => (
                          <span key={tech}>{tech}</span>
                        ))}
                      </div>
                      <div className="project-actions">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelected({ kind: "project", id: project.id })}
                        >
                          View details <ArrowRight size={15} />
                        </Button>
                        <div>
                          {project.githubUrl ? (
                            <Button
                              variant="ghost"
                              size="icon"
                              asChild
                              title="View GitHub Repository"
                            >
                              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                                <Github />
                              </a>
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`${project.name} GitHub link not added yet`}
                              title="GitHub link not added"
                              disabled
                            >
                              <Github />
                            </Button>
                          )}

                          {project.liveUrl ? (
                            <Button
                              variant="ghost"
                              size="icon"
                              asChild
                              title="Open Live Demonstration"
                            >
                              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                                <ExternalLink />
                              </a>
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`${project.name} live demo link not added yet`}
                              title="Live demo coming soon"
                              disabled
                            >
                              <ExternalLink />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ACHIEVEMENTS SECTION */}
        <section id="achievements" className="section section-muted">
          <div className="container relative">
            {editMode && (
              <div className="absolute top-0 right-4 flex gap-2">
                <button className="card-edit-btn" onClick={() => openManager("achievements")}>
                  <Pencil size={12} /> Manage Awards
                </button>
              </div>
            )}

            <SectionTitle
              number="04"
              eyebrow="RECOGNITION"
              title="Moments that matter."
              description="Milestones, competitions, and achievements along the way."
            />

            <div className="achievement-grid">
              {achievements.map((item) => (
                <article className="achievement-card reveal" key={item.id}>
                  {editMode && (
                    <button
                      className="card-edit-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingCard({ kind: "achievement", id: item.id });
                      }}
                    >
                      <Pencil size={11} /> Edit
                    </button>
                  )}

                  {item.imageUrl ? (
                    <div className="achievement-cover-image">
                      <img src={item.imageUrl} alt={item.title} loading="lazy" />
                    </div>
                  ) : (
                    <PlaceholderArt icon={Award} label="CERTIFICATE" className="award-art" />
                  )}

                  <div className="achievement-body">
                    <span className="small-accent">ACHIEVEMENT {item.id}</span>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <div className="award-facts">
                      <span>
                        <Award size={15} /> {item.position}
                      </span>
                      <span>
                        <Bot size={15} /> {item.participants}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      onClick={() => setSelected({ kind: "achievement", id: item.id })}
                    >
                      View achievement details <ArrowRight size={16} />
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* EDUCATION SECTION */}
        <section id="education" className="section">
          <div className="container">
            <SectionTitle number="05" eyebrow="EDUCATION" title="The learning journey." />
            <div className="timeline reveal">
              <div className="timeline-entry">
                <span className="timeline-year">2021 — PRESENT</span>
                <div className="timeline-dot" />
                <div>
                  <span className="small-accent">UNDERGRADUATE</span>
                  <h3>B.Sc. in Computer Science &amp; Engineering</h3>
                  <p>Robotics &amp; Autonomous Systems Focus</p>
                  <small>Specialized in Embedded Systems, Flutter &amp; IoT</small>
                </div>
              </div>
              <div className="timeline-entry">
                <span className="timeline-year">2018 — 2020</span>
                <div className="timeline-dot" />
                <div>
                  <span className="small-accent">HIGHER SECONDARY</span>
                  <h3>Science &amp; Mathematics</h3>
                  <p>College Level Science Education</p>
                  <small>National Science &amp; Robotics Exhibitions</small>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CERTIFICATIONS SECTION */}
        <section id="certifications" className="section section-muted compact-section">
          <div className="container relative">
            {editMode && (
              <button
                className="card-edit-btn absolute top-0 right-4"
                onClick={() => openManager("credentials")}
              >
                <Pencil size={12} /> Edit Certs
              </button>
            )}

            <SectionTitle number="06" eyebrow="CREDENTIALS" title="Always learning." />
            <div className="cert-grid">
              {certifications.map((cert, index) => (
                <article className="cert-card reveal" key={cert.id || index}>
                  <span className="cert-icon">
                    <Award size={25} strokeWidth={1.5} />
                  </span>
                  <span className="cert-number">0{index + 1}</span>
                  <h3>{cert.title}</h3>
                  <p>
                    {cert.organization} <span>·</span> {cert.year}
                  </p>
                  {cert.credentialUrl ? (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cert-link"
                    >
                      View verified certificate <ArrowUp size={14} className="diagonal" />
                    </a>
                  ) : (
                    <span className="cert-link opacity-70">
                      Verified Credential <ArrowUp size={14} className="diagonal" />
                    </span>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SERVICES SECTION */}
        <section id="services" className="section">
          <div className="container relative">
            {editMode && (
              <button
                className="card-edit-btn absolute top-0 right-4"
                onClick={() => openManager("services")}
              >
                <Pencil size={12} /> Edit Services
              </button>
            )}

            <SectionTitle number="07" eyebrow="WHAT I DO" title="Ways we can work together." />
            <div className="services-grid">
              {services.map((service) => {
                const Icon = iconFor(service.icon);
                return (
                  <article className="service-item reveal" key={service.id || service.number}>
                    <div className="service-icon">
                      <Icon size={25} strokeWidth={1.5} />
                    </div>
                    <span className="service-number">{service.number}</span>
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                    <ArrowUp className="diagonal service-arrow" size={19} />
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* TESTIMONIALS SECTION */}
        <section id="testimonials" className="section section-muted compact-section">
          <div className="container relative">
            {editMode && (
              <button
                className="card-edit-btn absolute top-0 right-4"
                onClick={() => openManager("credentials")}
              >
                <Pencil size={12} /> Edit Testimonials
              </button>
            )}

            <SectionTitle number="08" eyebrow="KIND WORDS" title="People & perspectives." />
            <div className="testimonial-grid">
              {testimonials.map((item, index) => (
                <article className="testimonial-card reveal" key={item.id || index}>
                  <span className="quote-mark">“</span>
                  <p>{item.quote}</p>
                  <div className="testimonial-person">
                    <div className="person-avatar">
                      {item.avatarUrl ? (
                        <img
                          src={item.avatarUrl}
                          alt={item.name}
                          className="w-full h-full object-cover rounded-full"
                        />
                      ) : (
                        item.name.charAt(0)
                      )}
                    </div>
                    <div>
                      <strong>{item.name}</strong>
                      <span>{item.role}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT SECTION */}
        <section id="contact" className="section contact-section">
          <div className="container">
            <div className="contact-layout">
              <div>
                <SectionTitle
                  number="09"
                  eyebrow="GET IN TOUCH"
                  title="Let’s make something happen."
                />
                <p className="contact-intro">
                  Have a project, an idea, or just want to say hello? I’d love to hear from you.
                </p>
                <div className="contact-detail">
                  <Mail size={19} />
                  <span>{profile.contactEmail}</span>
                </div>
                <div className="contact-detail">
                  <MapPin size={19} />
                  <span>{profile.contactLocation}</span>
                </div>
                <div className="contact-social">
                  {socialItems.map(({ label, Icon, url }) =>
                    url ? (
                      <Button
                        key={label}
                        variant="outline"
                        size="icon"
                        asChild
                        title={`Open ${label}`}
                      >
                        <a href={url} target="_blank" rel="noopener noreferrer">
                          <Icon size={17} />
                        </a>
                      </Button>
                    ) : (
                      <Button
                        key={label}
                        variant="outline"
                        size="icon"
                        disabled
                        aria-label={`${label} link not added yet`}
                        title={`${label} link coming soon`}
                      >
                        <Icon size={17} />
                      </Button>
                    ),
                  )}
                </div>
              </div>

              <form
                className="contact-form reveal"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (e.currentTarget.reportValidity()) setFormState("preview");
                }}
              >
                <div className="form-row">
                  <label>
                    Full name{" "}
                    <Input
                      required
                      name="name"
                      autoComplete="name"
                      placeholder="Your name"
                      minLength={2}
                    />
                  </label>
                  <label>
                    Email address{" "}
                    <Input
                      required
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                    />
                  </label>
                </div>
                <div className="form-row">
                  <label>
                    Phone number{" "}
                    <Input name="phone" type="tel" autoComplete="tel" placeholder="Optional" />
                  </label>
                  <label>
                    Subject <Input required name="subject" placeholder="What’s this about?" />
                  </label>
                </div>
                <label>
                  Message{" "}
                  <Textarea
                    required
                    name="message"
                    rows={5}
                    minLength={10}
                    placeholder="Tell me about your idea..."
                  />
                </label>
                <Button type="submit" className="button-accent form-submit">
                  Send message <Send size={16} />
                </Button>
                {formState === "preview" && (
                  <p role="status" className="form-notice">
                    <Check size={17} /> Message draft recorded! Connecting with{" "}
                    <strong>{profile.contactEmail}</strong>.
                  </p>
                )}
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-top">
            <div>
              <span className="footer-brand">
                SIAM<span>.</span>
              </span>
              <p>
                Exploring what’s possible
                <br />
                through technology and creativity.
              </p>
            </div>
            <div className="footer-links">
              <strong>EXPLORE</strong>
              {[...nav, { label: "Services", id: "services" }].map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo(item.id);
                  }}
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="footer-links">
              <strong>CONNECT</strong>
              {socialItems.map(({ label, url }) => (
                <span
                  key={label}
                  className="cursor-pointer"
                  onClick={() => {
                    if (url) window.open(url, "_blank");
                    else openManager("profile");
                  }}
                >
                  {label}
                </span>
              ))}
            </div>
            <div className="footer-cta">
              <span>HAVE SOMETHING IN MIND?</span>
              <Button onClick={() => scrollTo("contact")}>
                Let’s talk <ArrowUp className="diagonal" />
              </Button>
            </div>
          </div>
          <div className="footer-bottom">
            <span suppressHydrationWarning>
              © {new Date().getFullYear()} {profile.name}. All rights reserved.
            </span>
            <span
              className="cursor-pointer font-mono text-xs"
              onClick={() => openManager("supabase")}
            >
              [DATABASE: {supabaseStatus.toUpperCase()}]
            </span>
            <Button variant="ghost" onClick={() => scrollTo("top")}>
              Back to top <ArrowUp size={15} />
            </Button>
          </div>
        </div>
      </footer>

      {/* DETAIL DIALOG */}
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent
          className={`detail-dialog ${dark ? "dialog-dark" : "dialog-light"} max-h-[90vh] max-w-2xl overflow-y-auto`}
        >
          <DialogHeader>
            <span className="small-accent">{activeProject?.category ?? "ACHIEVEMENT DETAILS"}</span>
            <DialogTitle>{activeProject?.name ?? activeAchievement?.title}</DialogTitle>
            <DialogDescription>
              {activeProject?.description ?? activeAchievement?.description}
            </DialogDescription>
          </DialogHeader>

          {activeProject && (
            <>
              {activeProject.imageUrl ? (
                <div className="w-full h-56 rounded-md overflow-hidden my-2 border border-border">
                  <img
                    src={activeProject.imageUrl}
                    alt={activeProject.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <PlaceholderArt
                  icon={iconFor(activeProject.icon)}
                  label={activeProject.category}
                  className="dialog-art"
                />
              )}
              <p>{activeProject.detail}</p>
              <div className="chip-row">
                {activeProject.technologies.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
              <div className="flex gap-2 pt-2">
                {activeProject.githubUrl && (
                  <Button variant="outline" size="sm" asChild className="gap-1.5">
                    <a href={activeProject.githubUrl} target="_blank" rel="noopener noreferrer">
                      <Github size={15} /> Source Code
                    </a>
                  </Button>
                )}
                {activeProject.liveUrl && (
                  <Button size="sm" asChild className="gap-1.5 button-accent">
                    <a href={activeProject.liveUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink size={15} /> Live Project
                    </a>
                  </Button>
                )}
              </div>
            </>
          )}

          {activeAchievement && (
            <>
              {activeAchievement.imageUrl ? (
                <div className="w-full h-56 rounded-md overflow-hidden my-2 border border-border">
                  <img
                    src={activeAchievement.imageUrl}
                    alt={activeAchievement.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="detail-award-images">
                  <PlaceholderArt icon={Award} label="CERTIFICATE" />
                  <PlaceholderArt icon={Award} label="AWARD RECEIVING" />
                  <PlaceholderArt icon={Award} label="CREST" />
                </div>
              )}
              <p>{activeAchievement.detail}</p>
              <div className="award-facts">
                <span>
                  <Award size={15} /> {activeAchievement.position}
                </span>
                <span>
                  <Bot size={15} /> {activeAchievement.participants}
                </span>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Admin Content Manager and Quick Edit Dialogs */}
      <ContentManagerDialog />
      <QuickEditDialog />
    </div>
  );
}

function PortfolioApp() {
  return (
    <PortfolioProvider>
      <PortfolioView />
    </PortfolioProvider>
  );
}
