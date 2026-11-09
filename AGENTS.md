<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

<!-- LOVABLE:END -->

- Keep portfolio card content in `src/lib/portfolio-data.ts` so projects, awards, services, and other repeated items can be added or removed without changing the page layout.
- Keep this portfolio as a single scrolling index route because its section navigation and smooth scrolling are one cohesive personal profile experience.
- Placeholder external destinations remain non-navigating controls until real links are provided, avoiding misleading dead links.
- Render ambient particles in one fixed, pointer-inert canvas with reduced-motion support so animation remains lightweight across the entire scrolling portfolio.
