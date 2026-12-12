import type { Locator } from "@playwright/test";

export const fixedRevealDelay = 300;

export function openDelay(trigger: Locator) {
  return trigger.evaluate(async (element: HTMLElement) => {
    const start = performance.now();
    element.click();
    while (document.querySelector('[role="dialog"]') === null) {
      await new Promise(requestAnimationFrame);
    }
    return performance.now() - start;
  });
}
