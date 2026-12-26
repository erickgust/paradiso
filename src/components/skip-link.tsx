import { clsx as cn } from "cn/lite";
import { secondaryButton } from "@/components/button-styles";

export const contentId = "conteudo";

export function SkipLink() {
  return (
    <a
      href={`#${contentId}`}
      onClick={(event) => {
        event.preventDefault();
        const content = document.querySelector<HTMLElement>(`#${contentId}`);
        content?.focus({ preventScroll: true });
        content?.scrollIntoView();
      }}
      className={cn("fixed top-2 left-2 z-50 not-focus:sr-only", secondaryButton)}
    >
      Pular para o conteúdo
    </a>
  );
}
