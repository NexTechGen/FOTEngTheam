# Deployment — FOT Engineering theme launch website

Location: `D:\opencode\FOT\theme-site`

This is a static React/Vite single-page application. There is no database and no
server-side code. Theme access is handled manually: the request form submits to
a Google Apps Script Web App configured via `VITE_DOWNLOAD_REQUEST_ENDPOINT`,
and approved requesters receive a secure link by email.

## 1. Before building

The XML sitemap and `robots.txt` currently use the placeholder origin
`https://example.com` because no production domain was supplied. Set your real
HTTPS origin before publishing:

```powershell
$env:SITE_URL = 'https://your-real-domain.example'
npm.cmd run sitemap
```

Then replace `https://example.com/sitemap.xml` in `public/robots.txt` with
`https://your-real-domain.example/sitemap.xml`.

The per-page canonical and Open Graph URLs are generated in the browser from the
current origin, so they adapt automatically once deployed. For stronger
crawler support, a future step could pre-render the SPA at build time.

## 2. Build

```powershell
Set-Location 'D:\opencode\FOT\theme-site'
npm.cmd install
npm.cmd run release:verify
npm.cmd run build
```

The production output is `dist/`.

## 3. Serve `dist/`

### Netlify / Cloudflare Pages

- Build command: `npm run build`
- Publish directory: `dist`
- The included `public/_redirects` file is copied into `dist/` and handles SPA
  fallback with `/*  /index.html  200`.

### Vercel

Framework preset: Vite. Build command `npm run build`, output `dist`. Vercel
handles SPA fallback for Vite automatically. If needed, add a `vercel.json`
rewrite to `/index.html`.

### Apache

Add a rewrite rule to send unknown paths to `/index.html`. Ensure `mod_rewrite`
is enabled and `AllowOverride` is configured. Serve the whole `dist/` directory
as the document root.

### nginx

```nginx
server {
    listen 443 ssl http2;
    server_name your-real-domain.example;
    root /path/to/dist;
    index index.html;

    ssl_certificate     /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(js|css|png|jpg|svg|zip)$ {
        expires 7d;
        add_header Cache-Control "public, immutable";
    }
}
```

Redirect HTTP to HTTPS. HTTPS is required for a trustworthy download centre.

## 4. Verify deployment

- Open `/`, `/download`, `/InstallationGuide`,
  `/InstallationGuide/tutorial/install-via-wordpress`, `/faq` and `/developer`
  directly and refresh each page — SPA fallback must return `index.html`.
- Confirm `/download` does not open the request dialog until a request button is
  clicked, and that the 7 preview frames load under `/aninamtion/`.
- Check `/sitemap.xml` and `/robots.txt` and set the production origin in both.

## 5. Publishing a new theme release

1. Update the theme source (separate project) and its `style.css` version.
2. In this project run `npm.cmd run release:build`. It stages the source as
   `FOT-Engineering/` and writes a valid ZIP to `public/downloads/`.
3. Copy the printed size and SHA-256 into `src/data/releases.ts` as a new record;
   keep all older records and ZIP files.
4. Run `npm.cmd run release:verify`.
5. Rebuild and redeploy; share the verified ZIP manually with approved
   requesters rather than publishing it as a public file.

Never change a ZIP without updating its checksum, and never label an unrelated
file as a theme release.
