// Theme catalogue. Colours live in index.css; this is the list the picker
// shows, plus the status-bar colour for each.
export const THEME_LIST = [
  { id: "auto", label: "Auto", note: "Follows your phone", bar: null },
  { id: "night", label: "Night", note: "High contrast dark", bar: "#0B0B0F", dots: ["#C9F94E", "#FF6B3D", "#58A6FF", "#FFC34D"] },
  { id: "day", label: "Day", note: "Bright and clean", bar: "#F6F4EE", dots: ["#A8DE1E", "#F2542D", "#2B7FE0", "#F0A91B"] },
  { id: "paper", label: "Paper", note: "Notebook cream + ink", bar: "#F3EBDD", dots: ["#2E4A7D", "#E8734A", "#5B8FD6", "#E0A63A"] },
  { id: "tide", label: "Tide", note: "Deep navy, calm", bar: "#0A1424", dots: ["#4FD1C5", "#FF8A65", "#8AB4FF", "#F6C760"] },
  { id: "ember", label: "Ember", note: "Warm dark, low glare", bar: "#17110E", dots: ["#FF9F43", "#FF6B6B", "#7FB7FF", "#E9D36A"] },
  { id: "bloom", label: "Bloom", note: "Soft blush light", bar: "#FBF1F2", dots: ["#C2185B", "#F08A4B", "#5B9BEA", "#E8B23A"] },
];

export const THEME_IDS = THEME_LIST.map((t) => t.id);

export function isThemeId(id) {
  return THEME_IDS.includes(id);
}

// "auto" resolves to night or day from the OS preference.
export function resolveTheme(id, prefersDark) {
  if (id === "auto") return prefersDark ? "night" : "day";
  return isThemeId(id) ? id : "night";
}

export function barColor(resolved) {
  return THEME_LIST.find((t) => t.id === resolved)?.bar ?? "#0B0B0F";
}

// WCAG relative luminance contrast.
function lum(hex) {
  const n = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(n.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
