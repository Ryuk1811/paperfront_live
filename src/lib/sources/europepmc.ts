import type { Paper, SearchFilters, SourceSearchResult } from "../types";
import { buildPaper, fetchJson, makePaperId, PAGE_SIZE, yearFromFilters } from "./utils";

interface EuropePmcResult {
  id?: string;
  source?: string;
  pmid?: string;
  pmcid?: string;
  doi?: string;
  title?: string;
  authorString?: string;
  authorList?: { author?: Array<{ fullName?: string }> };
  abstractText?: string;
  journalTitle?: string;
  pubYear?: string;
  citedByCount?: number;
  isOpenAccess?: string;
  inEPMC?: string;
  hasPDF?: string;
}

interface EuropePmcResponse {
  resultList?: {
    result?: EuropePmcResult[];
  };
  hitCount?: number;
  nextCursorMark?: string;
}

function buildEuropePmcQuery(query: string, filters: SearchFilters): string {
  if (filters.pmid) return `EXT_ID:${filters.pmid}`;
  if (filters.doi) return `DOI:"${filters.doi}"`;

  const parts: string[] = [query];
  if (filters.authors) parts.push(`AUTH:"${filters.authors}"`);
  if (filters.journal) parts.push(`JOURNAL:"${filters.journal}"`);
  const { from, to } = yearFromFilters(filters);
  if (from) parts.push(`PUB_YEAR:[${from} TO ${to ?? new Date().getFullYear()}]`);
  if (filters.openAccess) parts.push("OPEN_ACCESS:Y");
  if (filters.keywords?.length) {
    for (const kw of filters.keywords) parts.push(kw);
  }
  return parts.join(" AND ");
}

export async function searchEuropePmc(
  query: string,
  page: number,
  filters: SearchFilters,
  cursorMark = "*"
): Promise<SourceSearchResult & { nextCursor?: string }> {
  const start = Date.now();
  const params = new URLSearchParams({
    query: buildEuropePmcQuery(query, filters),
    format: "json",
    pageSize: String(PAGE_SIZE),
    resultType: "core",
  });

  // Europe PMC uses cursor pagination; for page > 1 client must pass cursor
  if (page > 1 && cursorMark !== "*") {
    params.set("cursorMark", cursorMark);
  } else if (page > 1) {
    // Without cursor from client, approximate with page param (less reliable)
    params.set("page", String(page));
  } else {
    params.set("cursorMark", cursorMark);
  }

  const url = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?${params}`;
  const data = await fetchJson<EuropePmcResponse>(url);

  const papers: Paper[] = (data.resultList?.result ?? []).map((r) => {
    const id = r.pmid ?? r.pmcid ?? r.id ?? "unknown";
    const authors =
      r.authorList?.author?.map((a) => a.fullName).filter((n): n is string => Boolean(n)) ??
      (r.authorString ? r.authorString.split(", ").map((s) => s.trim()) : []);

    const pmid = r.pmid;
    const doi = r.doi;

    return buildPaper({
      id: makePaperId("europepmc", String(id)),
      source: "europepmc",
      externalId: String(id),
      title: r.title ?? "Untitled",
      authors,
      abstract: r.abstractText,
      year: r.pubYear ? parseInt(r.pubYear, 10) : undefined,
      doi,
      pmid,
      url: pmid
        ? `https://europepmc.org/article/MED/${pmid}`
        : doi
          ? `https://doi.org/${doi}`
          : undefined,
      pdfUrl: r.hasPDF === "Y" && pmid ? `https://europepmc.org/articles/PMC${r.pmcid?.replace("PMC", "")}?pdf=render` : undefined,
      citationCount: r.citedByCount,
      isOpenAccess: r.isOpenAccess === "Y" || r.inEPMC === "Y",
      journal: r.journalTitle,
      publicationType: r.source,
    });
  });

  const total = data.hitCount ?? papers.length;
  return {
    source: "europepmc",
    papers,
    total,
    page,
    hasMore: Boolean(data.nextCursorMark && papers.length > 0),
    durationMs: Date.now() - start,
    nextCursor: data.nextCursorMark,
  };
}
