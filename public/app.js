const endpointSelect = document.getElementById("endpoint");
const paramInput = document.getElementById("param");
const runBtn = document.getElementById("runBtn");
const resultBox = document.getElementById("result");
const mediaPreview = document.getElementById("mediaPreview");

function buildUrl() {
  const base = endpointSelect.value;
  const param = paramInput.value.trim();

  // endpoints that need no param
  if (base === "/api/quotes" || base === "/api/fact" || base === "/api/joke") {
    return base;
  }

  if (!param) return null;

  // txt2img uses prompt=
  if (base.includes("txt2img")) {
    return `/api/txt2img?prompt=${encodeURIComponent(param)}&style=anime`;
  }

  // cuaca uses kota=
  if (base.includes("cuaca")) {
    return `/api/cuaca?kota=${encodeURIComponent(param)}`;
  }

  // default: append value to the key already in base
  return base + encodeURIComponent(param);
}

function extractMedia(data) {
  const items = [];
  const seen = new Set();

  function push(url, type = "image") {
    if (!url || typeof url !== "string" || !/^https?:\/\//i.test(url)) return;
    if (seen.has(url)) return;
    seen.add(url);
    items.push({ url, type });
  }

  function walk(obj, depth = 0) {
    if (!obj || depth > 6) return;
    if (typeof obj === "string") {
      if (/\.(jpg|jpeg|png|gif|webp|mp4|webm|mov)(\?|$)/i.test(obj) || obj.includes("cdn") || obj.includes("media")) {
        const isVideo = /\.(mp4|webm|mov)(\?|$)/i.test(obj);
        push(obj, isVideo ? "video" : "image");
      }
      return;
    }
    if (Array.isArray(obj)) {
      obj.forEach((v) => walk(v, depth + 1));
      return;
    }
    if (typeof obj === "object") {
      // common keys
      if (obj.url) push(obj.url, obj.type === "video" || obj.type === "audio" ? "video" : "image");
      if (obj.image) push(obj.image, "image");
      if (obj.thumbnail) push(obj.thumbnail, "image");
      if (obj.video) push(obj.video, "video");
      if (obj.download) push(obj.download, "video");
      if (obj.media) walk(obj.media, depth + 1);
      if (obj.downloads) walk(obj.downloads, depth + 1);
      if (obj.images) walk(obj.images, depth + 1);
      Object.values(obj).forEach((v) => walk(v, depth + 1));
    }
  }

  walk(data);
  return items.slice(0, 8);
}

function renderMedia(items) {
  if (!items.length) {
    mediaPreview.classList.add("hidden");
    mediaPreview.innerHTML = "";
    return;
  }

  mediaPreview.classList.remove("hidden");
  mediaPreview.innerHTML = items
    .map((item) => {
      const viewUrl = `/media?url=${encodeURIComponent(item.url)}`;
      const dlUrl = `/media?url=${encodeURIComponent(item.url)}&download=1`;
      const mediaTag =
        item.type === "video"
          ? `<video src="${viewUrl}" controls playsinline></video>`
          : `<img src="${viewUrl}" alt="preview" loading="lazy" />`;
      return `
        <div class="media-item">
          ${mediaTag}
          <div class="actions">
            <a href="${viewUrl}" target="_blank" rel="noopener">VIEW</a>
            <a href="${dlUrl}" class="dl" download>DOWNLOAD</a>
          </div>
        </div>`;
    })
    .join("");
}

async function run() {
  const url = buildUrl();
  if (!url) {
    resultBox.textContent = "// Masukkan parameter dulu (URL / prompt / kota)";
    return;
  }

  resultBox.textContent = "// Loading...";
  mediaPreview.classList.add("hidden");
  runBtn.disabled = true;
  runBtn.textContent = "...";

  try {
    const res = await fetch(url);
    const json = await res.json();
    resultBox.textContent = JSON.stringify(json, null, 2);

    if (json.success && json.data) {
      const media = extractMedia(json.data);
      renderMedia(media);
    } else if (json.data) {
      renderMedia(extractMedia(json));
    }
  } catch (err) {
    resultBox.textContent = `// Error: ${err.message}`;
  } finally {
    runBtn.disabled = false;
    runBtn.textContent = "RUN";
  }
}

runBtn.addEventListener("click", run);
paramInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") run();
});
