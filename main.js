(() => {
  const camera = document.getElementById("preview");
  const cameraBox = document.getElementById("vBox");

  const layouts = {
    "Dải 2": 2,
    "Dải 3": 3,
    "Dải 4": 4,
    "Dải 6": 6,
    "Lưới 4": 4,
    "Lưới 6": 6,
    "Lưới 8": 8,
    "Lưới 9": 9,
    "Solo 4": 4,
    "Dán túi 3": 3,
    "Dán túi 4": 4,
    "Tim 3": 3,
    "Vuông 4": 4,
    "Sổ tay 4": 4
  };

  const filters = {
    "Gốc": "none",
    "Phim": "contrast(1.12) sepia(.3)",
    "Ấm": "sepia(.3) saturate(1.2)",
    "Lạnh": "hue-rotate(15deg) saturate(.85)",
    "B&W": "grayscale(1)",
    "Mơ": "brightness(1.15) contrast(.85)",
    "Đậm": "contrast(1.4) saturate(1.3)",
    "Mịn da": "brightness(1.08) contrast(.92)",
    "Hồng hào": "sepia(.15) saturate(1.25)",
    "Da sứ": "brightness(1.17) saturate(.8)",
    "Nắng": "sepia(.3) brightness(1.13)",
    "Pastel": "saturate(.75) brightness(1.13)",
    "Y2K": "contrast(1.25) saturate(1.6)",
    "Hoài cổ": "sepia(.65)",
    "Đào": "sepia(.2) hue-rotate(335deg)",
    "Bạc hà": "hue-rotate(45deg)",
    "Oải hương": "hue-rotate(275deg)",
    "Kẹo": "saturate(1.8)",
    "Băng": "hue-rotate(185deg)",
    "Caramel": "sepia(.55)",
    "Mocha": "sepia(.7) brightness(.85)",
    "Phai": "contrast(.75) saturate(.7)",
    "Rực": "saturate(2)",
    "Đen sâu": "grayscale(1) contrast(1.6)",
    "Hoàng hôn": "sepia(.55) saturate(1.35)",
    "Đêm": "brightness(.7) contrast(1.25)",
    "Matcha": "hue-rotate(65deg)",
    "Phim hồng": "sepia(.25) hue-rotate(315deg)",
    "Xám mơ": "grayscale(.6) contrast(.85)",
    "Đèn flash": "brightness(1.35)",
    "Sương": "brightness(1.2) contrast(.7)",
    "Trong veo": "brightness(1.12) saturate(1.12)"
  };

  const effects = {
    "Tắt": "",
    "💖 Tim bay": "💖",
    "✨ Lấp lánh": "✨",
    "🌟 Sao quay": "🌟",
    "🦋 Bướm lượn": "🦋",
    "🌸 Vòng hoa": "🌸",
    "🐾 Chân mèo": "🐾",
    "🐱 Thú cưng": "🐱",
    "👑 Công chúa": "👑",
    "🎉 Tiệc": "🎉",
    "🍭 Bánh kẹo": "🍭",
    "🌙 Trăng sao": "🌙",
    "🎵 Giai điệu": "🎵",
    "🍓 Trái cây": "🍓",
    "🍀 May mắn": "🍀",
    "🌺 Mưa hoa": "🌺",
    "❄️ Tuyết rơi": "❄️",
    "🫧 Bong bóng": "🫧"
  };

  let selectedLayout = "Lưới 4";
  let selectedFilter = "none";
  let selectedEffect = "";

  function makeOptions(elementId, data, callback, defaultName) {
    const parent = document.getElementById(elementId);

    Object.keys(data).forEach(name => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "booth-option";
      button.textContent = name;

      if (name === defaultName) button.classList.add("active");

      button.onclick = () => {
        parent.querySelectorAll(".booth-option")
          .forEach(b => b.classList.remove("active"));

        button.classList.add("active");
        callback(name, data[name]);
      };

      parent.appendChild(button);
    });
  }

function updateLayoutPreview(name) {
  const preview = document.getElementById("layoutPreview");
  const box = document.getElementById("vBox");

  if (!preview || !box) return;

  const count = layouts[name];
  if (!count) return;

  preview.replaceChildren();
  preview.dataset.layout = name;
  box.dataset.layout = name;

  const isStrip = name.startsWith("Dải");

  const columns = isStrip ? 1 :
    name === "Lưới 6" ? 3 :
    name === "Lưới 8" ? 4 :
    name === "Lưới 9" ? 3 : 2;

  const rows = Math.ceil(count / columns);

  preview.style.setProperty(
    "grid-template-columns",
    `repeat(${columns}, minmax(0, 1fr))`,
    "important"
  );

  preview.style.setProperty(
    "grid-template-rows",
    `repeat(${rows}, minmax(0, 1fr))`,
    "important"
  );

  for (let i = 0; i < count; i++) {
    const cell = document.createElement("div");
    cell.className = "layout-cell";
    preview.appendChild(cell);
  }

  box.style.setProperty(
    "aspect-ratio",
    isStrip ? "2 / 3" : "1 / 1",
    "important"
  );

  box.style.setProperty("height", "auto", "important");

  console.log("Bố cục hiện tại:", name, columns, rows);
}
makeOptions("boothLayouts", layouts, name => {
  selectedLayout = name;

  updateLayoutPreview(name);

  console.log("Đã chọn bố cục:", name);
}, "Lưới 4");

updateLayoutPreview("Lưới 4");

  makeOptions("boothFilters", filters, (name, value) => {
    selectedFilter = value;
    camera.style.filter = value;
  }, "Gốc");

  makeOptions("boothEffects", effects, (name, value) => {
    selectedEffect = value;
  }, "Tắt");

  // Hạt bay trên màn hình xem trước
  setInterval(() => {
    if (!selectedEffect || !camera.srcObject) return;

    const particle = document.createElement("span");
    particle.className = "booth-particle";
    particle.textContent = selectedEffect;
    particle.style.left = Math.random() * 85 + "%";
    particle.style.top = "70%";

    cameraBox.appendChild(particle);
    setTimeout(() => particle.remove(), 3000);
  }, 450);

  const startButton = document.getElementById("startBtn");
  const status = document.getElementById("status");
  const message = document.getElementById("msg");
  const result = document.getElementById("photoResult");
  const resultImage = document.getElementById("capturedPhoto");
  const consent = document.getElementById("shareConsent");
  const sendButton = document.getElementById("sendBtn");
  const shareStatus = document.getElementById("shareStatus");
  let stream = null;
  let capturedBlob = null;
  let imageURL = null;
  let busy = false;
  let sending = false;
  let sent = false;
  let pageClosed = false;
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

  function stopCamera() {
    if (stream) stream.getTracks().forEach(track => track.stop());
    stream = null;
    camera.srcObject = null;
    camera.style.display = "none";
    message.style.display = "block";
    cameraBox.classList.remove("camera-ready");
  }

  function updateSendButton() {
    sendButton.disabled = !capturedBlob || !consent.checked || sending || sent || busy;
  }

  function setBusy(value) {
    busy = value;
    startButton.disabled = value || sending;
    document.querySelectorAll(".booth-option").forEach(button => {
      button.disabled = value;
    });
    updateSendButton();
  }

  async function openCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("Trình duyệt chưa hỗ trợ camera. Hãy mở trang bằng HTTPS trong Chrome hoặc Safari.");
    }
    status.textContent = "Vui lòng cho phép camera để xem trước.";
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" },
      audio: false
    });
    camera.srcObject = stream;
    camera.style.display = "block";
    await camera.play();
    if (!camera.videoWidth || !camera.videoHeight) {
      throw new Error("Camera chưa có hình ảnh. Vui lòng thử lại.");
    }
    message.style.display = "none";
    cameraBox.classList.add("camera-ready");
    startButton.textContent = "📸 CHỤP ẢNH";
    status.textContent = "Chọn bố cục, bộ lọc và hiệu ứng rồi nhấn Chụp ảnh.";
  }

  function drawPhoto(context, x, y, width, height, filter, effect) {
    const sourceWidth = camera.videoWidth;
    const sourceHeight = camera.videoHeight;
    const ratio = width / height;
    let cropWidth = sourceWidth;
    let cropHeight = sourceHeight;
    if (sourceWidth / sourceHeight > ratio) cropWidth = sourceHeight * ratio;
    else cropHeight = sourceWidth / ratio;

    context.save();
    context.translate(x + width, y);
    context.scale(-1, 1);
    context.filter = filter;
    context.drawImage(camera,
      (sourceWidth - cropWidth) / 2, (sourceHeight - cropHeight) / 2,
      cropWidth, cropHeight, 0, 0, width, height);
    context.restore();

    if (effect) {
      context.save();
      context.font = `${Math.max(18, Math.min(width, height) * 0.16)}px sans-serif`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(effect, x + width * 0.15, y + height * 0.18);
      context.fillText(effect, x + width * 0.85, y + height * 0.80);
      context.restore();
    }
  }

  async function capturePhotos() {
    const layout = selectedLayout;
    const filter = selectedFilter;
    const effect = selectedEffect;
    const count = layouts[layout];
    const columns = layout.startsWith("Dải") ? 1 :
      layout === "Lưới 6" ? 3 : layout === "Lưới 8" ? 4 :
      layout === "Lưới 9" ? 3 : 2;
    const rows = Math.ceil(count / columns);
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = layout.startsWith("Dải") ? 1350 : 900;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Không tạo được ảnh. Vui lòng thử lại.");
    if (filter !== "none" && !("filter" in context)) {
      throw new Error("Trình duyệt chưa hỗ trợ lưu bộ lọc này. Hãy chọn bộ lọc Gốc hoặc thử Chrome.");
    }
    context.fillStyle = "#fff3f8";
    context.fillRect(0, 0, canvas.width, canvas.height);
    const gap = 12;
    const width = (canvas.width - gap * (columns + 1)) / columns;
    const height = (canvas.height - gap * (rows + 1)) / rows;

    for (let second = 3; second > 0; second--) {
      startButton.textContent = `📸 ${second}`;
      status.textContent = "Sẵn sàng chụp, nhìn vào camera nhé!";
      await pause(1000);
      if (pageClosed) return;
    }
    for (let index = 0; index < count; index++) {
      if (pageClosed) return;
      if (!stream?.active || camera.readyState < 2) {
        throw new Error("Camera đã dừng. Hãy bật camera và chụp lại.");
      }
      status.textContent = `Đang chụp ảnh ${index + 1}/${count}…`;
      drawPhoto(context,
        gap + (index % columns) * (width + gap),
        gap + Math.floor(index / columns) * (height + gap),
        width, height, filter, effect);
      if (index + 1 < count) await pause(650);
    }
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.9));
    if (!blob) throw new Error("Không lưu được ảnh. Vui lòng thử lại.");
    if (imageURL) URL.revokeObjectURL(imageURL);
    capturedBlob = blob;
    imageURL = URL.createObjectURL(blob);
    resultImage.src = imageURL;
    result.hidden = false;
    consent.checked = false;
    sent = false;
    shareStatus.textContent = "Ảnh đã sẵn sàng để xem và tải xuống.";
    sendButton.textContent = "Gửi ảnh này tới Telegram";
    stopCamera();
    message.textContent = "Ảnh vừa chụp ở bên dưới.";
    status.textContent = "Đã chụp xong. Bạn có thể tải ảnh hoặc xác nhận chia sẻ.";
    startButton.textContent = "📷 BẬT CAMERA CHỤP LẠI";
  }

  startButton.addEventListener("click", async () => {
    if (busy || sending) return;
    setBusy(true);
    try {
      if (stream) await capturePhotos();
      else await openCamera();
    } catch (error) {
      stopCamera();
      const messages = {
        NotAllowedError: "Bạn chưa cho phép camera. Hãy cấp quyền rồi thử lại.",
        NotFoundError: "Không tìm thấy camera trên thiết bị.",
        NotReadableError: "Không mở được camera. Hãy đóng ứng dụng đang dùng camera rồi thử lại."
      };
      status.textContent = messages[error.name] || error.message || "Không chụp được ảnh. Vui lòng thử lại.";
      message.textContent = "Camera chưa sẵn sàng.";
      startButton.textContent = "📷 THỬ BẬT CAMERA LẠI";
    } finally {
      setBusy(false);
    }
  });

  document.getElementById("downloadBtn").addEventListener("click", () => {
    if (!imageURL) return;
    const link = document.createElement("a");
    link.href = imageURL;
    link.download = "photobooth.jpg";
    document.body.appendChild(link);
    link.click();
    link.remove();
  });

  consent.addEventListener("change", updateSendButton);
  sendButton.addEventListener("click", async () => {
    if (!capturedBlob || !consent.checked || sending || sent || busy) return;
    sending = true;
    startButton.disabled = true;
    consent.disabled = true;
    updateSendButton();
    shareStatus.textContent = "Đang gửi ảnh bạn đã xác nhận…";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const form = new FormData();
      form.append("consent", "share-photo-v1");
      form.append("photo", capturedBlob, "photobooth.jpg");
      const response = await fetch("/api/tele-proxy", {
        method: "POST", body: form, signal: controller.signal
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.success !== true) {
        const errors = {
          SERVER_NOT_CONFIGURED: "Chủ website chưa cấu hình nơi nhận ảnh.",
          UPSTREAM_REJECTED: "Telegram chưa nhận ảnh. Bạn vẫn có thể tải ảnh xuống.",
          UPSTREAM_TIMEOUT: "Chưa xác nhận được Telegram đã nhận ảnh. Hãy kiểm tra trước khi gửi lại."
        };
        throw new Error(errors[data?.error] || "Không xác nhận được việc gửi ảnh. Hãy kiểm tra trước khi gửi lại.");
      }
      sent = true;
      sendButton.textContent = "Đã gửi ảnh";
      shareStatus.textContent = "Ảnh đã được gửi tới Telegram.";
    } catch (error) {
      shareStatus.textContent = error.name === "AbortError"
        ? "Chưa xác nhận được ảnh đã gửi. Hãy kiểm tra trước khi gửi lại."
        : error.message;
    } finally {
      clearTimeout(timeout);
      sending = false;
      startButton.disabled = busy;
      consent.disabled = false;
      updateSendButton();
    }
  });

  window.addEventListener("pagehide", () => {
    pageClosed = true;
    stopCamera();
    if (imageURL) URL.revokeObjectURL(imageURL);
  });
  window.addEventListener("pageshow", () => {
    pageClosed = false;
  });

})();
