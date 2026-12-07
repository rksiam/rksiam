import { createFileRoute } from "@tanstack/react-router";
import { PortfolioView } from "@/components/portfolio-view";

export const Route = createFileRoute("/achievements")({
  head: () => ({
    meta: [
      { title: "Achievements — Md. Rezaul Karim Siam" },
      {
        name: "description",
        content: "Competitions, awards, and robotics achievements by Md. Rezaul Karim Siam.",
      },
    ],
  }),
  component: () => <PortfolioView initialSection="achievements" />,
});
