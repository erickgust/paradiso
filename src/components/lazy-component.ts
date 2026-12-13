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
  const prefetch = () =>
    load().then(
      () => true,
      () => false,
    );
  return [Component, prefetch] as const;
}
