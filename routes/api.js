import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const scraperDir = path.join(__dirname, "..", "scraper");

// ─── Helper: safe dynamic import ───────────────────────────────────────────
async function loadScraper(name) {
  try {
    const mod = await import(path.join(scraperDir, `${name}.js`));
    return mod.default || mod;
  } catch (e) {
    return null;
  }
}

// ─── Health & Info ─────────────────────────────────────────────────────────
router.get("/", (req, res) => {
  res.json({
    name: "Stiff Totemo API",
    version: "1.0.0",
    author: "Stiff Totemo",
    avatar: "/avatar.png",
    description: "Multi-purpose scraper & media downloader REST API",
    endpoints: {
      health: "GET /api/health",
      list: "GET /api/list",
      docs: "GET /",
      media_proxy: "GET /media?url=...&download=0|1",
      downloader: "POST /api/download  { url }",
      youtube: "GET /api/youtube?url=",
      tiktok: "GET /api/tiktok?url=",
      instagram: "GET /api/instagram?url=",
      pinterest: "GET /api/pinterest?url=",
      txt2img: "GET /api/txt2img?prompt=&style=",
      weather: "GET /api/cuaca?kota=",
      quote: "GET /api/quotes",
      and_more: "See /api/list",
    },
  });
});

router.get("/health", (req, res) => {
  res.json({ status: "ok", service: "Stiff Totemo", timestamp: new Date().toISOString() });
});

// ─── List available scrapers ───────────────────────────────────────────────
router.get("/list", async (req, res) => {
  const fs = await import("fs/promises");
  const files = await fs.readdir(scraperDir);
  const scrapers = files
    .filter((f) => f.endsWith(".js"))
    .map((f) => f.replace(/\.js$/, ""));
  res.json({
    total: scrapers.length,
    scrapers,
  });
});

// ─── Universal downloader (aio) ────────────────────────────────────────────
router.post("/download", async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: "url is required" });

    const { aiodl } = await import(path.join(scraperDir, "aio.js"));
    const result = await aiodl(url);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/download", async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) return res.status(400).json({ error: "url is required" });

    const { aiodl } = await import(path.join(scraperDir, "aio.js"));
    const result = await aiodl(url);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── YouTube ───────────────────────────────────────────────────────────────
router.get("/youtube", async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) return res.status(400).json({ error: "url is required" });
    const mod = await import(path.join(scraperDir, "youtube.js"));
    const result = await (mod.default?.download || mod.ssyoutube?.download || mod.download)(url);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── TikTok ────────────────────────────────────────────────────────────────
router.get("/tiktok", async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) return res.status(400).json({ error: "url is required" });
    const mod = await import(path.join(scraperDir, "tiktok.js"));
    const fn = mod.default || mod.tiktokDl || mod;
    const result = typeof fn === "function" ? await fn(url) : await fn.download?.(url);
    res.json({ success: true, data: result });
  } catch (err) {
    // fallback multiDl
    try {
      const { multiTiktok } = await import(path.join(scraperDir, "multiDl.js"));
      const r = await multiTiktok(url);
      res.json({ success: true, data: r });
    } catch (e2) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
});

// ─── Instagram ─────────────────────────────────────────────────────────────
router.get("/instagram", async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) return res.status(400).json({ error: "url is required" });
    const mod = await import(path.join(scraperDir, "ig.js"));
    const result = await mod.default(url);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Pinterest ─────────────────────────────────────────────────────────────
router.get("/pinterest", async (req, res) => {
  try {
    const { url, q } = req.query;
    if (url) {
      const mod = await import(path.join(scraperDir, "pindl.js"));
      const result = await (mod.default || mod.scrapePinterest)(url);
      return res.json({ success: true, data: result });
    }
    if (q) {
      const mod = await import(path.join(scraperDir, "pinterest_search.js"));
      const result = await (mod.default || mod.search)(q);
      return res.json({ success: true, data: result });
    }
    res.status(400).json({ error: "url or q is required" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Text to Image ─────────────────────────────────────────────────────────
router.get("/txt2img", async (req, res) => {
  try {
    const { prompt, style = "anime" } = req.query;
    if (!prompt) return res.status(400).json({ error: "prompt is required" });
    const mod = await import(path.join(scraperDir, "txt2img.js"));
    const fn = mod.default || mod.unrestrictedai;
    const imgUrl = await fn(prompt, style);
    res.json({
      success: true,
      data: {
        prompt,
        style,
        image: imgUrl,
        view: `/media?url=${encodeURIComponent(imgUrl)}`,
        download: `/media?url=${encodeURIComponent(imgUrl)}&download=1`,
      },
    });
  } catch (err) {
    // try txt2img2
    try {
      const mod2 = await import(path.join(scraperDir, "txt2img2.js"));
      const result = await (mod2.default || mod2)(req.query.prompt);
      res.json({ success: true, data: result });
    } catch (e2) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
});

// ─── Cuaca / Weather ───────────────────────────────────────────────────────
router.get("/cuaca", async (req, res) => {
  try {
    const kota = req.query.kota || "Jakarta";
    const mod = await import(path.join(scraperDir, "cuaca.js"));
    const result = await mod.default(kota);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Quotes ────────────────────────────────────────────────────────────────
router.get("/quotes", async (req, res) => {
  try {
    const mod = await import(path.join(scraperDir, "quotes.js"));
    const result = await (mod.default || mod.randomQuote || mod)();
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Random fact / joke / cerpen ───────────────────────────────────────────
router.get("/fact", async (req, res) => {
  try {
    const mod = await import(path.join(scraperDir, "fact.js"));
    res.json({ success: true, data: await mod.default() });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/joke", async (req, res) => {
  try {
    const mod = await import(path.join(scraperDir, "joke.js"));
    res.json({ success: true, data: await mod.default() });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/cerpen", async (req, res) => {
  try {
    const mod = await import(path.join(scraperDir, "cerpen.js"));
    res.json({ success: true, data: await mod.default() });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Translate ─────────────────────────────────────────────────────────────
router.get("/translate", async (req, res) => {
  try {
    const { text, to = "id" } = req.query;
    if (!text) return res.status(400).json({ error: "text is required" });
    const mod = await import(path.join(scraperDir, "translate.js"));
    const result = await (mod.default || mod.translate)(text, to);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── AI Chat (simple) ──────────────────────────────────────────────────────
router.post("/ai", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: "prompt is required" });
    const mod = await import(path.join(scraperDir, "chatgpt.js"));
    const result = await mod.default(prompt);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Generic dynamic scraper endpoint ──────────────────────────────────────
router.all("/run/:name", async (req, res) => {
  try {
    const name = req.params.name.replace(/[^a-z0-9_-]/gi, "");
    const mod = await loadScraper(name);
    if (!mod) return res.status(404).json({ error: `Scraper "${name}" not found` });

    const params = { ...req.query, ...req.body };
    let result;

    if (typeof mod === "function") {
      // try common signatures
      const args = Object.values(params);
      result = await mod(...args);
    } else if (mod.default && typeof mod.default === "function") {
      result = await mod.default(...Object.values(params));
    } else {
      // object of functions – pick first or by ?fn=
      const fnName = params.fn || Object.keys(mod).find((k) => typeof mod[k] === "function");
      if (!fnName) return res.status(400).json({ error: "No callable export found", exports: Object.keys(mod) });
      const fn = mod[fnName];
      const { fn: _, ...rest } = params;
      result = await fn(...Object.values(rest));
    }

    res.json({ success: true, scraper: name, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
