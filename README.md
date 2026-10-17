# Yoututsu — Anime Streaming Platform

A fast, responsive, and sleek anime streaming and discovery platform featuring an intuitive dark interface, adaptive video playback, real-time weekly airing schedules, and community discussions.

---

## ✨ Features

- **Modern & Responsive UI**:
  - Glassmorphic navigation bar with keyboard shortcut (`⌘K` / `Ctrl+K`) for instant search
  - Kana branding (`ゆ` Yoututsu) with clean typography and layout
  - Japanese / English title display toggle
  - Full mobile responsiveness with a bottom navigation bar and touch-friendly drawers

- **Hero Carousel & Discovery**:
  - Auto-advancing trending hero showcase with dynamic banners, ratings, and genre pills
  - Fast carousel rows: *Trending Now*, *Popular Movies*, *Romance*, and *Yet to Arrive*
  - Interactive genre pill bar for quick navigation across 20+ anime genres

- **Curated Seasons & Catalogs**:
  - Tabbed catalog switching: *All Time Popular*, *This Season*, and *Top Rated*
  - Comprehensive dedicated pages for `/browse`, `/movies`, and `/schedule`

- **Full-Featured Video Player**:
  - Adaptive HLS video playback with stream quality handling via HLS.js
  - Subtitle (`VTT`) support with track selection
  - Sub / Dub audio selection
  - Multiple redundant video streaming servers
  - Quick episode navigation (Previous / Next) and collapsible drawer with episode listings

- **Weekly Airing Schedule**:
  - 7-day broadcast calendar (`Sun` to `Sat`) with live countdowns and air time markers

- **Community Discussions & Reactions**:
  - Real-time community review feeds and episode discussions with ratings and timestamps

---

## 🛠 Tech Stack

- **Frontend**:
  - React 18
  - TypeScript
  - React Router v6
  - HLS.js (Adaptive video streaming)
  - Lucide Icons
  - Vite 6
- **Backend / Gateway**:
  - Node.js & Express
  - TypeScript & TSX
  - Built-in video proxy & stream segment relay for optimal playback

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed on your system
- npm, pnpm, or yarn

### 1. Installation

Clone the repository and install the dependencies:

```bash
git clone https://github.com/Arikisitu/yoututsu.git
cd yoututsu
npm install
```

### 2. Development

Run both the frontend client and backend gateway concurrently:

```bash
npm run dev
```

Or run them individually in separate terminals:

```bash
# Start backend server (port 3001)
npm run server

# Start frontend application (port 5173)
npm run client
```

- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **Gateway Server**: [http://localhost:3001](http://localhost:3001)

### 3. Production Build

Build the optimized client bundle:

```bash
npm run build
```

---

## 📁 Project Structure

```
yoututsu/
├── server/
│   ├── index.ts        # Express gateway server & proxy
│   └── anilist.ts      # Airing schedules & community service
├── src/
│   ├── components/     # Reusable UI components (Player, Carousel, Cards, Layout)
│   ├── pages/          # Application views (Home, Anime, Watch, Browse, Movies, Schedule, Search)
│   ├── lib/            # Client data services & utilities
│   ├── styles/         # Global styles & responsive theme variables
│   ├── App.tsx         # Route configuration
│   └── main.tsx        # Application entry point
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
