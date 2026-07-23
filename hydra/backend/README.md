# 🗄️ Backend — Hydra (Supabase)

## Setup

### 1. Create a Supabase project
Go to [supabase.com](https://supabase.com) → New project.

Copy your **Project URL** and **Anon key** → paste into `.env` (web) and `app.json extra` (mobile).

### 2. Run migrations in order
In Supabase Dashboard → SQL Editor:

```
001_create_water_points.sql
002_create_reports.sql
003_enable_realtime.sql
```

### 3. Enable Realtime
Dashboard → Database → Replication → Toggle ON for `water_points`.

Or via SQL (already in migration 003):
```sql
ALTER TABLE water_points REPLICA IDENTITY FULL;
```

---

## Environment Variables

| Variable | Where | Description |
|---|---|---|
| `VITE_SUPABASE_URL` | `apps/web/.env` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | `apps/web/.env` | Public anon key |
| `supabaseUrl` | `apps/mobile/app.json` extra | Supabase project URL |
| `supabaseAnonKey` | `apps/mobile/app.json` extra | Public anon key |

**Never commit real keys.** Use `.env` for web (already in `.gitignore`).  
For production mobile builds, use [Expo EAS secrets](https://docs.expo.dev/eas/environment-variables/).
