import type { Locator, Page } from "@playwright/test";
import {
  activeSlide,
  carousel,
  cdnCacheControl,
  expect,
  failServerFns,
  fixedRevealDelay,
  holdServerFns,
  movieCards,
  openDelay,
  test,
  waitForMovieGrid,
} from "./fixtures";

const recommendationLink = (page: Page) =>
  page.locator("section:has(h2:has-text('Descubra mais')) article h3 a").first();

const loadingMovie = (page: Page) =>
  page.getByRole("status").filter({ hasText: /^Carregando filme$/ });

test("/550 is rendered on the server and shows the movie details", async ({ page, request }) => {
  const html = await (await request.get("/550")).text();
  expect(html).toMatch(/<title>Clube da Luta - Paradiso<\/title>/);

  await page.goto("/550");

  await expect(page.locator("h1")).toHaveText("Clube da Luta");
  await expect(page.locator("h2", { hasText: "Detalhes" })).toBeVisible();
  await expect(
    page.getByRole("img", { name: /^Nota no TMDB: \d+, de [\d.]+ votos$/ }).first(),
  ).toBeAttached();
  await expect(page.locator("h2", { hasText: "Descubra mais" })).toBeVisible();
  const crew = page.locator("section:has(h2:has-text('Detalhes')) dl");
  await expect(crew.locator("dt", { hasText: "Direção" })).toBeVisible();
  await expect(crew.locator("dd", { hasText: "David Fincher" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Assistir ao trailer" })).toHaveAttribute(
    "href",
    /^https:\/\/www\.youtube\.com\/watch\?v=/,
  );
});

test("a recommendation link opens that movie", async ({ page }) => {
  await page.goto("/550");

  const recommendation = recommendationLink(page);
  const title = await recommendation.innerText();
  await recommendation.click();

  await expect(page.locator("h1")).toHaveText(title);
});

test("opening another movie swaps the poster at once, over the card's cached image only when opened from a card", async ({
  page,
}) => {
  await page.goto("/550");
  const placeholder = page.locator("[data-poster-hero] img[alt='']");
  await expect(page.locator("[data-poster-hero] img[alt^='Pôster de']")).toBeAttached();
  await expect(placeholder).toHaveCount(0);

  const card = page.locator("section:has(h2:has-text('Descubra mais')) article").first();
  const cardPoster = card.locator("img");
  test.skip((await cardPoster.count()) === 0, "the recommendation has no poster on TMDB");
  const cardSrcSet = await cardPoster.getAttribute("srcset");
  const cardSizes = await cardPoster.getAttribute("sizes");
  const oldPoster = await page.locator("[data-poster-hero] img[alt^='Pôster de']").elementHandle();

  const recommendation = card.locator("h3 a");
  const title = await recommendation.innerText();
  await recommendation.click();
  await expect(page.locator("h1")).toHaveText(title);

  expect(await oldPoster?.evaluate((img) => img.isConnected)).toBe(false);
  await expect(placeholder).toHaveAttribute("srcset", cardSrcSet ?? "");
  await expect(placeholder).toHaveAttribute("sizes", cardSizes ?? "");

  await page.reload();
  await expect(page.locator("h1")).toHaveText(title);
});

test("opening a film and going back focus each page's heading", async ({ page }) => {
  await page.goto("/");
  await waitForMovieGrid(page);
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).not.toBeFocused();
  const card = movieCards(page).first().locator("h3 a");
  const title = await card.innerText();

  await card.click();
  await expect(heading).toHaveText(title);
  await expect(heading).toBeFocused();

  await page.goBack();
  await waitForMovieGrid(page);
  await expect(heading).toBeFocused();
});

for (const path of ["/abc", "/999999999"]) {
  test(`${path} answers 404 with the error screen`, async ({ page }) => {
    const response = await page.goto(path);

    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "Saiu de cartaz" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Tentar novamente" })).toHaveCount(0);
    await expect(page).toHaveTitle("Página não encontrada - Paradiso");
  });
}

test("an unknown nested route shows the error screen", async ({ page }) => {
  await page.goto("/foo/bar");

  await expect(page.getByRole("heading", { level: 1, name: "Saiu de cartaz" })).toBeVisible();
  await expect(page).toHaveTitle("Página não encontrada - Paradiso");
});

test("successful pages are cacheable on the cdn and failures are not", async ({ request }) => {
  test.skip(
    !!process.env.BASE_URL,
    "a deployed CDN may not pass its own cache header through to clients",
  );

  const movie = await request.get("/550");
  expect(movie.headers()["netlify-cdn-cache-control"]).toBe(cdnCacheControl(3600));

  const home = await request.get("/");
  expect(home.headers()["netlify-cdn-cache-control"]).toBe(cdnCacheControl(3600));

  const missing = await request.get("/abc");
  expect(missing.status()).toBe(404);
  expect(missing.headers()["netlify-cdn-cache-control"]).toBeUndefined();
});

test("/550 defers the trailer thumbnail and recommendation posters", async ({ page }) => {
  await page.goto("/550");

  const thumbnail = page.locator("section:has(h2:has-text('Vídeos')) img").first();
  await expect(thumbnail).toHaveAttribute("loading", "lazy");
  await expect(thumbnail).toHaveAttribute("src", /^https:\/\/i\.ytimg\.com\/vi\//);

  const poster = page.locator("section:has(h2:has-text('Descubra mais')) article img").first();
  await expect(poster).toHaveAttribute("loading", "lazy");
  await expect(poster).toHaveAttribute("srcset", / 440w/);
});

test("a movie that failed to load can be retried", async ({ page }) => {
  await page.goto("/");
  await waitForMovieGrid(page);

  await failServerFns(page);
  await movieCards(page).locator("a").first().click();

  const retry = page.getByRole("button", { name: "Tentar novamente" });
  await expect(retry).toBeVisible();
  await expect(page).toHaveTitle("Erro ao carregar - Paradiso");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("Sessão interrompida");
  await expect(heading).toBeFocused();

  await page.unrouteAll();
  await retry.click();

  await expect(page.getByRole("heading", { name: "Detalhes" })).toBeVisible();
  await expect(heading).toBeFocused();
});

test("a movie that is loading shows its skeleton at the top, under the regular header", async ({
  page,
}) => {
  await page.goto("/");
  await waitForMovieGrid(page);
  await movieCards(page).nth(4).scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

  await holdServerFns(page);
  await movieCards(page).locator("h3 a").nth(4).click();

  await expect(loadingMovie(page)).toBeAttached();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.locator("h2", { hasText: "Descubra mais" })).toBeVisible();
  await expect(page.locator("header")).toHaveCSS("position", "static");
});

test("a movie opened from a card shows its poster and title while it loads", async ({ page }) => {
  await page.goto("/");
  await waitForMovieGrid(page);
  const card = movieCards(page)
    .filter({ has: page.locator("img") })
    .first();
  const title = (await card.locator("h3").textContent()) ?? "";
  const posterSrc = await card.locator("img").getAttribute("src");
  const genre = (await card.locator("span.cap span").first().textContent()) ?? "";
  const dated = (await card.locator("span.cap span").nth(1).textContent()) ?? "";
  const caption = [genre, /\d{4}/.exec(dated)?.[0]].filter(Boolean).join(" · ");
  await holdServerFns(page);
  await card.locator("h3 a").click();
  await expect(loadingMovie(page)).toBeAttached();
  await expect(page.locator("[data-poster-hero] img")).toHaveAttribute("src", posterSrc ?? "");
  await expect(page.locator("main[data-pending]").getByText(title, { exact: true })).toBeVisible();
  await expect(
    page.locator("main[data-pending]").getByText(caption, { exact: true }),
  ).toBeVisible();
});

test("on mobile a loading movie without a preview keeps the header in ink", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(carousel(page)).toBeVisible();

  await holdServerFns(page);
  await activeSlide(page).getByRole("link", { name: "Detalhes" }).click();

  const header = page.locator("header");
  await expect(loadingMovie(page)).toBeAttached();
  await expect(header).toHaveCSS("position", "absolute");
  await expect(header).toHaveCSS("color", "rgb(10, 10, 10)");
});

test("on mobile a loading movie opened from a card puts a cream header over its poster", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await waitForMovieGrid(page);

  await holdServerFns(page);
  await movieCards(page).locator("h3 a").first().click();

  const header = page.locator("header");
  await expect(loadingMovie(page)).toBeAttached();
  await expect(header).toHaveCSS("position", "absolute");
  await expect(header).toHaveCSS("color", "rgb(242, 240, 234)");

  await page.unrouteAll();
  await page.goto("/550");
  await expect(header).toHaveCSS("position", "absolute");
  await expect(header).toHaveCSS("color", "rgb(242, 240, 234)");
});

const castViewport = (page: Page) =>
  page.locator('[aria-label="Elenco"] [data-slot="carousel-viewport"]');

const settledScrollLeft = (viewport: Locator) =>
  viewport.evaluate(async (element) => {
    let last = -1;
    while (element.scrollLeft !== last) {
      last = element.scrollLeft;
      await new Promise((resolve) => {
        setTimeout(resolve, 200);
      });
    }
    return last;
  });

test("the cast carousel pages through the actors", async ({ page }) => {
  await page.goto("/550");

  const cast = castViewport(page);
  await expect
    .poll(() => page.locator('[aria-label="Elenco"] [data-slot="carousel-item"]').count())
    .toBeGreaterThan(6);
  await expect(cast.getByText(/^como /)).toHaveCount(0);

  await page.getByRole("button", { name: "Mais atores" }).click();
  await expect.poll(() => cast.evaluate((viewport) => viewport.scrollLeft)).toBeGreaterThan(0);

  await page.getByRole("button", { name: "Atores anteriores" }).click();
  await expect.poll(() => cast.evaluate((viewport) => viewport.scrollLeft)).toBe(0);
});

test("the cast carousel arrows work on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/550");

  const cast = castViewport(page);
  await page.getByRole("button", { name: "Mais atores" }).click();
  await expect.poll(() => cast.evaluate((viewport) => viewport.scrollLeft)).toBeGreaterThan(0);
});

test("the cast carousel starts at the first actor after opening another movie", async ({
  page,
}) => {
  await page.goto("/550");

  const cast = castViewport(page);
  await page.getByRole("button", { name: "Mais atores" }).click();
  await expect.poll(() => cast.evaluate((viewport) => viewport.scrollLeft)).toBeGreaterThan(0);
  expect(await settledScrollLeft(cast)).toBeGreaterThan(0);

  const recommendation = recommendationLink(page);
  const title = await recommendation.innerText();
  await recommendation.click();
  await expect(page.locator("h1")).toHaveText(title);

  test.skip((await cast.count()) === 0, "the recommended movie has no cast on TMDB");
  await expect.poll(() => cast.evaluate((viewport) => viewport.scrollLeft)).toBe(0);
});

test("the videos rail starts at the first video after opening another movie", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/550");

  const videos = page.locator("section:has(#videos) .rail");
  await videos.evaluate((rail) => {
    rail.scrollLeft = rail.scrollWidth;
  });
  expect(await settledScrollLeft(videos)).toBeGreaterThan(0);

  const recommendation = recommendationLink(page);
  const title = await recommendation.innerText();
  await recommendation.click();
  await expect(page.locator("h1")).toHaveText(title);

  test.skip((await videos.count()) === 0, "the recommended movie has no videos on TMDB");
  await expect.poll(() => videos.evaluate((rail) => rail.scrollLeft)).toBe(0);
});

test("the synopsis starts collapsed after opening another movie", async ({ page, request }) => {
  await page.goto("/");
  const paths = await movieCards(page)
    .locator("h3 a")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
  let path = "";
  for (const candidate of paths) {
    if ((await (await request.get(candidate)).text()).includes("(ver mais)")) {
      path = candidate;
      break;
    }
  }
  test.skip(path === "", "no popular movie has a synopsis long enough to expand");

  await page.goto(path);
  const title = await page.locator("h1").innerText();
  await page.getByRole("button", { name: "(ver mais)" }).click();
  await expect(page.getByRole("button", { name: "(ver menos)" })).toBeVisible();

  const recommendation = recommendationLink(page);
  test.skip((await recommendation.count()) === 0, "the movie has no recommendations");
  const next = await recommendation.innerText();
  await recommendation.click();
  await expect(page.locator("h1")).toHaveText(next);

  await page.goBack();
  await expect(page.locator("h1")).toHaveText(title);
  await expect(page.getByRole("button", { name: "(ver mais)" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
});

test("/550 shows the country and original language", async ({ page }) => {
  await page.goto("/550");

  const crew = page.locator("section:has(h2:has-text('Detalhes')) dl");
  await expect(crew.locator("dt", { hasText: "País · Idioma" })).toBeVisible();
  await expect(crew.locator("div:has(> dt:has-text('País · Idioma')) > dd")).toHaveText(
    "Estados Unidos · Inglês",
  );
});

test("/550 lists up to three videos with the trailer first", async ({ page }) => {
  await page.goto("/550");

  const section = page.locator("section:has(h2:has-text('Vídeos'))");
  const tiles = section.locator("a");
  await expect(tiles.first()).toBeVisible();

  const count = await tiles.count();
  expect(count).toBeGreaterThanOrEqual(1);
  expect(count).toBeLessThanOrEqual(3);
  await expect(section.getByText(/^\d vídeos?$/)).toHaveText(
    count === 1 ? "1 vídeo" : `${count} vídeos`,
  );
  await expect(tiles.first().locator(".cap")).toHaveText("Trailer");
  await expect(tiles.first().locator("[lang]")).toHaveAttribute("lang", /^(pt-BR|en)$/);

  const hrefs = await tiles.evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  for (const href of hrefs) {
    expect(href).toMatch(/^https:\/\/www\.youtube\.com\/watch\?v=/);
  }
});

test("/550 preconnects to the image host and fetches the poster first", async ({ request }) => {
  const html = await (await request.get("/550")).text();

  expect(html).toContain('<link rel="preconnect" href="https://image.tmdb.org"');
  expect(html).toMatch(
    /<img[^>]*fetchPriority="high"[^>]*alt="Pôster de|<img[^>]*alt="Pôster de[^>]*fetchPriority="high"/,
  );
});

test("/550 shows up to three TMDB reviews, rendered on the server", async ({ page, request }) => {
  const html = await (await request.get("/550")).text();
  expect(html).toContain('id="reviews"');

  await page.goto("/550");

  const section = page.locator("section:has(h2:has-text('Reviews'))");
  const cards = section.locator("article");
  await expect(cards.first()).toBeVisible();
  expect(await cards.count()).toBeLessThanOrEqual(3);

  await expect(
    section.getByRole("link", {
      name: /^(Ler a review no TMDB|Todas as [\d.]+ reviews no TMDB)$/,
    }),
  ).toHaveAttribute("href", "https://www.themoviedb.org/movie/550/reviews");

  const hrefs = await cards
    .getByRole("link", { name: /^Ler no TMDB: review de .+$/ })
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(hrefs.length).toBe(await cards.count());
  for (const href of hrefs) {
    expect(href).toMatch(/^https:\/\/www\.themoviedb\.org\/review\//);
  }
  await expect(cards.first().locator("p")).toHaveAttribute("lang", "en");
});

for (const width of [375, 1440]) {
  test(`/550 shows the TMDB score at 64px at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/550");

    const score = page.getByRole("img", { name: /^Nota no TMDB:/ }).filter({ visible: true });
    await expect(score.locator("span").nth(1)).toHaveCSS("font-size", "64px");
  });
}

test("/550 plays the trailer in a modal and closes it", async ({ page }) => {
  await page.goto("/550");

  const trailer = page.getByRole("link", { name: "Assistir ao trailer" });
  await trailer.click();

  const player = page.getByRole("dialog", { name: "Trailer de Clube da Luta" });
  await expect(player).toBeVisible();
  await expect(player.locator("iframe")).toHaveAttribute(
    "src",
    /^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]+\?autoplay=1/,
  );
  expect(page.url()).toMatch(/\/550$/);

  await page.keyboard.press("Escape");
  await expect(player).toBeHidden();
  await expect(trailer).toBeFocused();
});

test("/550 loads the dialog code only when a video is about to open", async ({ page }) => {
  const scripts: Array<Promise<string>> = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script") {
      scripts.push(response.text());
    }
  });
  const loadedDialogCode = async () =>
    (await Promise.all(scripts)).some((script) => script.includes("aria-modal"));

  await page.goto("/550");
  await page.waitForLoadState("networkidle");
  expect(await loadedDialogCode()).toBe(false);

  await page.getByRole("link", { name: "Assistir ao trailer" }).click();
  await expect(page.getByRole("dialog", { name: "Trailer de Clube da Luta" })).toBeVisible();
  expect(await loadedDialogCode()).toBe(true);
});

test("/550 opens the trailer at once the first time after its code has loaded", async ({
  page,
}) => {
  await page.goto("/550");
  await page.waitForLoadState("networkidle");
  const trailer = page.getByRole("link", { name: "Assistir ao trailer" });
  await trailer.hover();
  await page.waitForLoadState("networkidle");

  expect(await openDelay(trailer)).toBeLessThan(fixedRevealDelay);
});

test("/550 has share tags pointing at its own image, rendered on the server", async ({
  request,
}) => {
  const html = await (await request.get("/550")).text();
  const tag = (property: string) =>
    html.match(new RegExp(`<meta property="${property}" content="([^"]*)"`))?.[1];

  expect(tag("og:title")).toBe("Clube da Luta (1999)");
  expect(tag("og:type")).toBe("video.movie");
  expect(tag("og:image")).toMatch(/^https?:\/\/[^/]+\/og\/film\/550\.jpg$/);
  expect(tag("og:image:alt")).toContain("David Fincher");
  expect(tag("og:description")?.length).toBeLessThanOrEqual(160);
  expect(html.match(/property="og:title"/g)).toHaveLength(1);

  const image = await request.get(new URL(tag("og:image") ?? "").pathname);
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"]).toBe("image/jpeg");
});

test("the home page shares the static image", async ({ request }) => {
  const html = await (await request.get("/")).text();

  expect(html).toMatch(/<meta property="og:image" content="https?:\/\/[^/]+\/og\/home\.jpg"/);
  const image = await request.get("/og/home.jpg");
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"]).toBe("image/jpeg");
});

test("an unknown movie has no share image", async ({ request }) => {
  expect((await request.get("/og/film/999999999.jpg")).status()).toBe(404);
});

test("share copies the page link where the share sheet is missing", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: undefined });
  });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/550");

  await page.getByRole("button", { name: "Compartilhar" }).click();

  await expect(page.getByRole("button", { name: "Link copiado" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());
  await expect(page.getByRole("button", { name: "Compartilhar" })).toBeVisible();
});

test("share says so when the link can't be copied", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: undefined });
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new Error("denied")) },
    });
  });
  await page.goto("/550");

  await page.getByRole("button", { name: "Compartilhar" }).click();

  await expect(page.getByRole("alert")).toHaveText("Não foi possível copiar o link.");
});

test("the copied label only fades with reduced motion", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: undefined });
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/550");

  await page.getByRole("button", { name: "Compartilhar" }).click();

  const copied = page.getByRole("button", { name: "Link copiado" });
  await expect(copied.locator("svg")).toHaveCSS("animation-name", "fade-in");
  await expect(copied.getByText("Link copiado").last()).toHaveCSS("animation-name", "fade-in");
});

test("/550 genre links are at least 24px tall", async ({ page }) => {
  await page.goto("/550");

  const genres = page.locator("dd a[href*='genres=']").filter({ visible: true });
  await expect(genres.first()).toBeVisible();
  const heights = await genres.evaluateAll((links) =>
    links.map((link) => link.getBoundingClientRect().height),
  );
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(24);
});

test("share opens the share sheet with the page link", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", {
      value: (data: ShareData) => {
        sessionStorage.setItem("shared", JSON.stringify(data));
        return Promise.resolve();
      },
    });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/550");

  await page.getByRole("button", { name: "Compartilhar" }).click();

  await expect
    .poll(() => page.evaluate(() => sessionStorage.getItem("shared")))
    .toBe(JSON.stringify({ title: "Clube da Luta", url: page.url() }));
});
