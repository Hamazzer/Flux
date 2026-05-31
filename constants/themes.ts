export type Palette = {
  text: string;
  tint: string;
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  input: string;
  critical: string;
  high: string;
  medium: string;
  low: string;
  info: string;
  success: string;
  warning: string;
  danger: string;
  surface1: string;
  surface2: string;
  surface3: string;
  cyan: string;
  cyanDim: string;
  cyanBorder: string;
};

export type ThemeId =
  | "cyberTeal"
  | "matrixGreen"
  | "bloodRed"
  | "neonPurple"
  | "amberTerminal"
  | "iceBlue"
  | "stealthLight";

export type ThemeMeta = {
  id: ThemeId;
  name: string;
  description: string;
  isLight: boolean;
  palette: Palette;
};

const riskColors = {
  critical: "#ef4444",
  high: "#f97316",
  medium: "#eab308",
  low: "#22c55e",
  info: "#64748b",
  success: "#22c55e",
  warning: "#eab308",
  danger: "#ef4444",
  destructive: "#ef4444",
  destructiveForeground: "#ffffff",
};

function darkPalette(opts: {
  background: string;
  card: string;
  surface2: string;
  surface3: string;
  border: string;
  primary: string;
  primaryGlowDim: string;
  primaryGlowBorder: string;
}): Palette {
  return {
    text: "#e2e8f0",
    tint: opts.primary,
    background: opts.background,
    foreground: "#e2e8f0",
    card: opts.card,
    cardForeground: "#e2e8f0",
    primary: opts.primary,
    primaryForeground: opts.background,
    secondary: opts.surface2,
    secondaryForeground: "#94a3b8",
    muted: opts.surface2,
    mutedForeground: "#64748b",
    accent: opts.surface3,
    accentForeground: "#e2e8f0",
    border: opts.border,
    input: opts.border,
    surface1: opts.card,
    surface2: opts.surface2,
    surface3: opts.surface3,
    cyan: opts.primary,
    cyanDim: opts.primaryGlowDim,
    cyanBorder: opts.primaryGlowBorder,
    ...riskColors,
  };
}

export const themes: Record<ThemeId, ThemeMeta> = {
  cyberTeal: {
    id: "cyberTeal",
    name: "Cyber Teal",
    description: "Classic terminal teal on deep space black",
    isLight: false,
    palette: darkPalette({
      background: "#070b11",
      card: "#0f1623",
      surface2: "#151f2e",
      surface3: "#1a2840",
      border: "#1e2d42",
      primary: "#00d4aa",
      primaryGlowDim: "rgba(0,212,170,0.15)",
      primaryGlowBorder: "rgba(0,212,170,0.3)",
    }),
  },
  matrixGreen: {
    id: "matrixGreen",
    name: "Matrix Green",
    description: "Phosphor green on pure black",
    isLight: false,
    palette: darkPalette({
      background: "#040805",
      card: "#0a120b",
      surface2: "#0f1d12",
      surface3: "#15291a",
      border: "#173420",
      primary: "#00ff66",
      primaryGlowDim: "rgba(0,255,102,0.13)",
      primaryGlowBorder: "rgba(0,255,102,0.28)",
    }),
  },
  bloodRed: {
    id: "bloodRed",
    name: "Red Team",
    description: "Aggressive crimson offensive aesthetic",
    isLight: false,
    palette: darkPalette({
      background: "#0c0606",
      card: "#160c0c",
      surface2: "#1f1010",
      surface3: "#2a1515",
      border: "#3a1d1d",
      primary: "#ff3b3b",
      primaryGlowDim: "rgba(255,59,59,0.14)",
      primaryGlowBorder: "rgba(255,59,59,0.3)",
    }),
  },
  neonPurple: {
    id: "neonPurple",
    name: "Neon Purple",
    description: "Cyberpunk violet with electric glow",
    isLight: false,
    palette: darkPalette({
      background: "#0a0712",
      card: "#130d1f",
      surface2: "#1b1230",
      surface3: "#241740",
      border: "#2e1f4a",
      primary: "#b14dff",
      primaryGlowDim: "rgba(177,77,255,0.15)",
      primaryGlowBorder: "rgba(177,77,255,0.32)",
    }),
  },
  amberTerminal: {
    id: "amberTerminal",
    name: "Amber Terminal",
    description: "Retro CRT amber monochrome",
    isLight: false,
    palette: darkPalette({
      background: "#0c0a04",
      card: "#16120a",
      surface2: "#1f1a0e",
      surface3: "#2a2313",
      border: "#3a3018",
      primary: "#ffb000",
      primaryGlowDim: "rgba(255,176,0,0.14)",
      primaryGlowBorder: "rgba(255,176,0,0.3)",
    }),
  },
  iceBlue: {
    id: "iceBlue",
    name: "Ice Blue",
    description: "Cool arctic blue interface",
    isLight: false,
    palette: darkPalette({
      background: "#060a12",
      card: "#0d1422",
      surface2: "#121d30",
      surface3: "#182640",
      border: "#1d2e4a",
      primary: "#38bdf8",
      primaryGlowDim: "rgba(56,189,248,0.14)",
      primaryGlowBorder: "rgba(56,189,248,0.3)",
    }),
  },
  stealthLight: {
    id: "stealthLight",
    name: "Stealth Light",
    description: "High-contrast light mode for daylight",
    isLight: true,
    palette: {
      text: "#0f172a",
      tint: "#0891b2",
      background: "#f1f5f9",
      foreground: "#0f172a",
      card: "#ffffff",
      cardForeground: "#0f172a",
      primary: "#0891b2",
      primaryForeground: "#ffffff",
      secondary: "#e2e8f0",
      secondaryForeground: "#475569",
      muted: "#e2e8f0",
      mutedForeground: "#64748b",
      accent: "#cbd5e1",
      accentForeground: "#0f172a",
      border: "#cbd5e1",
      input: "#cbd5e1",
      surface1: "#ffffff",
      surface2: "#e2e8f0",
      surface3: "#cbd5e1",
      cyan: "#0891b2",
      cyanDim: "rgba(8,145,178,0.12)",
      cyanBorder: "rgba(8,145,178,0.3)",
      ...riskColors,
    },
  },
};

export const themeOrder: ThemeId[] = [
  "cyberTeal",
  "matrixGreen",
  "bloodRed",
  "neonPurple",
  "amberTerminal",
  "iceBlue",
  "stealthLight",
];

export const defaultThemeId: ThemeId = "cyberTeal";
export const radius = 10;
