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

    .pb-control-title { text-align:left; color:#934965; font-size:13px; font-weight:700; margin:14px 0 8px; }
    #pbColors { display:flex; gap:10px; overflow-x:auto; padding:6px 3px 12px; align-items:center; }
    #pbColors button, .pb-custom-color { flex:0 0 30px; width:30px; height:30px; border-radius:50%; border:2px solid #e7d5de; cursor:pointer; padding:0; }
    #pbColors button[aria-pressed="true"] { outline:2px solid #f85199; outline-offset:3px; }
    .pb-custom-color { position:relative; overflow:hidden; background:conic-gradient(red,yellow,lime,aqua,blue,magenta,red); }
    #pbCustomColor { position:absolute; inset:0; width:100%; height:100%; opacity:0; cursor:pointer; }
    #pbColors button:focus-visible, #pbFrames button:focus-visible, .pb-custom-color:focus-within { outline:3px solid #a72968; outline-offset:3px; }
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
    <div class="pb-control-title">Màu khung</div>
    <div id="pbColors" role="group" aria-label="Chọn màu khung">
      <label class="pb-custom-color" title="Chọn màu tùy ý">
        <input id="pbCustomColor" type="color" value="#ffffff" aria-label="Màu khung tùy ý">
      </label>
    </div>
    <div class="pb-control-title">Sticker</div>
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
       Lưu ảnh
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
    ["Không", "plain", "", "#ffffff"],
    ["Đá quý", "gems", "💎", "#ffffff"],
    ["Bướm xanh", "butterfly", "🦋", "#ffffff"],
    ["Tim hồng", "emoji", "💗", "#ffffff"],
    ["Hoa nhỏ", "emoji", "🌸", "#ffffff"],
    ["Nơ xinh", "emoji", "🎀", "#ffffff"],
    ["Dơi", "bat", "", "#ffffff"],
    ["Tim ren", "lace", "", "#ffffff"],
    ["Bí hồng", "pink-pumpkin", "", "#ffffff"],
    ["Bí Halloween", "emoji", "🎃", "#ffffff"],
    ["Mạng nhện", "web", "", "#ffffff"],
    ["Mèo", "emoji", "🐱", "#ffffff"],
    ["Chân mèo", "emoji", "🐾", "#ffffff"],
    ["Thỏ", "emoji", "🐰", "#ffffff"],
    ["Gấu", "emoji", "🧸", "#ffffff"],
    ["Chó", "emoji", "🐶", "#ffffff"],
    ["Sao", "emoji", "⭐", "#ffffff"],
    ["Lấp lánh", "emoji", "✨", "#ffffff"],
    ["Trăng", "emoji", "🌙", "#ffffff"],
    ["Mặt trời", "emoji", "☀️", "#ffffff"],
    ["Cầu vồng", "emoji", "🌈", "#ffffff"],
    ["Mây", "emoji", "☁️", "#ffffff"],
    ["Hoa cúc", "emoji", "🌼", "#ffffff"],
    ["Hoa hồng", "emoji", "🌹", "#ffffff"],
    ["Tulip", "emoji", "🌷", "#ffffff"],
    ["Cỏ may mắn", "emoji", "🍀", "#ffffff"],
    ["Dâu", "emoji", "🍓", "#ffffff"],
    ["Anh đào", "emoji", "🍒", "#ffffff"],
    ["Đào", "emoji", "🍑", "#ffffff"],
    ["Kẹo", "emoji", "🍭", "#ffffff"],
    ["Bánh", "emoji", "🧁", "#ffffff"],
    ["Vương miện", "emoji", "👑", "#ffffff"],
    ["Âm nhạc", "emoji", "🎵", "#ffffff"],
    ["Bóng bay", "emoji", "🎈", "#ffffff"],
    ["Tiệc", "emoji", "🎉", "#ffffff"],
    ["Tuyết", "emoji", "❄️", "#ffffff"]
  ];
  const palette = [
    ["Trắng", "#ffffff"], ["Đen", "#111111"],
    ["Hồng nhạt", "#ffd1df"], ["Hồng phấn", "#f6b8ca"],
    ["Xanh nhạt", "#c9e0ff"], ["Tím pastel", "#b5a0ff"],
    ["Vàng nhạt", "#fff1a2"], ["Cam đào", "#ffd5bd"],
    ["Xanh lá đậm", "#006c37"], ["Đỏ", "#ed3b50"],
    ["Hồng", "#ff4f98"], ["Tím", "#8754cc"],
    ["Xanh dương", "#2677dc"], ["Xanh ngọc", "#47c7c7"],
    ["Bạc hà", "#b9edce"], ["Bơ", "#d9e8a4"],
    ["Vàng", "#ffd447"], ["Cam", "#ff9c4a"],
    ["Kem", "#fff9e7"], ["Be", "#e5cfb7"],
    ["Caramel", "#bf8b63"], ["Nâu", "#684632"],
    ["Xám", "#a3a3ad"], ["Xám nhạt", "#eeeeef"]
  ];
  let selectedColor = "#ffffff";
  let selected = 1;
  const colorPicker = document.getElementById("pbColors");
  const customColor = document.getElementById("pbCustomColor");
  function chooseColor(value) {
    selectedColor = value;
    customColor.value = value;
    colorPicker.querySelectorAll("button").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.color === value));
    });
    schedule();
  }
  palette.forEach(([name, color]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.title = name;
    button.setAttribute("aria-label", name);
    button.setAttribute("aria-pressed", String(color === selectedColor));
    button.dataset.color = color;
    button.style.background = color;
    button.addEventListener("click", () => chooseColor(color));
    colorPicker.appendChild(button);
  });
  customColor.addEventListener("input", () => chooseColor(customColor.value));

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
    } else if (theme[1] === "pink-pumpkin") {
      ctx.fillStyle = "#f4aac7"; ctx.strokeStyle = "#86516c"; ctx.lineWidth = Math.max(.6,size*.08);
      ctx.beginPath(); ctx.ellipse(0,0,size,size*.8,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0,0,size*.48,size*.8,0,0,Math.PI*2); ctx.stroke();
      ctx.fillStyle="#74485c";
      ctx.fillRect(-size*.11,-size,size*.22,size*.3);
      ctx.beginPath(); ctx.moveTo(-size*.55,-size*.25); ctx.lineTo(-size*.15,-size*.1); ctx.lineTo(-size*.45,size*.06); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(size*.55,-size*.25); ctx.lineTo(size*.15,-size*.1); ctx.lineTo(size*.45,size*.06); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(0,size*.12,size*.32,0,Math.PI); ctx.stroke();
    } else if (theme[1] === "bat") {
      ctx.fillStyle = "#273c32";
      ctx.beginPath();
      ctx.moveTo(-size * 1.5, -size * .6);
      ctx.quadraticCurveTo(-size * .5, -size * .1, -size * .28, -size * .4);
      ctx.lineTo(-size * .2, -size * .8);
      ctx.lineTo(0, -size * .5);
      ctx.lineTo(size * .2, -size * .8);
      ctx.lineTo(size * .28, -size * .4);
      ctx.quadraticCurveTo(size * .5, -size * .1, size * 1.5, -size * .6);
      ctx.lineTo(size, size * .6);
      ctx.quadraticCurveTo(size * .6, 0, size * .3, size * .8);
      ctx.lineTo(0, size * .5);
      ctx.lineTo(-size * .3, size * .8);
      ctx.quadraticCurveTo(-size * .6, 0, -size, size * .6);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffe36b";
      ctx.fillRect(-size * .14, -size * .25, size * .08, size * .1);
      ctx.fillRect(size * .06, -size * .25, size * .08, size * .1);
    } else if (theme[1] === "web") {
      ctx.strokeStyle = "#3f3941"; ctx.lineWidth = Math.max(.6, size * .05);
      for (let ray = 0; ray < 8; ray++) {
        const a = ray * Math.PI / 4;
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * size, Math.sin(a) * size); ctx.stroke();
      }
      for (let ring = 1; ring <= 3; ring++) {
        const r = size * ring / 3;
        ctx.beginPath();
        for (let ray = 0; ray <= 8; ray++) {
          const a = ray * Math.PI / 4;
          const x = Math.cos(a) * r, y = Math.sin(a) * r;
          if (!ray) ctx.moveTo(x,y); else ctx.lineTo(x,y);
        }
        ctx.stroke();
      }
    } else if (theme[1] === "lace") {
      ctx.fillStyle = "#26202a";
      ctx.beginPath(); ctx.moveTo(0,size * .9);
      ctx.bezierCurveTo(-size * 1.7,-size * .2,-size * .65,-size * 1.3,0,-size * .45);
      ctx.bezierCurveTo(size * .65,-size * 1.3,size * 1.7,-size * .2,0,size * .9);
      ctx.fill();
      ctx.fillStyle = "#f6e7f0";
      for (let j=0; j<12; j++) {
        const a=j*Math.PI*2/12;
        ctx.beginPath(); ctx.arc(Math.cos(a)*size*.48, Math.sin(a)*size*.4-size*.05,size*.07,0,Math.PI*2); ctx.fill();
      }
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

      ctx.fillStyle = selectedColor;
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

      const rgb = selectedColor.slice(1).match(/../g).map(v => parseInt(v, 16));
      const luminance = (rgb[0] * .299 + rgb[1] * .587 + rgb[2] * .114) / 255;
      ctx.fillStyle = luminance < .55 ? "#ffffff" : "#573846";
      ctx.textAlign = "center";
      ctx.font = "600 24px sans-serif";

      ctx.fillText(
        "PHOTOBOOTH Make in taphoachongoi.site ♡",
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
        `${layout} · ${photos.length} ảnh · Màu ${selectedColor} · Sticker ${theme[0]}`;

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
    revision++;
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
    attributeFilter: ["data-layout", "src"]
  });

  new MutationObserver(schedule).observe(start, {
    attributes: true,
    attributeFilter: ["disabled"]
  });

  save.addEventListener("click", () => {
    if (!ready) return;
    save.disabled = true;
    try {
      canvas.toBlob(blob => {
        if (!blob) {
          hint.textContent = "Không xuất được ảnh. Hãy thử lại.";
        } else {
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `photobooth-${Date.now()}.png`;
          document.body.appendChild(link);
          link.click(); link.remove();
          setTimeout(() => URL.revokeObjectURL(url), 60000);
          hint.textContent = "Đã tải ảnh. Bạn có thể đổi màu hoặc sticker để lưu bản khác.";
        }
        save.disabled = !ready;
      }, "image/png");
    } catch (error) {
      hint.textContent = "Không lưu được ảnh: " + error.message;
      save.disabled = !ready;
    }
  });

  schedule();
})();
