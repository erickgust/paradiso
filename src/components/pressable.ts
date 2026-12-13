import { clsx as cn } from "cn/lite";

export const press =
  "cursor-pointer transition-transform duration-150 ease-out-quint active:scale-97 motion-reduce:active:scale-100";

export const pressable = cn(
  press,
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
);
