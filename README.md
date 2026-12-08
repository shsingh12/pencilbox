# Pencil Box

Free tools for Indian students, junior employees and small businesses: PDF, image, video, money, study and writing tools.

Every tool runs in the visitor's browser. Files never leave their device.

## Run it locally

```
npm ci
npm run dev
```

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages (see `.github/workflows/deploy.yml`).
All links are relative, so the built `dist/` folder also works on any static host.
