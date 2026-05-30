import type { Paper, SearchFilters, SourceId } from "../types";

export function makePaperId(source: SourceId, externalId: string): string {
  return `${source}:${externalId}`;
}

export function truncateAbstract(text: string, max = 400): string {
  if (text.length <= max) return text;
  return text.slice(0, max).trim() + "…";
}

export function buildPaper(partial: Omit<Paper, "sources"> & { sources?: SourceId[] }): Paper {
  return {
    ...partial,
    sources: partial.sources ?? [partial.source],
  };
}

/** Per-page size for each source */
export const PAGE_SIZE = 20;

export function getEnv(key: string): string | undefined {
  return process.env[key]?.trim() || undefined;
}

export function politeUserAgent(): string {
  const email = getEnv("CONTACT_EMAIL") ?? "paperfront@example.com";
  return `PaperFront/1.0 (mailto:${email}; https://paperfront.app)`;
}

export async function fetchJson<T>(
  url: string,
  init?: RequestInit & { timeoutMs?: number }
): Promise<T> {
  const { timeoutMs = 15000, ...rest } = init ?? {};
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...rest,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "User-Agent": politeUserAgent(),
        ...rest.headers,
      },
      next: { revalidate: 0 },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export function yearFromFilters(filters: SearchFilters): { from?: number; to?: number } {
  return {
    from: filters.dateFrom ? parseInt(filters.dateFrom.slice(0, 4), 10) : undefined,
    to: filters.dateTo ? parseInt(filters.dateTo.slice(0, 4), 10) : undefined,
  };
}
