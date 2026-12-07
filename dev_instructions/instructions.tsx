/**
 * ============================================================================
 * FULL ARCHITECTURE GUIDE & WORKING PRINCIPLES (MAPPED TO FLUTTER)
 * ============================================================================
 *
 * Welcome! If you come from a Flutter background, this guide will map every
 * directory, file, and concept in this codebase directly to Flutter equivalents
 * (Widgets, Models, State Management, Services, Routes, and ThemeData) so you
 * can modify, extend, or maintain this portfolio completely independently.
 *
 * ============================================================================
 * 1. HIGH-LEVEL MAPPING CHEAT SHEET (FLUTTER VS. THIS WEB APP)
 * ============================================================================
 *
 * Flutter Concept                 | Web / This Project Equivalent
 * --------------------------------|-------------------------------------------
 * pubspec.yaml                    | package.json
 * analysis_options.yaml           | tsconfig.json + eslint.config.js
 * main.dart (MaterialApp)         | src/routes/__root.tsx
 * StatelessWidget / StatefulWidget| Functional React Component (hooks: useState, useEffect)
 * build(BuildContext context)     | The component's return (...) statement (JSX/TSX)
 * setState()                      | const [value, setValue] = useState(initial)
 * ChangeNotifier / Provider / BLoC| src/lib/portfolio-context.tsx (React Context + usePortfolio())
 * SharedPreferences / Hive        | window.localStorage (browser local key-value store)
 * Models (e.g., UserModel.dart)  | src/lib/types.ts (TypeScript interfaces)
 * Services / Repositories         | src/lib/supabase.ts (Supabase client & queries)
 * GoRouter / RouteDelegate        | @tanstack/react-router (src/routes/index.tsx)
 * ThemeData & Colors              | src/styles.css (Tailwind & CSS Variables: --highlight, --page)
 * CustomPainter / Canvas          | <ParticleField /> in src/routes/index.tsx (<canvas> 2D context)
 * showDialog() / AlertDialog      | <Dialog /> from src/components/ui/dialog.tsx
 * Reusable Widgets                | src/components/ui/ (Button, Input, Textarea, Tabs, etc.)
 *
 * ============================================================================
 * 2. DIRECTORY STRUCTURE BREAKDOWN
 * ============================================================================
 *
 * /
 * ├── package.json               -> Dependencies & scripts (pubspec.yaml)
 * ├── tsconfig.json              -> TypeScript compiler configuration
 * ├── vite.config.ts             -> Build runner & bundler configuration
 * ├── public/                    -> Static assets served as-is (images, favicon, resume PDF)
 * ├── dev_instructions/          -> Developer guides & project documentation (this file!)
 * └── src/
 *     ├── assets/                -> Imported bundled media assets (e.g. robotics-hero.jpg)
 *     ├── components/
 *     │   ├── admin/             -> Management dialogs (Content Manager & Quick Card Editor)
 *     │   │   ├── content-manager-dialog.tsx  -> Full modal with tabs for Supabase, Profile, Cards
 *     │   │   └── quick-edit-dialog.tsx       -> On-card quick editor pop-up
 *     │   └── ui/                -> Atomic reusable UI widgets (Button, Input, Dialog, Tabs)
 *     ├── lib/                   -> Core business logic, state, and services
 *     │   ├── types.ts           -> Data Models (Profile, Project, Achievement, Skill, etc.)
 *     │   ├── portfolio-data.ts  -> Factory default static data & baseline content
 *     │   ├── supabase.ts        -> Supabase Backend Service (database & storage)
 *     │   ├── portfolio-context.tsx -> Global reactive state store (Provider/ChangeNotifier)
 *     │   └── utils.ts           -> CSS class merger utility (cn helper)
 *     ├── routes/
 *     │   ├── __root.tsx         -> App Root Widget (HTML Shell, Fonts, QueryClient, Toasts)
 *     │   └── index.tsx          -> The Single-Page Portfolio Screen (Hero, About, Projects, etc.)
 *     ├── router.tsx             -> Router instance creation (GoRouter configuration)
 *     ├── start.ts / server.ts   -> SSR (Server-Side Rendering) wrapper entrypoints
 *     └── styles.css             -> Global Design System, Theme Variables, and Custom Classes
 *
 * ============================================================================
 * 3. FILE-BY-FILE WORKING PRINCIPLES & HOW TO EDIT THEM
 * ============================================================================
 *
 * ----------------------------------------------------------------------------
 * A. DATA & MODELS (src/lib/types.ts & src/lib/portfolio-data.ts)
 * ----------------------------------------------------------------------------
 * • src/lib/types.ts:
 *   - Defines the exact shape of your data:
 *     - ProfileInfo: your name, overline, roles, tagline, about paragraphs, contact info.
 *     - ProjectItem: id, name, category, description, detail, technologies, icon, imageUrl.
 *     - AchievementItem: id, title, position, participants, description, detail, imageUrl.
 *     - SkillGroupItem: title, icon, skills array with name & percentage (1-100).
 *     - ServiceItem, CertificationItem, TestimonialItem.
 *   - FLUTTER EQUIVALENT: class Project { final String id; final String name; ... }
 *
 * • src/lib/portfolio-data.ts:
 *   - Contains the hardcoded baseline content.
 *   - If Supabase or local storage is empty, the website renders this content.
 *   - HOW TO EDIT: If you want to change default projects, skills, or achievements
 *     directly in code, edit this file!
 *
 * ----------------------------------------------------------------------------
 * B. STATE MANAGEMENT & CLOUD SYNC (src/lib/portfolio-context.tsx & supabase.ts)
 * ----------------------------------------------------------------------------
 * • src/lib/portfolio-context.tsx:
 *   - FLUTTER EQUIVALENT: ChangeNotifier / Riverpod StateNotifier.
 *   - Uses React Context to broadcast data to all widgets.
 *   - What it handles:
 *     1. Holds `state`: profile, projects, achievements, skills, services, certs.
 *     2. Provides CRUD functions: `updateProfile()`, `upsertProject()`, `deleteProject()`,
 *        `upsertAchievement()`, `deleteAchievement()`, `upsertSkillGroup()`, etc.
 *     3. Offline-First Caching: Automatically caches data in browser `localStorage`.
 *     4. Auto-Sync: When Supabase is connected, any edit automatically syncs to cloud tables.
 *     5. Edit Mode: Toggles the in-line "Edit Card" buttons on cards.
 *   - HOW TO USE IN ANY COMPONENT:
 *     `const { state, updateProfile, upsertProject, openManager } = usePortfolio();`
 *
 * • src/lib/supabase.ts:
 *   - FLUTTER EQUIVALENT: SupabaseService / ApiRepository.
 *   - Manages connection to your Supabase project (via URL + Anon Key).
 *   - Functions:
 *     - `getSupabaseConfig()`: Reads credentials from .env or browser localStorage.
 *     - `saveSupabaseConfig(url, key)`: Updates credentials live without rebuild.
 *     - `testSupabaseConnection()`: Checks if database tables are reachable.
 *     - `syncAllToSupabase(state)`: Uploads all local cards to Supabase in one click.
 *     - `fetchRemotePortfolioData()`: Downloads latest data from Supabase.
 *     - `uploadImageToSupabase(file)`: Uploads card photos to Supabase Storage bucket.
 *     - `generateSupabaseSQL()`: Generates the SQL script to create tables in Supabase.
 *
 * ----------------------------------------------------------------------------
 * C. THE MAIN SCREEN (src/routes/index.tsx)
 * ----------------------------------------------------------------------------
 * • FLUTTER EQUIVALENT: PortfolioScreen (A single Scaffold with CustomScrollView / Column).
 * • Section Layout:
 *   1. Sticky Header (<header className="site-header">):
 *      - Position: fixed; stays at the top as you scroll.
 *      - Contains Wordmark ("SIAM."), navigation links, theme toggle (Dark/Light),
 *        contact button ("Let's talk"), and database settings button.
 *   2. Hero Section (#top):
 *      - Background image with ambient glow and breathing radial overlay.
 *      - Name rendered in 2 rows: Row 1 "Md. Rezaul", Row 2 "Karim Siam." (Siam colored).
 *      - Typing tagline animation using useEffect interval.
 *      - Action buttons ("Hire Me", "View Projects", "Download Resume").
 *   3. About Section (#about):
 *      - Section title ("01 / ABOUT ME").
 *      - Lead statement (accent orange: "I'm drawn to the space where...").
 *      - Bio paragraphs, avatar initials, and skill tag pills.
 *   4. Skills Section (#skills):
 *      - Grid of skill cards (Programming, Frontend, Database, Tools).
 *      - Interactive animated mastery percentage bars.
 *   5. Projects Section (#projects):
 *      - Grid of cards rendering either a custom cover image or schematic PlaceholderArt.
 *      - Technology tags, live demo buttons, and GitHub links.
 *      - Clicking "View details" opens the rich details dialog.
 *   6. Achievements Section (#achievements):
 *      - Award cards with certificate placeholders/images, rankings, and team scope.
 *   7. Education Section (#education):
 *      - Timeline showing academic degrees and milestones.
 *   8. Credentials & Services (#certifications, #services, #testimonials):
 *      - Verified certificates, service offerings, and quotes.
 *   9. Contact Section (#contact):
 *      - Email, location, social links, and an interactive contact inquiry form.
 *   10. Footer (<footer className="site-footer">):
 *      - Brand, navigation links, copyright, and database status indicator.
 *   11. Dialogs:
 *      - Selected Card Details Dialog (full modal showing story, specs, links).
 *      - <ContentManagerDialog /> (the comprehensive database & content manager).
 *      - <QuickEditDialog /> (focused modal for editing any clicked card).
 *
 * ----------------------------------------------------------------------------
 * D. THE APP SHELL (src/routes/__root.tsx)
 * ----------------------------------------------------------------------------
 * • FLUTTER EQUIVALENT: MaterialApp / AppRoot.
 * • Defines the HTML `<head>` (page title, meta tags, Google Fonts).
 * • Injects global CSS (`src/styles.css`).
 * • Wraps child routes in `QueryClientProvider` and `Toaster` for notifications.
 *
 * ----------------------------------------------------------------------------
 * E. STYLING & DESIGN SYSTEM (src/styles.css)
 * ----------------------------------------------------------------------------
 * • FLUTTER EQUIVALENT: ThemeData, AppColors, and BoxDecorations.
 * • Key Color Variables:
 *   - `--highlight`: The signature accent orange (oklch(0.77 0.17 62)).
 *   - `--page`: Page background color (dark: deep slate, light: clean off-white).
 *   - `--surface`: Card container background.
 *   - `--line`: Subtle border and separator color.
 *   - `--ink`: Main text color.
 *   - `--ink-soft`: Secondary/muted text color.
 * • Key Custom Classes:
 *   - `.site-header`: Fixed persistent top navigation with backdrop-filter blur.
 *   - `.about-lead`: Large headline in the About section (styled with `--highlight` orange).
 *   - `.project-card` & `.achievement-card`: Hover-lift cards with glass borders.
 *   - `.floating-admin-bar`: Rounded floating pill at bottom-right for live database status & edit mode.
 *
 * ============================================================================
 * 4. COMMON TASKS — HOW DO I...?
 * ============================================================================
 *
 * Q1: How do I change default text without opening the UI?
 * A: Open `src/lib/portfolio-data.ts`. Edit `defaultProfile`, `projects`,
 *    `achievements`, or `skillGroups`.
 *
 * Q2: How do I add a new project card manually in code?
 * A: In `src/lib/portfolio-data.ts`, add an object to `projects`:
 *    ```ts
 *    {
 *      id: "07",
 *      name: "Robotic Quadruped",
 *      category: "ROBOTICS",
 *      description: "4-legged walking robot with inverse kinematics.",
 *      detail: "Full build log, motor torque analysis, and gait algorithms.",
 *      technologies: ["C++", "ROS2", "Python"],
 *      icon: "bot",
 *    }
 *    ```
 *
 * Q3: How do I change colors or accents?
 * A: Open `src/styles.css`. Look at the `:root` and `.portfolio.theme-dark` blocks.
 *    Adjust `--highlight` for the orange accent or `--page` for background.
 *
 * Q4: How do I connect Supabase?
 * A: Click the database pill at the bottom-right of the site or the database icon
 *    in the header. Paste your Supabase Project URL and Anon Key, then click
 *    "Save & Test Connection", followed by "Push All Local Cards to Supabase".
 *
 * Q5: How do I test and verify my edits?
 * A: In terminal:
 *    - `npm run dev`: Starts local development server on port 3000.
 *    - `npm run test`: Runs vitest test suite.
 *    - `npm run lint`: Runs ESLint to check for syntax errors.
 *    - `npm run format`: Formats code automatically with Prettier.
 * ============================================================================
 */

export const INSTRUCTIONS_SUMMARY = {
  title: "Portfolio Architecture & Working Principles",
  mappedFramework: "Flutter",
  primaryStateFile: "src/lib/portfolio-context.tsx",
  primaryDataFile: "src/lib/portfolio-data.ts",
  primaryUiFile: "src/routes/index.tsx",
  primaryStyleFile: "src/styles.css",
  databaseServiceFile: "src/lib/supabase.ts",
  typesFile: "src/lib/types.ts",
};
