# Stiff Totemo API

**Multi Scraper & Media Downloader REST API**

![Stiff Totemo](public/avatar.png)

Neo-brutalism slim UI · Full SEO meta tags · View & download media · **Vercel ready**

---

## Quick Start (Local)

```bash
cd stiff-totemo-api
npm install
npm start
```

Buka http://localhost:3000

---

## Deploy ke Vercel

Bisa! Project sudah disesuaikan untuk Vercel Serverless.

### Cara 1 — CLI

```bash
npm i -g vercel
cd stiff-totemo-api
vercel login
vercel          # preview
vercel --prod   # production
```

### Cara 2 — GitHub (paling gampang)

1. Push folder ini ke GitHub
2. Buka [vercel.com/new](https://vercel.com/new)
3. Import repo → **Deploy**

Setelah selesai, URL contoh: `https://stiff-totemo-xxx.vercel.app`

### Catatan penting di Vercel

| Hal | Detail |
|-----|--------|
| **Timeout** | Hobby ≈ 10 detik · Pro = 60 detik (`maxDuration` sudah 60) |
| **Cold start** | Request pertama bisa lebih lambat |
| **Scraper berat** | YouTube / TikTok / AI kadang timeout di plan free |
| **Media proxy** | Video besar bisa putus karena limit serverless |
| **Domain SEO** | Ganti `canonical` & `og:url` di `public/index.html` ke domain Vercel kamu |

---

## Fitur

- **90+ scraper modules** (YouTube, TikTok, Instagram, Pinterest, CapCut, AI txt2img, cuaca, quotes, dll)
- **Media proxy** — setiap gambar/video bisa di-view & download
- **Playground** interaktif di homepage
- **SEO ready** — meta tags lengkap, Open Graph, Twitter Card, JSON-LD
- **Branding** — avatar + nama **Stiff Totemo**
- **UI Neo-Brutalism Slim** — thick border, hard shadow, high contrast

## Endpoints Utama

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api` | Info API |
| GET | `/api/health` | Health check |
| GET | `/api/list` | Daftar semua scraper |
| GET | `/api/download?url=` | Universal downloader (auto detect) |
| GET | `/api/youtube?url=` | YouTube |
| GET | `/api/tiktok?url=` | TikTok |
| GET | `/api/instagram?url=` | Instagram |
| GET | `/api/pinterest?url=` | Pinterest |
| GET | `/api/txt2img?prompt=&style=` | AI Text-to-Image |
| GET | `/api/cuaca?kota=` | Cuaca |
| GET | `/api/quotes` | Random quote |
| GET | `/api/fact` | Random fact |
| GET | `/api/joke` | Joke |
| POST | `/api/ai` | AI chat `{ "prompt": "..." }` |
| GET | `/api/run/:name` | Jalankan scraper dinamis |
| GET | `/media?url=&download=0\|1` | Proxy view / download media |

## Contoh

```bash
# Universal download
curl "https://your-app.vercel.app/api/download?url=https://www.youtube.com/watch?v=dQw4w9WgXcQ"

# Text to image
curl "https://your-app.vercel.app/api/txt2img?prompt=cyberpunk%20city&style=anime"

# View media
# /media?url=https://example.com/image.jpg
# Download: /media?url=...&download=1
```

## SEO / Google Search

Homepage sudah dilengkapi:

- `<title>`, `description`, `keywords`
- Open Graph + Twitter Card
- JSON-LD (`WebApplication`)
- Canonical, robots, theme-color
- Avatar sebagai `og:image`

Setelah deploy, ganti domain di `public/index.html` agar bisa di-index Google.

## Struktur

```
stiff-totemo-api/
├── api/index.js      # Entry point Vercel Serverless
├── app.js            # Express app (shared)
├── index.js          # Local server (npm start)
├── vercel.json       # Konfigurasi Vercel
├── package.json
├── routes/api.js     # Semua endpoint API
├── scraper/          # 90+ modul scraper
├── public/
│   ├── index.html    # Landing + playground (SEO)
│   ├── style.css     # Neo-brutalism slim
│   ├── app.js
│   └── avatar.png
└── README.md
```

## License

MIT · Stiff Totemo 2026
