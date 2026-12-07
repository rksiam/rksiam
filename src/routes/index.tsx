import { createFileRoute } from "@tanstack/react-router";
import { PortfolioView } from "@/components/portfolio-view";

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
  component: () => <PortfolioView />,
});
