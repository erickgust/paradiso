import { afterEach, describe, expect, it, vi } from "vitest";
import { scrollByPage } from "./scroll-by-page";

function stubReducedMotion(matches: boolean) {
  vi.stubGlobal("window", { matchMedia: () => ({ matches }) });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("scrollByPage", () => {
  it("scrolls most of the visible width, smoothly, in the given direction", () => {
    stubReducedMotion(false);
    const scroller = { clientWidth: 500, scrollBy: vi.fn() };

    scrollByPage(scroller, 1);
    scrollByPage(scroller, -1);

    expect(scroller.scrollBy).toHaveBeenNthCalledWith(1, { left: 400, behavior: "smooth" });
    expect(scroller.scrollBy).toHaveBeenNthCalledWith(2, { left: -400, behavior: "smooth" });
  });

  it("jumps without animation when the user asks for reduced motion", () => {
    stubReducedMotion(true);
    const scroller = { clientWidth: 500, scrollBy: vi.fn() };

    scrollByPage(scroller, 1);

    expect(scroller.scrollBy).toHaveBeenCalledWith({ left: 400, behavior: "auto" });
  });

  it("does nothing before the element exists", () => {
    stubReducedMotion(false);

    expect(() => scrollByPage(null, 1)).not.toThrow();
  });
});
