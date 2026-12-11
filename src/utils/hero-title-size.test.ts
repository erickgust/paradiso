import { describe, expect, it } from "vitest";
import { heroTitleSize } from "./hero-title-size";

describe("heroTitleSize", () => {
  it.each([
    ["Undertow", { base: 72, md: 120 }],
    ["a".repeat(12), { base: 72, md: 120 }],
    ["a".repeat(13), { base: 56, md: 96 }],
    ["a".repeat(24), { base: 56, md: 96 }],
    ["a".repeat(25), { base: 44, md: 72 }],
    ["a".repeat(40), { base: 44, md: 72 }],
    ["a".repeat(41), { base: 36, md: 56 }],
  ])("sizes %j", (title, size) => {
    expect(heroTitleSize(title)).toEqual(size);
  });

  it("counts graphemes, not UTF-16 units", () => {
    expect(heroTitleSize("Ação 🎬🎬🎬🎬🎬🎬🎬")).toEqual({ base: 72, md: 120 });
  });
});
