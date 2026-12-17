# PAAV Esports

> **Every Season. Every Battle. One Legacy.**

The official web portal for **PAAV Esports** — the competitive Valorant tournament circuit of the **Paav Gang** community. Explore tournament history across Seasons 1–5, watch archived match broadcasts, and register for **Season 6 (Solo Queue)** with Discord server role verification.

---

## Features

- **Home & Broadcast Theater (`/`)**
  - Tactical Valorant-inspired dark UI (`#0A0C0F` / `#11141A` / `#FF4655`) with a live circuit ticker.
  - Embedded YouTube match archive VOD player and Season 4 aftermovie showcase.
  - Quick overview of Seasons 1–5 and Season 6 Solo Queue registration.
- **Seasons Archive (`/seasons` & `/seasons/[season]`)**
  - Searchable and filterable catalogue of Seasons 1–5.
  - Dedicated season detail pages with tournament overviews, format/rulebook summaries, participating squads, Hall of Champions, and embedded YouTube match playlists.
- **About PAAV (`/about`)**
  - Organization story, core pillars (Random-n-Balanced Teams, Paav Gang Community, Live Discord & YouTube Streams), tournament timeline, and operations team.
- **Season 6 Solo Queue Registration (`/register`)**
  - **Discord OAuth2 + Server Role Gate:** Verifies that the player is in the PAAV Discord server and holds either the **Paav Gang (Silver)** role or the **YouTube Channel Member** role via the Discord Bot API.
  - **Solo Queue Only:** Collects player contact details, Valorant Riot ID & Tag, competitive rank, and preferred agent role (`Duelist`, `Initiator`, `Controller`, `Sentinel`) with server-side session verification.
- **Custom 404 Page (`app/not-found.tsx`)**
  - Tactical `404 // Sector Not Found` screen with quick navigation back to Home, Seasons Archive, and Season 6 Registration.

---

## Tech Stack

- **Framework:** Next.js `16.4.6` (App Router, Turbopack, Cache Components)
- **UI & Styling:** React `19.3.0`, TypeScript, Tailwind CSS `v4`, Lucide React, Motion
- **State & Notifications:** Redux Toolkit (`@reduxjs/toolkit`, `react-redux`), Sonner
- **Auth & Verification:** Discord OAuth2 + Discord REST API v10 + HMAC-SHA256 `httpOnly` signed session cookies

---

## Project Structure

```text
├── app/
│   ├── about/                  # About PAAV page
│   ├── api/
│   │   ├── auth/discord/       # Discord OAuth2 start, callback, session & logout routes
│   │   └── register/           # Server-verified Solo Queue registration endpoint
│   ├── register/               # Season 6 Solo Queue registration page
│   ├── seasons/                # Seasons overview & /seasons/[season] detail pages
│   ├── globals.css             # Global theme tokens & tactical grid styles
│   ├── icon.jpg                # Site favicon
│   ├── layout.tsx              # Root layout, metadata, Navbar, Footer & Toaster
│   ├── not-found.tsx           # Custom 404 page
│   └── page.tsx                # Home page
├── components/
│   ├── about/                  # About page client UI
│   ├── Common/                 # Navbar, MobileMenu, Footer
│   ├── home/                   # HeroSection, MatchMediaSection, SeasonArchiveSection, AboutPreview, UpcomingSeasonBanner
│   ├── registration/           # RegistrationClient (Discord gate + Solo Queue form)
│   ├── seasons/                # SeasonsOverviewClient, SeasonDetailClient
│   └── ui/                     # Badge, Marquee, SectionHeader, ValorantIcons
├── data/                       # Static tournament seasons & organization data
├── features/                   # Redux slices (registration, seasons)
├── store/                      # Redux store & provider
├── types/                      # TypeScript interfaces
└── utils/                      # Config, routes & signed Discord session helpers
```

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` (or `.env.local`) file in the project root:

```env
# Discord Developer Portal -> OAuth2
DISCORD_CLIENT_ID=your_discord_client_id
DISCORD_CLIENT_SECRET=your_discord_client_secret

# Discord Developer Portal -> Bot (Bot must be invited to your server)
DISCORD_BOT_TOKEN=your_discord_bot_token

# Discord Server & Role IDs (enable Developer Mode in Discord Settings -> Advanced)
DISCORD_GUILD_ID=your_paav_server_id
DISCORD_SILVER_ROLE_ID=your_paav_gang_silver_role_id
DISCORD_YT_MEMBER_ROLE_ID=your_youtube_member_role_id

# Random 32+ character secret used to sign httpOnly verification cookies
AUTH_SECRET=your_random_secret_string
```

> Make sure to add `http://localhost:3000/api/auth/discord/callback` (and your production callback URL) under **OAuth2 → Redirects** in the Discord Developer Portal.

### 3. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the optimized production bundle |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint across the codebase |
