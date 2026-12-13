import { useEffect, useRef, useState, type ComponentType } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  ArrowUp,
  Award,
  Bot,
  Braces,
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  Eye,
  Github,
  Handshake,
  Home,
  Instagram,
  Layers3,
  LayoutTemplate,
  Linkedin,
  Maximize2,
  Menu,
  Moon,
  Pencil,
  Smartphone,
  Sparkles,
  Sun,
  Twitter,
  Wrench,
  X,
  Youtube,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import heroImage from "@/assets/robotics-hero.jpg";
import { usePortfolio } from "@/lib/portfolio-context";
import { ContentManagerDialog } from "@/components/admin/content-manager-dialog";
import { QuickEditDialog } from "@/components/admin/quick-edit-dialog";
import { normalizeGalleryItems, normalizeImageUrl, sanitizeExternalUrl } from "@/lib/image-utils";
import type { AchievementItem, GalleryImageItem, ProjectItem } from "@/lib/types";

export type IconType = ComponentType<{ className?: string; size?: number; strokeWidth?: number }>;

export const icons: Record<string, IconType> = {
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

export const iconFor = (name: string): IconType => icons[name] ?? Cpu;

export const NAV_ITEMS = [
  { label: "About", id: "about" },
  { label: "Skills", id: "skills" },
  { label: "Projects", id: "projects" },
  { label: "Achievements", id: "achievements" },
  { label: "Contact", id: "contact" },
];

export function SectionTitle({
  number,
  eyebrow,
  title,
  description,
  actions,
}: {
  number: string;
  eyebrow: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  const heading = (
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

  if (!actions) return heading;

  return (
    <div className="section-title-wrap">
      {heading}
      {actions}
    </div>
  );
}

export function PlaceholderArt({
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

export function DecoyProtectedImage({
  src,
  alt,
  className = "",
  imgClassName = "",
  onClick,
  label,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  onClick?: () => void;
  label?: string;
}) {
  const handleDragStart = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div
      className={`protected-image-container ${className}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        onDragStart={handleDragStart}
        className={`real-view ${imgClassName}`}
      />
      <img
        src={heroImage}
        alt={alt}
        draggable={false}
        onDragStart={handleDragStart}
        className="decoy-overlay"
        title={onClick ? "Click to view fullscreen (Protected Asset)" : "Protected Asset"}
      />
      {label && <span className="gallery-card-badge">{label}</span>}
    </div>
  );
}

export function GalleryCardItem({
  item,
  index,
  total,
  onExpandFullscreen,
}: {
  item: GalleryImageItem;
  index: number;
  total: number;
  onExpandFullscreen: () => void;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const badgeText =
    item.title || `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
  const hasDescription = Boolean(item.description);

  return (
    <div className="gallery-card-item group">
      <div
        className={`w-full h-full transition-all duration-300 ${
          isExpanded ? "scale-105 filter blur-md" : ""
        }`}
      >
        <DecoyProtectedImage
          src={item.url}
          alt={item.title || `Gallery view ${index + 1}`}
          className="w-full h-full"
          imgClassName="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onClick={() => {
            if (isExpanded) setIsExpanded(false);
            else onExpandFullscreen();
          }}
        />
      </div>

      <span className="gallery-card-badge max-w-[80%] truncate">{badgeText}</span>

      {!isExpanded && (
        <button
          type="button"
          className="gallery-card-expand-hint cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            onExpandFullscreen();
          }}
          title="Click to view fullscreen"
          aria-label="View image fullscreen"
        >
          <Maximize2 size={13} />
        </button>
      )}

      {hasDescription && (
        <div
          className={`gallery-card-desc-overlay ${isExpanded ? "is-expanded" : "is-retracted"}`}
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(!isExpanded);
          }}
          title={isExpanded ? "Click text to retract" : "Click text to expand"}
        >
          {isExpanded ? (
            <div className="flex flex-col justify-between h-full">
              <p className="gallery-expanded-text">{item.description}</p>
              <div className="flex items-center justify-between pt-2 border-t border-white/15 mt-2">
                <button
                  type="button"
                  className="text-[11px] text-amber-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsExpanded(false);
                    onExpandFullscreen();
                  }}
                >
                  <Maximize2 size={11} /> Open Fullscreen
                </button>
                <span className="gallery-see-less-btn">See less ▴</span>
              </div>
            </div>
          ) : (
            <div className="gallery-card-desc-clamped">
              <span className="gallery-desc-spacer" aria-hidden="true" />
              <span className="gallery-see-more-btn">... See more ▾</span>
              <span>{item.description}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function FullscreenLightbox({
  lightbox,
  onClose,
  onPrev,
  onNext,
  onSelectIndex,
}: {
  lightbox: { title: string; images: GalleryImageItem[]; index: number } | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSelectIndex?: (index: number) => void;
}) {
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [isDescOverflowing, setIsDescOverflowing] = useState(true);
  const measureRef = useRef<HTMLParagraphElement | null>(null);

  const currentItem =
    lightbox && lightbox.images.length > 0
      ? lightbox.images[lightbox.index] || lightbox.images[0]
      : null;

  useEffect(() => {
    setIsDescExpanded(false);
  }, [lightbox?.index, lightbox?.title]);

  useEffect(() => {
    const checkOverflow = () => {
      if (measureRef.current) {
        setIsDescOverflowing(measureRef.current.scrollHeight > 42);
      }
    };
    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    return () => window.removeEventListener("resize", checkOverflow);
  }, [lightbox, currentItem?.description, isDescExpanded]);

  useEffect(() => {
    if (!lightbox) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        e.stopPropagation();
        onPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        e.stopPropagation();
        onNext();
      }
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [lightbox, onClose, onPrev, onNext]);

  if (!lightbox || !currentItem) return null;

  const hasMultiple = lightbox.images.length > 1;
  const headerTitle = lightbox.title;
  const canToggleExpand = isDescOverflowing || isDescExpanded;

  return createPortal(
    <div
      className="fullscreen-lightbox-backdrop"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Fullscreen Gallery Lightbox"
      style={{ zIndex: 99999, pointerEvents: "auto" }}
    >
      <div className="lightbox-topbar" onClick={(e) => e.stopPropagation()}>
        <div className="lightbox-title-box">
          <span className="lightbox-title">{headerTitle}</span>
          {hasMultiple && (
            <span className="lightbox-counter">
              {lightbox.index + 1} / {lightbox.images.length}
            </span>
          )}
        </div>
        <button
          className="lightbox-close-btn"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label="Close Lightbox (Esc)"
          title="Close (Esc)"
        >
          <X size={20} />
        </button>
      </div>

      <div
        className="lightbox-main-stage flex flex-col items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex items-center justify-center w-full flex-1">
          {hasMultiple && (
            <button
              className="lightbox-nav-btn prev"
              onClick={(e) => {
                e.stopPropagation();
                onPrev();
              }}
              aria-label="Previous image (Left arrow)"
              title="Previous image (←)"
            >
              <ChevronLeft size={24} />
            </button>
          )}

          <div className="lightbox-image-wrap">
            <div className="relative inline-block max-h-[66vh] max-w-[85vw] rounded-lg overflow-hidden shadow-2xl border border-white/15">
              <DecoyProtectedImage
                src={currentItem.url}
                alt={currentItem.title || `${lightbox.title} - ${lightbox.index + 1}`}
                className={`max-h-[66vh] max-w-[85vw] overflow-hidden transition-all duration-300 ${
                  isDescExpanded ? "blur-sm brightness-75 scale-[1.01]" : "blur-0"
                }`}
                imgClassName="max-h-[66vh] max-w-[85vw] w-auto h-auto object-contain block"
              />

              {currentItem.description && (
                <div
                  className={`absolute inset-x-0 bottom-0 z-30 transition-all duration-300 select-none ${
                    canToggleExpand ? "cursor-pointer" : "cursor-default"
                  } ${
                    isDescExpanded
                      ? "max-h-[75%] bg-black/80 backdrop-blur-md p-4 overflow-y-auto border-t border-white/20"
                      : "bg-gradient-to-t from-black/92 via-black/65 to-transparent p-3 pt-6"
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (canToggleExpand) {
                      setIsDescExpanded((prev) => !prev);
                    }
                  }}
                  role={canToggleExpand ? "button" : undefined}
                  tabIndex={canToggleExpand ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (canToggleExpand && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsDescExpanded((prev) => !prev);
                    }
                  }}
                  aria-expanded={canToggleExpand ? isDescExpanded : undefined}
                  title={
                    canToggleExpand
                      ? isDescExpanded
                        ? "Click text to retract"
                        : "Click text to expand"
                      : undefined
                  }
                >
                  <p
                    ref={measureRef}
                    aria-hidden="true"
                    className="invisible absolute inset-x-3 top-0 text-[13px] leading-[20px] pointer-events-none"
                  >
                    {currentItem.description}
                  </p>

                  {isDescExpanded ? (
                    <div className="space-y-2 text-left">
                      <p className="text-white text-[13px] leading-relaxed whitespace-pre-wrap drop-shadow-md">
                        {currentItem.description}
                      </p>
                      <div className="flex justify-end pt-1">
                        <span className="text-xs text-orange-400 font-semibold hover:underline inline-flex items-center gap-1">
                          See less ▴
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="lightbox-desc-clamped text-white/95 drop-shadow-md">
                      {isDescOverflowing && (
                        <>
                          <span className="lightbox-desc-spacer" aria-hidden="true" />
                          <span className="text-xs">
                            <span className="text-white/75 mr-1">...</span>
                            <span className="text-orange-400 font-semibold hover:underline">
                              See more ▾
                            </span>
                          </span>
                        </>
                      )}
                      <span>{currentItem.description}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {hasMultiple && (
            <button
              className="lightbox-nav-btn next"
              onClick={(e) => {
                e.stopPropagation();
                onNext();
              }}
              aria-label="Next image (Right arrow)"
              title="Next image (→)"
            >
              <ChevronRight size={24} />
            </button>
          )}
        </div>

        {hasMultiple && (
          <div
            className="lightbox-filmstrip-tray mt-4 flex items-center gap-2 overflow-x-auto max-w-[90vw] p-2 bg-black/70 backdrop-blur-md rounded-xl border border-white/15 z-40"
            onClick={(e) => e.stopPropagation()}
          >
            {lightbox.images.map((img, idx) => {
              const isActive = idx === lightbox.index;
              return (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onSelectIndex) onSelectIndex(idx);
                  }}
                  className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden shrink-0 transition-all duration-200 ${
                    isActive
                      ? "border-2 border-orange-500 scale-105 shadow-lg shadow-orange-500/20 ring-2 ring-orange-500/30"
                      : "border border-white/20 opacity-60 hover:opacity-100 hover:border-white/50"
                  }`}
                  title={img.title || `Image ${idx + 1}`}
                  aria-label={`Jump to image ${idx + 1}`}
                >
                  <img
                    src={img.url}
                    alt={img.title || `Thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

export function ParticleField({ dark }: { dark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let frame = 0;

    const mouse = {
      x: -2000,
      y: -2000,
      targetX: -2000,
      targetY: -2000,
      active: false,
    };

    interface InteractiveParticle {
      x: number;
      y: number;
      originX: number;
      originY: number;
      vx: number;
      vy: number;
      radius: number;
      speed: number;
      drift: number;
      phase: number;
      color: string;
      alpha: number;
    }

    let particles: InteractiveParticle[] = [];

    const handlePointerMove = (e: MouseEvent | PointerEvent | TouchEvent) => {
      let clientX = 0;
      let clientY = 0;
      if ("touches" in e && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else if ("clientX" in e) {
        clientX = (e as MouseEvent).clientX;
        clientY = (e as MouseEvent).clientY;
      }
      mouse.targetX = clientX;
      mouse.targetY = clientY;
      mouse.active = true;
    };

    const handlePointerLeave = () => {
      mouse.active = false;
      mouse.targetX = -2000;
      mouse.targetY = -2000;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const count = Math.max(60, Math.min(115, Math.round((width * height) / 13000)));
      particles = Array.from({ length: count }, (_, i) => {
        const px = Math.random() * width;
        const py = Math.random() * height;
        const isAmber = i % 5 === 0;
        const isCyan = i % 7 === 0;
        return {
          x: px,
          y: py,
          originX: px,
          originY: py,
          vx: 0,
          vy: 0,
          radius: isAmber ? 2.4 : isCyan ? 2.0 : 1.4 + (i % 3) * 0.4,
          speed: 0.15 + (i % 5) * 0.05,
          drift: 5 + (i % 6) * 3,
          phase: i * 0.9,
          color: isAmber ? "#f59e0b" : isCyan ? "#38bdf8" : dark ? "#c7dbee" : "#233d51",
          alpha: isAmber ? 0.75 : isCyan ? 0.7 : dark ? 0.45 : 0.35,
        };
      });
    };

    const draw = (time: number) => {
      context.clearRect(0, 0, width, height);

      mouse.x += (mouse.targetX - mouse.x) * 0.15;
      mouse.y += (mouse.targetY - mouse.y) * 0.15;

      const repulsionRadius = 140;
      const repSq = repulsionRadius * repulsionRadius;

      const connectionDist = 72;
      const connDistSq = connectionDist * connectionDist;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dSq = dx * dx + dy * dy;
          if (dSq < connDistSq) {
            const alpha = (1 - Math.sqrt(dSq) / connectionDist) * (dark ? 0.18 : 0.12);
            context.strokeStyle = dark
              ? `rgba(180, 210, 240, ${alpha})`
              : `rgba(40, 70, 95, ${alpha})`;
            context.lineWidth = 0.6;
            context.beginPath();
            context.moveTo(particles[i].x, particles[i].y);
            context.lineTo(particles[j].x, particles[j].y);
            context.stroke();
          }
        }
      }

      if (mouse.active) {
        const mouseFilamentDist = 110;
        const mouseFilSq = mouseFilamentDist * mouseFilamentDist;
        for (let i = 0; i < particles.length; i++) {
          const dx = particles[i].x - mouse.x;
          const dy = particles[i].y - mouse.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < mouseFilSq) {
            const alpha = (1 - Math.sqrt(dSq) / mouseFilamentDist) * 0.35;
            context.strokeStyle = `rgba(245, 158, 11, ${alpha})`;
            context.lineWidth = 0.8;
            context.beginPath();
            context.moveTo(particles[i].x, particles[i].y);
            context.lineTo(mouse.x, mouse.y);
            context.stroke();
          }
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.originY -= p.speed;
        if (p.originY < -15) {
          p.originY = height + 15;
          p.originX = Math.random() * width;
        }

        const ambientX = p.originX + Math.sin(time * 0.0006 + p.phase) * p.drift;

        let forceX = 0;
        let forceY = 0;
        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < repSq && distSq > 0) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / repulsionRadius) * 4.2;
            forceX = (dx / dist) * force;
            forceY = (dy / dist) * force;
          }
        }

        p.vx = (p.vx + forceX) * 0.85;
        p.vy = (p.vy + forceY) * 0.85;

        p.x = ambientX + p.vx;
        p.y = p.originY + p.vy;

        context.beginPath();
        context.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        context.fillStyle = p.color;
        context.globalAlpha = p.alpha;
        context.fill();
        context.globalAlpha = 1;
      }

      frame = requestAnimationFrame(draw);
    };

    resize();
    frame = requestAnimationFrame(draw);

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("mousemove", handlePointerMove);
    window.addEventListener("touchmove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);
    document.addEventListener("mouseleave", handlePointerLeave);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("mousemove", handlePointerMove);
      window.removeEventListener("touchmove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      document.removeEventListener("mouseleave", handlePointerLeave);
    };
  }, [dark]);

  return <canvas className="particle-field" ref={canvasRef} aria-hidden="true" />;
}

export function ProjectCard({
  project,
  index,
  totalCount,
  editMode,
  onEdit,
  onSelect,
  immediate = false,
}: {
  project: ProjectItem;
  index: number;
  totalCount: number;
  editMode: boolean;
  onEdit: () => void;
  onSelect: () => void;
  immediate?: boolean;
}) {
  const Icon = iconFor(project.icon);
  return (
    <article className={`project-card reveal ${immediate ? "is-visible" : ""}`}>
      {editMode && (
        <button
          className="card-edit-btn"
          onClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
        >
          <Pencil size={11} /> Edit
        </button>
      )}

      {project.imageUrl ? (
        <div className="project-cover-image">
          <DecoyProtectedImage
            src={project.imageUrl}
            alt={project.name}
            className="w-full"
            imgClassName="w-full object-cover"
            onClick={onSelect}
          />
        </div>
      ) : (
        <PlaceholderArt icon={Icon} label={project.category} className={`art-${index % 3}`} />
      )}

      <div className="project-body">
        <div className="project-meta">
          <span>{project.category}</span>
          <span>
            {project.id} / {String(totalCount).padStart(2, "0")}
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
          <Button variant="ghost" size="sm" onClick={onSelect}>
            View details <ArrowRight size={15} />
          </Button>
          <div>
            {sanitizeExternalUrl(project.githubUrl) ? (
              <Button variant="ghost" size="icon" asChild title="View GitHub Repository">
                <a
                  href={sanitizeExternalUrl(project.githubUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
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

            {sanitizeExternalUrl(project.liveUrl) ? (
              <Button variant="ghost" size="icon" asChild title="Open Live Demonstration">
                <a
                  href={sanitizeExternalUrl(project.liveUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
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
}

export function AchievementCard({
  item,
  editMode,
  onEdit,
  onSelect,
  immediate = false,
}: {
  item: AchievementItem;
  editMode: boolean;
  onEdit: () => void;
  onSelect: () => void;
  immediate?: boolean;
}) {
  return (
    <article className={`achievement-card reveal ${immediate ? "is-visible" : ""}`}>
      {editMode && (
        <button
          className="card-edit-btn"
          onClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
        >
          <Pencil size={11} /> Edit
        </button>
      )}

      {item.imageUrl ? (
        <div className="achievement-cover-image">
          <DecoyProtectedImage
            src={item.imageUrl}
            alt={`${item.title} certificate`}
            className="w-full"
            imgClassName="w-full object-cover"
            label="CERTIFICATE"
            onClick={onSelect}
          />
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
        <Button variant="ghost" onClick={onSelect}>
          View achievement details <ArrowRight size={16} />
        </Button>
      </div>
    </article>
  );
}

function getPreviewThumb(item: ProjectItem | AchievementItem): string | undefined {
  if (item.imageUrl) return normalizeImageUrl(item.imageUrl);
  if (item.images && item.images.length > 0) {
    const first = item.images[0];
    return normalizeImageUrl(typeof first === "string" ? first : first.url);
  }
  return undefined;
}

export function OverflowMosaicCard({
  kind,
  remainingItems,
  totalMatching,
  onOpenArchive,
  immediate = false,
}: {
  kind: "project" | "achievement";
  remainingItems: (ProjectItem | AchievementItem)[];
  totalMatching: number;
  onOpenArchive: () => void;
  immediate?: boolean;
}) {
  const previewItems = remainingItems.slice(0, 4);
  const titleText = kind === "project" ? "Other projects" : "Other achievements";
  const ctaText =
    kind === "project"
      ? `View all ${totalMatching} projects`
      : `View all ${totalMatching} achievements`;

  return (
    <article
      className={`${kind === "project" ? "project-card" : "achievement-card"} overflow-mosaic-card reveal ${
        immediate ? "is-visible" : ""
      } group`}
      onClick={onOpenArchive}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpenArchive();
        }
      }}
      aria-label={`${titleText} (${remainingItems.length} more items). Click to view all.`}
    >
      {/* Top title strip */}
      <div className="overflow-card-header">
        <div className="overflow-card-meta">
          <span>{kind === "project" ? "PROJECT ARCHIVE" : "ACHIEVEMENT ARCHIVE"}</span>
          <span>+{remainingItems.length} MORE</span>
        </div>
        <h3>{titleText}</h3>
      </div>

      {/* 2x2 Faded Mosaic Preview Window */}
      <div className="overflow-mosaic-frame">
        <div className="overflow-mosaic-grid">
          {Array.from({ length: 4 }, (_, slotIdx) => {
            const entry = previewItems[slotIdx];
            if (!entry) {
              return (
                <div key={`empty-${slotIdx}`} className="overflow-mosaic-tile is-placeholder">
                  {kind === "project" ? (
                    <Cpu size={20} strokeWidth={1.3} />
                  ) : (
                    <Award size={20} strokeWidth={1.3} />
                  )}
                </div>
              );
            }

            const thumb = getPreviewThumb(entry);
            const fallbackLabel =
              "category" in entry ? entry.category : (entry as AchievementItem).position;
            const FallbackIcon = "icon" in entry ? iconFor((entry as ProjectItem).icon) : Award;

            return (
              <div key={entry.id} className="overflow-mosaic-tile">
                {thumb ? (
                  <img
                    src={thumb}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="overflow-mosaic-img"
                  />
                ) : (
                  <div className="overflow-mosaic-fallback">
                    <FallbackIcon size={22} strokeWidth={1.25} />
                    <span>{fallbackLabel}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Fadey "something inside" atmospheric overlay */}
        <div className="overflow-mosaic-veil" aria-hidden="true">
          <div className="overflow-veil-hint">
            <span>+{remainingItems.length}</span>
            <small>Inside Archive</small>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Footer */}
      <div className="overflow-card-footer">
        <span className="overflow-footer-cta">
          {ctaText} <ArrowRight size={15} />
        </span>
      </div>
    </article>
  );
}

export function PortfolioHeader({
  dark,
  toggleTheme,
  menuOpen,
  setMenuOpen,
  onNavigateSection,
}: {
  dark: boolean;
  toggleTheme: () => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  onNavigateSection: (sectionId: string) => void;
}) {
  const { openManager, isAdminAuthenticated, editMode } = usePortfolio();

  return (
    <header className="site-header">
      <div className="header-inner">
        <a
          className="wordmark"
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection("top");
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
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection(item.id);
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
            className={`theme-button ${
              editMode
                ? "text-amber-500 border-amber-500/60"
                : isAdminAuthenticated
                  ? "text-emerald-500"
                  : ""
            }`}
            onClick={() => openManager("supabase")}
            title={isAdminAuthenticated ? "Open Portfolio Admin Manager" : "Admin Sign In"}
            aria-label={isAdminAuthenticated ? "Open Portfolio Admin Manager" : "Admin Sign In"}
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

          <Button className="header-contact" onClick={() => onNavigateSection("contact")}>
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
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection(item.id);
              }}
            >
              {item.label}
              <ArrowRight size={16} />
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}

export function PortfolioFooter({
  onNavigateSection,
}: {
  onNavigateSection: (sectionId: string) => void;
}) {
  const { state } = usePortfolio();
  const { profile } = state;

  const socialItems = [
    { label: "GitHub", url: sanitizeExternalUrl(profile.socialLinks?.github) },
    { label: "LinkedIn", url: sanitizeExternalUrl(profile.socialLinks?.linkedin) },
    { label: "Instagram", url: sanitizeExternalUrl(profile.socialLinks?.instagram) },
    { label: "X", url: sanitizeExternalUrl(profile.socialLinks?.twitter) },
    { label: "YouTube", url: sanitizeExternalUrl(profile.socialLinks?.youtube) },
    { label: "Portfolio", url: sanitizeExternalUrl(profile.socialLinks?.portfolio) },
  ];

  return (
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
            {[...NAV_ITEMS, { label: "Services", id: "services" }].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection(item.id);
                }}
              >
                {item.label}
              </a>
            ))}
          </div>
          <div className="footer-links">
            <strong>CONNECT</strong>
            {socialItems.map(({ label, url }) =>
              url ? (
                <a key={label} href={url} target="_blank" rel="noopener noreferrer">
                  {label}
                </a>
              ) : (
                <span key={label} aria-disabled="true" className="opacity-60 cursor-default">
                  {label}
                </span>
              ),
            )}
          </div>
          <div className="footer-cta">
            <span>HAVE SOMETHING IN MIND?</span>
            <Button onClick={() => onNavigateSection("contact")}>
              Let’s talk <ArrowUp className="diagonal" />
            </Button>
          </div>
        </div>
        <div className="footer-bottom">
          <span suppressHydrationWarning>
            © {new Date().getFullYear()} {profile.name}. All rights reserved.
          </span>
          <Button variant="ghost" onClick={() => onNavigateSection("top")}>
            Back to top <ArrowUp size={15} />
          </Button>
        </div>
      </div>
    </footer>
  );
}

export function PortfolioModals({
  dark,
  selected,
  setSelected,
  activeLightbox,
  setActiveLightbox,
}: {
  dark: boolean;
  selected: { kind: "project" | "achievement"; id: string } | null;
  setSelected: (sel: { kind: "project" | "achievement"; id: string } | null) => void;
  activeLightbox: { title: string; images: GalleryImageItem[]; index: number } | null;
  setActiveLightbox: (
    lb: { title: string; images: GalleryImageItem[]; index: number } | null,
  ) => void;
}) {
  const { state } = usePortfolio();
  const { projects, achievements } = state;

  const activeProject =
    selected?.kind === "project" ? projects.find((p) => p.id === selected.id) : null;
  const activeAchievement =
    selected?.kind === "achievement" ? achievements.find((a) => a.id === selected.id) : null;

  const projectGallery: GalleryImageItem[] = (() => {
    if (!activeProject) return [];
    const baseList =
      activeProject.images && activeProject.images.length > 0 ? [...activeProject.images] : [];
    if (activeProject.imageUrl) {
      const coverNorm = normalizeImageUrl(activeProject.imageUrl);
      const exists = baseList.some((item) => {
        const u = typeof item === "string" ? normalizeImageUrl(item) : normalizeImageUrl(item.url);
        return u === coverNorm;
      });
      if (!exists) {
        baseList.unshift({
          url: activeProject.imageUrl,
          title: `${activeProject.name} — Primary Cover`,
        });
      }
    }
    return normalizeGalleryItems(baseList);
  })();

  const achievementGallery: GalleryImageItem[] = (() => {
    if (!activeAchievement) return [];
    const baseList =
      activeAchievement.images && activeAchievement.images.length > 0
        ? [...activeAchievement.images]
        : [];
    if (activeAchievement.imageUrl) {
      const coverNorm = normalizeImageUrl(activeAchievement.imageUrl);
      const exists = baseList.some((item) => {
        const u = typeof item === "string" ? normalizeImageUrl(item) : normalizeImageUrl(item.url);
        return u === coverNorm;
      });
      if (!exists) {
        baseList.unshift({
          url: activeAchievement.imageUrl,
          title: `${activeAchievement.title} — Official Certificate`,
        });
      }
    }
    return normalizeGalleryItems(baseList);
  })();

  const handleLightboxPrev = () => {
    if (!activeLightbox) return;
    const count = activeLightbox.images.length;
    setActiveLightbox({
      ...activeLightbox,
      index: (activeLightbox.index - 1 + count) % count,
    });
  };

  const handleLightboxNext = () => {
    if (!activeLightbox) return;
    const count = activeLightbox.images.length;
    setActiveLightbox({
      ...activeLightbox,
      index: (activeLightbox.index + 1) % count,
    });
  };

  return (
    <>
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
              {projectGallery.length > 0 ? (
                <div>
                  <div className="flex items-center justify-between mb-1 mt-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Project Gallery &amp; Architecture ({projectGallery.length} views)
                    </span>
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <Maximize2 size={11} /> Click any image to expand fullscreen
                    </span>
                  </div>
                  <div className="detail-gallery-grid">
                    {projectGallery.map((item, idx) => (
                      <GalleryCardItem
                        key={idx}
                        item={item}
                        index={idx}
                        total={projectGallery.length}
                        onExpandFullscreen={() =>
                          setActiveLightbox({
                            title: item.title || `${activeProject.name} — Perspective ${idx + 1}`,
                            images: projectGallery,
                            index: idx,
                          })
                        }
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <PlaceholderArt
                  icon={iconFor(activeProject.icon)}
                  label={activeProject.category}
                  className="dialog-art my-3"
                />
              )}
              <p>{activeProject.detail}</p>
              <div className="chip-row">
                {activeProject.technologies.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
              <div className="flex gap-2 pt-2">
                {sanitizeExternalUrl(activeProject.githubUrl) && (
                  <Button variant="outline" size="sm" asChild className="gap-1.5">
                    <a
                      href={sanitizeExternalUrl(activeProject.githubUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Github size={15} /> Source Code
                    </a>
                  </Button>
                )}
                {sanitizeExternalUrl(activeProject.liveUrl) && (
                  <Button size="sm" asChild className="gap-1.5 button-accent">
                    <a
                      href={sanitizeExternalUrl(activeProject.liveUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink size={15} /> Live Project
                    </a>
                  </Button>
                )}
              </div>
            </>
          )}

          {activeAchievement && (
            <>
              {achievementGallery.length > 0 ? (
                <div>
                  <div className="flex items-center justify-between mb-1 mt-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Competition &amp; Award Gallery ({achievementGallery.length} photos)
                    </span>
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <Maximize2 size={11} /> Click any image to expand fullscreen
                    </span>
                  </div>
                  <div className="detail-gallery-grid">
                    {achievementGallery.map((item, idx) => (
                      <GalleryCardItem
                        key={idx}
                        item={item}
                        index={idx}
                        total={achievementGallery.length}
                        onExpandFullscreen={() =>
                          setActiveLightbox({
                            title: item.title || `${activeAchievement.title} — Photo ${idx + 1}`,
                            images: achievementGallery,
                            index: idx,
                          })
                        }
                      />
                    ))}
                  </div>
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

      <FullscreenLightbox
        lightbox={activeLightbox}
        onClose={() => setActiveLightbox(null)}
        onPrev={handleLightboxPrev}
        onNext={handleLightboxNext}
        onSelectIndex={(idx) => {
          if (activeLightbox) {
            setActiveLightbox({ ...activeLightbox, index: idx });
          }
        }}
      />

      <ContentManagerDialog />
      <QuickEditDialog />
    </>
  );
}
