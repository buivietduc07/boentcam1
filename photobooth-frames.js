(() => {
  if (document.getElementById("pbResult")) return;

  const source = document.getElementById("layoutPreview");
  const start = document.getElementById("startBtn");
  const host = document.getElementById("mainCard");

  if (!source || !start || !host) return;

  const style = document.createElement("style");
  style.textContent = `
    #pbResult[hidden] {
      display: none !important;
    }

    #pbResult {
      margin-top: 24px;
      padding-top: 20px;
      border-top: 1px solid #f4cada;
    }

    #pbResult h3 {
      margin: 0 0 14px;
      color: #bf316c;
    }

    #pbFrames {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding: 4px 2px 12px;
    }

    #pbFrames button {
      flex: 0 0 82px;
      display: grid;
      justify-items: center;
      gap: 6px;
      border: 2px solid transparent;
      border-radius: 13px;
      background: #fff3f8;
      padding: 8px;
      color: #934965;
      font: inherit;
      font-size: 11px;
      cursor: pointer;
    }

    #pbFrames button[aria-pressed="true"] {
      border-color: #f85199;
      background: #ffe4ef;
    }

    #pbFrames canvas {
      width: 42px;
      height: 64px;
    }

    .pb-sheet {
      max-height: 70vh;
      overflow: auto;
      padding: 22px 12px;
      border-radius: 18px;
      background: linear-gradient(140deg, #fff7fb, #ffe3ed);
    }

    #pbCanvas {
      display: block;
      max-width: 100%;
      height: auto;
      margin: auto;
      box-shadow: 0 6px 24px #5a19352b;
    }

    #pbHint {
      font-size: 13px;
      color: #8a6474;
      line-height: 1.5;
    }

    #pbSave {
      width: 100%;
      padding: 15px;
      border: 0;
      border-radius: 14px;
      background: #ee3d86;
      color: white;
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }

    #pbSave:disabled {
      opacity: .5;
      cursor: wait;
    }
  `;
  document.head.appendChild(style);

  const panel = document.createElement("section");
  panel.id = "pbResult";
  panel.hidden = true;
  panel.innerHTML = `
    <h3>🎀 Chọn khung &amp; lưu ảnh</h3>
    <label style="display:block;margin-bottom:14px;color:#934965">
  Bố cục ảnh:
  <select
    id="pbArrange"
    style="padding:10px;border:1px solid #f4cada;border-radius:10px;background:white;color:#934965"
  >
    <option value="auto">Theo bố cục đã chụp</option>
    <option value="horizontal">Khung ngang</option>
    <option value="vertical">Khung dọc</option>
  </select>
</label>
    <div
      id="pbFrames"
      role="group"
      aria-label="Chọn khung ảnh"
    ></div>

    <div class="pb-sheet">
      <canvas
        id="pbCanvas"
        role="img"
        aria-label="Ảnh ghép với khung đã chọn"
      ></canvas>
    </div>

    <p id="pbHint" aria-live="polite"></p>

    <button id="pbSave" type="button" disabled>
      ⬇ Lưu ảnh PNG
    </button>
  `;
  host.appendChild(panel);

  const picker = document.getElementById("pbFrames");
  const canvas = document.getElementById("pbCanvas");
  const save = document.getElementById("pbSave");
  const hint = document.getElementById("pbHint");
  const arrange = document.getElementById("pbArrange");

arrange.addEventListener("change", () => {
  schedule();
});
  const themes = [
    ["Trắng", "plain", "", "#ffffff"],
    ["Đá quý", "gems", "💎", "#ffffff"],
    ["Bướm xanh", "butterfly", "🦋", "#f6fcff"],
    ["Tim hồng", "hearts", "💗", "#fff1f6"],
    ["Hoa nhỏ", "flowers", "🌸", "#fffaf1"],
    ["Nơ xinh", "bows", "🎀", "#fff7fc"]
  ];

  let selected = 1;
  let revision = 0;
  let ready = false;
  let queued = false;

  // Vẽ trang trí trực tiếp vào ảnh được lưu.
  function sticker(ctx, theme, x, y, size, index) {
    if (theme[1] === "plain") return;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((index % 3 - 1) * .2);

    if (theme[1] === "gems") {
      const colors = [
        "#e74168",
        "#289cda",
        "#ad59d0",
        "#ffb92e",
        "#45ba6d"
      ];

      const gradient = ctx.createLinearGradient(
        -size, -size, size, size
      );

      gradient.addColorStop(0, "#ffffff");
      gradient.addColorStop(.35, colors[index % colors.length]);
      gradient.addColorStop(1, "#522b7a");

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.lineTo(size * .85, -size * .35);
      ctx.lineTo(size * .65, size * .65);
      ctx.lineTo(0, size);
      ctx.lineTo(-size * .65, size * .65);
      ctx.lineTo(-size * .85, -size * .35);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#ffffffc9";
      ctx.lineWidth = Math.max(.6, size * .1);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-size * .85, -size * .35);
      ctx.lineTo(0, 0);
      ctx.lineTo(size * .85, -size * .35);
      ctx.moveTo(0, -size);
      ctx.lineTo(0, size);
      ctx.stroke();
    } else if (theme[1] === "butterfly") {
      ctx.fillStyle = "#b0e7ff";
      ctx.strokeStyle = "#319bc6";
      ctx.lineWidth = Math.max(.6, size * .1);

      for (const sign of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(
          sign * size * .48,
          -size * .3,
          size * .5,
          size * .7,
          sign * .4,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(
          sign * size * .4,
          size * .48,
          size * .4,
          size * .45,
          -sign * .4,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.moveTo(0, -size * .6);
      ctx.lineTo(0, size * .75);
      ctx.stroke();
    } else {
      ctx.font =
        `${size * 2}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(theme[2], 0, 0);
    }

    ctx.restore();
  }

  // Tạo danh sách khung kèm ảnh thu nhỏ.
  themes.forEach((theme, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute(
      "aria-pressed",
      String(index === selected)
    );

    const thumb = document.createElement("canvas");
    thumb.width = 84;
    thumb.height = 128;

    const t = thumb.getContext("2d");
    t.fillStyle = theme[3];
    t.fillRect(0, 0, 84, 128);

    t.fillStyle = "#e8dce4";
    t.fillRect(11, 12, 62, 46);
    t.fillRect(11, 64, 62, 46);

    for (let i = 0; i < 6; i++) {
      sticker(
        t,
        theme,
        i % 2 ? 78 : 6,
        10 + i * 19,
        5,
        i
      );
    }

    const label = document.createElement("span");
    label.textContent = theme[0];
    button.append(thumb, label);

    button.addEventListener("click", () => {
      selected = index;

      [...picker.children].forEach((b, i) => {
        b.setAttribute("aria-pressed", String(i === index));
      });

      schedule();
    });

    picker.appendChild(button);
  });

  async function render() {
    const token = ++revision;
    ready = false;
    save.disabled = true;

    const cells = [...source.children];
    const photos = cells.map(cell => cell.querySelector("img"));

    if (
      start.disabled ||
      !photos.length ||
      photos.some(img => !img)
    ) {
      panel.hidden = true;
      return;
    }

    const wasHidden = panel.hidden;
    panel.hidden = false;
    hint.textContent = "Đang ghép ảnh...";

    try {
      await Promise.all(photos.map(img => img.decode()));

      if (token !== revision) return;

      const layout = source.dataset.layout || "Lưới 4";

const arrangement = arrange.value;

const isWide = arrangement === "horizontal";

const cols = isWide
  ? (photos.length <= 3 ? photos.length : Math.ceil(photos.length / 2))
  : arrangement === "vertical"
    ? 1
    : layout.startsWith("Dải")
      ? 1
      : ({"Lưới 6": 3, "Lưới 8": 4, "Lưới 9": 3}[layout] || 2);

const rows = Math.ceil(photos.length / cols);

const pad = 36;
const gap = 26;
const foot = 110;
// Khung ngang xuất ảnh 1920 × 1080, đúng 16:9.
const pw = isWide
  ? (1920 - pad * 2 - (cols - 1) * gap) / cols
  : (cols === 1 ? 600 : 480);
const ph = isWide
  ? (1080 - pad * 2 - foot - (rows - 1) * gap) / rows
  : pw * 4 / 3;
canvas.width = isWide
  ? 1920
  : cols * pw + (cols - 1) * gap + pad * 2;

canvas.height = isWide
  ? 1080
  : rows * ph + (rows - 1) * gap + pad * 2 + foot;
// Hiển thị hết chiều rộng vùng kết quả.
canvas.style.width = "100%";
canvas.style.maxWidth = isWide
  ? "960px"
  : (cols === 1 ? "260px" : "480px");
canvas.style.height = "auto";

      const ctx = canvas.getContext("2d");
      const theme = themes[selected];

      ctx.fillStyle = theme[3];
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      photos.forEach((img, i) => {
        let x = pad + i % cols * (pw + gap);
        const y = pad + Math.floor(i / cols) * (ph + gap);

if (arrangement === "auto" && layout === "Tim 3" && i === 2) {
  x = (canvas.width - pw) / 2;
}

        // Cắt giữa ảnh để vừa ô, không kéo méo hình.
        const scale = Math.max(
          pw / img.naturalWidth,
          ph / img.naturalHeight
        );

        const sw = pw / scale;
        const sh = ph / scale;

        ctx.drawImage(
          img,
          (img.naturalWidth - sw) / 2,
          (img.naturalHeight - sh) / 2,
          sw,
          sh,
          x,
          y,
          pw,
          ph
        );
      });

      // Trang trí hai cạnh và khoảng cách giữa các hàng.
      for (let row = 0; row < rows; row++) {
        for (let j = 0; j < 3; j++) {
          const y =
            pad + row * (ph + gap) + ph * (.12 + j * .36);

          sticker(
            ctx, theme, pad / 2, y, 11, row * 6 + j
          );

          sticker(
            ctx,
            theme,
            canvas.width - pad / 2,
            y,
            11,
            row * 6 + j + 2
          );
        }

        if (row < rows - 1) {
          sticker(
            ctx,
            theme,
            canvas.width / 2,
            pad + row * (ph + gap) + ph + gap / 2,
            10,
            row + 3
          );
        }
      }

      for (let i = 0; i < 3; i++) {
        sticker(
          ctx,
          theme,
          canvas.width * (.15 + i * .35),
          pad / 2,
          11,
          i
        );
      }

      ctx.fillStyle = "#7b5164";
      ctx.textAlign = "center";
      ctx.font = "600 24px sans-serif";

      ctx.fillText(
        "PHOTOBOOTH ♡",
        canvas.width / 2,
        canvas.height - 68
      );

      ctx.font = "18px sans-serif";
      ctx.fillText(
        new Date().toLocaleDateString("vi-VN"),
        canvas.width / 2,
        canvas.height - 36
      );

      hint.textContent =
        `${layout} · ${photos.length} ảnh · Khung ${theme[0]}`;

      ready = true;
      save.disabled = false;

      if (wasHidden) {
        panel.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }
    } catch (err) {
      if (token === revision) {
        hint.textContent = "Chưa ghép được ảnh: " + err.message;
      }
    }
  }

  function schedule() {
    ready = false;
    save.disabled = true;

    if (queued) return;
    queued = true;

    requestAnimationFrame(() => {
      queued = false;
      render();
    });
  }

  new MutationObserver(schedule).observe(source, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-layout"]
  });

  new MutationObserver(schedule).observe(start, {
    attributes: true,
    attributeFilter: ["disabled"]
  });

  save.addEventListener("click", () => {
    if (!ready) return;
  if (window.__pbMainRunning) {
      hint.textContent = "⏳ Đang load lại trang để tiếp tục phông bạt, hãy ấn lại sau 5s ";
      return;
    }

    save.disabled = true;

    canvas.toBlob(blob => {
      if (!blob) {
        hint.textContent = "Không xuất được ảnh. Hãy thử lại.";
        save.disabled = false;
        return;
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `photobooth-${Date.now()}.png`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 60000);

      // Hiện thông báo + đếm ngược rồi reload trang
      hint.textContent = "✅ Đã lưu ảnh! Đang tải lại trang để chụp tiếp...";

      let countdown = 2;
      const btnText = save.textContent;
      save.textContent = `🔄 Tải lại sau ${countdown}s...`;

      const iv = setInterval(() => {
        countdown--;
        if (countdown > 0) {
          save.textContent = `🔄 Tải lại sau ${countdown}s...`;
        } else {
          clearInterval(iv);
          save.textContent = btnText;
          // Reload trang — dùng location.replace để không bị back về trang cũ
          window.location.reload();
        }
      }, 1000);
    }, "image/png");
  });

  schedule();
})();
