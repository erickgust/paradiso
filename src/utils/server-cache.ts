import type { CachePolicy } from "@/utils/cache-policy";

const maxAgeMs = 10 * 60 * 1000;

type Entry<T> = { expiresAt: number; value: Promise<T> };

export function createServerCache<T>(policy: CachePolicy<T>, maxEntries: number) {
  const entries = new Map<string, Entry<T>>();
  const ageMs = Math.min(policy.seconds * 1000, maxAgeMs);

  function forget(key: string, entry: Entry<T>) {
    if (entries.get(key) === entry) {
      entries.delete(key);
    }
  }

  return (key: string, load: () => Promise<T>): Promise<T> => {
    const now = Date.now();
    const cached = entries.get(key);

    if (cached !== undefined && cached.expiresAt > now) {
      return cached.value;
    }

    const value = load();
    const entry = { expiresAt: now + ageMs, value };

    entries.delete(key);
    entries.set(key, entry);

    const oldest = entries.keys().next().value;
    if (entries.size > maxEntries && oldest !== undefined) {
      entries.delete(oldest);
    }

    void value.then(
      (data) => {
        if (!policy.entry(data).cacheable) {
          forget(key, entry);
        }
      },
      () => {
        forget(key, entry);
      },
    );

    return value;
  };
}
