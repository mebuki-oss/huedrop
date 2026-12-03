const paletteContainer = document.getElementById("palette-container");
const generateBtn = document.getElementById("btn-generate");
const exportBtn = document.getElementById("btn-download");

const ICON_COPY = `
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
  </svg>
`;

const ICON_UNLOCKED = `
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
    <path d="M7 11V7a5 5 0 0 1 9.9-1"></path>
  </svg>
`;

const ICON_LOCKED = `
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
  </svg>
`;

const PALETTE_SIZE = 5;

function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s /= 100;
  l /= 100;

  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) =>
    l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));

  const toHex = (x) =>
    Math.round(x * 255)
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();

  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

function hexToHsl(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hexToRgbString(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgb(${r}, ${g}, ${b})`;
}

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildHarmoniousColors(baseHue = randomBetween(0, 359)) {
  const harmonies = ["analogous", "monochromatic", "split-complementary", "triadic"];
  const chosenHarmony = harmonies[Math.floor(Math.random() * harmonies.length)];

  const lightnessSteps = [
    randomBetween(88, 94),
    randomBetween(72, 80),
    randomBetween(52, 62),
    randomBetween(36, 46),
    randomBetween(18, 28),
  ];

  if (Math.random() > 0.5) lightnessSteps.reverse();

  const baseSat = randomBetween(55, 78);

  return lightnessSteps.map((lightness, index) => {
    let hue = baseHue;
    let sat = baseSat;

    if (chosenHarmony === "analogous") {
      hue = baseHue + (index - 2) * randomBetween(18, 24);
      sat = baseSat - Math.abs(index - 2) * 4;
    } else if (chosenHarmony === "monochromatic") {
      hue = baseHue;
      sat = Math.max(30, baseSat - index * 6);
    } else if (chosenHarmony === "split-complementary") {
      if (index === 3) hue = baseHue + 150;
      if (index === 4) hue = baseHue + 210;
    } else if (chosenHarmony === "triadic") {
      if (index === 2 || index === 3) hue = baseHue + 120;
      if (index === 4) hue = baseHue + 240;
      sat = Math.max(45, baseSat - 8);
    }

    return hslToHex(hue, sat, lightness);
  });
}

let palette = buildHarmoniousColors().map((hex) => ({
  hex,
  locked: false,
}));

function getContrastColor(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);

  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 128 ? "#111827" : "#FFFFFF";
}

function renderPalette() {
  paletteContainer.innerHTML = "";

  palette.forEach((colorObj, index) => {
    const textColor = getContrastColor(colorObj.hex);

    const card = document.createElement("section");
    card.className = "color-card";
    card.style.backgroundColor = colorObj.hex;
    card.style.color = textColor;

    card.innerHTML = `
      <div class="color-card__controls">
        <span class="copy-badge">Copied!</span>
        
        <button type="button" class="hex-btn" aria-label="Copy ${colorObj.hex}">
          <span class="hex-code">${colorObj.hex}</span>
          ${ICON_COPY}
        </button>

        <button type="button" class="lock-btn" aria-label="${colorObj.locked ? "Unlock color" : "Lock color"}">
          ${colorObj.locked ? ICON_LOCKED : ICON_UNLOCKED}
        </button>
      </div>
    `;

    const hexBtn = card.querySelector(".hex-btn");
    const copyBadge = card.querySelector(".copy-badge");

    hexBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(colorObj.hex);
        copyBadge.classList.add("is-visible");
        setTimeout(() => {
          copyBadge.classList.remove("is-visible");
        }, 1000);
      } catch (err) {
        console.error("Failed to copy color:", err);
      }
    });

    const lockBtn = card.querySelector(".lock-btn");
    lockBtn.addEventListener("click", () => {
      palette[index].locked = !palette[index].locked;
      renderPalette();
    });

    paletteContainer.appendChild(card);
  });
}

function generateNewPalette() {
  const lockedItem = palette.find((item) => item.locked);
  const anchorHue = lockedItem
    ? hexToHsl(lockedItem.hex).h
    : randomBetween(0, 359);

  const harmoniousHexes = buildHarmoniousColors(anchorHue);

  palette = palette.map((item, index) => {
    if (item.locked) return item;
    return { ...item, hex: harmoniousHexes[index] };
  });

  renderPalette();
}

function exportPaletteAsTxt() {
  const date = new Date().toISOString().split("T")[0];

  const hexSection = palette
    .map((item, i) => `Color ${i + 1}: ${item.hex}`)
    .join("\n");

  const rgbSection = palette
    .map((item, i) => `Color ${i + 1}: ${hexToRgbString(item.hex)}`)
    .join("\n");

  const cssSection = palette
    .map((item, i) => `  --color-${i + 1}: ${item.hex};`)
    .join("\n");

  const content = [
    "==================================================",
    "  HUEDROP — COLOR PALETTE",
    "   mebuki-oss/huedrop",
    `  Generated on: ${date}`,
    "==================================================",
    "",
    "1. HEX CODES",
    "--------------------------------------------------",
    hexSection,
    "",
    "2. RGB VALUES",
    "--------------------------------------------------",
    rgbSection,
    "",
    "3. CSS CUSTOM PROPERTIES (Copy & Paste)",
    "--------------------------------------------------",
    ":root {",
    cssSection,
    "}",
    "",
  ].join("\n");

  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `huedrop-palette-${date}.txt`;
  link.click();

  URL.revokeObjectURL(url);
}

generateBtn.addEventListener("click", generateNewPalette);
exportBtn.addEventListener("click", exportPaletteAsTxt);

document.addEventListener("keydown", (event) => {
  if (event.code === "Space" && document.activeElement.tagName !== "BUTTON") {
    event.preventDefault();
    generateNewPalette();
  }
});

renderPalette();