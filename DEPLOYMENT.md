# Deployment — FOT Engineering theme launch website

Location: `D:\opencode\FOT\theme-site`

This is a static React/Vite single-page application. There is no database and no
server-side code. The downloadable ZIP files are static files in
`public/downloads/` and are served unchanged.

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

The included `public/.htaccess` is copied into `dist/` and rewrites unknown
paths to `/index.html`. Ensure `mod_rewrite` is enabled and `AllowOverride` is
configured. Serve the whole `dist/` directory as the document root.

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

- Open `/`, `/downloads`, `/docs`, `/tutorials/installation/install-via-wordpress`
  directly and refresh each page — SPA fallback must return `index.html`.
- Download `FOT-Engineering-1.1.0.zip` and check the SHA-256 shown on the
  download page:

  ```powershell
  Get-FileHash .\FOT-Engineering-1.1.0.zip -Algorithm SHA256
  ```

- Confirm the archive contains `FOT-Engineering/style.css`.
- Check `/sitemap.xml` and `/robots.txt`.

## 5. Publishing a new theme release

1. Update the theme source (separate project) and its `style.css` version.
2. In this project run `npm.cmd run release:build`. It stages the source as
   `FOT-Engineering/` and writes a valid ZIP to `public/downloads/`.
3. Copy the printed size and SHA-256 into `src/data/releases.ts` as a new record;
   keep all older records and ZIP files.
4. Run `npm.cmd run release:verify`.
5. Rebuild and redeploy.

Never change a ZIP without updating its checksum, and never label an unrelated
file as a theme release.
