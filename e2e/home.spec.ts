import type { Locator, Page } from "@playwright/test";
import {
  activeSlide,
  carousel,
  cdnCacheControl,
  expect,
  failServerFns,
  holdServerFns,
  isServerFn,
  movieCards,
  recordRequests,
  test,
  waitForMovieGrid,
} from "./fixtures";

const genreButtons = (page: Page) =>
  page.locator('[aria-label="Filtrar por gênero"] button[aria-pressed]');

const genre = (page: Page, name: string) => genreButtons(page).getByText(name, { exact: true });

const filmStatus = (page: Page, text: RegExp) => page.getByRole("status").filter({ hasText: text });

const loadingFilms = (page: Page) => filmStatus(page, /^Carregando filmes$/);

test("home renders genres and movies", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Início - Paradiso");
  await expect.poll(() => genreButtons(page).count()).toBeGreaterThan(5);
  await expect(genre(page, "Todos")).toHaveAttribute("aria-pressed", "true");
  await waitForMovieGrid(page);
  await expect(page.getByText(/^(Mais de )?[\d.]+ filmes?$/)).toBeVisible();
  await expect(movieCards(page).first().getByRole("img")).toHaveAccessibleName(
    /^(Nota no TMDB: \d+|Sem nota no TMDB)$/,
  );
});

test("genre filter requests movies through server functions only", async ({ page }) => {
  const requests = recordRequests(page);

  await page.goto("/");

  const titles = movieCards(page).locator("h3");
  await expect.poll(() => titles.count()).toBeGreaterThan(5);
  const initialTitles = await titles.allTextContents();

  await genre(page, "Animação").click();
  await genre(page, "Comédia").click();

  await expect.poll(() => titles.allTextContents()).not.toEqual(initialTitles);
  expect(requests.some(isServerFn)).toBe(true);
  expect(requests.filter((url) => url.includes("api.themoviedb.org"))).toEqual([]);
  await expect.poll(() => movieCards(page).count()).toBeGreaterThan(0);

  await genre(page, "Animação").click();
  await genre(page, "Comédia").click();

  await expect.poll(() => titles.allTextContents()).toEqual(initialTitles);
});

test("selecting every genre narrows the grid to movies in all of them", async ({ page }) => {
  await page.goto("/");

  const cards = movieCards(page);
  await waitForMovieGrid(page);
  const fullPage = await cards.count();

  for (const button of await genreButtons(page)
    .filter({ hasNotText: /^Todos$/ })
    .all()) {
    await button.click();
  }

  await expect(loadingFilms(page)).toHaveCount(0);
  expect(await cards.count()).toBeLessThan(fullPage);
});

test("genres can be toggled with the keyboard", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");

  const animation = page.getByRole("button", { name: "Animação", exact: true });
  await animation.focus();
  await page.keyboard.press("Space");
  await expect(animation).toHaveAttribute("aria-pressed", "true");

  await page.keyboard.press("Space");
  await expect(animation).toHaveAttribute("aria-pressed", "false");
});

test("todos clears the genre filter", async ({ page }) => {
  await page.goto("/");
  await genre(page, "Animação").click();
  await expect(page).toHaveURL(/genres=/);

  await genre(page, "Todos").click();

  await expect(page).not.toHaveURL(/genres=/);
  await expect(genre(page, "Todos")).toHaveAttribute("aria-pressed", "true");
  await expect(genre(page, "Animação")).toHaveAttribute("aria-pressed", "false");
});

test("a card opens the details page and the header link returns home", async ({ page }) => {
  await page.goto("/");

  await movieCards(page).locator("a").first().click();

  await expect(page.getByRole("heading", { name: "Detalhes" })).toBeVisible();
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).not.toBeEmpty();
  const title = await heading.innerText();
  await expect(page).toHaveTitle(`${title} - Paradiso`);

  await page.locator("header a").first().click();

  await page.waitForURL("/");
  await expect(page).toHaveTitle("Início - Paradiso");
});

const checkedGenres = (page: Page) =>
  page.locator('[aria-label="Filtrar por gênero"] button[aria-pressed="true"]');

test("the genre filter survives opening a movie and going back", async ({ page }) => {
  await page.goto("/");
  await genre(page, "Animação").click();
  await expect(page).toHaveURL(/genres=/);
  await expect(loadingFilms(page)).toHaveCount(0);

  await movieCards(page).locator("a").first().click();
  await expect(page.getByRole("heading", { name: "Detalhes" })).toBeVisible();
  await page.goBack();

  await expect(page).toHaveURL(/genres=/);
  await expect(checkedGenres(page)).toHaveCount(1);
});

test("a filtered url is rendered with its filter on the server", async ({ page, browser }) => {
  await page.goto("/");
  await genre(page, "Animação").click();
  await expect(page).toHaveURL(/genres=/);

  const serverOnly = await browser.newContext({ javaScriptEnabled: false });
  try {
    const rendered = await serverOnly.newPage();
    await rendered.goto(page.url());
    await expect(checkedGenres(rendered)).toHaveCount(1);
    await expect(genre(rendered, "Animação")).toHaveAttribute("aria-pressed", "true");
  } finally {
    await serverOnly.close();
  }
});

const sortButton = (page: Page, name: string) =>
  page.getByRole("group", { name: "Ordenar filmes" }).getByRole("button", { name, exact: true });

test("sorting by score reorders the grid and keeps the genre filter", async ({ page }) => {
  await page.goto("/");
  const titles = movieCards(page).locator("h3");
  await expect.poll(() => titles.count()).toBeGreaterThan(5);
  const popularTitles = await titles.allTextContents();

  await genre(page, "Drama").click();
  await expect(page).toHaveURL(/genres=/);
  await sortButton(page, "Nota").click();

  await expect(page).toHaveURL(/sort=score/);
  await expect(page).toHaveURL(/genres=/);
  await expect(sortButton(page, "Nota")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { level: 2, name: "Mais bem avaliados" })).toBeVisible();
  await expect(loadingFilms(page)).toHaveCount(0);
  await expect.poll(() => titles.allTextContents()).not.toEqual(popularTitles);

  const labels = await movieCards(page)
    .getByRole("img", { name: /TMDB/ })
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-label") ?? ""));
  const scores = labels.map((label) => Number(/(\d+)$/.exec(label)?.[1]));
  expect(labels.every((label) => label.startsWith("Nota no TMDB: "))).toBe(true);
  expect(scores).toEqual(scores.toSorted((a, b) => b - a));
});

test("sorting by newest shows no movie from a future year", async ({ page }) => {
  await page.goto("/?sort=newest");
  const captions = movieCards(page).locator(".cap").filter({ hasText: " · " });
  await expect.poll(() => captions.count()).toBeGreaterThan(5);

  const years = (await captions.allTextContents()).map((text) => Number(/(\d{4})/.exec(text)?.[1]));
  expect(Math.max(...years)).toBeLessThanOrEqual(new Date().getUTCFullYear());
});

test("the default sort is left out of the url", async ({ page }) => {
  await page.goto("/?sort=score");
  await sortButton(page, "Populares").click();

  await expect(page).not.toHaveURL(/sort=/);
  await expect(page.getByRole("heading", { level: 2, name: "Populares" })).toBeVisible();
});

test("a sorted url is rendered sorted on the server", async ({ request }) => {
  const html = await (await request.get("/?sort=newest")).text();
  expect(html).toContain("Mais recentes");
});

test("quick clicks keep every genre while movies load", async ({ page }) => {
  await page.goto("/");
  await waitForMovieGrid(page);

  const release = await holdServerFns(page);

  await genre(page, "Animação").click();
  await genre(page, "Comédia").click();

  await expect(checkedGenres(page)).toHaveCount(2);
  await expect(loadingFilms(page)).toBeVisible();
  await release();
  await expect(loadingFilms(page)).toHaveCount(0, { timeout: 15_000 });

  const genres: unknown = JSON.parse(new URL(page.url()).searchParams.get("genres") ?? "[]");
  expect(genres).toHaveLength(2);
});

test("movies that failed to load show the error screen and can be retried", async ({ page }) => {
  await page.goto("/");
  await waitForMovieGrid(page);

  await failServerFns(page);
  await genre(page, "Animação").click();

  await expect(page.getByRole("heading", { level: 1, name: "Sessão interrompida" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Voltar ao início" })).toHaveAttribute("href", "/");

  await page.unrouteAll();
  await page.getByRole("button", { name: "Tentar novamente" }).click();

  await waitForMovieGrid(page);
});

test("hovering a movie card does not hide the grid", async ({ page }) => {
  await page.goto("/");
  await waitForMovieGrid(page);

  await movieCards(page).locator("a").first().hover();

  await expect(loadingFilms(page)).toHaveCount(0);
  await waitForMovieGrid(page);
});

test("cards load posters sized for the card, lazily", async ({ page }) => {
  await page.goto("/");

  const posters = movieCards(page).locator("img");
  await expect.poll(() => posters.count()).toBeGreaterThan(5);

  for (const poster of await posters.all()) {
    await expect(poster).toHaveAttribute("loading", "lazy");
    await expect(poster).toHaveAttribute("srcset", / 220w, .* 440w, .* 600w$/);
  }
});

test("data the browser fetches later is cacheable on the cdn", async ({ page }) => {
  test.skip(
    !!process.env.BASE_URL,
    "a deployed CDN may not pass its own cache header through to clients",
  );

  await page.goto("/");
  await waitForMovieGrid(page);

  const movies = page.waitForResponse((response) => isServerFn(response.url()));
  await genre(page, "Animação").click();
  expect((await movies).headers()["netlify-cdn-cache-control"]).toBe(cdnCacheControl(3600));
  await expect(loadingFilms(page)).toHaveCount(0);

  const movie = page.waitForResponse((response) => isServerFn(response.url()));
  await movieCards(page).locator("a").first().hover();
  expect((await movie).headers()["netlify-cdn-cache-control"]).toBe(cdnCacheControl(3600));
});

test("abc areal is served by the site, not google fonts", async ({ page }) => {
  const googleFontRequests: Array<string> = [];
  page.on("request", (request) => {
    const { hostname } = new URL(request.url());
    if (hostname === "fonts.googleapis.com" || hostname === "fonts.gstatic.com") {
      googleFontRequests.push(request.url());
    }
  });

  await page.goto("/");
  await waitForMovieGrid(page);

  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].some(
      (font) => font.family.replaceAll(/["']/g, "") === "ABC Areal" && font.status === "loaded",
    );
  });

  expect(loaded).toBe(true);
  expect(googleFontRequests).toEqual([]);
});

test("show more appends the next page of films", async ({ page }) => {
  const requests = recordRequests(page);

  await page.goto("/");
  const cards = movieCards(page);
  await waitForMovieGrid(page);
  const firstPage = await cards.count();
  const firstTitle = await cards.first().locator("h3").innerText();

  await page.getByRole("button", { name: "Mostrar mais filmes" }).click();

  await expect.poll(() => cards.count()).toBeGreaterThan(firstPage);
  await expect(cards.first().locator("h3")).toHaveText(firstTitle);
  expect(requests.some(isServerFn)).toBe(true);
  expect(requests.filter((url) => url.includes("api.themoviedb.org"))).toEqual([]);
});

test("changing the filter starts again from the first page", async ({ page }) => {
  await page.goto("/");
  const cards = movieCards(page);
  await waitForMovieGrid(page);
  const firstPage = await cards.count();

  await page.getByRole("button", { name: "Mostrar mais filmes" }).click();
  await expect.poll(() => cards.count()).toBeGreaterThan(firstPage);

  await genre(page, "Animação").click();
  await expect(page).toHaveURL(/genres=/);
  await expect.poll(() => cards.count()).toBe(firstPage);
});

test("show more keeps keyboard focus while the next page loads", async ({ page }) => {
  await page.goto("/");
  const cards = movieCards(page);
  await waitForMovieGrid(page);
  const firstPage = await cards.count();

  const showMore = page.getByRole("button", { name: /^(Mostrar mais filmes|Carregando…)$/ });
  await showMore.focus();
  await page.keyboard.press("Enter");

  await expect.poll(() => cards.count()).toBeGreaterThan(firstPage);
  await expect(showMore).toBeFocused();
});

test("the film count is announced after filtering and after loading more", async ({ page }) => {
  await page.goto("/");
  await waitForMovieGrid(page);
  const count = /^(Mais de )?[\d.]+ filmes?\. Mostrando \d+\.$/;
  await expect(filmStatus(page, count)).toBeAttached();
  const before = await filmStatus(page, count).innerText();

  await genre(page, "Drama").click();
  await expect(filmStatus(page, count)).not.toHaveText(before);
  const filtered = await movieCards(page).count();
  await expect(filmStatus(page, count)).toHaveText(new RegExp(`Mostrando ${filtered}\\.$`));

  await page.getByRole("button", { name: "Mostrar mais filmes" }).click();
  await expect.poll(() => movieCards(page).count()).toBeGreaterThan(filtered);
  const shown = await movieCards(page).count();
  await expect(filmStatus(page, count)).toHaveText(new RegExp(`Mostrando ${shown}\\.$`));
});

const backgroundColor = (locator: Locator) =>
  locator.evaluate((element) => getComputedStyle(element).backgroundColor);

test("the selected genre and sort stand out in forced colors", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/");

  expect(await backgroundColor(genre(page, "Todos"))).not.toBe(
    await backgroundColor(genre(page, "Drama")),
  );
  expect(await backgroundColor(sortButton(page, "Populares"))).not.toBe(
    await backgroundColor(sortButton(page, "Nota")),
  );
  await expect(genre(page, "Todos")).toHaveCSS("forced-color-adjust", "none");
  await expect(sortButton(page, "Populares")).toHaveCSS("forced-color-adjust", "none");
});

test("the skip link moves focus to the films", async ({ page }) => {
  await page.goto("/");
  await waitForMovieGrid(page);

  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Pular para o conteúdo" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Enter");
  await expect(movieCards(page).first().locator("a").first()).toBeInViewport({ ratio: 0.5 });
  await page.keyboard.press("Tab");

  await expect(movieCards(page).first().locator("h3 a")).toBeFocused();
  await expect(page).toHaveURL(/\/$/);
});

test("the home headings start at level 1 and skip no level", async ({ page }) => {
  await page.goto("/");
  await waitForMovieGrid(page);

  const levels = await page
    .locator("h1, h2, h3, h4, h5, h6")
    .evaluateAll((headings) => headings.map((heading) => Number(heading.tagName.slice(1))));
  expect(levels.filter((level) => level === 1)).toHaveLength(1);
  expect(levels[0]).toBe(1);
  expect(levels.every((level, index) => level - (levels[index - 1] ?? 0) <= 1)).toBe(true);
});

const nextFeatured = (page: Page) =>
  carousel(page).getByRole("button", { name: "Próximo filme em destaque" });

test("the featured carousel shows films now playing", async ({ page }) => {
  await page.goto("/");

  const featured = carousel(page);
  await expect(featured).toBeVisible();
  const slide = activeSlide(page);
  await expect(slide.getByRole("heading", { level: 2 })).not.toBeEmpty();
  await expect(slide.getByRole("link", { name: "Detalhes" })).toHaveAttribute("href", /^\/\d+$/);
  await expect(slide.locator("img")).toHaveAttribute("src", /image\.tmdb\.org\/t\/p\/w1280\//);
  await expect(featured.locator("article")).toHaveCount(0);
});

test("the featured arrows change the slide", async ({ page }) => {
  await page.goto("/");
  test.skip((await nextFeatured(page).count()) === 0, "TMDB returned a single featured film");

  const slide = activeSlide(page);
  await expect(slide).toHaveAttribute("aria-label", /^1 de [23]$/);
  const firstTitle = await slide.getByRole("heading", { level: 2 }).innerText();

  await nextFeatured(page).click();
  await expect(slide).toHaveAttribute("aria-label", /^2 de [23]$/);
  await expect(slide.getByRole("heading", { level: 2 })).not.toHaveText(firstTitle);

  await carousel(page).getByRole("button", { name: "Filme em destaque anterior" }).click();
  await expect(slide).toHaveAttribute("aria-label", /^1 de [23]$/);
});

test("the featured previous arrow wraps to the last film", async ({ page }) => {
  await page.goto("/");
  test.skip((await nextFeatured(page).count()) === 0, "TMDB returned a single featured film");

  await expect(activeSlide(page)).toHaveAttribute("aria-label", /^1 de [23]$/);
  await carousel(page).getByRole("button", { name: "Filme em destaque anterior" }).click();
  await expect(activeSlide(page)).toHaveAttribute("aria-label", /^([23]) de \1$/);
});

test("dragging the featured carousel changes the slide", async ({ page }) => {
  await page.goto("/");
  test.skip((await nextFeatured(page).count()) === 0, "TMDB returned a single featured film");
  await expect(activeSlide(page)).toHaveAttribute("aria-label", /^1 de [23]$/);

  const box = await carousel(page).boundingBox();
  const link = await activeSlide(page).getByRole("link", { name: "Detalhes" }).boundingBox();
  if (box === null || link === null) {
    throw new Error("the featured carousel or its details link has no box");
  }
  const x = link.x + link.width / 2;
  const y = link.y + link.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - box.width * 0.6, y, { steps: 12 });
  await page.mouse.up();

  await expect(activeSlide(page)).toHaveAttribute("aria-label", /^2 de [23]$/);
  await expect(page).toHaveURL(/\/$/);
});

test("the arrow keys change the featured slide", async ({ page }) => {
  await page.goto("/");
  test.skip((await nextFeatured(page).count()) === 0, "TMDB returned a single featured film");

  await activeSlide(page).getByRole("link", { name: "Detalhes" }).focus();
  await page.keyboard.press("ArrowRight");

  await expect(activeSlide(page)).toHaveAttribute("aria-label", /^2 de [23]$/);
});

test("the featured details link opens the movie page", async ({ page }) => {
  await page.goto("/");

  await activeSlide(page).getByRole("link", { name: "Detalhes" }).click();

  await expect(page.getByRole("heading", { name: "Detalhes" })).toBeVisible();
});

test("the featured carousel is rendered on the server", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).toContain('aria-roledescription="carrossel"');
  expect(html).toContain('aria-roledescription="slide"');
});
