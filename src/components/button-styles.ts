import { clsx as cn } from "cn/lite";
import { pressable } from "@/components/pressable";

const button = cn(
  "flex h-11 items-center justify-center gap-2.5 border px-4.5 text-xs mono no-underline",
  pressable,
);

export const primaryButton = cn(
  button,
  "border-ink bg-ink text-white hover:bg-white hover:text-ink",
);

export const secondaryButton = cn(button, "border-line bg-white text-ink hover:border-ink");
