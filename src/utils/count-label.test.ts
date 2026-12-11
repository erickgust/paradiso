import { describe, expect, it } from "vitest";
import { countLabel, filmCount } from "./count-label";

describe("countLabel", () => {
  it("uses the singular for one", () => {
    expect(countLabel(1, "filme", "filmes")).toBe("1 filme");
  });

  it("uses the plural for zero and many", () => {
    expect(countLabel(0, "voto", "votos")).toBe("0 votos");
    expect(countLabel(2, "voto", "votos")).toBe("2 votos");
  });

  it("groups thousands the Brazilian way", () => {
    expect(countLabel(1_234_567, "filme", "filmes")).toBe("1.234.567 filmes");
  });
});

describe("filmCount", () => {
  it("counts films exactly up to TMDB's cap", () => {
    expect(filmCount(2689)).toBe("2.689 filmes");
    expect(filmCount(20_000)).toBe("20.000 filmes");
  });

  it("says more than 20.000 once TMDB caps the total", () => {
    expect(filmCount(20_001)).toBe("Mais de 20.000 filmes");
  });
});
