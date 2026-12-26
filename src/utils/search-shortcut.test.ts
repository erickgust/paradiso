import { describe, expect, it } from "vitest";
import { isSearchShortcut } from "@/utils/search-shortcut";

const base = {
  key: "k",
  ctrlKey: true,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  defaultPrevented: false,
};

describe("isSearchShortcut", () => {
  it("accepts Ctrl+K", () => {
    expect(isSearchShortcut(base)).toBe(true);
  });

  it("accepts ⌘+K", () => {
    expect(isSearchShortcut({ ...base, ctrlKey: false, metaKey: true })).toBe(true);
  });

  it("accepts the K that caps lock types", () => {
    expect(isSearchShortcut({ ...base, key: "K" })).toBe(true);
  });

  it.each(["k", "/"])("ignores a plain %s, which speech input can type by accident", (key) => {
    expect(isSearchShortcut({ ...base, key, ctrlKey: false })).toBe(false);
  });

  it.each(["altKey", "shiftKey"])("ignores the shortcut with %s", (modifier) => {
    expect(isSearchShortcut({ ...base, [modifier]: true })).toBe(false);
  });

  it("ignores other keys with Ctrl", () => {
    expect(isSearchShortcut({ ...base, key: "j" })).toBe(false);
  });

  it("ignores an event already prevented", () => {
    expect(isSearchShortcut({ ...base, defaultPrevented: true })).toBe(false);
  });
});
