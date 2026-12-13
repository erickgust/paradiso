import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const hydrationErrors: Array<string> = [];

test.beforeEach(({ page }) => {
  hydrationErrors.length = 0;
  page.on("console", (message) => hydrationErrors.push(message.text()));
  page.on("pageerror", (error) => hydrationErrors.push(error.message));
});

const genreButtons = (page: Page) =>
  page.locator('[aria-label="Filtrar por gênero"] button[aria-pressed]');

const genre = (page: Page, name: string) => genreButtons(page).getByText(name, { exact: true });

test.afterEach(() => {
  expect(
    hydrationErrors.filter((message) => /hydrat|React error #(418|423|425)/i.test(message)),
  ).toEqual([]);
});

test("home renders genres and movies", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Início - Paradiso");
  await expect.poll(() => genreButtons(page).count()).toBeGreaterThan(5);
  await expect(genre(page, "Todos")).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.locator("main article").count()).toBeGreaterThan(5);
  await expect(page.getByText(/^(Mais de )?[\d.]+ filmes?$/)).toBeVisible();
  await expect(page.locator("main article").first().getByRole("img")).toHaveAccessibleName(
    /^(Nota no TMDB: \d+|Sem nota no TMDB)$/,
  );
});

test("genre filter requests movies through server functions only", async ({ page }) => {
  const requestUrls: Array<string> = [];
  page.on("request", (request) => {
    const url = request.url();
    if (url.includes("_serverFn") || url.includes("api.themoviedb.org")) {
      requestUrls.push(url);
    }
  });

  await page.goto("/");

  const titles = page.locator("main article h3");
  await expect.poll(() => titles.count()).toBeGreaterThan(5);
  const initialTitles = await titles.allTextContents();

  await genre(page, "Animação").click();
  await genre(page, "Comédia").click();

  await expect.poll(() => titles.allTextContents()).not.toEqual(initialTitles);
  expect(requestUrls.length).toBeGreaterThan(0);
  for (const url of requestUrls) {
    expect(url).toContain("_serverFn");
  }
  await expect.poll(() => page.locator("main article").count()).toBeGreaterThan(0);

  await genre(page, "Animação").click();
  await genre(page, "Comédia").click();

  await expect.poll(() => titles.allTextContents()).toEqual(initialTitles);
});

test("selecting every genre narrows the grid to movies in all of them", async ({ page }) => {
  await page.goto("/");

  const cards = page.locator("main article");
  await expect.poll(() => cards.count()).toBeGreaterThan(5);
  const fullPage = await cards.count();

  for (const button of await genreButtons(page)
    .filter({ hasNotText: /^Todos$/ })
    .all()) {
    await button.click();
  }

  await expect(page.getByRole("status")).toHaveCount(0);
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

  await page.locator("main article a").first().click();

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
  await expect(page.getByRole("status")).toHaveCount(0);

  await page.locator("main article a").first().click();
  await expect(page.getByRole("heading", { name: "Detalhes" })).toBeVisible();
  await page.goBack();

  await expect(page).toHaveURL(/genres=/);
  await expect(checkedGenres(page)).toHaveCount(1);
});

test("a filtered url is rendered with its filter on the server", async ({ page, request }) => {
  await page.goto("/");
  await genre(page, "Animação").click();
  await expect(page).toHaveURL(/genres=/);

  const html = await (await request.get(page.url())).text();
  expect(html.match(/aria-pressed="true"/g)).toHaveLength(2);
});

const sortButton = (page: Page, name: string) =>
  page.getByRole("group", { name: "Ordenar filmes" }).getByRole("button", { name, exact: true });

test("sorting by score reorders the grid and keeps the genre filter", async ({ page }) => {
  await page.goto("/");
  const titles = page.locator("main article h3");
  await expect.poll(() => titles.count()).toBeGreaterThan(5);
  const popularTitles = await titles.allTextContents();

  await genre(page, "Drama").click();
  await expect(page).toHaveURL(/genres=/);
  await sortButton(page, "Nota").click();

  await expect(page).toHaveURL(/sort=score/);
  await expect(page).toHaveURL(/genres=/);
  await expect(sortButton(page, "Nota")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("h1")).toHaveText("Mais bem avaliados");
  await expect(page.getByRole("status")).toHaveCount(0);
  await expect.poll(() => titles.allTextContents()).not.toEqual(popularTitles);

  const labels = await page
    .locator("main article")
    .getByRole("img", { name: /TMDB/ })
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-label") ?? ""));
  const scores = labels.map((label) => Number(/(\d+)$/.exec(label)?.[1]));
  expect(labels.every((label) => label.startsWith("Nota no TMDB: "))).toBe(true);
  expect(scores).toEqual(scores.toSorted((a, b) => b - a));
});

test("sorting by newest shows no movie from a future year", async ({ page }) => {
  await page.goto("/?sort=newest");
  const captions = page.locator("main article .cap").filter({ hasText: " · " });
  await expect.poll(() => captions.count()).toBeGreaterThan(5);

  const years = (await captions.allTextContents()).map((text) => Number(/(\d{4})/.exec(text)?.[1]));
  expect(Math.max(...years)).toBeLessThanOrEqual(new Date().getUTCFullYear());
});

test("the default sort is left out of the url", async ({ page }) => {
  await page.goto("/?sort=score");
  await sortButton(page, "Populares").click();

  await expect(page).not.toHaveURL(/sort=/);
  await expect(page.locator("h1")).toHaveText("Populares");
});

test("a sorted url is rendered sorted on the server", async ({ request }) => {
  const html = await (await request.get("/?sort=newest")).text();
  expect(html).toContain("Mais recentes");
});

test("quick clicks keep every genre while movies load", async ({ page }) => {
  await page.goto("/");
  await expect.poll(() => page.locator("main article").count()).toBeGreaterThan(5);

  await page.route(
    (url) => url.pathname.includes("_serverFn"),
    async (route) => {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 1500);
      });
      await route.continue();
    },
  );

  await genre(page, "Animação").click();
  await genre(page, "Comédia").click();

  await expect(checkedGenres(page)).toHaveCount(2, { timeout: 1000 });
  await expect(page.getByRole("status")).toBeVisible();
  await expect(page.getByRole("status")).toHaveCount(0, { timeout: 15_000 });

  const genres: unknown = JSON.parse(new URL(page.url()).searchParams.get("genres") ?? "[]");
  expect(genres).toHaveLength(2);
});

test("movies that failed to load show the error screen and can be retried", async ({ page }) => {
  await page.goto("/");
  await expect.poll(() => page.locator("main article").count()).toBeGreaterThan(5);

  await page.route(
    (url) => url.pathname.includes("_serverFn"),
    (route) => route.fulfill({ status: 500, body: "" }),
  );
  await genre(page, "Animação").click();

  await expect(page.getByRole("heading", { level: 1, name: "Sessão interrompida" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Voltar ao início" })).toHaveAttribute("href", "/");

  await page.unrouteAll();
  await page.getByRole("button", { name: "Tentar novamente" }).click();

  await expect.poll(() => page.locator("main article").count()).toBeGreaterThan(5);
});

test("hovering a movie card does not hide the grid", async ({ page }) => {
  await page.goto("/");
  await expect.poll(() => page.locator("main article").count()).toBeGreaterThan(5);

  await page.locator("main article a").first().hover();

  await expect(page.getByRole("status")).toHaveCount(0);
  await expect.poll(() => page.locator("main article").count()).toBeGreaterThan(5);
});

test("cards load posters sized for the card, lazily", async ({ page }) => {
  await page.goto("/");

  const posters = page.locator("main article img");
  await expect.poll(() => posters.count()).toBeGreaterThan(5);

  for (const poster of await posters.all()) {
    await expect(poster).toHaveAttribute("loading", "lazy");
    await expect(poster).toHaveAttribute("srcset", / 220w, .* 440w, .* 600w$/);
  }
});

const isServerFn = (url: string) => url.includes("/_serverFn/");

test("data the browser fetches later is cacheable on the cdn", async ({ page }) => {
  test.skip(
    !!process.env.BASE_URL,
    "a deployed CDN may not pass its own cache header through to clients",
  );

  await page.goto("/");
  await expect.poll(() => page.locator("main article").count()).toBeGreaterThan(5);

  const movies = page.waitForResponse((response) => isServerFn(response.url()));
  await genre(page, "Animação").click();
  expect((await movies).headers()["netlify-cdn-cache-control"]).toBe(
    "public, durable, max-age=3600, stale-while-revalidate=3600",
  );
  await expect(page.getByRole("status")).toHaveCount(0);

  const movie = page.waitForResponse((response) => isServerFn(response.url()));
  await page.locator("main article a").first().hover();
  expect((await movie).headers()["netlify-cdn-cache-control"]).toBe(
    "public, durable, max-age=86400, stale-while-revalidate=86400",
  );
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
  await expect.poll(() => page.locator("main article").count()).toBeGreaterThan(5);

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
  const requestUrls: Array<string> = [];
  page.on("request", (request) => {
    const url = request.url();
    if (url.includes("_serverFn") || url.includes("api.themoviedb.org")) {
      requestUrls.push(url);
    }
  });

  await page.goto("/");
  const cards = page.locator("main article");
  await expect.poll(() => cards.count()).toBeGreaterThan(5);
  const firstPage = await cards.count();
  const firstTitle = await cards.first().locator("h3").innerText();

  await page.getByRole("button", { name: "Mostrar mais filmes" }).click();

  await expect.poll(() => cards.count()).toBeGreaterThan(firstPage);
  await expect(cards.first().locator("h3")).toHaveText(firstTitle);
  expect(requestUrls.length).toBeGreaterThan(0);
  for (const url of requestUrls) {
    expect(url).toContain("_serverFn");
  }
});

test("changing the filter starts again from the first page", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator("main article");
  await expect.poll(() => cards.count()).toBeGreaterThan(5);
  const firstPage = await cards.count();

  await page.getByRole("button", { name: "Mostrar mais filmes" }).click();
  await expect.poll(() => cards.count()).toBeGreaterThan(firstPage);

  await genre(page, "Animação").click();
  await expect(page).toHaveURL(/genres=/);
  await expect.poll(() => cards.count()).toBe(firstPage);
});

test("show more keeps keyboard focus while the next page loads", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator("main article");
  await expect.poll(() => cards.count()).toBeGreaterThan(5);
  const firstPage = await cards.count();

  const showMore = page.getByRole("button", { name: /^(Mostrar mais filmes|Carregando…)$/ });
  await showMore.focus();
  await page.keyboard.press("Enter");

  await expect.poll(() => cards.count()).toBeGreaterThan(firstPage);
  await expect(showMore).toBeFocused();
});

const carousel = (page: Page) => page.locator('[aria-roledescription="carousel"]');

const activeSlide = (page: Page) =>
  carousel(page).locator('[aria-roledescription="slide"][data-active]');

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
  expect(html).toContain('aria-roledescription="carousel"');
  expect(html).toContain('aria-roledescription="slide"');
});
