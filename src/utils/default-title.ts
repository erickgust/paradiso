type Match = { status: string; _notFound?: boolean };

export function defaultTitle(matches: Array<Match>) {
  if (matches.some((match) => match._notFound === true)) {
    return "Página não encontrada - Paradiso";
  }

  return matches.some((match) => match.status === "error")
    ? "Erro ao carregar - Paradiso"
    : "Início - Paradiso";
}
