import { describe, expect, it } from "vitest";
import { isSearchShortcut } from "@/utils/search-shortcut";

const base = {
  key: "/",
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  defaultPrevented: false,
  target: { tagName: "BODY", isContentEditable: false },
};

describe("isSearchShortcut", () => {
  it("accepts a plain slash outside fields", () => {
    expect(isSearchShortcut(base)).toBe(true);
  });

  it("accepts a slash without a target", () => {
    expect(isSearchShortcut({ ...base, target: null })).toBe(true);
  });

  it.each(["INPUT", "TEXTAREA", "SELECT"])("ignores a slash typed in %s", (tagName) => {
    expect(isSearchShortcut({ ...base, target: { tagName, isContentEditable: false } })).toBe(
      false,
    );
  });

  it("ignores a slash typed in a contenteditable element", () => {
    expect(isSearchShortcut({ ...base, target: { tagName: "DIV", isContentEditable: true } })).toBe(
      false,
    );
  });

  it.each(["ctrlKey", "metaKey", "altKey"])("ignores a slash with %s", (modifier) => {
    expect(isSearchShortcut({ ...base, [modifier]: true })).toBe(false);
  });

  it("ignores an event already prevented", () => {
    expect(isSearchShortcut({ ...base, defaultPrevented: true })).toBe(false);
  });

  it.each(["?", "k"])("ignores the %s key", (key) => {
    expect(isSearchShortcut({ ...base, key })).toBe(false);
  });
});
