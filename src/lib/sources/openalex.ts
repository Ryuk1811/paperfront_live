import type { Paper, SearchFilters, SourceSearchResult } from "../types";
import { buildPaper, fetchJson, getEnv, makePaperId, PAGE_SIZE, yearFromFilters } from "./utils";

interface OpenAlexWork {
  id: string;
  doi?: string | null;
  title?: string | null;
  publication_year?: number | null;
  publication_date?: string | null;
  cited_by_count?: number | null;
  open_access?: { is_oa?: boolean; oa_url?: string | null };
  primary_location?: {
    source?: { display_name?: string | null };
    pdf_url?: string | null;
    landing_page_url?: string | null;
  };
  authorships?: Array<{
    author?: { display_name?: string | null };
  }>;
  abstract_inverted_index?: Record<string, number[]> | null;
  type?: string | null;
  concepts?: Array<{ display_name?: string | null }>;
  language?: string | null;
}

interface OpenAlexResponse {
  meta?: { count?: number };
  results?: OpenAlexWork[];
}

function reconstructAbstract(index: Record<string, number[]> | null | undefined): string | undefined {
  if (!index) return undefined;
  const pairs: [number, string][] = [];
  for (const [word, positions] of Object.entries(index)) {
    for (const pos of positions) pairs.push([pos, word]);
  }
  pairs.sort((a, b) => a[0] - b[0]);
  return pairs.map(([, w]) => w).join(" ");
}

function buildOpenAlexFilter(filters: SearchFilters): string[] {
  const parts: string[] = [];
  const { from, to } = yearFromFilters(filters);
  if (from) parts.push(`from_publication_date:${from}-01-01`);
  if (to) parts.push(`to_publication_date:${to}-12-31`);
  if (filters.openAccess) parts.push("open_access.is_oa:true");
  if (filters.minCitations) parts.push(`cited_by_count:>${filters.minCitations}`);
  if (filters.doi) parts.push(`doi:${filters.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, "")}`);
  if (filters.language) parts.push(`language:${filters.language}`);
  if (filters.journal) parts.push(`primary_location.source.display_name.search:${filters.journal}`);
  if (filters.publicationTypes?.length) {
    parts.push(`type:${filters.publicationTypes.join("|")}`);
  }
  return parts;
}

export async function searchOpenAlex(
  query: string,
  page: number,
  filters: SearchFilters
): Promise<SourceSearchResult> {
  const start = Date.now();
  const mailto = getEnv("CONTACT_EMAIL");
  const params = new URLSearchParams({
    search: query,
    per_page: String(PAGE_SIZE),
    page: String(page),
  });
  if (mailto) params.set("mailto", mailto);

  const filterParts = buildOpenAlexFilter(filters);
  if (filters.authors) {
    params.set("search", `${query} ${filters.authors}`);
  }
  if (filterParts.length) params.set("filter", filterParts.join(","));

  const url = `https://api.openalex.org/works?${params}`;
  const data = await fetchJson<OpenAlexResponse>(url);

  const papers: Paper[] = (data.results ?? []).map((w) => {
    const externalId = w.id.replace("https://openalex.org/", "");
    const doi = w.doi?.replace("https://doi.org/", "");
    return buildPaper({
      id: makePaperId("openalex", externalId),
      source: "openalex",
      externalId,
      title: w.title ?? "Untitled",
      authors: (w.authorships ?? [])
        .map((a) => a.author?.display_name)
        .filter((n): n is string => Boolean(n)),
      abstract: reconstructAbstract(w.abstract_inverted_index ?? undefined),
      year: w.publication_year ?? undefined,
      publishedDate: w.publication_date ?? undefined,
      doi,
      url: w.primary_location?.landing_page_url ?? (doi ? `https://doi.org/${doi}` : w.id),
      pdfUrl: w.open_access?.oa_url ?? w.primary_location?.pdf_url ?? undefined,
      citationCount: w.cited_by_count ?? undefined,
      isOpenAccess: w.open_access?.is_oa ?? undefined,
      publicationType: w.type ?? undefined,
      journal: w.primary_location?.source?.display_name ?? undefined,
      concepts: (w.concepts ?? []).map((c) => c.display_name).filter((n): n is string => Boolean(n)),
      language: w.language ?? undefined,
    });
  });

  const total = data.meta?.count ?? papers.length;
  return {
    source: "openalex",
    papers,
    total,
    page,
    hasMore: page * PAGE_SIZE < total,
    durationMs: Date.now() - start,
  };
}
