import type { Page } from "@playwright/test";
import {
  expect,
  fixedRevealDelay,
  holdServerFns,
  isChunk,
  isServerFn,
  movieCards,
  openDelay,
  recordRequests,
  test,
  waitForMovieGrid,
} from "./fixtures";

const searchBox = (page: Page) => page.getByRole("combobox", { name: "Buscar filmes" });
const trigger = (page: Page) => page.getByRole("button", { name: "Buscar filmes" });
const dialog = (page: Page) => page.getByRole("dialog");

async function openSearch(page: Page) {
  await page.goto("/");
  await trigger(page).click();
  await expect(dialog(page)).toBeVisible();
}

test("opening search shows popular films", async ({ page }) => {
  await openSearch(page);

  await expect(searchBox(page)).toBeFocused();
  await expect(page.getByText("Populares agora")).toBeVisible();
  await expect.poll(() => page.getByRole("option").count(), { timeout: 10_000 }).toBe(5);
  await expect(page.locator('[data-slot="command-empty"]')).toBeHidden();
  await expect(page.getByRole("option").first().locator("mark")).toHaveCount(0);
});

test("typing finds a movie and choosing it opens its page", async ({ page }) => {
  await openSearch(page);
  await searchBox(page).fill("clube da luta");

  await expect(page.getByText("Filmes", { exact: true })).toBeVisible();
  const option = page.getByRole("option", { name: /Clube da Luta/ }).first();
  await expect(option).toBeVisible();
  await expect(option).toHaveAttribute("href", "/550");
  await expect(page.getByText(/Nenhum filme encontrado/)).toBeHidden();
  await expect(option.locator("mark")).toHaveText(/clube da luta/i);
  await option.click();

  await expect(page).toHaveURL(/\/550$/);
  await expect(page.locator("h1")).toHaveText("Clube da Luta");
  await expect(dialog(page)).toBeHidden();
});

test("the keyboard opens search and Enter opens the highlighted film", async ({ page }) => {
  await page.goto("/550");
  await page.waitForLoadState("networkidle");
  await page.keyboard.press("ControlOrMeta+k");
  await expect(searchBox(page)).toBeFocused();
  await searchBox(page).pressSequentially("matrix");

  await expect(page.getByText("Filmes", { exact: true })).toBeVisible();
  await expect.poll(() => page.getByRole("option").count()).toBeGreaterThan(0);
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/\d+$/);
  await expect(page).not.toHaveURL(/\/550$/);
});

test("a plain slash does not open search", async ({ page }) => {
  await page.goto("/550");
  await page.waitForLoadState("networkidle");

  await page.keyboard.press("/");

  await expect(trigger(page)).toHaveAttribute("aria-expanded", "false");
  await expect(trigger(page)).toHaveAttribute("aria-keyshortcuts", "Control+K Meta+K");
});

for (const forcedColors of ["none", "active"] as const) {
  test(`the highlighted film has an outline with forced colors ${forcedColors}`, async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors });
    await openSearch(page);
    await expect.poll(() => page.getByRole("option").count(), { timeout: 10_000 }).toBe(5);

    await page.keyboard.press("ArrowDown");

    const options = page.getByRole("option");
    await expect(options.nth(1)).toHaveCSS("outline-style", "solid");
    await expect(options.nth(0)).toHaveCSS("outline-style", "none");
  });
}

test("the number of results is announced in Portuguese", async ({ page }) => {
  await openSearch(page);
  await searchBox(page).fill("clube da luta");

  await expect(page.getByRole("status").filter({ hasText: /^\d+ resultados?$/ })).toBeAttached();
});

test("choosing a film moves focus to its heading", async ({ page }) => {
  await openSearch(page);
  await searchBox(page).fill("clube da luta");
  await page
    .getByRole("option", { name: /Clube da Luta/ })
    .first()
    .click();
  const heading = page.getByRole("heading", { level: 1, name: "Clube da Luta" });
  await expect(heading).toBeFocused();

  await page.locator("header a").first().click();
  await waitForMovieGrid(page);
  await trigger(page).click();
  await searchBox(page).fill("clube da luta");
  await page
    .getByRole("option", { name: /Clube da Luta/ })
    .first()
    .click();
  await expect(heading).toBeFocused();
});

test("the shortcut does not open search behind a video", async ({ page }) => {
  await page.goto("/550");
  await trigger(page).hover();
  await page.waitForLoadState("networkidle");
  await page.getByRole("link", { name: "Assistir ao trailer" }).click();
  const close = page.getByRole("button", { name: "Fechar vídeo" });
  await expect(close).toBeFocused();

  await page.keyboard.press("ControlOrMeta+k");
  await page.waitForTimeout(fixedRevealDelay);

  await expect(trigger(page)).toHaveAttribute("aria-expanded", "false");
  await expect(close).toBeFocused();
});

test("a film that finishes loading leaves focus in an open search", async ({ page }) => {
  await page.goto("/");
  await waitForMovieGrid(page);
  const release = await holdServerFns(page);
  const card = movieCards(page).first().locator("h3 a");
  const title = await card.innerText();
  await card.click();
  await page.keyboard.press("ControlOrMeta+k");
  await expect(searchBox(page)).toBeFocused();

  await release();

  await expect(page.locator("h1")).toHaveText(title);
  await expect(searchBox(page)).toBeFocused();
});

test("Escape clears the text, then closes and returns focus", async ({ page }) => {
  await openSearch(page);
  await searchBox(page).fill("matrix");
  await expect(page.getByText("Filmes", { exact: true })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(searchBox(page)).toHaveValue("");
  await expect(page.getByText("Populares agora")).toBeVisible();
  await expect(dialog(page)).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog(page)).toBeHidden();
  await expect(trigger(page)).toBeFocused();
});

test("focus stays in the panel while it's open", async ({ page }) => {
  await openSearch(page);

  for (let press = 0; press < 6; press += 1) {
    await page.keyboard.press("Tab");
    const insideDialog = await page.evaluate(
      () => document.activeElement?.closest('[role="dialog"]') !== null,
    );
    expect(insideDialog).toBe(true);
  }
});

test("no matches says so", async ({ page }) => {
  await openSearch(page);
  await searchBox(page).fill("xqzjvwkkq");

  await expect(page.getByText("Nenhum filme encontrado para “xqzjvwkkq”")).toBeVisible();
  await expect(page.getByText("Confira a grafia ou tente o título original")).toBeVisible();
  await expect(page.getByRole("option")).toHaveCount(0);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("search opens full screen with cancel and clear", async ({ page }) => {
    await page.goto("/");
    await expect(trigger(page)).toBeVisible();
    await expect(page.getByText("Buscar", { exact: true })).toBeHidden();

    await trigger(page).click();
    const box = await dialog(page).boundingBox();
    expect(box).toMatchObject({ x: 0, y: 0, width: 375 });
    await expect(page.getByRole("button", { name: "Cancelar" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Fechar busca" })).toBeHidden();

    await searchBox(page).fill("ma");
    await page.getByRole("button", { name: "Limpar busca" }).click();
    await expect(searchBox(page)).toHaveValue("");

    await page.getByRole("button", { name: "Cancelar" }).click();
    await expect(dialog(page)).toBeHidden();
  });
});

const isSearchChunk = isChunk("search-dialog");

test("the search code loads only when search is about to open", async ({ page }) => {
  const requested: Array<string> = [];
  page.on("request", (request) => requested.push(request.url()));

  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(requested.some(isSearchChunk)).toBe(false);

  const chunk = page.waitForResponse((response) => isSearchChunk(response.url()));
  await trigger(page).click();
  expect((await chunk).ok()).toBe(true);
  await expect(searchBox(page)).toBeFocused();
});

test("search opens at once the first time after its code has loaded", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await trigger(page).hover();
  await page.waitForLoadState("networkidle");

  expect(await openDelay(trigger(page))).toBeLessThan(fixedRevealDelay);
});

test("a search chunk that fails to load reloads the page instead of blanking it", async ({
  page,
}) => {
  await page.route(
    (url) => isSearchChunk(url.href),
    (route) => route.abort(),
  );
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  const reload = page.waitForEvent("load");
  await trigger(page).click();
  await reload;

  await expect(page.locator("header a").first()).toBeVisible();
  await expect(trigger(page)).toBeVisible();
});

test("hovering search while its code fails to load doesn't reload the page", async ({ page }) => {
  await page.route(
    (url) => isSearchChunk(url.href),
    (route) => route.abort(),
  );
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  const failed = page.waitForEvent("requestfailed", (request) => isSearchChunk(request.url()));
  await trigger(page).hover();
  await failed;

  const reloaded = await page
    .waitForEvent("load", { timeout: 2000 })
    .then(() => true)
    .catch(() => false);
  expect(reloaded).toBe(false);
});

function countServerFnRequests(page: Page) {
  const requests = recordRequests(page);
  return () => requests.filter(isServerFn).length;
}

test("hovering the search button starts loading the popular films", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const serverFnRequests = countServerFnRequests(page);

  await trigger(page).hover();

  await expect.poll(serverFnRequests).toBe(1);
});

test("search reuses results it already loaded", async ({ page }) => {
  await openSearch(page);
  await expect.poll(() => page.getByRole("option").count(), { timeout: 10_000 }).toBe(5);
  await searchBox(page).fill("clube");
  await expect(page.getByRole("option", { name: /Clube da Luta/ }).first()).toBeVisible();
  const serverFnRequests = countServerFnRequests(page);

  await searchBox(page).fill("");
  await expect(page.getByText("Populares agora")).toBeVisible();
  await searchBox(page).fill("clube");
  await expect(page.getByText("Filmes", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Esc: fechar busca" }).click();
  await trigger(page).click();
  await expect.poll(() => page.getByRole("option").count()).toBe(5);

  expect(serverFnRequests()).toBe(0);
});
