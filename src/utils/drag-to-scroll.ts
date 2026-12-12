type Scroller = Pick<
  HTMLElement,
  | "addEventListener"
  | "removeEventListener"
  | "dataset"
  | "clientWidth"
  | "scrollWidth"
  | "scrollLeft"
  | "setPointerCapture"
> & { children: ArrayLike<{ getBoundingClientRect: () => { left: number } }> };

type Sample = { x: number; time: number };

const dragThreshold = 4;
const flingReach = 150;
const speedWindow = 80;
const settleTime = 250;
const settleCurve = 5;
const flingCurve = 3;
const minFlingTime = 200;
const maxFlingTime = 600;
const interruptions = ["pointerdown", "keydown"] as const;

function preventNativeDrag(event: Event) {
  event.preventDefault();
}

function nearestCard(scroller: Scroller, target: number) {
  const lefts = Array.from(scroller.children, (card) => card.getBoundingClientRect().left);
  const end = scroller.scrollWidth - scroller.clientWidth;
  return lefts
    .map((left) => Math.min(left - (lefts[0] ?? 0), end))
    .reduce((best, left) => (Math.abs(left - target) < Math.abs(best - target) ? left : best), end);
}

function scrollSpeed(samples: Array<Sample>, releasedAt: number) {
  const recent = samples.filter((sample) => releasedAt - sample.time <= speedWindow);
  const first = recent[0];
  const last = recent.at(-1);
  if (first === undefined || last === undefined || last.time === first.time) {
    return 0;
  }
  return -(last.x - first.x) / (last.time - first.time);
}

export function dragToScroll(scroller: Scroller) {
  let start: { x: number; scrollLeft: number } | null = null;
  let samples: Array<Sample> = [];
  let frame: number | null = null;
  let justDragged = false;

  function stopGlide() {
    if (frame !== null) {
      window.cancelAnimationFrame(frame);
      frame = null;
    }
    for (const type of interruptions) {
      window.removeEventListener(type, stopGlide, true);
    }
    if (scroller.dataset.dragging === undefined) {
      delete scroller.dataset.unsnapped;
    }
  }

  function glide(target: number, speed: number, startedAt: number) {
    const from = scroller.scrollLeft;
    const distance = target - from;
    const carriesSpeed = Math.sign(speed) === Math.sign(distance) && speed !== 0;
    const curve = carriesSpeed ? flingCurve : settleCurve;
    const duration = carriesSpeed
      ? Math.min(Math.max((curve * distance) / speed, minFlingTime), maxFlingTime)
      : settleTime;

    function step(now: number) {
      const progress = Math.min(Math.max((now - startedAt) / duration, 0), 1);
      scroller.scrollLeft = from + distance * (1 - (1 - progress) ** curve);
      if (progress === 1) {
        frame = null;
        stopGlide();
        return;
      }
      frame = window.requestAnimationFrame(step);
    }

    for (const type of interruptions) {
      window.addEventListener(type, stopGlide, { capture: true, passive: true });
    }
    frame = window.requestAnimationFrame(step);
  }

  function overflows() {
    return scroller.scrollWidth > scroller.clientWidth;
  }

  function onPointerEnter() {
    if (overflows()) {
      scroller.dataset.scrollable = "";
    } else {
      delete scroller.dataset.scrollable;
    }
  }

  function onWheel(event: WheelEvent) {
    if (event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
      stopGlide();
    }
  }

  function onPointerDown(event: PointerEvent) {
    justDragged = false;
    if (event.pointerType !== "mouse" || event.button !== 0 || !overflows()) {
      return;
    }
    start = { x: event.clientX, scrollLeft: scroller.scrollLeft };
    samples = [{ x: event.clientX, time: event.timeStamp }];
  }

  function onPointerMove(event: PointerEvent) {
    if (event.buttons === 0) {
      start = null;
    }
    if (start === null) {
      return;
    }
    const distance = event.clientX - start.x;
    if (scroller.dataset.dragging === undefined) {
      if (Math.abs(distance) < dragThreshold) {
        return;
      }
      scroller.dataset.dragging = "";
      scroller.dataset.unsnapped = "";
      scroller.setPointerCapture(event.pointerId);
      window.getSelection()?.removeAllRanges();
    }
    samples.push({ x: event.clientX, time: event.timeStamp });
    scroller.scrollLeft = start.scrollLeft - distance;
  }

  function onPointerUp(event: PointerEvent) {
    start = null;
    if (scroller.dataset.dragging === undefined) {
      return;
    }
    delete scroller.dataset.dragging;
    justDragged = true;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const speed = reduceMotion ? 0 : scrollSpeed(samples, event.timeStamp);
    const target = nearestCard(scroller, scroller.scrollLeft + speed * flingReach);
    if (reduceMotion || Math.abs(target - scroller.scrollLeft) < 0.5) {
      scroller.scrollLeft = target;
      stopGlide();
      return;
    }
    glide(target, speed, event.timeStamp);
  }

  function onClick(event: Event) {
    if (justDragged) {
      event.preventDefault();
      event.stopPropagation();
      justDragged = false;
    }
  }

  scroller.addEventListener("pointerenter", onPointerEnter);
  scroller.addEventListener("wheel", onWheel, { passive: true });
  scroller.addEventListener("pointerdown", onPointerDown);
  scroller.addEventListener("pointermove", onPointerMove);
  scroller.addEventListener("pointerup", onPointerUp);
  scroller.addEventListener("pointercancel", onPointerUp);
  scroller.addEventListener("click", onClick, true);
  scroller.addEventListener("dragstart", preventNativeDrag);

  return () => {
    stopGlide();
    scroller.removeEventListener("pointerenter", onPointerEnter);
    scroller.removeEventListener("wheel", onWheel);
    scroller.removeEventListener("pointerdown", onPointerDown);
    scroller.removeEventListener("pointermove", onPointerMove);
    scroller.removeEventListener("pointerup", onPointerUp);
    scroller.removeEventListener("pointercancel", onPointerUp);
    scroller.removeEventListener("click", onClick, true);
    scroller.removeEventListener("dragstart", preventNativeDrag);
  };
}
