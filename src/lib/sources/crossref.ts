import type { Paper, SearchFilters, SourceSearchResult } from "../types";
import { buildPaper, fetchJson, makePaperId, PAGE_SIZE, yearFromFilters } from "./utils";

interface CrossrefAuthor {
  given?: string;
  family?: string;
}

interface CrossrefItem {
  DOI?: string;
  title?: string[];
  author?: CrossrefAuthor[];
  abstract?: string;
  published?: { "date-parts"?: number[][] };
  "is-referenced-by-count"?: number;
  type?: string;
  "container-title"?: string[];
  link?: Array<{ URL?: string; "content-type"?: string }>;
  subject?: string[];
  language?: string;
}

interface CrossrefResponse {
  message?: {
    items?: CrossrefItem[];
    "total-results"?: number;
  };
}

function stripJatsAbstract(html: string): string {
  return html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

export async function searchCrossref(
  query: string,
  page: number,
  filters: SearchFilters
): Promise<SourceSearchResult> {
  const start = Date.now();
  const offset = (page - 1) * PAGE_SIZE;
  const params = new URLSearchParams({
    query: filters.authors ? `${query} ${filters.authors}` : query,
    rows: String(PAGE_SIZE),
    offset: String(offset),
  });

  const filterParts: string[] = [];
  const { from, to } = yearFromFilters(filters);
  if (from) filterParts.push(`from-pub-date:${from}-01-01`);
  if (to) filterParts.push(`until-pub-date:${to}-12-31`);
  if (filters.minCitations) filterParts.push(`has-assertion:true`);
  if (filters.doi) {
    const url = `https://api.crossref.org/works/${encodeURIComponent(filters.doi)}`;
    const data = await fetchJson<{ message?: CrossrefItem }>(url);
    const item = data.message;
    if (!item) {
      return { source: "crossref", papers: [], total: 0, page: 1, hasMore: false, durationMs: Date.now() - start };
    }
    return {
      source: "crossref",
      papers: [mapCrossrefItem(item)],
      total: 1,
      page: 1,
      hasMore: false,
      durationMs: Date.now() - start,
    };
  }
  if (filterParts.length) params.set("filter", filterParts.join(","));

  const url = `https://api.crossref.org/works?${params}`;
  const data = await fetchJson<CrossrefResponse>(url);

  let papers = (data.message?.items ?? []).map(mapCrossrefItem);

  if (filters.journal) {
    const j = filters.journal.toLowerCase();
    papers = papers.filter((p) => p.journal?.toLowerCase().includes(j));
  }
  if (filters.minCitations) {
    papers = papers.filter((p) => (p.citationCount ?? 0) >= filters.minCitations!);
  }
  if (filters.openAccess) {
    papers = papers.filter((p) => p.isOpenAccess);
  }

  const total = data.message?.["total-results"] ?? papers.length;
  return {
    source: "crossref",
    papers,
    total,
    page,
    hasMore: offset + papers.length < total,
    durationMs: Date.now() - start,
  };
}

function mapCrossrefItem(item: CrossrefItem): Paper {
  const doi = item.DOI;
  const dateParts = item.published?.["date-parts"]?.[0];
  const year = dateParts?.[0];
  const pdf = item.link?.find((l) => l["content-type"] === "application/pdf");

  return buildPaper({
    id: makePaperId("crossref", doi ?? item.title?.[0] ?? "unknown"),
    source: "crossref",
    externalId: doi ?? "unknown",
    title: item.title?.[0] ?? "Untitled",
    authors: (item.author ?? []).map((a) => [a.given, a.family].filter(Boolean).join(" ")),
    abstract: item.abstract ? stripJatsAbstract(item.abstract) : undefined,
    year,
    publishedDate: dateParts ? dateParts.join("-") : undefined,
    doi,
    url: doi ? `https://doi.org/${doi}` : undefined,
    pdfUrl: pdf?.URL,
    citationCount: item["is-referenced-by-count"],
    publicationType: item.type,
    journal: item["container-title"]?.[0],
    concepts: item.subject,
    language: item.language,
  });
}
