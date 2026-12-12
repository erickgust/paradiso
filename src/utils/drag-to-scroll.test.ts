import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { dragToScroll } from "./drag-to-scroll";

const cardWidth = 220;

class FakeScroller extends EventTarget {
  scrollLeft = 500;
  clientWidth = 1000;
  scrollWidth = cardWidth * 10;
  children = Array.from({ length: 10 }, (_, index) => ({
    getBoundingClientRect: () => ({ left: 40 + index * cardWidth - this.scrollLeft }),
  }));
  dataset: DOMStringMap = {};
  setPointerCapture = vi.fn();
}

class FakeWindow extends EventTarget {
  reduceMotion = false;
  frames = new Map<number, FrameRequestCallback>();
  nextFrame = 1;
  matchMedia = () => ({ matches: this.reduceMotion });
  getSelection = () => null;
  requestAnimationFrame = (callback: FrameRequestCallback) => {
    this.frames.set(this.nextFrame, callback);
    return this.nextFrame++;
  };
  cancelAnimationFrame = (id: number) => {
    this.frames.delete(id);
  };

  runFrames(from: number, until: number) {
    for (let time = from; time <= until && this.frames.size > 0; time += 16) {
      const pending = [...this.frames.values()];
      this.frames.clear();
      for (const callback of pending) {
        callback(time);
      }
    }
  }
}

type PointerInit = {
  clientX?: number;
  timeStamp?: number;
  pointerType?: string;
  button?: number;
  buttons?: number;
};

function fakeEvent(type: string, properties: Record<string, number | string | boolean>) {
  const event = new Event(type, { cancelable: true });
  Object.defineProperties(
    event,
    Object.fromEntries(Object.entries(properties).map(([key, value]) => [key, { value }])),
  );
  return event;
}

function pointer(
  type: string,
  { clientX = 0, timeStamp = 0, pointerType = "mouse", button = 0, buttons = 1 }: PointerInit,
) {
  return fakeEvent(type, { clientX, timeStamp, pointerType, button, buttons, pointerId: 1 });
}

function wheel({ deltaX = 0, deltaY = 0, shiftKey = false }) {
  return fakeEvent("wheel", { deltaX, deltaY, shiftKey });
}

let scroller: FakeScroller;
let fakeWindow: FakeWindow;

beforeEach(() => {
  fakeWindow = new FakeWindow();
  vi.stubGlobal("window", fakeWindow);
  scroller = new FakeScroller();
  dragToScroll(scroller);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function drag(from: number, to: number, { releaseAt = 16, pointerType = "mouse" } = {}) {
  scroller.dispatchEvent(pointer("pointerdown", { clientX: from, pointerType }));
  scroller.dispatchEvent(pointer("pointermove", { clientX: to, timeStamp: 16, pointerType }));
  scroller.dispatchEvent(pointer("pointerup", { clientX: to, timeStamp: releaseAt, pointerType }));
}

describe("dragToScroll", () => {
  it("scrolls against the mouse while dragging and marks the scroller", () => {
    scroller.dispatchEvent(pointer("pointerdown", { clientX: 300 }));
    scroller.dispatchEvent(pointer("pointermove", { clientX: 200, timeStamp: 16 }));

    expect(scroller.scrollLeft).toBe(600);
    expect(scroller.dataset.dragging).toBe("");
    expect(scroller.dataset.unsnapped).toBe("");
    expect(scroller.setPointerCapture).toHaveBeenCalledWith(1);
  });

  it("ignores small movements so a plain click stays a click", () => {
    scroller.dispatchEvent(pointer("pointerdown", { clientX: 300 }));
    scroller.dispatchEvent(pointer("pointermove", { clientX: 298, timeStamp: 16 }));

    expect(scroller.scrollLeft).toBe(500);
    expect(scroller.dataset.dragging).toBeUndefined();
  });

  it("leaves touch and pen to native scrolling", () => {
    drag(300, 100, { pointerType: "touch" });

    expect(scroller.scrollLeft).toBe(500);
    expect(fakeWindow.frames.size).toBe(0);
  });

  it("ignores buttons other than the main one", () => {
    scroller.dispatchEvent(pointer("pointerdown", { clientX: 300, button: 1 }));
    scroller.dispatchEvent(pointer("pointermove", { clientX: 100, timeStamp: 16 }));

    expect(scroller.scrollLeft).toBe(500);
  });

  it("eases onto the nearest card after a resting release, then snaps again", () => {
    drag(300, 200, { releaseAt: 500 });

    expect(scroller.dataset.dragging).toBeUndefined();
    expect(scroller.dataset.unsnapped).toBe("");

    fakeWindow.runFrames(516, 516);
    const firstStep = scroller.scrollLeft - 600;
    fakeWindow.runFrames(532, 3000);

    expect(firstStep).toBeGreaterThan(10);
    expect(scroller.scrollLeft).toBe(660);
    expect(scroller.dataset.unsnapped).toBeUndefined();
  });

  it("carries the release speed into the glide and stops at the end of the list", () => {
    drag(300, 200);

    fakeWindow.runFrames(32, 32);
    const firstStep = scroller.scrollLeft - 600;
    fakeWindow.runFrames(48, 3000);

    expect(firstStep).toBeGreaterThan(60);
    expect(scroller.scrollLeft).toBe(1200);
  });

  it("flings back toward the start when dragged the other way", () => {
    drag(200, 300);
    fakeWindow.runFrames(32, 3000);

    expect(scroller.scrollLeft).toBe(0);
  });

  it("averages the speed over the last moments, so one slow sample doesn't stop the fling", () => {
    scroller.dispatchEvent(pointer("pointerdown", { clientX: 300 }));
    scroller.dispatchEvent(pointer("pointermove", { clientX: 250, timeStamp: 16 }));
    scroller.dispatchEvent(pointer("pointermove", { clientX: 200, timeStamp: 32 }));
    scroller.dispatchEvent(pointer("pointermove", { clientX: 199, timeStamp: 48 }));
    scroller.dispatchEvent(pointer("pointerup", { clientX: 199, timeStamp: 48 }));
    fakeWindow.runFrames(64, 3000);

    expect(scroller.scrollLeft).toBe(880);
  });

  it("jumps to the nearest card without a fling when the user asks for reduced motion", () => {
    fakeWindow.reduceMotion = true;

    drag(300, 200);

    expect(scroller.scrollLeft).toBe(660);
    expect(scroller.dataset.unsnapped).toBeUndefined();
    expect(fakeWindow.frames.size).toBe(0);
  });

  for (const interruption of ["pointerdown", "keydown"]) {
    it(`stops the glide and snaps again on ${interruption}`, () => {
      drag(300, 200, { releaseAt: 500 });
      fakeWindow.runFrames(516, 516);
      const stoppedAt = scroller.scrollLeft;

      fakeWindow.dispatchEvent(new Event(interruption));
      fakeWindow.runFrames(532, 3000);

      expect(scroller.scrollLeft).toBe(stoppedAt);
      expect(scroller.dataset.unsnapped).toBeUndefined();
    });
  }

  for (const [name, sideways] of [
    ["a sideways trackpad swipe", wheel({ deltaX: 40, deltaY: 5 })],
    ["shift and the wheel", wheel({ deltaY: 100, shiftKey: true })],
  ] as const) {
    it(`stops the glide and snaps again on ${name} over the list`, () => {
      drag(300, 200, { releaseAt: 500 });
      fakeWindow.runFrames(516, 516);
      const stoppedAt = scroller.scrollLeft;

      scroller.dispatchEvent(sideways);
      fakeWindow.runFrames(532, 3000);

      expect(scroller.scrollLeft).toBe(stoppedAt);
      expect(scroller.dataset.unsnapped).toBeUndefined();
    });
  }

  it("keeps gliding while the wheel scrolls the page up or down", () => {
    drag(300, 200, { releaseAt: 500 });
    fakeWindow.runFrames(516, 516);

    scroller.dispatchEvent(wheel({ deltaY: 100 }));
    fakeWindow.dispatchEvent(wheel({ deltaY: 100 }));
    fakeWindow.runFrames(532, 3000);

    expect(scroller.scrollLeft).toBe(660);
  });

  it("forgets a press that was released outside the list", () => {
    scroller.dispatchEvent(pointer("pointerdown", { clientX: 300 }));
    scroller.dispatchEvent(pointer("pointermove", { clientX: 200, timeStamp: 16, buttons: 0 }));
    scroller.dispatchEvent(pointer("pointermove", { clientX: 100, timeStamp: 32 }));

    expect(scroller.scrollLeft).toBe(500);
    expect(scroller.dataset.dragging).toBeUndefined();
  });

  it("offers dragging only when the list overflows", () => {
    scroller.dispatchEvent(pointer("pointerenter", {}));
    expect(scroller.dataset.scrollable).toBe("");

    scroller.scrollWidth = scroller.clientWidth;
    scroller.dispatchEvent(pointer("pointerenter", {}));
    expect(scroller.dataset.scrollable).toBeUndefined();

    drag(300, 200);
    const click = pointer("click", {});
    scroller.dispatchEvent(click);

    expect(scroller.dataset.dragging).toBeUndefined();
    expect(click.defaultPrevented).toBe(false);
  });

  it("keeps snapping off when a new drag takes over the glide", () => {
    drag(300, 200, { releaseAt: 500 });
    fakeWindow.runFrames(516, 516);

    fakeWindow.dispatchEvent(new Event("pointerdown"));
    scroller.dispatchEvent(pointer("pointerdown", { clientX: 300, timeStamp: 520 }));
    scroller.dispatchEvent(pointer("pointermove", { clientX: 280, timeStamp: 536 }));
    const draggedTo = scroller.scrollLeft;
    fakeWindow.runFrames(532, 3000);

    expect(scroller.scrollLeft).toBe(draggedTo);
    expect(scroller.dataset.unsnapped).toBe("");
  });

  it("swallows the click that ends a drag, but not later clicks", () => {
    drag(300, 200);
    const afterDrag = pointer("click", {});
    scroller.dispatchEvent(afterDrag);

    scroller.dispatchEvent(pointer("pointerdown", { clientX: 300 }));
    scroller.dispatchEvent(pointer("pointerup", { clientX: 300 }));
    const plain = pointer("click", {});
    scroller.dispatchEvent(plain);

    expect(afterDrag.defaultPrevented).toBe(true);
    expect(plain.defaultPrevented).toBe(false);
  });

  it("stops the native image drag", () => {
    const dragStart = pointer("dragstart", {});
    scroller.dispatchEvent(dragStart);

    expect(dragStart.defaultPrevented).toBe(true);
  });

  it("stops listening after cleanup", () => {
    const other = new FakeScroller();
    const stop = dragToScroll(other);
    stop();

    other.dispatchEvent(pointer("pointerdown", { clientX: 300 }));
    other.dispatchEvent(pointer("pointermove", { clientX: 100, timeStamp: 16 }));

    expect(other.scrollLeft).toBe(500);
  });
});
