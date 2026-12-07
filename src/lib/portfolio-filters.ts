import { useEffect, useState } from "react";
import type { AchievementItem, ProjectItem } from "./types";

export const PROJECT_FILTER_OPTIONS = [
  "All",
  "IoT",
  "Automation",
  "App",
  "Hardware-Software Integrated Systems",
  "Pure Hardware",
] as const;

export const ACHIEVEMENT_FILTER_OPTIONS = [
  "All",
  "Champion",
  "1st Runner-Up",
  "2nd Runner-Up",
  "Honorable Mentions",
  "Finalist",
] as const;

export function filterProjectsByCategory(projects: ProjectItem[], filter: string): ProjectItem[] {
  if (!filter || filter === "All") return projects;

  return projects.filter((project) => {
    const cat = (project.category || "").toLowerCase();
    const name = (project.name || "").toLowerCase();
    const techs = (project.technologies || []).map((t) => t.toLowerCase()).join(" ");
    const desc = (project.description || "").toLowerCase();
    const combined = `${cat} ${name} ${techs} ${desc}`;

    switch (filter) {
      case "IoT":
        return (
          combined.includes("iot") ||
          combined.includes("smart") ||
          combined.includes("sensor") ||
          combined.includes("esp32") ||
          combined.includes("arduino")
        );
      case "Automation":
        return (
          combined.includes("auto") ||
          combined.includes("ros") ||
          combined.includes("robot") ||
          combined.includes("control")
        );
      case "App":
        return (
          combined.includes("app") ||
          combined.includes("flutter") ||
          combined.includes("mobile") ||
          combined.includes("dart") ||
          combined.includes("ui")
        );
      case "Hardware-Software Integrated Systems":
        return (
          combined.includes("integrated") ||
          combined.includes("embedded") ||
          combined.includes("system") ||
          (combined.includes("hardware") && combined.includes("software")) ||
          combined.includes("firmware")
        );
      case "Pure Hardware":
        return (
          combined.includes("hardware") ||
          combined.includes("pcb") ||
          combined.includes("cad") ||
          combined.includes("circuit") ||
          combined.includes("chassis") ||
          combined.includes("soldering") ||
          combined.includes("fabrication")
        );
      default:
        return combined.includes(filter.toLowerCase());
    }
  });
}

export function filterAchievementsByAward(
  achievements: AchievementItem[],
  filter: string,
): AchievementItem[] {
  if (!filter || filter === "All") return achievements;

  return achievements.filter((item) => {
    const pos = (item.position || "").toLowerCase();
    const title = (item.title || "").toLowerCase();
    const desc = (item.description || "").toLowerCase();
    const combined = `${pos} ${title} ${desc}`;

    switch (filter) {
      case "Champion":
        return (
          pos.includes("champion") ||
          pos.includes("1st place") ||
          pos.includes("winner") ||
          pos.includes("gold")
        );
      case "1st Runner-Up":
        return (
          pos.includes("1st runner") ||
          (pos.includes("runner-up") && !pos.includes("2nd")) ||
          pos.includes("2nd place") ||
          pos.includes("silver")
        );
      case "2nd Runner-Up":
        return pos.includes("2nd runner") || pos.includes("3rd place") || pos.includes("bronze");
      case "Honorable Mentions":
        return (
          pos.includes("honorable") || pos.includes("mention") || pos.includes("special award")
        );
      case "Finalist":
        return pos.includes("finalist") || pos.includes("top") || pos.includes("selection");
      default:
        return combined.includes(filter.toLowerCase());
    }
  });
}

export function usePortfolioTheme() {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    const stored = window.localStorage.getItem("siam-theme");
    if (stored === "light") setDark(false);
    else if (stored === "dark") setDark(true);
  }, []);

  const toggleTheme = () => {
    setDark((prev) => {
      const next = !prev;
      window.localStorage.setItem("siam-theme", next ? "dark" : "light");
      return next;
    });
  };

  return { dark, toggleTheme };
}
