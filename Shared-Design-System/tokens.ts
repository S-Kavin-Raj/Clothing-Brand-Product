export const colors = {
  ink: "#111111",
  charcoal: "#252525",
  white: "#FFFFFF",
  cream: "#F8F6F1",
  beige: "#D8C7AE",
  line: "#DEDBD6",
  muted: "#625D57",
  iyalPrimary: "#3B2418",
  iyalEarth: "#50392B",
  bloomsPrimary: "#72253C",
  bloomsDeep: "#4A1426",
  success: "#2E6A47",
  warning: "#8F5A12",
  error: "#91372A",
} as const;

export const fonts = {
  serif: '"Playfair Display", Georgia, serif',
  sans: '"Inter", system-ui, -apple-system, sans-serif',
} as const;

export const spacing = [4, 8, 12, 16, 24, 32, 48, 64, 96] as const;

export const radii = {
  sm: 4,
  md: 6,
  lg: 8,
  pill: 9999,
} as const;

export const breakpoints = {
  desktop: 1440,
  laptop: 1366,
  tablet: 768,
  mobile: 390,
  smallMobile: 360,
} as const;
