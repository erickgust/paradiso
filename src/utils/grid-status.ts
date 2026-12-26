import { filmCount } from "@/utils/count-label";

type GridState = { isLoading: boolean; total: number; shown: number };

export const noFilmsFound = "Nenhum filme encontrado com esses gêneros";

export function gridStatus({ isLoading, total, shown }: GridState) {
  if (isLoading) {
    return "Carregando filmes";
  }

  return shown === 0 ? noFilmsFound : `${filmCount(total)}. Mostrando ${shown}.`;
}
