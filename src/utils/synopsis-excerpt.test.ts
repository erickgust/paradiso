import { describe, expect, it } from "vitest";
import { synopsisExcerpt } from "./synopsis-excerpt";

describe("synopsisExcerpt", () => {
  it("keeps a short synopsis whole", () => {
    expect(synopsisExcerpt("Um filme curto. Com duas frases.", 40)).toBeNull();
  });

  it("cuts at the sentence end closest to the limit", () => {
    const text = "Primeira frase aqui. Segunda frase maior. Terceira frase final do texto.";

    expect(synopsisExcerpt(text, 38)).toBe("Primeira frase aqui. Segunda frase maior.");
    expect(synopsisExcerpt(text, 22)).toBe("Primeira frase aqui.");
  });

  it("ignores an ellipsis that runs into the same sentence", () => {
    const text = "Ele salva a Terra… mas não sozinho. Uma amizade nasce no caminho até o fim.";

    expect(synopsisExcerpt(text, 18)).toBe("Ele salva a Terra… mas não sozinho.");
  });

  it("keeps a synopsis with no sentence end whole", () => {
    expect(synopsisExcerpt("uma frase longa sem ponto final nenhum", 10)).toBeNull();
  });
});
