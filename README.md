<div align="center">

# ⚡ Ansh Tripathi — Portfolio

### AI/ML Engineer & Full Stack Developer

*A futuristic, animated, production-grade portfolio built with Next.js 14, Framer Motion, and TailwindCSS — designed to leave a lasting impression.*

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-Visit_Portfolio-00F5FF?style=for-the-badge&logoColor=white)](https://ansh-portfolio-mocha-two.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-7C3AED?style=for-the-badge)](./LICENSE)

</div>

---

## 🌐 Live Portfolio

> **[🚀 https://ansh-portfolio-mocha-two.vercel.app/](https://ansh-portfolio-mocha-two.vercel.app/)**

Deployed on Vercel with Mumbai region (`bom1`) for ultra-low latency. Auto-deploys on every push to `main`.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎨 Neural Dark Design | Custom design system with electric cyan `#00F5FF` + deep violet `#7C3AED` |
| 🌗 Dark / Light Mode | Seamless theme toggle via `next-themes` |
| 🧠 Particle Field | Canvas 2D neural network topology animation |
| 🖱️ Cursor Trail | Custom animated cursor (desktop only) |
| 📊 Live GitHub Stats | Real-time GitHub data via proxied API (1hr cache) |
| ✍️ Typewriter / Terminal | Animated text effects with `TerminalText` + `AnimatedText` |
| 🧲 Magnetic Buttons | Physics-based hover interactions |
| 📜 Scroll Progress | Top-of-page reading progress indicator |
| 🃏 Glow Cards | Glassmorphism cards with radial glow on hover |
| 📱 Fully Responsive | Mobile-first, optimized for all screen sizes |
| ♿ Accessible | `prefers-reduced-motion` respected throughout |
| ⚡ Optimized | Dynamic imports, transform-only animations, cached APIs |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5 |
| Styling | TailwindCSS v3 + CSS custom properties |
| Animations | Framer Motion + CSS keyframes |
| Particles | Canvas 2D API |
| Theming | next-themes |
| Icons | Lucide React + React Icons |
| Fonts | Syne, DM Sans, JetBrains Mono, Outfit |
| Email | EmailJS (serverless contact form) |
| Deployment | Vercel (Mumbai region) |
| Version Control | GitHub |

---

## 🏗️ Architecture

### Project Architecture

```mermaid
graph TD
    User["👤 User / Browser"]
    User --> Next["Next.js 14 App Router"]

    Next --> Layout["layout.tsx\nRoot Layout + Metadata + JSON-LD"]
    Next --> Page["page.tsx\nPage Orchestrator"]

    Page --> Sections["📦 Sections\nHero · About · Skills · Projects\nExperience · Achievements · Certifications\nGitHubStats · Resume · Contact"]
    Page --> UI["🧩 UI Components\nParticleField · CursorTrail · GlowCard\nScrollProgress · MagneticButton · TerminalText"]
    Page --> Layout2["🗂️ Layout\nNavbar · Footer · ThemeToggle"]

    Sections --> APIs["🔌 API Routes"]
    APIs --> GitHub["api/github\nGitHub Stats Proxy\n(1hr cache)"]
    APIs --> Contact["api/contact\nEmailJS Handler"]

    GitHub --> GitHubAPI["🐙 GitHub REST API"]
    Contact --> EmailJS["📧 EmailJS Service"]

    Next --> Vercel["▲ Vercel Edge Network\nMumbai · bom1"]
```

### Component Data Flow

```mermaid
flowchart LR
    Constants["lib/constants.ts\nProjects · Skills · Data"]
    Animations["lib/animations.ts\nFramer Motion Variants"]
    GitHub["lib/github.ts\nAPI Helpers"]
    Utils["lib/utils.ts\nUtility Functions"]
    Types["types/index.ts\nTypeScript Interfaces"]

    Constants --> Sections
    Animations --> Sections
    GitHub --> GitHubStats["GitHubStats.tsx"]
    Utils --> Sections
    Types --> Sections

    Sections["Section Components"] --> Page["page.tsx"]
    Page --> User["Rendered UI"]
```

### Deployment Flow

```mermaid
flowchart TD
    Dev["💻 Local Development\nnpm run dev"] --> Push["git push → main"]
    Push --> Vercel["▲ Vercel CI/CD\nAuto Build Triggered"]
    Vercel --> Build["npm run build\nNext.js Static + SSR"]
    Build --> Edge["Vercel Edge Network\nMumbai Region · bom1"]
    Edge --> Live["🌐 Live at\nansh-portfolio-mocha-two.vercel.app"]
```

### Contact Form Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Contact Form
    participant A as api/contact
    participant E as EmailJS

    U->>F: Fill name, email, message
    F->>A: POST /api/contact
    A->>E: Send via EmailJS SDK
    E-->>A: 200 OK
    A-->>F: Success response
    F-->>U: ✅ Message sent!
```

---

## 📁 Project Structure

```
Portfolio/
├── app/
│   ├── api/
│   │   ├── contact/        # EmailJS contact form handler
│   │   └── github/         # GitHub stats proxy (1hr cache)
│   ├── globals.css          # Design system CSS variables
│   ├── layout.tsx           # Root layout + metadata + JSON-LD
│   └── page.tsx             # Main page orchestrator
│
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   └── ThemeToggle.tsx
│   ├── sections/
│   │   ├── Hero.tsx
│   │   ├── About.tsx
│   │   ├── Skills.tsx
│   │   ├── Projects.tsx
│   │   ├── Experience.tsx
│   │   ├── Achievements.tsx
│   │   ├── Certifications.tsx
│   │   ├── GitHubStats.tsx
│   │   ├── Resume.tsx
│   │   └── Contact.tsx
│   ├── ui/
│   │   ├── ParticleField.tsx   # Neural network canvas animation
│   │   ├── CursorTrail.tsx     # Custom animated cursor
│   │   ├── GlowCard.tsx        # Glassmorphism hover card
│   │   ├── MagneticButton.tsx  # Physics-based button
│   │   ├── AnimatedText.tsx    # Typewriter effect
│   │   ├── TerminalText.tsx    # Terminal-style text
│   │   ├── ScrollProgress.tsx  # Reading progress bar
│   │   ├── SectionReveal.tsx   # Scroll-triggered reveal
│   │   ├── CounterAnim.tsx     # Animated number counter
│   │   ├── LoadingScreen.tsx   # Initial loading screen
│   │   └── ScrollToTop.tsx     # Back-to-top button
│   └── providers/
│       ├── ThemeProvider.tsx
│       ├── MotionProvider.tsx
│       └── ClientShell.tsx
│
├── lib/
│   ├── constants.ts        # All data: projects, skills, experience
│   ├── animations.ts       # Shared Framer Motion variants
│   ├── github.ts           # GitHub API helpers
│   └── utils.ts            # Utility functions
│
├── types/
│   └── index.ts            # TypeScript interfaces
│
├── public/
│   ├── images/
│   │   ├── og-image.jpg    # Open Graph image (1200×630)
│   │   └── Logo.png
│   └── resume/
│       └── Ansh_Tripathi_Resume.pdf
│
├── .env.local              # Environment variables (not committed)
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── vercel.json             # Vercel deployment config
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js `>= 18.x`
- npm `>= 9.x`

### 1. Clone the Repository

```bash
git clone https://github.com/AnshTripathi-dev/portfolio.git
cd portfolio
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root:

```env
# EmailJS — Contact Form
EMAILJS_SERVICE_ID=your_service_id
EMAILJS_TEMPLATE_ID=your_template_id
EMAILJS_PRIVATE_KEY=your_private_key
```

**Setting up EmailJS:**
1. Create a free account at [emailjs.com](https://emailjs.com)
2. Create an Email Service (Gmail recommended)
3. Create a template with variables: `{{from_name}}`, `{{from_email}}`, `{{subject}}`, `{{message}}`
4. Copy your Service ID, Template ID, and Private Key into `.env.local`

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — hot reload is enabled automatically.

Use `npm run dev` in VS Code to start the guarded launcher. It checks both loopback addresses and allows one development server per checkout. If a server is already running, reuse the URL in the first terminal. To restart, press Ctrl+C there and wait for it to exit. Running `next dev` directly bypasses the guard.

### 5. Production Build

```bash
npm run build   # Compile and optimize
npm start       # Start production server
```

---

## 🎨 Design System

The **Neural Dark** design system is defined via CSS custom properties in `globals.css`:

| Token | Value | Usage |
|---|---|---|
| `--color-primary` | `#00F5FF` | Electric cyan accent |
| `--color-secondary` | `#7C3AED` | Deep violet accent |
| `--color-bg` | `#050508` | Near-black background |
| Glassmorphism | `rgba(255,255,255,0.04)` + `backdrop-blur` | Card surfaces |

---

## ⚡ Performance

- Dynamic import for `ParticleField` — no SSR overhead
- GitHub API response cached for 1 hour via Next.js `fetch` cache
- All animations use only `transform` + `opacity` — no layout thrashing
- `prefers-reduced-motion` media query respected globally
- Custom cursor and particle effects disabled on touch/mobile devices

---

## 📄 Assets

| Asset | Path |
|---|---|
| Resume PDF | `public/resume/Ansh_Tripathi_Resume.pdf` |
| Open Graph Image | `public/images/og-image.jpg` (1200×630) |
| Logo | `public/images/Logo.png` |

---

## 📬 Contact

<div align="center">

| Platform | Link |
|---|---|
| 🌐 Portfolio | [ansh-portfolio-mocha-two.vercel.app](https://ansh-portfolio-mocha-two.vercel.app/) |
| 🐙 GitHub | [github.com/AnshTripathi-dev](https://github.com/AnshTripathi-dev) |
| 💼 LinkedIn | [linkedin.com/in/anshtripathi](https://linkedin.com/in/anshtripathi) |
| 📧 Email | Available via the contact form on the portfolio |

</div>

---

## 📝 License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.
Open source — feel free to fork, customize, and build your own version.

---

<div align="center">

Built with 💙 by **Ansh Tripathi** · 2026

*If this project helped or inspired you, consider giving it a ⭐*

</div>

## ANXO portfolio chat

For local inference only, set `ANXO_SYSTEM_PROMPT` in .env.local. Use an instruction for a numbered passage selector. Keep credentials out of it. Never use a NEXT_PUBLIC_ prefix for private settings. Run `node scripts/test-anxo-privacy.cjs` after changes.

ANXO answers from curated resume facts in `lib/resume.ts` and the portfolio data in `lib/assistant.ts` and `lib/constants.ts`. Update these when replacing the resume PDF. Clear matches use reviewed answers directly. For ambiguous matches the AI may choose a numbered passage. The app never displays free-form model output. Run `node scripts/test-anxo.cjs` to check retrieval and evidence selection. The chat keeps up to 20 turns in browser memory and only sends ambiguous queries to the server, including the current question and up to two prior questions.

### Local generation on Windows x64

The current workspace has a local installation. To reproduce it on another machine with Node 24, run from the repository root in PowerShell.

```powershell
npm.cmd install --prefix .anxo --omit=optional --ignore-scripts node-llama-cpp@3.22.4 @node-llama-cpp/win-x64@3.22.4
curl.exe --fail --location --output .anxo/qwen.gguf https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf
Get-FileHash .anxo/qwen.gguf
```

Check the SHA-256 digest against `6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e` and set `ANXO_LOCAL=1` in .env.local. Restart Next.js. The CPU worker starts on demand, processes one request at a time and exits after three idle minutes. Model files and native dependencies stay in the ignored .anxo directory.

### Vercel

ANXO works in portfolio search mode without credentials. To enable AI ranking, enable Vercel AI Gateway and project OIDC, set ANXO_GATEWAY_MODEL to a supported non-reasoning chat model ID in provider/model format, and redeploy. The server requests a short-lived token for the fixed Vercel AI Gateway endpoint. Check usage limits and pricing before enabling it. See [Gateway authentication](https://vercel.com/docs/ai-gateway/authentication-and-byok).

Leave ANXO_SYSTEM_PROMPT and ANXO_LOCAL off Vercel. Hosted ranking sends only a public selection task, approved passage text and matching vocabulary terms. The browser can display only reviewed replies. On provider failure the widget falls back to portfolio search. The route limits requests per instance, so configure provider spending limits separately.

For an alternative trusted OpenAI-compatible endpoint, leave ANXO_GATEWAY_MODEL unset. Configure CHAT_API_URL as its full HTTPS chat completions URL, CHAT_MODEL as its model ID and CHAT_API_KEY as a sensitive server variable. Redeploy after configuration changes.
