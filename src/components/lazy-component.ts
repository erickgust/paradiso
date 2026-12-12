import { lazy } from "react";
import type { ComponentType } from "react";

export function lazyComponent<Props extends object>(load: () => Promise<ComponentType<Props>>) {
  const Component = lazy(() =>
    load()
      .then((loaded) => ({ default: loaded }))
      .catch(() => {
        window.location.reload();
        return new Promise<never>(() => {});
      }),
  );
  const prefetch = () => {
    load().catch(() => undefined);
  };
  return [Component, prefetch] as const;
}
