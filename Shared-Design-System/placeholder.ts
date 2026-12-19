import { BrandKey, brands } from "./brands";

export function makePlaceholderSvg(
  label: string,
  subtitle: string,
  bg: string,
  fg: string,
  width = 900,
  height = 1200,
  showBorder = true,
): string {
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const border = showBorder
    ? `<rect x="36" y="36" width="${width - 72}" height="${height - 72}" fill="none" stroke="${fg}" stroke-opacity="0.18" stroke-width="2"/>`
    : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" fill="${bg}"/>
  ${border}
  ${label ? `<text x="50%" y="46%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="Georgia, serif" font-size="${Math.round(width * 0.052)}" letter-spacing="4">${esc(label)}</text>` : ""}
  ${subtitle ? `<text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" fill-opacity="0.72" font-family="system-ui, sans-serif" font-size="${Math.round(width * 0.022)}" letter-spacing="3">${esc(subtitle)}</text>` : ""}
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Clean solid/gradient hero backing without duplicate baked-in text */
export function brandHeroPlaceholder(brand: BrandKey): string {
  const bg = brand === "iyal" ? "#3B2418" : "#72253C";
  const fg = brand === "iyal" ? "#50392B" : "#4A1426";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500" viewBox="0 0 1200 1500">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="${fg}"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function productPlaceholder(
  brand: BrandKey,
  title: string,
  variantLabel = "3:4 STUDIO SHOT",
): string {
  return makePlaceholderSvg(
    brands[brand].name,
    `${title.toUpperCase()} · ${variantLabel}`,
    brand === "iyal" ? "#F1ECE4" : "#F3EBF0",
    brand === "iyal" ? "#3B2418" : "#72253C",
    900,
    1200,
    true,
  );
}

export function campaignPlaceholder(title: string, subtitle: string): string {
  return makePlaceholderSvg(title, subtitle, "#252525", "#F8F6F1", 1600, 900, false);
}
