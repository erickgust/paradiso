import "@tanstack/react-start/server-only";
import { getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";
import { cdnCacheControl } from "@/utils/cache-policy";
import type { CachePolicy } from "@/utils/cache-policy";

export function respond<T>(policy: CachePolicy<T>, data: T) {
  const { seconds, cacheable } = policy.entry(data);

  if (cacheable && getRequestHeader("x-tsr-serverfn") === "true") {
    setResponseHeader("Netlify-CDN-Cache-Control", cdnCacheControl(seconds));
  }

  return data;
}
