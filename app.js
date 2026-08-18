import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import apiRouter from "./routes/api.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Static files (avatar, css, js) — works locally & as fallback
app.use(express.static(path.join(__dirname, "public")));

// API routes
app.use("/api", apiRouter);

// Media proxy for view / download (images & videos)
app.get("/media", async (req, res) => {
  const { url, download } = req.query;
  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "Missing url parameter" });
  }

  try {
    const axios = (await import("axios")).default;
    const response = await axios.get(url, {
      responseType: "stream",
      timeout: 55000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Referer: "https://www.google.com/",
      },
      maxRedirects: 5,
    });

    const contentType = response.headers["content-type"] || "application/octet-stream";
    res.setHeader("Content-Type", contentType);
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "public, max-age=3600");

    if (download === "1" || download === "true") {
      const filename =
        path.basename(new URL(url).pathname) ||
        (contentType.startsWith("image/")
          ? "image.jpg"
          : contentType.startsWith("video/")
            ? "video.mp4"
            : "file");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    } else {
      res.setHeader("Content-Disposition", "inline");
    }

    response.data.pipe(res);
  } catch (err) {
    console.error("Media proxy error:", err.message);
    res.status(502).json({ error: "Failed to fetch media", detail: err.message });
  }
});

// Fallback to SPA / landing
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

export default app;
