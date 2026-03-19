# Work Chemistry

## Overview

A web application that assesses Business Chemistry personality types. Users enter their name and complete a 19-question assessment to discover their blend of four personality types: Pioneer, Driver, Integrator, and Guardian. The app also supports assessing colleagues, comparing personality profiles, and creating stakeholder maps for team visualization.

Key features:
- **Personality Assessment**: 19-question quiz with three options per question (a, b, or "I don't know")
- **Results Dashboard**: Radar charts, bar charts, and 2D Chemistry Map visualization of personality scores
- **Colleague Management**: Assess colleagues using the same quiz, view compatibility analysis, retake assessments
- **Stakeholder Mapping**: Interactive SVG map with 3 concentric engagement rings (Aware/Engaged/Committed), 4 quadrants (Champion, Careful Coordination, Cordial Inclusion, Emerging Allies), user at center, click-to-select stakeholders with contextual recommendations and advanced influence analysis
- **Advanced Influence Analysis**: When a stakeholder is selected, displays comprehensive analysis panels based on research frameworks: Psychological Profile (System 1/2 thinking, McClelland's motivational drivers), Influence Principles (Cialdini's 6 principles mapped per quadrant/personality), Framing Strategy (Prospect Theory, loss/gain framing), Network Position (social network role analysis), Cognitive Bias Awareness, and contextual Action Plans. Analysis engine in `client/src/lib/influence-analysis.ts`.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React with TypeScript, using Vite as the build tool
- **Routing**: Wouter (lightweight client-side router)
- **State Management**: Zustand with `persist` middleware — all user data (assessments, colleagues, stakeholder maps) is stored in the browser's local storage. There is no server-side data persistence currently.
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives with Tailwind CSS
- **Data Fetching**: TanStack React Query (set up but minimally used since most data is local)
- **Animations**: Framer Motion for page transitions and UI animations
- **Charts**: Recharts for radar/bar charts, Three.js for 3D personality sphere visualization
- **Styling**: Tailwind CSS with CSS custom properties for theming. Dark mode is forced on by default via the ThemeProvider.

### Backend
- **Runtime**: Node.js with Express
- **Language**: TypeScript, executed via `tsx`
- **API Pattern**: REST with `/api` prefix (routes registered in `server/routes.ts`), though currently no API routes are implemented — all logic runs client-side
- **Storage Interface**: `IStorage` interface in `server/storage.ts` with an in-memory implementation (`MemStorage`). Currently empty with no methods defined.
- **Database**: PostgreSQL configured via Drizzle ORM (`drizzle.config.ts` points to `DATABASE_URL`), but no database tables are defined yet. The schema file (`shared/schema.ts`) only contains Zod validation schemas, not Drizzle table definitions.
- **Dev Server**: Vite dev server is used in development as middleware on the Express server with HMR support
- **Production Build**: Vite builds the client to `dist/public`, esbuild bundles the server to `dist/index.cjs`

### Shared Code
- `shared/schema.ts` contains Zod schemas and TypeScript types shared between client and server (PersonalityType, Answer, AssessmentResult, Colleague, StakeholderMap schemas)

### Scoring Logic
- All scoring calculations happen client-side in `client/src/lib/scoring.ts`
- Each question maps answer choices to one or more personality types
- Points are distributed equally among mapped types and normalized to percentages
- Analysis functions in `client/src/lib/analysis.ts` generate descriptions, strengths, weaknesses, and compatibility insights

### Key Design Decisions
1. **Client-side storage over server persistence**: The app currently uses Zustand + localStorage for all data. This means data doesn't survive browser clearing and isn't shared across devices. If server-side persistence is needed, implement Drizzle tables and API routes.
2. **No authentication**: There's no user auth system. The app is designed for individual use.
3. **Dark mode only**: The ThemeProvider forces dark mode. Light mode CSS variables exist but aren't toggleable.
4. **Build system**: Uses a custom `script/build.ts` that runs Vite for client and esbuild for server, with an allowlist of dependencies to bundle for faster cold starts.

### Project Structure
```
client/           → React frontend
  src/
    components/   → UI components (shadcn/ui + custom)
    pages/        → Route pages (landing, assessment, results, colleagues, stakeholder-map)
    lib/          → Utilities, scoring logic, state store, questions data
    hooks/        → Custom React hooks
server/           → Express backend
  index.ts        → Server entry point
  routes.ts       → API route registration (currently empty)
  storage.ts      → Storage interface and implementation
  vite.ts         → Vite dev server setup
  static.ts       → Static file serving for production
shared/           → Shared types and schemas
  schema.ts       → Zod schemas for data validation
migrations/       → Drizzle migration output directory
script/           → Build scripts
```

## External Dependencies

- **PostgreSQL**: Configured via `DATABASE_URL` environment variable, used with Drizzle ORM. No tables are currently defined — the schema only has Zod validation schemas. When adding database tables, define them in `shared/schema.ts` and run `npm run db:push`.
- **Drizzle ORM**: SQL toolkit configured for PostgreSQL dialect. Migration output goes to `./migrations`.
- **Three.js**: Used for the 3D personality sphere visualization on the results page.
- **Recharts**: Used for radar and bar chart visualizations of personality scores.
- **Framer Motion**: Animation library for page transitions and interactive elements.
- **Replit Plugins**: `@replit/vite-plugin-runtime-error-modal`, `@replit/vite-plugin-cartographer`, and `@replit/vite-plugin-dev-banner` are included for the Replit development environment.