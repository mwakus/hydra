# 🏗️ Architecture — Hydra

## Overview

Hydra is a fullstack monorepo with two frontend clients (web + mobile) sharing a Supabase backend.

```
┌──────────────────┐     ┌──────────────────┐
│   Web (React)    │     │  Mobile (Expo)    │
│   + Leaflet/OSM  │     │  + MapLibre       │
└────────┬─────────┘     └────────┬──────────┘
         │                        │
         └────────────┬───────────┘
                      │
             ┌────────▼────────┐
             │    Supabase      │
             │  - PostgreSQL    │
             │  - Realtime WS   │
             │  - Row Level Sec │
             └─────────────────┘
```

---

## Tech Stack

### Web (`apps/web`)
| Tool | Purpose |
|---|---|
| React + Vite | UI framework |
| Leaflet.js + OpenStreetMap | Map (free, no API key) |
| TanStack Query | Data fetching & caching |
| Zustand | Global state |
| Tailwind CSS | Styling |
| TypeScript | Type safety |

### Mobile (`apps/mobile`)
| Tool | Purpose |
|---|---|
| React Native + Expo | Cross-platform iOS/Android |
| MapLibre Native | Offline-capable maps |
| expo-location | GPS coordinates |
| expo-sqlite | Local offline database |
| TanStack Query | Data sync |
| TypeScript | Type safety |

### Backend
| Tool | Purpose |
|---|---|
| Supabase | PostgreSQL + Auth + Realtime |
| PostgREST | Auto-generated REST API |
| Supabase Realtime | Live WebSocket updates |
| Row Level Security | Data access control |

---

## Offline Mode (Mobile)

1. On first launch → fetch all active water points → store in SQLite
2. Map tiles cached locally via MapLibre tile cache
3. Points added offline → saved to `pending_sync` queue in SQLite
4. On reconnect → queue flushed to Supabase
5. Realtime subscription resumes and patches local DB

---

## Real-time Flow

```
User adds a point (web or mobile)
  → POST to Supabase REST API
    → Supabase Realtime broadcasts to all connected clients
      → Each client patches local state
        → Mobile also patches SQLite cache
```

---

## Map Provider (To Be Decided)

| Provider | Pros | Cons |
|---|---|---|
| OpenStreetMap + Leaflet | Free, open source, no key | Limited offline |
| MapLibre | Open source, best offline support | More setup |
| Mapbox | Beautiful, offline tiles | Paid after free tier |

**Recommendation:** MapLibre for mobile (offline-first), Leaflet + OSM for web.
