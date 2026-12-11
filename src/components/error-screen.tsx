import { Link } from "@tanstack/react-router";

type ErrorScreenProps = {
  onRetry?: () => void;
};

export function ErrorScreen({ onRetry }: ErrorScreenProps) {
  return (
    <div className="flex h-[calc(100vh-57px)] flex-col items-center justify-center gap-2 md:h-[calc(100vh-73px)]">
      <h1 className="font-bold">Ocorreu um erro!</h1>
      {onRetry && (
        <button type="button" className="text-blue-500 hover:underline" onClick={onRetry}>
          Tentar novamente
        </button>
      )}
      <Link to="/" className="text-blue-500 hover:underline">
        Voltar para a página inicial
      </Link>
    </div>
  );
}
