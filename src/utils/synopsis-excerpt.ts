const sentenceEnd = /[.!?…](?=\s+\p{Lu})/gu;

export function synopsisExcerpt(text: string, limit = 300) {
  if (text.length <= limit) {
    return null;
  }

  const ends = [...text.matchAll(sentenceEnd)].map((match) => match.index + 1);
  const closest = ends.toSorted((a, b) => Math.abs(a - limit) - Math.abs(b - limit))[0];

  return closest === undefined ? null : text.slice(0, closest);
}
