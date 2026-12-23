# InteractUp — Electric Commons

`React` · `TypeScript` · `Vite` · `Tailwind CSS` · `App-Shell UX`  
**Production URL:** `[Insert Vercel URL]` · **Team:** Maroon

Electric Commons reimagines InteractUp as a **native social community web app**—modeled after high-utility workspaces like Lu.ma and Linear rather than a traditional landing page. Instead of scrolling past giant marketing banners, visitors land directly inside an interactive 3-zone community hub with live social feeds visible above the fold.

---

### Layout Wireframe (3-Zone App Shell)

```text
+-------------------+------------------------------------+-------------------+
|  CHANNEL SIDEBAR  |  COMPACT TOP BAR                   |  CONTEXTUAL RAIL  |
|                   +------------------------------------+                   |
|  # Feed           |  Welcome Banner + Role Chips       |  Today's Motion   |
|  # Speak Booth    |  [All] [Speaking] [Wellness] [AI]  |  ---------------  |
|  # Circles        |                                    |  Community Pulse  |
|  # Streak Arena   |  > Live Social Feed Cards          |  6,000+ Members   |
|  # Chapters       |    [RSVP]  [Bookmark]              |  45+ Campuses     |
|  # Immersion      |                                    |  120+ Showcases   |
|  # Startup Lab    |  > Interest Hub Stream             |  100% Free Core   |
|  # Brand & Audits |                                    |                   |
+-------------------+------------------------------------+-------------------+
  (Collapses to a thumb-friendly Bottom Tab Bar on mobile viewports)
```

---

### Channel Directory & Feature Matrix

| Channel | Target Audience | Client-Side Interactivity |
| :--- | :--- | :--- |
| **Feed & Circles** | Students & Professionals | Multi-category filtering, RSVP toggles, `localStorage` bookmarks, 3-question Circle Matcher |
| **Speak Booth** | Speakers & Freshers | Topic shuffler, 30s timer, Web Audio API waveform (+ simulated fallback), diagnostic scorecard |
| **Streak Arena** | Competitive Speakers | Persistent challenge toggles, tier progression bar, pause-vs-reset rule demonstration |
| **Chapters** | Colleges & Student Leads | Real-time search & regional filtering across 45+ campuses + detail modal |
| **Immersion** | Universities & Faculty | Live Cohort Investment Estimator reactive to duration (`2–7` days) and cohort size (`20–150`) |
| **Startup Lab** | Founders & Builders | Validated 3-step pitch submission stepper with review summary |
| **Brand & Audits** | Companies & Sponsors | Pan-India audit catalog (Mystery, Fixed Asset, Stock, Market Research) + 1-click hex copy |
| **Gallery & Team** | All Visitors | Filterable showcase archive with keyboard lightbox (`←`/`→`/`Esc`) + National Core Committee |

---

### Design Tokens

* **Canvas & Surfaces:** Slate Tint `#F8FAFC` · Pure Surface `#FFFFFF` · Deep Slate Ink `#0F172A`
* **Semantic Accents:** Primary Indigo `#4F46E5` · Active / Streak Emerald `#10B981`
* **Typography:** `Bricolage Grotesque` (UI headings) · `Inter` (readable body & feed cards)

---

### Quickstart & Deployment

This directory is an independent Vite + React application with its own dependencies, assets (`public/`), and SPA routing rewrite (`vercel.json`).

```bash
# Install packages cleanly
npm install

# Start Vite development server
npm run dev

# Type-check & generate production bundle
npm run build
```
