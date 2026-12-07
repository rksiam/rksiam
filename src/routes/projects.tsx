import { createFileRoute } from "@tanstack/react-router";
import { PortfolioView } from "@/components/portfolio-view";

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "Projects — Md. Rezaul Karim Siam" },
      {
        name: "description",
        content:
          "Engineering and robotics projects by Md. Rezaul Karim Siam across IoT, automation, embedded hardware, and Flutter apps.",
      },
    ],
  }),
  component: () => <PortfolioView initialSection="projects" />,
});
