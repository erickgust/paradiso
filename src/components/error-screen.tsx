import { Link, useRouter } from "@tanstack/react-router";

import { primaryButton, secondaryButton } from "@/components/button-styles";
import { PageTitle } from "@/components/page-title";
import { contentId } from "@/components/skip-link";
import { longestWordLength, titleLength } from "@/utils/longest-word";

type ErrorScreenProps = {
  onRetry?: () => void;
};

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
  text: "Não foi possível carregar esta página. Tente de novo em alguns segundos.",
};

export function RetryErrorScreen() {
  const router = useRouter();

  return <ErrorScreen onRetry={() => void router.invalidate()} />;
}

export function ErrorScreen({ onRetry }: ErrorScreenProps) {
  const { label, code, title, text } = onRetry ? failure : notFound;

  return (
    <main
      id={contentId}
      tabIndex={-1}
      className="mx-auto grid w-full max-w-360 gap-12 px-5 pt-8 pb-20 outline-none md:px-16 md:pt-16 lg:grid-cols-[minmax(0,28.5rem)_minmax(0,1fr)] lg:items-start lg:pt-12"
    >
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
          <PageTitle
            className="display-title font-normal"
            style={{
              "--longest-word": longestWordLength(title),
              "--title-length": titleLength(title),
            }}
          >
            {title}
          </PageTitle>
        </div>

        <p className="max-w-xl border-t border-rule pt-2.5 text-value">{text}</p>

        <div className="flex flex-col gap-2 sm:flex-row">
          {onRetry && (
            <button type="button" className={primaryButton} onClick={onRetry}>
              Tentar novamente
            </button>
          )}
          <Link to="/" className={onRetry ? secondaryButton : primaryButton}>
            {onRetry ? "Voltar ao início" : "Ver filmes em cartaz"}
          </Link>
        </div>
      </div>
    </main>
  );
}
