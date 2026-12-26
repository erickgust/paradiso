import { describe, expect, it } from "vitest";
import { gridStatus } from "./grid-status";

describe("gridStatus", () => {
  it("says the films are loading", () => {
    expect(gridStatus({ isLoading: true, total: 300, shown: 20 })).toBe("Carregando filmes");
  });

  it("says how many films there are and how many are on the page", () => {
    expect(gridStatus({ isLoading: false, total: 2689, shown: 40 })).toBe(
      "2.689 filmes. Mostrando 40.",
    );
  });

  it("says when no film matches", () => {
    expect(gridStatus({ isLoading: false, total: 0, shown: 0 })).toBe(
      "Nenhum filme encontrado com esses gêneros",
    );
  });
});
