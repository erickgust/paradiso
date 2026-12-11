const numberFormat = new Intl.NumberFormat("pt-BR");

export function countLabel(count: number, singular: string, plural: string) {
  return `${numberFormat.format(count)} ${count === 1 ? singular : plural}`;
}

const tmdbTotalCap = 20_000;

export function filmCount(total: number) {
  return total > tmdbTotalCap
    ? `Mais de ${numberFormat.format(tmdbTotalCap)} filmes`
    : countLabel(total, "filme", "filmes");
}
