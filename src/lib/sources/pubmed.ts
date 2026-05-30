import type { Paper, SearchFilters, SourceSearchResult } from "../types";
import { buildPaper, getEnv, makePaperId, PAGE_SIZE, yearFromFilters } from "./utils";

interface ESearchResult {
  esearchresult?: {
    idlist?: string[];
    count?: string;
  };
}

interface ESummaryResult {
  result?: Record<
    string,
    {
      uid?: string;
      title?: string;
      authors?: Array<{ name?: string }>;
      source?: string;
      pubdate?: string;
      epubdate?: string;
      articleids?: Array<{ idtype?: string; value?: string }>;
    }
  >;
}

function buildPubMedTerm(query: string, filters: SearchFilters): string {
  if (filters.pmid) return `${filters.pmid}[uid]`;

  const parts: string[] = [`(${query})`];
  if (filters.authors) parts.push(`(${filters.authors}[Author])`);
  if (filters.journal) parts.push(`(${filters.journal}[Journal])`);
  if (filters.doi) parts.push(`(${filters.doi}[doi])`);

  const { from, to } = yearFromFilters(filters);
  if (from) parts.push(`("${from}/01/01"[Date - Publication] : "${to ?? new Date().getFullYear()}/12/31"[Date - Publication])`);

  if (filters.publicationTypes?.length) {
    for (const pt of filters.publicationTypes) {
      parts.push(`(${pt}[pt])`);
    }
  }

  if (filters.keywords?.length) {
    for (const kw of filters.keywords) parts.push(`(${kw})`);
  }

  if (filters.language) parts.push(`(${filters.language}[Language])`);

  return parts.join(" AND ");
}

export async function searchPubMed(
  query: string,
  page: number,
  filters: SearchFilters
): Promise<SourceSearchResult> {
  const start = Date.now();
  const apiKey = getEnv("NCBI_API_KEY");
  const retstart = (page - 1) * PAGE_SIZE;
  const term = buildPubMedTerm(query, filters);

  const searchParams = new URLSearchParams({
    db: "pubmed",
    term,
    retmax: String(PAGE_SIZE),
    retstart: String(retstart),
    retmode: "json",
  });
  if (apiKey) searchParams.set("api_key", apiKey);

  const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?${searchParams}`;
  const searchRes = await fetch(searchUrl, { next: { revalidate: 0 } });
  if (!searchRes.ok) throw new Error(`PubMed esearch HTTP ${searchRes.status}`);
  const searchData = (await searchRes.json()) as ESearchResult;

  const ids = searchData.esearchresult?.idlist ?? [];
  const total = parseInt(searchData.esearchresult?.count ?? "0", 10);

  if (ids.length === 0) {
    return {
      source: "pubmed",
      papers: [],
      total: 0,
      page,
      hasMore: false,
      durationMs: Date.now() - start,
    };
  }

  const summaryParams = new URLSearchParams({
    db: "pubmed",
    id: ids.join(","),
    retmode: "json",
  });
  if (apiKey) summaryParams.set("api_key", apiKey);

  const summaryUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?${summaryParams}`;
  const summaryRes = await fetch(summaryUrl, { next: { revalidate: 0 } });
  if (!summaryRes.ok) throw new Error(`PubMed esummary HTTP ${summaryRes.status}`);
  const summaryData = (await summaryRes.json()) as ESummaryResult;

  const papers: Paper[] = ids
    .map((id) => {
      const item = summaryData.result?.[id];
      if (!item) return null;

      const doi = item.articleids?.find((a) => a.idtype === "doi")?.value;
      const pubdate = item.pubdate ?? item.epubdate ?? "";
      const yearMatch = pubdate.match(/\d{4}/);

      return buildPaper({
        id: makePaperId("pubmed", id),
        source: "pubmed",
        externalId: id,
        title: item.title ?? "Untitled",
        authors: (item.authors ?? []).map((a) => a.name).filter((n): n is string => Boolean(n)),
        year: yearMatch ? parseInt(yearMatch[0], 10) : undefined,
        publishedDate: pubdate,
        doi,
        pmid: id,
        url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
        journal: item.source,
        publicationType: "article",
      });
    })
    .filter((p): p is Paper => p !== null);

  return {
    source: "pubmed",
    papers,
    total,
    page,
    hasMore: retstart + papers.length < total,
    durationMs: Date.now() - start,
  };
}
