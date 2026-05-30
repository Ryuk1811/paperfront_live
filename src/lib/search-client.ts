import type { SearchFilters, UnifiedSearchResponse } from "./types";

export function buildSearchParams(
  query: string,
  page: number,
  filters: SearchFilters,
  extra?: { europePmcCursor?: string }
): string {
  const params = new URLSearchParams({ q: query, page: String(page) });

  if (filters.sources.length && filters.sources.length < 6) {
    params.set("sources", filters.sources.join(","));
  } else {
    params.set("sources", "all");
  }

  if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
  if (filters.dateTo) params.set("dateTo", filters.dateTo);
  if (filters.authors) params.set("authors", filters.authors);
  if (filters.openAccess) params.set("openAccess", "true");
  if (filters.minCitations) params.set("minCitations", String(filters.minCitations));
  if (filters.journal) params.set("journal", filters.journal);
  if (filters.doi) params.set("doi", filters.doi);
  if (filters.pmid) params.set("pmid", filters.pmid);
  if (filters.arxivId) params.set("arxivId", filters.arxivId);
  if (filters.language) params.set("language", filters.language);
  if (filters.keywords?.length) params.set("keywords", filters.keywords.join(","));
  if (filters.fields?.length) params.set("fields", filters.fields.join(","));
  if (filters.publicationTypes?.length) {
    params.set("publicationTypes", filters.publicationTypes.join(","));
  }
  if (filters.arxivCategories?.length) {
    params.set("arxivCategories", filters.arxivCategories.join(","));
  }
  if (extra?.europePmcCursor) params.set("europePmcCursor", extra.europePmcCursor);

  return params.toString();
}

export async function fetchSearch(
  query: string,
  page: number,
  filters: SearchFilters,
  extra?: { europePmcCursor?: string }
): Promise<UnifiedSearchResponse> {
  const qs = buildSearchParams(query, page, filters, extra);
  const res = await fetch(`/api/search?${qs}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Search failed (${res.status})`);
  }
  return res.json();
}
