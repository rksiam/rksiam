import { createFileRoute } from "@tanstack/react-router";
import { PortfolioArchiveView } from "@/components/portfolio-archive-view";

export const Route = createFileRoute("/all-projects")({
  validateSearch: (search: Record<string, unknown>): { filter?: string } => ({
    filter: typeof search.filter === "string" ? search.filter : undefined,
  }),
  head: () => ({
    meta: [
      { title: "All Projects — Md. Rezaul Karim Siam" },
      {
        name: "description",
        content:
          "Complete archive of robotics, embedded hardware, IoT, and Flutter software projects by Md. Rezaul Karim Siam.",
      },
    ],
  }),
  component: AllProjectsPage,
});

function AllProjectsPage() {
  const { filter } = Route.useSearch();
  return <PortfolioArchiveView kind="project" initialFilter={filter || "All"} />;
}
