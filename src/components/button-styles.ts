const button =
  "flex h-11 cursor-pointer items-center justify-center gap-2.5 border px-4.5 text-xs mono no-underline transition-[transform,background-color,border-color,color] duration-150 ease-out-quint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink active:scale-97 motion-reduce:active:scale-100";

export const primaryButton = `${button} border-ink bg-ink text-white hover:bg-white hover:text-ink`;

export const secondaryButton = `${button} border-line bg-white text-ink hover:border-ink`;
