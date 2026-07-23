# 🤝 Contributing to Hydra

Thank you for your interest! Hydra is open-source and community-driven.

---

## 🧑‍💻 Who We're Looking For

- React Native / Expo developers (mobile)
- React / Leaflet / MapLibre developers (web)
- Backend / Supabase devs (SQL, Edge Functions)
- UI/UX designers
- Translators (i18n)
- Testers (Android / iOS / browsers)

---

## 🚀 How to Contribute

### 1. Fork & Clone
```bash
git clone https://github.com/YOUR_USERNAME/hydra.git
cd hydra
```

### 2. Create a branch
```bash
git checkout -b feature/your-feature-name
git checkout -b fix/bug-description
```

### 3. Commit with clear messages
```
feat: add offline sync queue
fix: GPS not updating on Android
docs: update API schema
style: reformat MapView component
refactor: extract map utilities
test: add unit tests for waterPoints service
chore: update dependencies
```

### 4. Open a Pull Request
- Describe what changed and why
- Add screenshots if UI changed
- Reference related issues

---

## 📐 Code Style

- TypeScript strict mode everywhere
- Functional components only (no class components)
- Hooks over HOCs
- ESLint + Prettier (config at root)
- Components: `PascalCase`
- Files: `kebab-case`
- Hooks: `useXxx`

---

## 🗺️ Priority Tasks (Good First Issues)

- [ ] Map clustering for dense areas
- [ ] Filter by water type (fountain, well, tap…)
- [ ] "Last verified" timestamp on popup
- [ ] Offline sync conflict resolution
- [ ] French / Spanish / Arabic translations
- [ ] Accessibility improvements (screen readers, contrast)
- [ ] Dark/light theme toggle
