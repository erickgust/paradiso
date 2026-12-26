import { clsx as cn } from "cn/lite";
import { useHydrated } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { ComponentProps } from "react";
import { isDialogOpen } from "@/utils/is-dialog-open";

export function PageTitle({ className, ...props }: ComponentProps<"h1">) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [openedInApp] = useState(useHydrated());

  useEffect(() => {
    if (openedInApp && !isDialogOpen()) {
      heading.current?.focus({ preventScroll: true });
    }
  }, [openedInApp]);

  return <h1 ref={heading} tabIndex={-1} className={cn("outline-none", className)} {...props} />;
}
