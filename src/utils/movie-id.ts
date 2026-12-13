export const movieIdPattern = /^\d+$/;

export function isMovieId(value: string) {
  return movieIdPattern.test(value);
}
