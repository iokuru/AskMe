import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((val) => {
    const s = val / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hex1: string, hex2: string): number {
  const l1 = relativeLuminance(hexToRgb(hex1));
  const l2 = relativeLuminance(hexToRgb(hex2));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe("WCAG AAA contrast verification (light and dark themes)", () => {
  const cssPath = path.resolve(__dirname, "../styles/tokens.css");
  const css = fs.readFileSync(cssPath, "utf-8");

  const splitMarker = '[data-theme="dark"]';
  const splitIdx = css.indexOf(splitMarker);
  const lightBlock = splitIdx >= 0 ? css.slice(0, splitIdx) : css;
  const darkBlock = splitIdx >= 0 ? css.slice(splitIdx) : css;

  function getToken(block: string, name: string): string {
    const regex = new RegExp(`${name}:\\s*(#[a-fA-F0-9]{6})`);
    const match = block.match(regex);
    if (!match) throw new Error(`Token ${name} not found in block`);
    return match[1];
  }

  it("light mode text tokens meet WCAG AAA 7:1 against page and card", () => {
    const bgPage = getToken(lightBlock, "--bg-page");
    const bgCard = getToken(lightBlock, "--bg-card");
    const textMain = getToken(lightBlock, "--text-main");
    const textMuted = getToken(lightBlock, "--text-muted");
    const textSubtle = getToken(lightBlock, "--text-subtle");

    expect(contrastRatio(textMain, bgPage)).toBeGreaterThanOrEqual(7.0);
    expect(contrastRatio(textMain, bgCard)).toBeGreaterThanOrEqual(7.0);
    expect(contrastRatio(textMuted, bgPage)).toBeGreaterThanOrEqual(7.0);
    expect(contrastRatio(textMuted, bgCard)).toBeGreaterThanOrEqual(7.0);
    expect(contrastRatio(textSubtle, bgPage)).toBeGreaterThanOrEqual(7.0);
    expect(contrastRatio(textSubtle, bgCard)).toBeGreaterThanOrEqual(7.0);
  });

  it("dark mode text tokens meet WCAG AAA 7:1 against page and card", () => {
    const bgPage = getToken(darkBlock, "--bg-page");
    const bgCard = getToken(darkBlock, "--bg-card");
    const textMain = getToken(darkBlock, "--text-main");
    const textMuted = getToken(darkBlock, "--text-muted");
    const textSubtle = getToken(darkBlock, "--text-subtle");

    expect(contrastRatio(textMain, bgPage)).toBeGreaterThanOrEqual(7.0);
    expect(contrastRatio(textMain, bgCard)).toBeGreaterThanOrEqual(7.0);
    expect(contrastRatio(textMuted, bgPage)).toBeGreaterThanOrEqual(7.0);
    expect(contrastRatio(textMuted, bgCard)).toBeGreaterThanOrEqual(7.0);
    expect(contrastRatio(textSubtle, bgPage)).toBeGreaterThanOrEqual(7.0);
    expect(contrastRatio(textSubtle, bgCard)).toBeGreaterThanOrEqual(7.0);
  });

  it("light status chips meet WCAG AAA 7:1", () => {
    expect(contrastRatio(getToken(lightBlock, "--color-danger"), getToken(lightBlock, "--color-danger-subtle"))).toBeGreaterThanOrEqual(7.0);
    expect(contrastRatio(getToken(lightBlock, "--color-accent"), getToken(lightBlock, "--color-accent-subtle"))).toBeGreaterThanOrEqual(7.0);
    expect(contrastRatio(getToken(lightBlock, "--color-safe"), getToken(lightBlock, "--color-safe-subtle"))).toBeGreaterThanOrEqual(7.0);
  });

  it("primary and emergency action buttons meet WCAG AA 4.5:1+ in both themes", () => {
    for (const block of [lightBlock, darkBlock]) {
      expect(contrastRatio(getToken(block, "--button-on-primary"), getToken(block, "--color-primary"))).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(getToken(block, "--danger-btn-ink"), getToken(block, "--danger-btn-bg"))).toBeGreaterThanOrEqual(4.5);
    }
  });
});
