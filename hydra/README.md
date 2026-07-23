# 💧 Hydra — Global Drinking Water Map

> Real-time, community-driven map of drinking water points worldwide — works offline too.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Status](https://img.shields.io/badge/status-in%20development-yellow)
![Platform](https://img.shields.io/badge/platform-Web%20%7C%20Mobile-brightgreen)

---

## 🌍 Mission

Hydra helps people find safe drinking water anywhere in the world — even without an internet connection.  
Anyone can add, update, or remove water points in real time.  
Built for travelers, humanitarian workers, and communities with limited water access.

---

## 📁 Project Structure

```
hydra/
├── apps/
│   ├── web/                  # React + Vite — Web application
│   │   └── src/
│   │       ├── components/   # Reusable UI components
│   │       ├── pages/        # Route-level views
│   │       ├── services/     # Supabase API calls
│   │       ├── store/        # Global state (Zustand)
│   │       ├── hooks/        # Custom React hooks
│   │       └── utils/        # Helper functions
│   └── mobile/               # React Native + Expo — iOS & Android
│       └── src/
│           ├── components/   # Reusable UI components
│           ├── screens/      # Navigation screens
│           ├── services/     # Supabase + SQLite (offline)
│           ├── store/        # Global state
│           ├── hooks/        # Custom hooks
│           └── utils/        # Helpers
├── packages/
│   └── shared/               # Shared TypeScript types & constants
├── backend/
│   └── supabase/
│       └── migrations/       # SQL schema (run in order)
├── docs/
│   ├── ARCHITECTURE.md       # Technical decisions & diagrams
│   ├── API.md                # Database schema & API reference
│   └── CONTRIBUTING.md       # How to contribute
├── screenshots/              # App screenshots for README & stores
├── .env.example              # Environment variables template
├── .gitignore
└── README.md
```

---

## ✨ Features

| Feature | Web | Mobile |
|---|---|---|
| 🗺️ Interactive map with all water points | ✅ | ✅ |
| 📍 GPS localization | ✅ | ✅ |
| ➕ Add a new water point | ✅ | ✅ |
| 🚩 Report / remove unavailable point | ✅ | ✅ |
| 🔄 Real-time sync (Supabase Realtime) | ✅ | ✅ |
| 📶 Offline mode (cached map + SQLite) | ❌ | ✅ |
| 🌐 Multilingual (i18n) | 🔜 | 🔜 |
| 🔐 User authentication | 🔜 | 🔜 |

---

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18
- npm or yarn
- Expo CLI (mobile): `npm install -g expo-cli`
- A free [Supabase](https://supabase.com) account

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/hydra.git
cd hydra
```

### 2. Set up environment variables

```bash
cp .env.example .env
# Open .env and fill in your Supabase URL and keys
```

### 3. Run database migrations

In your Supabase dashboard → SQL Editor, run the files in order:
```
backend/supabase/migrations/001_create_water_points.sql
backend/supabase/migrations/002_create_reports.sql
backend/supabase/migrations/003_enable_realtime.sql
```

### 4. Install and run

```bash
# Web app
cd apps/web
npm install
npm run dev

# Mobile app
cd apps/mobile
npm install
npx expo start
```

---

## 🤝 Contributing

See [`docs/CONTRIBUTING.md`](./docs/CONTRIBUTING.md).  
We're looking for React Native devs, React devs, UI designers, and translators.

---

## 📄 License

MIT — free to use, modify, and distribute.
