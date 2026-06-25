# Differential — Clinical Reasoning Simulator (Phase 0 Foundation)

**Differential** is a realistic web-based medical simulation game designed to train clinical reasoning skills. Players progress from Medical Student to Consultant by admitting patients, taking structured or free-text histories, conducting examinations, ordering investigations, prescribing treatments, and receiving detailed post-shift consultant reviews.

Phase 0 establishes the **production-ready technical foundation** of the application. It sets up the Next.js (App Router) client shell, configures the Tailwind CSS v4 design system, implements a dual Guest/Google authentication provider with Supabase/localStorage fallbacks, and prepares mobile-installable Progressive Web App (PWA) configurations.

---

## 🛠️ Technology Stack & Architecture

- **Frontend Framework:** Next.js 16+ (App Router, Turbopack, TypeScript)
- **Styling Engine:** Tailwind CSS v4 (configured via modern CSS rules inside `@theme`)
- **Backend & Authentication Database:** Supabase JS client integration (supporting Google OAuth & simulated local storage sessions)
- **Hosting Compatibilities:** Vercel-ready serverless/static exports

### Folder Structure
```
src/
├── app/                  # Next.js App Router files (routes, layouts, views)
│   ├── dashboard/        # Main navigation panel & stats dashboard
│   ├── student-ward/     # Guided, low-pressure simulator interface [Phase 1]
│   ├── emergency-dept/   # Triaged patient lists & deterioration runs [Phase 1]
│   ├── night-shift/      # Shortages and delay-affected challenges [Phase 1]
│   ├── endless-shift/    # Endless streak clinical challenges [Phase 1]
│   ├── settings/         # Profile name settings & API key registry
│   ├── globals.css       # Custom scrollbars, glass gradients, and variables
│   └── layout.tsx        # HTML root, PWA declarations, and AuthProvider wrapper
├── components/           # UI elements & structural shells
│   ├── layout/           # Page structural components (ClientLayout context shell)
│   └── ui/               # Reusable elements (Button, Card, Modal, Navbar, Sidebar, Spinner)
├── hooks/                # Custom React hooks (useAuth context manager)
├── lib/                  # Library adapters (supabase client initialization)
├── services/             # Core services (authService API abstraction)
└── types/                # TypeScript models (UserProfile, Rank, stats schema)
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js:** Ensure Node.js (version 20 or greater) is installed.
- **npm:** Package manager (npm 10+).

*Note: If Node.js is missing on Windows, you can install it via PowerShell by running:*
```powershell
winget install OpenJS.NodeJS.LTS
```

### 2. Local Setup
Clone or extract the directory, enter the folder, and install all dependencies:
```bash
npm install
```

### 3. Environment Configuration
Create a `.env.local` file in the root directory. Paste the following variables (you can retrieve these from your Supabase Project dashboard):

```env
# Supabase Integration (Leave blank to use localStorage mock fallback mode)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Future API Integrations [Phase 1+]
GEMINI_API_KEY=your_gemini_api_key_placeholder
```

*Note: If no env variables are specified, the application will transparently fall back to an active mock localStorage state, allowing instant test runs and guest accounts without crashing.*

### 4. Running the Development Server
Launch the compiler with:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

### 5. Compiling a Production Build
Compile and verify typing integrity:
```bash
npm run build
```

---

## 📱 Progressive Web App (PWA) Setup

Differential is equipped with standard PWA configurations:
- **Manifest Directory:** `/public/manifest.json` specifies theme colors, naming properties, display overrides, and icon layouts.
- **Metadata Registries:** Meta declarations in `src/app/layout.tsx` declare viewport sizes, theme colors, and Apple iOS Web-App capabilities.
- **Installability:** In modern browsers, you will see an "Install App" icon in the URL bar, enabling a borderless desktop or mobile application frame.

---

## ☁️ Deployment Instructions for Vercel

The folder structure is fully optimized for Vercel deployment:
1. **GitHub Repository:** Push the code to a Git repository.
2. **Vercel Dashboard:** Create a new project, connect the repository, and select **Next.js** as the framework template.
3. **Environment Variables:** In Vercel Project Settings, enter your:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `GEMINI_API_KEY`
4. **Deploy:** Click **Deploy**. Vercel will build the optimized production bundle automatically.
