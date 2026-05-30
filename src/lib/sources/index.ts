import type { SearchFilters, SourceId, SourceSearchResult } from "../types";
import { searchArxiv } from "./arxiv";
import { searchCrossref } from "./crossref";
import { searchEuropePmc } from "./europepmc";
import { searchOpenAlex } from "./openalex";
import { searchPubMed } from "./pubmed";
import { searchSemanticScholar } from "./semantic-scholar";

export type SourceSearcher = (
  query: string,
  page: number,
  filters: SearchFilters,
  extra?: { europePmcCursor?: string }
) => Promise<SourceSearchResult>;

const searchers: Record<SourceId, SourceSearcher> = {
  openalex: searchOpenAlex,
  "semantic-scholar": searchSemanticScholar,
  arxiv: searchArxiv,
  pubmed: searchPubMed,
  crossref: searchCrossref,
  europepmc: (q, p, f, extra) =>
    searchEuropePmc(q, p, f, extra?.europePmcCursor),
};

export async function searchSource(
  source: SourceId,
  query: string,
  page: number,
  filters: SearchFilters,
  extra?: { europePmcCursor?: string }
): Promise<SourceSearchResult> {
  const fn = searchers[source];
  return fn(query, page, filters, extra);
}

export async function searchAllSources(
  query: string,
  page: number,
  filters: SearchFilters,
  extra?: { europePmcCursor?: string }
): Promise<SourceSearchResult[]> {
  const sources = filters.sources.length ? filters.sources : (Object.keys(searchers) as SourceId[]);

  const results = await Promise.allSettled(
    sources.map((source) => searchSource(source, query, page, { ...filters, sources: [source] }, extra))
  );

  return results.map((r, i) => {
    const source = sources[i];
    if (r.status === "fulfilled") return r.value;
    return {
      source,
      papers: [],
      page,
      hasMore: false,
      error: r.reason instanceof Error ? r.reason.message : "Unknown error",
    };
  });
}
