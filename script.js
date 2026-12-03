const departments = [
  "General Cons...",
  "Nephrology",
  "Surgical",
  "Orthopedics",
  "Physician",
  "Ophthalmology",
  "Psychiatry",
  "Gynecology",
  "Cardiology",
  "Dermatology",
  "Pediatrics",
  "ENT",
  "Scan",
  "Echocardiography",
  "Dental Cons",
  "Dental Proc",
  "RH Centre"
];

const fullNames = [
  "General Consultation",
  "Nephrology",
  "Surgical",
  "Orthopedics",
  "Physician",
  "Ophthalmology",
  "Psychiatry",
  "Gynecology",
  "Cardiology",
  "Dermatology",
  "Pediatrics",
  "ENT",
  "Scan",
  "Echocardiography",
  "Dental Consultation",
  "Dental Procedure",
  "RH Centre"
];

const state = {
  morning: departments.map(() => ({ checked: true, value: "00" })),
  evening: departments.map(() => ({ checked: true, value: "00" }))
};

const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const themePopover = document.getElementById("themePopover");
const currentThemeLabel = document.getElementById("currentTheme");
const applySavedColorsButton = document.getElementById("applySavedColors");
const colorInputs = {
  background: document.getElementById("backgroundColor"),
  surface: document.getElementById("surfaceColor"),
  accent: document.getElementById("accentColor")
};
const presetNames = {
  system: "System",
  dark: "Dark",
  light: "Light",
  ocean: "Ocean",
  forest: "Forest",
  brown: "Dark Brown",
  custom: "Custom"
};
const presetColors = {
  system: { background: "#151f31", surface: "#1d2a3d", accent: "#69cdc1" },
  dark: { background: "#151f31", surface: "#1d2a3d", accent: "#69cdc1" },
  light: { background: "#f3f6fa", surface: "#ffffff", accent: "#278f82" },
  ocean: { background: "#10232e", surface: "#142d3a", accent: "#63d4ce" },
  forest: { background: "#1c2924", surface: "#23332b", accent: "#a1d09d" },
  brown: { background: "#211a17", surface: "#332720", accent: "#d3a374" }
};
const storedTheme = localStorage.getItem("consultation-report-theme");
const storedCustomColors = readCustomColors();
const availableThemes = Object.keys(presetNames);
let activeTheme = availableThemes.includes(storedTheme) ? storedTheme : "system";
applySavedColorsButton.disabled = !storedCustomColors;

function readCustomColors() {
  try {
    const saved = JSON.parse(localStorage.getItem("consultation-report-custom-colors") || "{}");
    const validColor = value => typeof value === "string" && /^#[\da-f]{6}$/i.test(value);
    if (validColor(saved.background) && validColor(saved.surface) && validColor(saved.accent)) {
      return saved;
    }
  } catch {
    return null;
  }
  return null;
}

function hexToRgb(hex) {
  const value = hex.slice(1);
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16)
  };
}

function toHex({ r, g, b }) {
  return `#${[r, g, b].map(value => Math.round(value).toString(16).padStart(2, "0")).join("")}`;
}

function blendColors(first, second, amount) {
  const a = hexToRgb(first);
  const b = hexToRgb(second);
  return toHex({
    r: a.r + (b.r - a.r) * amount,
    g: a.g + (b.g - a.g) * amount,
    b: a.b + (b.b - a.b) * amount
  });
}

function colorLuminance(hex) {
  const rgb = hexToRgb(hex);
  const channels = [rgb.r, rgb.g, rgb.b].map(value => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrastColor(hex) {
  return colorLuminance(hex) > 0.179 ? "#1d2b3a" : "#f1f5f9";
}

function updatePresetStates() {
  document.querySelectorAll(".theme-preset").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.preset === activeTheme));
  });
}

function updateThemeLabel() {
  currentThemeLabel.textContent = presetNames[activeTheme] || "System";
}

function setColorInputs(colors) {
  Object.entries(colorInputs).forEach(([key, input]) => {
    input.value = colors[key];
  });
}

function getPresetColors(theme) {
  if (theme === "system" && window.matchMedia("(prefers-color-scheme: light)").matches) {
    return presetColors.light;
  }
  return presetColors[theme];
}

const customProperties = [
  "--page-bg", "--page-gradient", "--page-glow", "--panel-bg", "--preview-panel", "--panel-border",
  "--text", "--muted", "--subtle-text", "--subtitle", "--accent", "--accent-strong", "--accent-text",
  "--eyebrow", "--field-bg", "--field-border", "--field-text", "--row-bg", "--row-hover", "--input-bg",
  "--input-text", "--preview-bg", "--preview-text", "--icon-bg", "--icon-evening-bg", "--icon-gold",
  "--icon-evening", "--check-off", "--check-mark", "--disabled-text", "--scrollbar", "--footer",
  "--control-muted", "--focus-glow", "--copy-hover"
];

function clearCustomProperties() {
  customProperties.forEach(property => root.style.removeProperty(property));
  root.style.removeProperty("color-scheme");
}

function applyCustomColors(colors) {
  const foreground = contrastColor(colors.surface);
  const pageForeground = contrastColor(colors.background);
  const accentForeground = contrastColor(colors.accent);
  const muted = blendColors(colors.surface, foreground, 0.62);
  const row = blendColors(colors.surface, colors.background, 0.24);
  const field = blendColors(colors.surface, colors.background, 0.34);
  const preview = blendColors(colors.surface, colors.background, 0.52);
  const accentHover = blendColors(colors.accent, accentForeground, 0.18);
  const accentRgb = hexToRgb(colors.accent);

  root.dataset.theme = "custom";
  root.style.colorScheme = colorLuminance(colors.surface) > 0.42 ? "light" : "dark";
  root.style.setProperty("--page-bg", colors.background);
  root.style.setProperty("--page-gradient", blendColors(colors.background, pageForeground, 0.07));
  root.style.setProperty("--page-glow", "transparent");
  root.style.setProperty("--panel-bg", colors.surface);
  root.style.setProperty("--preview-panel", colors.surface);
  root.style.setProperty("--panel-border", `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.22)`);
  root.style.setProperty("--text", foreground);
  root.style.setProperty("--muted", muted);
  root.style.setProperty("--subtle-text", blendColors(colors.surface, foreground, 0.48));
  root.style.setProperty("--subtitle", muted);
  root.style.setProperty("--accent", colors.accent);
  root.style.setProperty("--accent-strong", accentHover);
  root.style.setProperty("--accent-text", accentForeground);
  root.style.setProperty("--eyebrow", colors.accent);
  root.style.setProperty("--field-bg", field);
  root.style.setProperty("--field-border", `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.24)`);
  root.style.setProperty("--field-text", foreground);
  root.style.setProperty("--row-bg", row);
  root.style.setProperty("--row-hover", blendColors(row, colors.accent, 0.12));
  root.style.setProperty("--input-bg", field);
  root.style.setProperty("--input-text", muted);
  root.style.setProperty("--preview-bg", preview);
  root.style.setProperty("--preview-text", foreground);
  root.style.setProperty("--icon-bg", blendColors(colors.surface, colors.accent, 0.2));
  root.style.setProperty("--icon-evening-bg", row);
  root.style.setProperty("--icon-gold", colors.accent);
  root.style.setProperty("--icon-evening", muted);
  root.style.setProperty("--check-off", blendColors(colors.surface, foreground, 0.38));
  root.style.setProperty("--check-mark", accentForeground);
  root.style.setProperty("--disabled-text", muted);
  root.style.setProperty("--scrollbar", blendColors(colors.surface, foreground, 0.42));
  root.style.setProperty("--footer", muted);
  root.style.setProperty("--control-muted", muted);
  root.style.setProperty("--focus-glow", `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.45)`);
  root.style.setProperty("--copy-hover", blendColors(colors.accent, accentForeground, 0.28));
}

function saveTheme(theme) {
  activeTheme = theme;
  localStorage.setItem("consultation-report-theme", theme);
  updateThemeLabel();
  updatePresetStates();
}

function selectPreset(theme) {
  if (theme === "custom") {
    const colors = readCustomColors() || presetColors.dark;
    setColorInputs(colors);
    applyCustomColors(colors);
    localStorage.setItem("consultation-report-custom-colors", JSON.stringify(colors));
    applySavedColorsButton.disabled = false;
    saveTheme("custom");
    themePopover.hidden = true;
    themeToggle.setAttribute("aria-expanded", "false");
    return;
  }
  if (!presetColors[theme]) return;
  clearCustomProperties();
  root.dataset.theme = theme;
  setColorInputs(getPresetColors(theme));
  saveTheme(theme);
  themePopover.hidden = true;
  themeToggle.setAttribute("aria-expanded", "false");
}

function updateCustomTheme() {
  const colors = {
    background: colorInputs.background.value,
    surface: colorInputs.surface.value,
    accent: colorInputs.accent.value
  };
  applyCustomColors(colors);
  localStorage.setItem("consultation-report-custom-colors", JSON.stringify(colors));
  applySavedColorsButton.disabled = false;
  saveTheme("custom");
}

if (activeTheme === "custom" && storedCustomColors) {
  setColorInputs(storedCustomColors);
  applyCustomColors(storedCustomColors);
} else {
  if (!presetColors[activeTheme]) activeTheme = "system";
  root.dataset.theme = activeTheme;
  setColorInputs(getPresetColors(activeTheme));
}
updateThemeLabel();
updatePresetStates();

themeToggle.addEventListener("click", () => {
  themePopover.hidden = !themePopover.hidden;
  themeToggle.setAttribute("aria-expanded", String(!themePopover.hidden));
});

document.querySelectorAll(".theme-preset").forEach(button => {
  button.addEventListener("click", () => selectPreset(button.dataset.preset));
});

Object.values(colorInputs).forEach(input => input.addEventListener("input", updateCustomTheme));

applySavedColorsButton.addEventListener("click", () => {
  const colors = readCustomColors();
  if (!colors) return;
  setColorInputs(colors);
  updateCustomTheme();
});

document.addEventListener("click", event => {
  if (!event.target.closest(".theme-field")) {
    themePopover.hidden = true;
    themeToggle.setAttribute("aria-expanded", "false");
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    themePopover.hidden = true;
    themeToggle.setAttribute("aria-expanded", "false");
  }
});

function normalizeValue(raw) {
  const cleaned = raw.trim();
  if (!cleaned) return "00";
  if (/^[0-9]+$/.test(cleaned)) {
    return cleaned.replace(/^0+(?=\d)/, "").padStart(2, "0");
  }
  if (/^[0-9]+\s*\+\s*[0-9]+(?:\s*\+\s*[0-9]+)*$/.test(cleaned)) {
    const sum = cleaned.split("+").reduce((total, part) => total + Number(part.trim()), 0);
    return String(sum).padStart(2, "0");
  }
  return cleaned;
}

function createShiftColumn(id, title, icon, shiftKey) {
  const column = document.createElement("div");
  column.className = "shift-column";

  column.innerHTML = `
    <header class="shift-header">
      <div class="shift-icon ${shiftKey === "evening" ? "evening-icon" : ""}">${icon}</div>
      <div class="shift-title">
        <h2>${title}</h2>
        <p>17/17 Till Report</p>
      </div>
      <button class="toggle-all" type="button" aria-label="Toggle all ${title}">
        <span>All</span><span class="mini-check">✓</span>
      </button>
    </header>
    <div class="department-list"></div>
  `;

  const list = column.querySelector(".department-list");

  departments.forEach((name, index) => {
    const row = document.createElement("div");
    row.className = "department-row";
    row.innerHTML = `
      <input class="dept-check" type="checkbox" checked aria-label="Include ${fullNames[index]}">
      <span class="dept-name">${name}</span>
      <input class="count-input" type="text" value="00" inputmode="text" aria-label="${fullNames[index]} count">
    `;

    const check = row.querySelector(".dept-check");
    const nameEl = row.querySelector(".dept-name");
    const count = row.querySelector(".count-input");

    count.addEventListener("focus", () => {
      if (count.value === "00") count.select();
    });

    check.addEventListener("change", () => {
      state[shiftKey][index].checked = check.checked;
      nameEl.classList.toggle("disabled", !check.checked);
      updatePreview();
    });

    count.addEventListener("input", () => {
      state[shiftKey][index].value = count.value;
      updatePreview();
    });

    count.addEventListener("blur", () => {
      const normalized = normalizeValue(count.value);
      count.value = normalized;
      state[shiftKey][index].value = normalized;
      updatePreview();
    });

    list.appendChild(row);
  });

  const toggleAll = column.querySelector(".toggle-all");
  const toggleCheck = toggleAll.querySelector(".mini-check");
  toggleAll.addEventListener("click", () => {
    const allChecked = state[shiftKey].every(item => item.checked);
    const next = !allChecked;
    state[shiftKey].forEach((item, index) => {
      item.checked = next;
      const row = list.children[index];
      row.querySelector(".dept-check").checked = next;
      row.querySelector(".dept-name").classList.toggle("disabled", !next);
    });
    toggleCheck.classList.toggle("off", !next);
    toggleCheck.textContent = next ? "✓" : "";
    updatePreview();
  });

  document.getElementById(id).replaceWith(column);
}

function formatDate(dateValue) {
  if (!dateValue) return "";
  const [year, month, day] = dateValue.split("-").map(Number);
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${String(day).padStart(2, "0")}/${monthNames[month - 1]}/${year}`;
}

function formatPreviewDate(dateValue) {
  if (!dateValue) return "";
  const [year, month, day] = dateValue.split("-").map(Number);
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${String(day).padStart(2, "0")}/${monthNames[month - 1]}/${year}`;
}

function updatePreview() {
  const dateValue = document.getElementById("reportDate").value;
  document.getElementById("previewDate").textContent = formatPreviewDate(dateValue);

  let report = `*Daily Consultation Details*\n*Date: ${formatDate(dateValue)}*\n\n`;

  report += "*MORNING SHIFT*\n";
  departments.forEach((_, index) => {
    if (state.morning[index].checked) {
      report += `${fullNames[index]}: ${normalizeValue(state.morning[index].value)}\n`;
    }
  });

  report += "\n*EVENING SHIFT*\n";
  departments.forEach((_, index) => {
    if (state.evening[index].checked) {
      report += `${fullNames[index]}: ${normalizeValue(state.evening[index].value)}\n`;
    }
  });

  document.getElementById("previewText").textContent = report;
  document.getElementById("previewText").dataset.report = report;
}

createShiftColumn("morningColumn", "Morning Shift", "☀", "morning");
createShiftColumn("eveningColumn", "Evening Shift", "◷", "evening");

const reportDateInput = document.getElementById("reportDate");
const today = new Date();
reportDateInput.value = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0")
].join("-");
reportDateInput.addEventListener("change", updatePreview);

document.getElementById("copyButton").addEventListener("click", async () => {
  const report = document.getElementById("previewText").dataset.report || "";
  try {
    await navigator.clipboard.writeText(report);
    document.getElementById("copyLabel").textContent = "Copied!";
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = report;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
    document.getElementById("copyLabel").textContent = "Copied!";
  }
  setTimeout(() => {
    document.getElementById("copyLabel").textContent = "Copy report";
  }, 1400);
});

document.getElementById("clearButton").addEventListener("click", () => {
  for (const shift of Object.values(state)) {
    shift.forEach(item => {
      item.value = "00";
    });
  }
  document.querySelectorAll(".count-input").forEach(input => {
    input.value = "00";
  });
  updatePreview();
});

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(error => {
      console.error("Offline app support could not be enabled.", error);
    });
  });
}

let deferredInstallPrompt = null;
const installButton = document.getElementById("installButton");
const installDialog = document.getElementById("installDialog");
const installInstructions = document.getElementById("installInstructions");

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installButton.textContent = "Install";
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  installButton.textContent = "Installed";
});

function showInstallInstructions(message) {
  installInstructions.textContent = message;
  installDialog.showModal();
}

installButton.addEventListener("click", async () => {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const result = await deferredInstallPrompt.userChoice;
    if (result.outcome === "accepted") installButton.textContent = "Installed";
    deferredInstallPrompt = null;
    return;
  }

  const isAppleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isAppleMobile && !window.navigator.standalone) {
    showInstallInstructions("In Safari, tap Share, then choose “Add to Home Screen” and confirm.");
  } else if (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone) {
    showInstallInstructions("This app is already installed on this device.");
  } else {
    showInstallInstructions("Open this app from its HTTPS website in Chrome or Edge, then use the browser menu and choose “Install app” or “Add to Home Screen”.");
  }
});

document.getElementById("installDialogOk").addEventListener("click", () => {
  installDialog.close();
});

updatePreview();
