const steps: Array<{ maxLength: number; base: number; md: number }> = [
  { maxLength: 12, base: 72, md: 120 },
  { maxLength: 24, base: 56, md: 96 },
  { maxLength: 40, base: 44, md: 72 },
];

const longestTitle = { base: 36, md: 56 };

const segmenter = new Intl.Segmenter("pt-BR", { granularity: "grapheme" });

export function heroTitleSize(title: string) {
  const length = [...segmenter.segment(title.trim())].length;
  const { base, md } = steps.find((step) => length <= step.maxLength) ?? longestTitle;
  return { base, md };
}
