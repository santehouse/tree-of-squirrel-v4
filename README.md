# 🌳 Tree of Squirrel

Interactive product roadmap for **Squirrel Interactive** — the simplest booking platform for studios.

## Deploy

### Option 1: Netlify (recommended)
1. Push this repo to GitHub
2. Go to [netlify.com](https://netlify.com) → "Add new site" → "Import from Git"
3. Select your repo — Netlify auto-detects the `netlify.toml` config
4. Deploy. Done.

### Option 2: Cloudflare Pages
1. Push to GitHub
2. Go to [pages.cloudflare.com](https://pages.cloudflare.com) → "Create a project"
3. Connect GitHub → select repo
4. Set build command: `npm run build`
5. Set output directory: `dist`
6. Deploy.

### Option 3: GitHub Pages
1. Push to GitHub (main branch)
2. Go to repo Settings → Pages → Source: "GitHub Actions"
3. The workflow in `.github/workflows/deploy.yml` handles the rest
4. **Important**: If your repo is a project page (not user root), update `vite.config.ts`:
   ```ts
   base: '/tree-of-squirrel/'  // replace with your repo name
   ```

## Dev

```bash
npm install
npm run dev
```

## Stack
- React + TypeScript + Vite
- html-to-image (PNG/SVG export)
- No backend, no auth, no paid services
