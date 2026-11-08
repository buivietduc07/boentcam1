/*
 * Live preview for the existing "Xanh cổ điển" preset.
 * Load after the inline scripts in index.html, before </body>.
 * Reads the existing camera video and pbVintageGreen RGB matrix only.
 * Does not request a camera, upload photos, or change the capture function.
 */
(() => {
  "use strict";
  if (document.getElementById("pbGreenPreviewCanvas")) return;
  const camera = document.getElementById("preview");
  if (!camera) return;

  const style = document.createElement("style");
  style.textContent = `
    .pb-green-preview-surface {
      position:absolute !important;
      inset:0 !important;
      width:100% !important;
      height:100% !important;
      margin:0 !important;
      padding:0 !important;
      border:0 !important;
      border-radius:0 !important;
      pointer-events:none !important;
      z-index:1 !important;
      filter:none !important;
      -webkit-filter:none !important;
      transform-origin:center !important;
    }
    video.pb-green-preview-source {
      filter:none !important;
      -webkit-filter:none !important;
    }
  `;
  document.head.appendChild(style);

  function makeSurface(video, id) {
    if (!video || !video.parentElement) return null;
    const canvas = document.createElement("canvas");
    canvas.id = id;
    canvas.className = "pb-green-preview-surface";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.display = "none";
    video.insertAdjacentElement("afterend", canvas);
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) { canvas.remove(); return null; }
    return { video, canvas, context };
  }

  const main = makeSurface(camera, "pbGreenPreviewCanvas");
  const capture = makeSurface(
    document.getElementById("captureVideo"), "pbGreenCaptureCanvas"
  );
  const surfaces = [main, capture].filter(Boolean);
  const overlay = document.getElementById("captureOverlay");
  let cachedValues = "";
  let cachedMatrix = null;
  let lastFrame = -Infinity;
  let requestId = 0;
  let running = true;

  function getMatrix() {
    const node = document.querySelector("#pbVintageGreen feColorMatrix");
    const values = node ? node.getAttribute("values") || "" : "";
    if (values !== cachedValues) {
      cachedValues = values;
      const matrix = values.trim().split(/[\s,]+/).map(Number);
      cachedMatrix = matrix.length === 20 && matrix.every(Number.isFinite)
        ? matrix : null;
    }
    return cachedMatrix;
  }

  function isSelected() {
    // Inspect inline style: Safari may not render this SVG video filter,
    // but captureFrame() still needs its identifier for the saved image.
    if ((camera.style.filter || "").includes("pbVintageGreen")) return true;
    const active = document.querySelector("#boothFilters .booth-option.active");
    return active && active.textContent.trim() === "Xanh cổ điển";
  }

  function hide(surface) {
    surface.canvas.style.display = "none";
    surface.video.classList.remove("pb-green-preview-source");
  }

  function paint(surface, matrix) {
    const { video, canvas, context } = surface;
    if (video.readyState < 2 || !video.videoWidth || !video.videoHeight ||
        !video.srcObject || !video.srcObject.active) {
      hide(surface);
      return;
    }
    // Preview only. captureFrame() retains its original export resolution.
    const scale = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
    const width = Math.max(1, Math.round(video.videoWidth * scale));
    const height = Math.max(1, Math.round(video.videoHeight * scale));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    try {
      // CSS filters/transforms are not baked into drawImage(video).
      context.drawImage(video, 0, 0, width, height);
      const frame = context.getImageData(0, 0, width, height);
      const pixels = frame.data;
      const m = matrix;
      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
        pixels[i] = m[0] * r + m[1] * g + m[2] * b + m[4] * 255;
        pixels[i + 1] = m[5] * r + m[6] * g + m[7] * b + m[9] * 255;
        pixels[i + 2] = m[10] * r + m[11] * g + m[12] * b + m[14] * 255;
      }
      context.putImageData(frame, 0, 0);
      // Match the existing crop and mirror for each live video.
      const computed = getComputedStyle(video);
      canvas.style.objectFit = computed.objectFit || "cover";
      canvas.style.objectPosition = computed.objectPosition || "50% 50%";
      canvas.style.transform = computed.transform;
      video.classList.add("pb-green-preview-source");
      canvas.style.display = "block";
    } catch (error) {
      hide(surface);
      // Leave the original camera visible if this frame cannot be read.
    }
  }

  function tick(time) {
    if (!running) return;
    requestId = requestAnimationFrame(tick);
    if (document.hidden || time - lastFrame < 100) return;
    lastFrame = time;
    const matrix = getMatrix();
    if (!isSelected() || !matrix) { surfaces.forEach(hide); return; }
    const capturing = overlay && overlay.classList.contains("active");
    surfaces.forEach(surface => {
      if ((surface === capture) === Boolean(capturing)) paint(surface, matrix);
      else hide(surface);
    });
  }

  window.addEventListener("pagehide", () => {
    running = false;
    cancelAnimationFrame(requestId);
    surfaces.forEach(hide);
  });
  window.addEventListener("pageshow", () => {
    if (!running) {
      running = true;
      lastFrame = -Infinity;
      requestId = requestAnimationFrame(tick);
    }
  });
  requestId = requestAnimationFrame(tick);
})();
