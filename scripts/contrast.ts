import { TokenResolver } from './token-resolver.ts';
import { formatColor } from './token-format.ts';
import { createTokenContext } from './token-context.ts';
import type { CompleteTokenDocuments, TokenData, TokenDocuments } from './token-types.ts';

const APPROVED_PAIRS = [
  { foreground: 'text-primary', background: 'background', minimum: 4.5 },
  { foreground: 'text-primary', background: 'surface', minimum: 4.5 },
  { foreground: 'text-secondary', background: 'background', minimum: 4.5 },
  { foreground: 'text-secondary', background: 'surface', minimum: 4.5 },
  { foreground: 'on-accent', background: 'accent', minimum: 4.5 },
  { foreground: 'on-accent', background: 'button-primary-hover', minimum: 4.5 },
  { foreground: 'accent-text', background: 'background', minimum: 4.5 },
  { foreground: 'accent-text', background: 'surface', minimum: 4.5 },
  { foreground: 'accent', background: 'background', minimum: 3 },
  { foreground: 'accent', background: 'surface', minimum: 3 },
  { foreground: 'button-primary-hover', background: 'background', minimum: 3 },
  { foreground: 'button-primary-hover', background: 'surface', minimum: 3 },
  { foreground: 'danger', background: 'background', minimum: 4.5 },
  { foreground: 'danger', background: 'surface', minimum: 4.5 },
  { foreground: 'success', background: 'success-background', minimum: 4.5 },
  { foreground: 'focus-ring', background: 'background', minimum: 3 },
  { foreground: 'focus-ring', background: 'surface', minimum: 3 },
  { foreground: 'border-strong', background: 'background', minimum: 3 },
  { foreground: 'border-strong', background: 'surface', minimum: 3 },
];
const CONTRAST_COLOR_ROLES = new Set(APPROVED_PAIRS.flatMap(({ foreground, background }) => [foreground, background]));

// WCAG 2.2 relative luminance for opaque sRGB: https://www.w3.org/TR/WCAG22/#dfn-relative-luminance
function linearSrgb(channel: number): number {
  const srgb = channel / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(color: string): number {
  if ((color.length !== 4 && color.length !== 7) || !/^#[0-9a-f]+$/i.test(color)) {
    throw new Error(`Expected an opaque sRGB hex color (#RGB or #RRGGBB), got ${JSON.stringify(color)}`);
  }

  const digits = color.slice(1);
  const rgb = Number.parseInt(color.length === 4 ? digits.replace(/[0-9a-f]/gi, (digit) => digit.repeat(2)) : digits, 16);
  return 0.2126 * linearSrgb(rgb >> 16)
    + 0.7152 * linearSrgb((rgb >> 8) & 0xff)
    + 0.0722 * linearSrgb(rgb & 0xff);
}

function contrastRatio(foreground: string, background: string): number {
  const first = relativeLuminance(foreground);
  const second = relativeLuminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function resolveThemeColors(theme: TokenData, documents: TokenDocuments = {}): Record<string, string> {
  const resolver = new TokenResolver(documents.primitives || {});
  const context = createTokenContext(documents, theme);
  const colors: Record<string, string> = {};

  for (const [name, rawToken] of Object.entries(theme.color || {})) {
    const token = rawToken as TokenData;
    if (!CONTRAST_COLOR_ROLES.has(name)) continue;
    if (!token || !Object.hasOwn(token, '$value')) continue;
    const value = resolver.resolveValue(token.$value, context);
    if (typeof value !== 'string' && ((value as TokenData).alpha ?? 1) !== 1) {
      throw new Error(`${name}: theme colors used in contrast checks must be opaque`);
    }
    colors[name] = typeof value === 'string' ? value : formatColor(value);
  }

  return colors;
}

function validateThemeContrast(themes: Record<string, Record<string, string>>): string[] {
  const errors: string[] = [];
  for (const [themeName, colors] of Object.entries(themes)) {
    for (const pair of APPROVED_PAIRS) {
      const foreground = colors[pair.foreground];
      const background = colors[pair.background];
      if (!foreground || !background) {
        errors.push(`${themeName}: missing contrast color for ${pair.foreground} on ${pair.background}`);
        continue;
      }

      const ratio = contrastRatio(foreground, background);
      if (ratio < pair.minimum) {
        errors.push(
          `${themeName}: ${pair.foreground} on ${pair.background} is ${ratio.toFixed(2)}:1; requires ${pair.minimum}:1`
        );
      }
    }
  }
  return errors;
}

function validateThemeDocuments(documents: CompleteTokenDocuments): string[] {
  try {
    const themes = {
      light: resolveThemeColors(documents.lightTheme, documents),
      dark: resolveThemeColors(documents.darkTheme, documents)
    };
    return validateThemeContrast(themes);
  } catch (error) {
    return [`Contrast validation failed: ${error instanceof Error ? error.message : String(error)}`];
  }
}

export { contrastRatio, resolveThemeColors, validateThemeContrast, validateThemeDocuments };
