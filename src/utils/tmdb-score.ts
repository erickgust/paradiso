export function tmdbScore(voteAverage: number, voteCount: number): number | null {
  return voteCount === 0 ? null : Math.round(voteAverage * 10);
}
