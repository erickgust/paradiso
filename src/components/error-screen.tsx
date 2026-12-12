import { Link } from "@tanstack/react-router";

import { longestWordLength } from "@/utils/longest-word";

type ErrorScreenProps = {
  onRetry?: () => void;
};

const button =
  "flex h-11 cursor-pointer items-center justify-center border px-4.5 text-xs mono no-underline transition-[transform,background-color,border-color,color] duration-150 ease-out-quint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink active:scale-97 motion-reduce:active:scale-100";

const primary = `${button} border-ink bg-ink text-white hover:bg-white hover:text-ink`;

const secondary = `${button} border-line bg-white text-ink hover:border-ink`;

const notFound = {
  label: "Erro 404",
  code: "404",
  title: "Saiu de cartaz",
  text: "Esta página não existe. O endereço pode estar errado, ou o filme não está mais no TMDB.",
};

const failure = {
  label: "Erro",
  code: "Sem sinal",
  title: "Sessão interrompida",
  text: "Não conseguimos falar com o TMDB agora. Tente de novo em alguns segundos.",
};

export function ErrorScreen({ onRetry }: ErrorScreenProps) {
  const { label, code, title, text } = onRetry ? failure : notFound;

  return (
    <main className="mx-auto grid w-full max-w-360 gap-12 px-5 pt-8 pb-20 md:px-16 md:pt-16 lg:grid-cols-[minmax(0,28.5rem)_minmax(0,1fr)] lg:items-start lg:pt-12">
      <div
        aria-hidden="true"
        className="hidden aspect-2/3 flex-col justify-between bg-ink p-6 text-cream lg:flex"
      >
        <span className="text-xs mono text-dim">{label}</span>
        <span className="text-poster-lg font-medium text-balance uppercase">{code}</span>
      </div>

      <div className="flex min-w-0 flex-col gap-6 lg:gap-10">
        <div className="@container flex flex-col gap-1 lg:gap-0">
          <span className="cap text-muted">{label}</span>
          <h1
            className="display-title font-normal"
            style={{ "--longest-word": longestWordLength(title) }}
          >
            {title}
          </h1>
        </div>

        <p className="max-w-xl border-t border-rule pt-2.5 text-value">{text}</p>

        <div className="flex flex-col gap-2 sm:flex-row">
          {onRetry && (
            <button type="button" className={primary} onClick={onRetry}>
              Tentar novamente
            </button>
          )}
          <Link to="/" className={onRetry ? secondary : primary}>
            {onRetry ? "Voltar ao início" : "Ver filmes em cartaz"}
          </Link>
        </div>
      </div>
    </main>
  );
}
