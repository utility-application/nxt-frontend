export const themeColor = {
  light: "#800020",
  dark: "#140b0d",
} as const;

export type Theme = keyof typeof themeColor;
