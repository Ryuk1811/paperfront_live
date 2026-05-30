import type { Paper, SearchFilters, SourceSearchResult } from "../types";
import { buildPaper, getEnv, makePaperId, PAGE_SIZE, yearFromFilters } from "./utils";

interface S2Author {
  name?: string;
}

interface S2Paper {
  paperId: string;
  title?: string;
  abstract?: string;
  year?: number;
  citationCount?: number;
  isOpenAccess?: boolean;
  openAccessPdf?: { url?: string };
  externalIds?: { DOI?: string; ArXiv?: string; PubMed?: string };
  authors?: S2Author[];
  venue?: string;
  fieldsOfStudy?: string[];
  publicationTypes?: string[];
  url?: string;
}

interface S2SearchResponse {
  total?: number;
  data?: S2Paper[];
}

const FIELDS =
  "paperId,title,abstract,year,authors,venue,citationCount,isOpenAccess,openAccessPdf,externalIds,fieldsOfStudy,publicationTypes,url";

export async function searchSemanticScholar(
  query: string,
  page: number,
  filters: SearchFilters
): Promise<SourceSearchResult> {
  const start = Date.now();
  const offset = (page - 1) * PAGE_SIZE;
  const params = new URLSearchParams({
    query: filters.authors ? `${query} ${filters.authors}` : query,
    offset: String(offset),
    limit: String(PAGE_SIZE),
    fields: FIELDS,
  });

  const { from, to } = yearFromFilters(filters);
  if (from) params.set("year", `${from}-${to ?? new Date().getFullYear()}`);
  if (filters.openAccess) params.set("openAccessPdf", "");
  if (filters.minCitations) params.set("minCitationCount", String(filters.minCitations));
  if (filters.fields?.length) params.set("fieldsOfStudy", filters.fields.join(","));
  if (filters.publicationTypes?.length) {
    params.set("publicationTypes", filters.publicationTypes.join(","));
  }
  if (filters.doi) {
    // Direct DOI lookup path
    const apiKey = getEnv("SEMANTIC_SCHOLAR_API_KEY");
    const headers: HeadersInit = { Accept: "application/json" };
    if (apiKey) headers["x-api-key"] = apiKey;

    const doiUrl = `https://api.semanticscholar.org/graph/v1/paper/DOI:${encodeURIComponent(filters.doi)}?fields=${FIELDS}`;
    const res = await fetch(doiUrl, { headers });
    if (res.ok) {
      const paper = (await res.json()) as S2Paper;
      const mapped = mapS2Paper(paper);
      return {
        source: "semantic-scholar",
        papers: [mapped],
        total: 1,
        page: 1,
        hasMore: false,
        durationMs: Date.now() - start,
      };
    }
  }

  const apiKey = getEnv("SEMANTIC_SCHOLAR_API_KEY");
  const headers: HeadersInit = { Accept: "application/json" };
  if (apiKey) headers["x-api-key"] = apiKey;

  const url = `https://api.semanticscholar.org/graph/v1/paper/search?${params}`;
  const res = await fetch(url, { headers, next: { revalidate: 0 } });
  if (!res.ok) {
    throw new Error(`Semantic Scholar HTTP ${res.status}`);
  }
  const data = (await res.json()) as S2SearchResponse;

  let papers = (data.data ?? []).map(mapS2Paper);
  if (filters.journal) {
    const j = filters.journal.toLowerCase();
    papers = papers.filter((p) => p.journal?.toLowerCase().includes(j));
  }

  const total = data.total ?? papers.length;
  return {
    source: "semantic-scholar",
    papers,
    total,
    page,
    hasMore: offset + papers.length < total,
    durationMs: Date.now() - start,
  };
}

function mapS2Paper(p: S2Paper): Paper {
  const doi = p.externalIds?.DOI;
  return buildPaper({
    id: makePaperId("semantic-scholar", p.paperId),
    source: "semantic-scholar",
    externalId: p.paperId,
    title: p.title ?? "Untitled",
    authors: (p.authors ?? []).map((a) => a.name).filter((n): n is string => Boolean(n)),
    abstract: p.abstract,
    year: p.year,
    doi,
    url: p.url ?? (doi ? `https://doi.org/${doi}` : `https://www.semanticscholar.org/paper/${p.paperId}`),
    pdfUrl: p.openAccessPdf?.url,
    citationCount: p.citationCount,
    isOpenAccess: p.isOpenAccess,
    publicationType: p.publicationTypes?.[0],
    journal: p.venue,
    concepts: p.fieldsOfStudy,
    arxivId: p.externalIds?.ArXiv,
    pmid: p.externalIds?.PubMed,
  });
}
