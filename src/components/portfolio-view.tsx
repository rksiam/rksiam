import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  Bot,
  Check,
  Download,
  ExternalLink,
  Github,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Pencil,
  Send,
  Twitter,
  Youtube,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import heroImage from "@/assets/robotics-hero.jpg";
import { usePortfolio } from "@/lib/portfolio-context";
import {
  ACHIEVEMENT_FILTER_OPTIONS,
  PROJECT_FILTER_OPTIONS,
  filterAchievementsByAward,
  filterProjectsByCategory,
  usePortfolioTheme,
} from "@/lib/portfolio-filters";
import { sanitizeExternalUrl } from "@/lib/image-utils";
import type { GalleryImageItem } from "@/lib/types";
import {
  AchievementCard,
  OverflowMosaicCard,
  ParticleField,
  PortfolioFooter,
  PortfolioHeader,
  PortfolioModals,
  ProjectCard,
  SectionTitle,
  iconFor,
} from "@/components/portfolio-shared";

export function PortfolioView({ initialSection }: { initialSection?: string }) {
  const navigate = useNavigate();
  const { state, editMode, isAdminAuthenticated, openManager, setEditingCard } = usePortfolio();
  const { profile, projects, achievements, skillGroups, services, certifications, testimonials } =
    state;
  const activeEditMode = editMode && isAdminAuthenticated;

  const { dark, toggleTheme } = usePortfolioTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [selected, setSelected] = useState<{
    kind: "project" | "achievement";
    id: string;
  } | null>(null);
  const [formState, setFormState] = useState<"idle" | "preview">("idle");
  const [typed, setTyped] = useState("");
  const [loaded, setLoaded] = useState(false);
  const observer = useRef<IntersectionObserver | null>(null);

  const [activeLightbox, setActiveLightbox] = useState<{
    title: string;
    images: GalleryImageItem[];
    index: number;
  } | null>(null);

  const [projectFilter, setProjectFilter] = useState("All");
  const [achievementFilter, setAchievementFilter] = useState("All");

  useEffect(() => {
    setLoaded(true);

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
  }, [projects, achievements, skillGroups, projectFilter, achievementFilter]);

  // Direct CV / deep-link section scroll handler (/projects, /achievements, or #section hash)
  useEffect(() => {
    const hashTarget = typeof window !== "undefined" ? window.location.hash.replace(/^#/, "") : "";
    const targetId = initialSection || hashTarget;
    if (!targetId) return;

    const performScroll = () => {
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        targetEl.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
        targetEl.scrollIntoView({ behavior: "auto", block: "start" });
      }
    };

    const rafId = window.requestAnimationFrame(performScroll);
    const timeoutId = window.setTimeout(performScroll, 120);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
    };
  }, [initialSection]);

  const scrollTo = (id: string) => {
    setMenuOpen(false);
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const targetEl = document.getElementById(id);
    if (targetEl) {
      targetEl.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const filteredProjects = filterProjectsByCategory(projects, projectFilter);
  const filteredAchievements = filterAchievementsByAward(achievements, achievementFilter);

  const hasProjectOverflow = filteredProjects.length > 8;
  const displayedProjects = hasProjectOverflow ? filteredProjects.slice(0, 8) : filteredProjects;
  const remainingProjects = hasProjectOverflow ? filteredProjects.slice(8) : [];

  const hasAchievementOverflow = filteredAchievements.length > 8;
  const displayedAchievements = hasAchievementOverflow
    ? filteredAchievements.slice(0, 8)
    : filteredAchievements;
  const remainingAchievements = hasAchievementOverflow ? filteredAchievements.slice(8) : [];

  const socialItems = [
    { label: "GitHub", Icon: Github, url: sanitizeExternalUrl(profile.socialLinks?.github) },
    { label: "LinkedIn", Icon: Linkedin, url: sanitizeExternalUrl(profile.socialLinks?.linkedin) },
    {
      label: "Instagram",
      Icon: Instagram,
      url: sanitizeExternalUrl(profile.socialLinks?.instagram),
    },
    { label: "X", Icon: Twitter, url: sanitizeExternalUrl(profile.socialLinks?.twitter) },
    { label: "YouTube", Icon: Youtube, url: sanitizeExternalUrl(profile.socialLinks?.youtube) },
    {
      label: "Portfolio",
      Icon: ExternalLink,
      url: sanitizeExternalUrl(profile.socialLinks?.portfolio),
    },
  ];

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
        onNavigateSection={scrollTo}
      />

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

          {activeEditMode && (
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
                <a
                  href={sanitizeExternalUrl(profile.resumeUrl) || "/resume-placeholder.pdf"}
                  download="Siam-Resume.pdf"
                >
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
            {activeEditMode && (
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
            {activeEditMode && (
              <button
                className="card-edit-btn absolute top-0 right-4"
                onClick={() => openManager("skills")}
              >
                <Pencil size={12} /> Manage Skills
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
                    {activeEditMode && (
                      <button
                        className="card-edit-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingCard({ kind: "skill", id: group.id });
                        }}
                      >
                        <Pencil size={11} /> Edit
                      </button>
                    )}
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

        {/* PROJECTS SECTION (3x3 CAPPED + 9th OVERFLOW CARD) */}
        <section id="projects" className="section">
          <div className="container relative">
            {activeEditMode && (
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
              actions={
                <div
                  className="section-filter-bar"
                  role="tablist"
                  aria-label="Project category filters"
                >
                  {PROJECT_FILTER_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      role="tab"
                      aria-selected={projectFilter === opt}
                      className={`filter-tab-btn ${projectFilter === opt ? "active" : ""}`}
                      onClick={() => setProjectFilter(opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              }
            />

            <div className="projects-grid">
              {filteredProjects.length === 0 ? (
                <div className="col-span-full py-12 text-center border border-dashed border-border rounded-lg bg-card/30">
                  <p className="text-sm text-muted-foreground">
                    No projects found matching the &quot;{projectFilter}&quot; filter.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3 text-xs"
                    onClick={() => setProjectFilter("All")}
                  >
                    Show All Projects
                  </Button>
                </div>
              ) : (
                <>
                  {displayedProjects.map((project, index) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      index={index}
                      totalCount={projects.length}
                      editMode={activeEditMode}
                      onEdit={() => setEditingCard({ kind: "project", id: project.id })}
                      onSelect={() => setSelected({ kind: "project", id: project.id })}
                    />
                  ))}
                  {hasProjectOverflow && (
                    <OverflowMosaicCard
                      kind="project"
                      remainingItems={remainingProjects}
                      totalMatching={filteredProjects.length}
                      onOpenArchive={() =>
                        navigate({
                          to: "/all-projects",
                          search: projectFilter !== "All" ? { filter: projectFilter } : {},
                        })
                      }
                    />
                  )}
                </>
              )}
            </div>
          </div>
        </section>

        {/* ACHIEVEMENTS SECTION (3x3 CAPPED + 9th OVERFLOW CARD) */}
        <section id="achievements" className="section section-muted">
          <div className="container relative">
            {activeEditMode && (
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
              actions={
                <div
                  className="section-filter-bar"
                  role="tablist"
                  aria-label="Achievement award filters"
                >
                  {ACHIEVEMENT_FILTER_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      role="tab"
                      aria-selected={achievementFilter === opt}
                      className={`filter-tab-btn ${achievementFilter === opt ? "active" : ""}`}
                      onClick={() => setAchievementFilter(opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              }
            />

            <div className="achievement-grid">
              {filteredAchievements.length === 0 ? (
                <div className="col-span-full py-12 text-center border border-dashed border-border rounded-lg bg-card/30">
                  <p className="text-sm text-muted-foreground">
                    No achievements found for &quot;{achievementFilter}&quot;.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3 text-xs"
                    onClick={() => setAchievementFilter("All")}
                  >
                    Show All Achievements
                  </Button>
                </div>
              ) : (
                <>
                  {displayedAchievements.map((item) => (
                    <AchievementCard
                      key={item.id}
                      item={item}
                      editMode={activeEditMode}
                      onEdit={() => setEditingCard({ kind: "achievement", id: item.id })}
                      onSelect={() => setSelected({ kind: "achievement", id: item.id })}
                    />
                  ))}
                  {hasAchievementOverflow && (
                    <OverflowMosaicCard
                      kind="achievement"
                      remainingItems={remainingAchievements}
                      totalMatching={filteredAchievements.length}
                      onOpenArchive={() =>
                        navigate({
                          to: "/all-achievements",
                          search: achievementFilter !== "All" ? { filter: achievementFilter } : {},
                        })
                      }
                    />
                  )}
                </>
              )}
            </div>
          </div>
        </section>

        {/* EDUCATION SECTION */}
        <section id="education" className="section">
          <div className="container">
            <SectionTitle number="05" eyebrow="EDUCATION" title="The learning journey." />
            <div className="timeline reveal">
              <div className="timeline-entry">
                <span className="timeline-year">2021 — 2025</span>
                <div className="timeline-dot" />
                <div>
                  <span className="small-accent">HIGHER SECONDARY</span>
                  <h3>Diploma in Computer Technology</h3>
                  <p>Robotics &amp; Autonomous Systems Focus</p>
                  <small>Specialized in Embedded Systems, Flutter &amp; IoT</small>
                </div>
              </div>
              <div className="timeline-entry">
                <span className="timeline-year">2018 — 2020</span>
                <div className="timeline-dot" />
                <div>
                  <span className="small-accent">SECONDARY</span>
                  <h3>Secondary School Certificate (SSC)</h3>
                  <small>Basic Electronics &amp; Python Programming</small>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CERTIFICATIONS SECTION */}
        <section id="certifications" className="section section-muted compact-section">
          <div className="container relative">
            {activeEditMode && (
              <button
                className="card-edit-btn absolute top-0 right-4"
                onClick={() => openManager("credentials")}
              >
                <Pencil size={12} /> Manage Certs
              </button>
            )}

            <SectionTitle number="06" eyebrow="CREDENTIALS" title="Always learning." />
            <div className="cert-grid">
              {certifications.map((cert, index) => {
                const safeCredUrl = sanitizeExternalUrl(cert.credentialUrl);
                return (
                  <article className="cert-card reveal" key={cert.id || index}>
                    {activeEditMode && (
                      <button
                        className="card-edit-btn card-edit-btn-numbered"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingCard({ kind: "cert", id: cert.id });
                        }}
                      >
                        <Pencil size={11} /> Edit
                      </button>
                    )}
                    <span className="cert-icon">
                      <Award size={25} strokeWidth={1.5} />
                    </span>
                    <span className="cert-number">0{index + 1}</span>
                    <h3>{cert.title}</h3>
                    <p>
                      {cert.organization} <span>·</span> {cert.year}
                    </p>
                    {safeCredUrl ? (
                      <a
                        href={safeCredUrl}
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
                );
              })}
            </div>
          </div>
        </section>

        {/* SERVICES SECTION */}
        <section id="services" className="section">
          <div className="container relative">
            {activeEditMode && (
              <button
                className="card-edit-btn absolute top-0 right-4"
                onClick={() => openManager("services")}
              >
                <Pencil size={12} /> Manage Services
              </button>
            )}

            <SectionTitle number="07" eyebrow="WHAT I DO" title="Ways we can work together." />
            <div className="services-grid">
              {services.map((service) => {
                const Icon = iconFor(service.icon);
                return (
                  <article className="service-item reveal" key={service.id || service.number}>
                    {activeEditMode && (
                      <button
                        className="card-edit-btn card-edit-btn-numbered"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingCard({ kind: "service", id: service.id });
                        }}
                      >
                        <Pencil size={11} /> Edit
                      </button>
                    )}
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
            {activeEditMode && (
              <button
                className="card-edit-btn absolute top-0 right-4"
                onClick={() => openManager("credentials")}
              >
                <Pencil size={12} /> Manage Testimonials
              </button>
            )}

            <SectionTitle number="08" eyebrow="KIND WORDS" title="People & perspectives." />
            <div className="testimonial-grid">
              {testimonials.map((item, index) => (
                <article className="testimonial-card reveal" key={item.id || index}>
                  {activeEditMode && (
                    <button
                      className="card-edit-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingCard({ kind: "testimonial", id: item.id });
                      }}
                    >
                      <Pencil size={11} /> Edit
                    </button>
                  )}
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

      <PortfolioFooter onNavigateSection={scrollTo} />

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
