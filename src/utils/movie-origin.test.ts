import { describe, expect, it } from "vitest";
import { movieOrigin } from "./movie-origin";

describe("movieOrigin", () => {
  it("names the country and the language in Portuguese", () => {
    expect(movieOrigin("US", "en")).toBe("Estados Unidos · Inglês");
  });

  it("shows the language alone when there is no country", () => {
    expect(movieOrigin("", "pt")).toBe("Português");
  });

  it("shows the country alone when TMDB's language code is not a real one", () => {
    expect(movieOrigin("KR", "cn")).toBe("Coreia do Sul");
  });

  it("is empty when neither code is known", () => {
    expect(movieOrigin("", "xx")).toBe("");
  });

  it("ignores malformed codes instead of throwing", () => {
    expect(movieOrigin("1", "")).toBe("");
  });
});
