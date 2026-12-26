import { describe, expect, it } from "vitest";
import { defaultTitle } from "./default-title";

describe("defaultTitle", () => {
  it("names the home page when every route loaded", () => {
    expect(defaultTitle([{ status: "success" }, { status: "success" }])).toBe("Início - Paradiso");
  });

  it("says the page was not found", () => {
    expect(defaultTitle([{ status: "success", _notFound: true }, { status: "pending" }])).toBe(
      "Página não encontrada - Paradiso",
    );
  });

  it("says the page failed to load", () => {
    expect(defaultTitle([{ status: "success" }, { status: "error" }])).toBe(
      "Erro ao carregar - Paradiso",
    );
  });
});
