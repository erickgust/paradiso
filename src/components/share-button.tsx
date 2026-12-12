import { useEffect, useState } from "react";
import ShareIcon from "@/assets/icons/share.svg?react";
import { secondaryButton } from "@/components/button-styles";

const copiedMs = 2000;

type ShareButtonProps = {
  title: string;
  className?: string;
};

export function ShareButton({ title, className = "" }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = setTimeout(() => setCopied(false), copiedMs);
    return () => clearTimeout(timer);
  }, [copied]);

  const share = async () => {
    const url = window.location.href;

    if (typeof navigator.share === "function") {
      await navigator.share({ title, url }).catch(() => {});
      return;
    }

    await navigator.clipboard
      .writeText(url)
      .then(() => setCopied(true))
      .catch(() => {});
  };

  return (
    <button
      type="button"
      onClick={() => void share()}
      className={`${secondaryButton} ${copied ? "" : "w-11 px-0"} lg:w-auto lg:px-4.5 ${className}`}
    >
      <ShareIcon aria-hidden="true" className="size-3.5 flex-none lg:size-3" />
      <span aria-live="polite" className={copied ? "" : "sr-only lg:not-sr-only"}>
        {copied ? <span className="animate-word-in">Link copiado</span> : "Compartilhar"}
      </span>
    </button>
  );
}
