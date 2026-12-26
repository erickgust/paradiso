import { expect, test as base } from "@playwright/test";
import type { Locator, Page, Route } from "@playwright/test";

export { expect };
export { cdnCacheControl } from "../src/utils/cache-policy";

const hydrationError = /hydrat|React error #(418|423|425)/i;

export const test = base.extend<{ failOnHydrationErrors: void }>({
  failOnHydrationErrors: [
    async ({ page }, run) => {
      const messages: Array<string> = [];
      page.on("console", (message) => messages.push(message.text()));
      page.on("pageerror", (error) => messages.push(error.message));

      await run();

      expect(messages.filter((message) => hydrationError.test(message))).toEqual([]);
    },
    { auto: true },
  ],
});

export const isServerFn = (url: string | URL) => String(url).includes("/_serverFn/");

export function recordRequests(page: Page) {
  const urls: Array<string> = [];
  page.on("request", (request) => urls.push(request.url()));
  return urls;
}

export const isChunk = (name: string) => (url: string | URL) => String(url).includes(`/${name}-`);

export async function holdServerFns(page: Page) {
  const held: Array<Route> = [];
  await page.route(isServerFn, (route) => {
    held.push(route);
  });

  return async () => {
    await page.unroute(isServerFn);
    await Promise.all(held.map((route) => route.continue().catch(ignoreCancelled)));
  };
}

function ignoreCancelled(error: unknown) {
  if (!String(error).includes("Route is already handled")) {
    throw error;
  }
}

export function failServerFns(page: Page) {
  return page.route(isServerFn, (route) => route.fulfill({ status: 500, body: "" }));
}

export const movieCards = (page: Page) => page.locator("main article");

export async function waitForMovieGrid(page: Page) {
  await expect.poll(() => movieCards(page).count()).toBeGreaterThan(5);
}

export const carousel = (page: Page) => page.locator('[aria-roledescription="carrossel"]');

export const activeSlide = (page: Page) =>
  carousel(page).locator('[aria-roledescription="slide"][data-active]');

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
