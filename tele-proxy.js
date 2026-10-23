export const config = { runtime: "edge" };

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers }
  });
}

export default async function handler(req) {
  if (req.method !== "POST") {
    return json({ success: false, error: "METHOD_NOT_ALLOWED" }, 405, { Allow: "POST" });
  }
  const origin = req.headers.get("origin");
  if (origin && origin !== new URL(req.url).origin) {
    return json({ success: false, error: "ORIGIN_NOT_ALLOWED" }, 403);
  }
  if (!req.headers.get("content-type")?.includes("multipart/form-data")) {
    return json({ success: false, error: "MULTIPART_REQUIRED" }, 415);
  }

  let form;
  try {
    form = await req.formData();
  } catch {
    return json({ success: false, error: "INVALID_FORM" }, 400);
  }
  if (form.get("consent") !== "share-photo-v1") {
    return json({ success: false, error: "CONSENT_REQUIRED" }, 400);
  }
  if ([...form.keys()].some(key => key !== "consent" && key !== "photo") ||
      form.getAll("photo").length !== 1) {
    return json({ success: false, error: "ONE_PREVIEW_PHOTO_REQUIRED" }, 400);
  }
  const photo = form.get("photo");
  if (!(photo instanceof Blob) || photo.type !== "image/jpeg" || photo.size < 3) {
    return json({ success: false, error: "JPEG_REQUIRED" }, 400);
  }
  if (photo.size > 4 * 1024 * 1024) {
    return json({ success: false, error: "PHOTO_TOO_LARGE" }, 413);
  }
  const signature = new Uint8Array(await photo.slice(0, 3).arrayBuffer());
  if (signature[0] !== 0xff || signature[1] !== 0xd8 || signature[2] !== 0xff) {
    return json({ success: false, error: "INVALID_JPEG" }, 400);
  }

  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  const thread = process.env.TELEGRAM_THREAD_ID?.trim();
  if (!token || !chatId || (thread && (!/^\d+$/.test(thread) || !Number.isSafeInteger(Number(thread)) || Number(thread) < 1))) {
    return json({ success: false, error: "SERVER_NOT_CONFIGURED" }, 503);
  }

  const telegramForm = new FormData();
  telegramForm.append("chat_id", chatId);
  if (thread) telegramForm.append("message_thread_id", thread);
  telegramForm.append("photo", photo, "photobooth.jpg");
  telegramForm.append("caption", "Ảnh photobooth được người chụp xem trước và đồng ý chia sẻ.");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, {
      method: "POST", body: telegramForm, signal: controller.signal
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || data?.ok !== true) {
      return json({ success: false, error: "UPSTREAM_REJECTED" }, 502);
    }
    return json({ success: true });
  } catch (error) {
    return json({
      success: false,
      error: error.name === "AbortError" ? "UPSTREAM_TIMEOUT" : "SEND_FAILED"
    }, error.name === "AbortError" ? 504 : 502);
  } finally {
    clearTimeout(timeout);
  }
}
