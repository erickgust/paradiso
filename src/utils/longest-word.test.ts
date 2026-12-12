import { describe, expect, it } from "vitest";
import { longestWordLength, titleLength } from "./longest-word";

describe("longestWordLength", () => {
  it("counts the letters of the longest word", () => {
    expect(longestWordLength("O Senhor dos Anéis: A Sociedade do Anel")).toBe(9);
  });

  it("counts an accented letter or emoji once", () => {
    expect(longestWordLength("Amélie")).toBe(6);
    expect(longestWordLength("👨‍👩‍👧 x")).toBe(1);
  });

  it("is at least one for an empty title", () => {
    expect(longestWordLength("")).toBe(1);
  });
});

describe("titleLength", () => {
  it("counts graphemes of the trimmed title", () => {
    expect(titleLength(" Amélie 👨‍👩‍👧 ")).toBe(8);
  });

  it("is at least one for an empty title", () => {
    expect(titleLength("")).toBe(1);
  });
});
