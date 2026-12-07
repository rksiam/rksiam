import { createFileRoute } from "@tanstack/react-router";
import { PortfolioArchiveView } from "@/components/portfolio-archive-view";

export const Route = createFileRoute("/all-achievements")({
  validateSearch: (search: Record<string, unknown>): { filter?: string } => ({
    filter: typeof search.filter === "string" ? search.filter : undefined,
  }),
  head: () => ({
    meta: [
      { title: "All Achievements — Md. Rezaul Karim Siam" },
      {
        name: "description",
        content:
          "Complete archive of competition wins, honors, and awards by Md. Rezaul Karim Siam.",
      },
    ],
  }),
  component: AllAchievementsPage,
});

function AllAchievementsPage() {
  const { filter } = Route.useSearch();
  return <PortfolioArchiveView kind="achievement" initialFilter={filter || "All"} />;
}
