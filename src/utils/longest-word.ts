const segmenter = new Intl.Segmenter("pt-BR", { granularity: "grapheme" });

export function longestWordLength(text: string) {
  const lengths = text.split(/\s+/).map((word) => [...segmenter.segment(word)].length);

  return Math.max(1, ...lengths);
}

export function titleLength(text: string) {
  return Math.max(1, [...segmenter.segment(text.trim())].length);
}
