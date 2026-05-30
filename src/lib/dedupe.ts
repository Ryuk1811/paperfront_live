import type { Paper } from "./types";

function normalizeDoi(doi?: string): string | undefined {
  if (!doi) return undefined;
  return doi
    .replace(/^https?:\/\/(dx\.)?doi\.org\//i, "")
    .replace(/^doi:/i, "")
    .trim()
    .toLowerCase();
}

function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function mergePapers(a: Paper, b: Paper): Paper {
  const sources = [...new Set([...a.sources, ...b.sources])];
  const doi = a.doi || b.doi;
  return {
    ...a,
    title: a.title.length >= b.title.length ? a.title : b.title,
    authors: a.authors.length >= b.authors.length ? a.authors : b.authors,
    abstract: a.abstract || b.abstract,
    publishedDate: a.publishedDate || b.publishedDate,
    year: a.year ?? b.year,
    doi,
    url: a.url || b.url,
    pdfUrl: a.pdfUrl || b.pdfUrl,
    citationCount: Math.max(a.citationCount ?? 0, b.citationCount ?? 0) || undefined,
    isOpenAccess: a.isOpenAccess || b.isOpenAccess,
    publicationType: a.publicationType || b.publicationType,
    journal: a.journal || b.journal,
    concepts: [...new Set([...(a.concepts ?? []), ...(b.concepts ?? [])])],
    arxivId: a.arxivId || b.arxivId,
    pmid: a.pmid || b.pmid,
    sources,
    source: a.source,
    externalId: a.externalId,
    id: doi ? `doi:${normalizeDoi(doi)}` : a.id,
  };
}

/** Deduplicate by DOI, then normalized title. Merged records keep all source badges. */
export function deduplicatePapers(papers: Paper[]): Paper[] {
  const map = new Map<string, Paper>();

  for (const paper of papers) {
    const doiKey = normalizeDoi(paper.doi);
    const key = doiKey ? `doi:${doiKey}` : `title:${normalizeTitle(paper.title)}`;
    const existing = map.get(key);
    map.set(key, existing ? mergePapers(existing, paper) : paper);
  }

  return [...map.values()].sort((a, b) => (b.citationCount ?? 0) - (a.citationCount ?? 0));
}
