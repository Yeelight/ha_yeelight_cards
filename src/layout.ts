import type { CardKind, YeelightCardConfig } from "./types";

const HA_UI_COLORS: Record<string, string> = {
  primary: "var(--primary-color)",
  accent: "var(--accent-color, var(--primary-color))",
  disabled: "var(--disabled-color, #9e9e9e)",
  red: "var(--red-color, #f44336)",
  pink: "var(--pink-color, #e91e63)",
  purple: "var(--purple-color, #9c27b0)",
  "deep-purple": "var(--deep-purple-color, #673ab7)",
  indigo: "var(--indigo-color, #3f51b5)",
  blue: "var(--blue-color, #2196f3)",
  "light-blue": "var(--light-blue-color, #03a9f4)",
  cyan: "var(--cyan-color, #00bcd4)",
  teal: "var(--teal-color, #009688)",
  green: "var(--green-color, #4caf50)",
  "light-green": "var(--light-green-color, #8bc34a)",
  lime: "var(--lime-color, #cddc39)",
  yellow: "var(--yellow-color, #fbc02d)",
  amber: "var(--amber-color, #d98200)",
  orange: "var(--orange-color, #ff9800)",
  "deep-orange": "var(--deep-orange-color, #ff5722)",
  brown: "var(--brown-color, #795548)",
  "light-grey": "var(--light-grey-color, #bdbdbd)",
  grey: "var(--grey-color, #757575)",
  "dark-grey": "var(--dark-grey-color, #424242)",
  "blue-grey": "var(--blue-grey-color, #607d8b)",
  black: "var(--black-color, #000000)",
  white: "var(--white-color, #ffffff)"
};

export function gridOptions(_kind: CardKind, config: YeelightCardConfig | undefined): Record<string, number | "auto"> {
  const fallback: Record<string, number | "auto"> = { columns: 6, rows: "auto", min_columns: 3, min_rows: 2 };
  return { ...fallback, ...sanitizedGridOptions(config?.grid_options) };
}

export function iconStyle(config: YeelightCardConfig): string {
  const height = cssLength(config.icon_height);
  return height ? `width:${height};height:${height}` : "";
}

export function resolveAccentColor(value: string | undefined): string | undefined {
  if (!value) {
    return undefined;
  }
  const trimmed = value.trim();
  if (!trimmed || trimmed === "state") {
    return undefined;
  }
  const named = HA_UI_COLORS[trimmed.toLowerCase()];
  if (named) {
    return named;
  }
  if (/^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(trimmed)) {
    return trimmed;
  }
  if (/^(?:rgb|rgba|hsl|hsla)\([\d\s.,%/+-]+\)$/i.test(trimmed)) {
    return trimmed;
  }
  return undefined;
}

function sanitizedGridOptions(options: Record<string, unknown> | undefined): Record<string, number | "auto"> {
  if (!options) {
    return {};
  }
  const result: Record<string, number | "auto"> = {};
  for (const [key, value] of Object.entries(options)) {
    if (typeof value === "number" && Number.isFinite(value) && value > 0) {
      result[key] = value;
    } else if (key === "rows" && value === "auto") {
      result[key] = "auto";
    }
  }
  return result;
}

function cssLength(value: string | undefined): string {
  if (!value) {
    return "";
  }
  return /^\d+(\.\d+)?$/.test(value) ? `${value}px` : /^[\w\s.%(),#-]+$/.test(value) ? value : "";
}
