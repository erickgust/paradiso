type Genre = { id: number; name: string };

export function genreName(genreIds: Array<number>, genres: Array<Genre>) {
  return genres.find((genre) => genre.id === genreIds[0])?.name ?? "";
}
