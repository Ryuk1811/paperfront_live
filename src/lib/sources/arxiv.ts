import { XMLParser } from "fast-xml-parser";
import type { Paper, SearchFilters, SourceSearchResult } from "../types";
import { buildPaper, makePaperId, PAGE_SIZE, politeUserAgent, yearFromFilters } from "./utils";

function buildArxivQuery(query: string, filters: SearchFilters): string {
  const parts: string[] = [];

  if (filters.arxivId) {
    return `id_list=${filters.arxivId.replace(/v\d+$/, "")}`;
  }

  if (filters.doi) {
    parts.push(`doi:${filters.doi}`);
  } else {
    parts.push(`all:${query}`);
  }

  if (filters.authors) {
    parts.push(`au:${filters.authors}`);
  }

  if (filters.arxivCategories?.length) {
    const cats = filters.arxivCategories.map((c) => `cat:${c}`).join(" OR ");
    parts.push(`(${cats})`);
  }

  const { from, to } = yearFromFilters(filters);
  if (from) parts.push(`submittedDate:[${from}01010000 TO ${to ?? new Date().getFullYear()}12312359]`);
  if (filters.keywords?.length) {
    for (const kw of filters.keywords) parts.push(`all:${kw}`);
  }

  return `search_query=${encodeURIComponent(parts.join(" AND "))}`;
}

export async function searchArxiv(
  query: string,
  page: number,
  filters: SearchFilters
): Promise<SourceSearchResult> {
  const start = Date.now();
  const startIndex = (page - 1) * PAGE_SIZE;

  let queryPart: string;
  if (filters.arxivId) {
    queryPart = `id_list=${filters.arxivId.replace(/v\d+$/, "")}`;
  } else {
    queryPart = buildArxivQuery(query, filters);
  }

  const url = `https://export.arxiv.org/api/query?${queryPart}&start=${startIndex}&max_results=${PAGE_SIZE}&sortBy=relevance&sortOrder=descending`;

  const res = await fetch(url, {
    headers: { "User-Agent": politeUserAgent() },
    next: { revalidate: 0 },
  });
  if (!res.ok) throw new Error(`arXiv HTTP ${res.status}`);

  const xml = await res.text();
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
  });
  const parsed = parser.parse(xml);
  const feed = parsed.feed ?? {};
  const entries = feed.entry;
  const list = entries ? (Array.isArray(entries) ? entries : [entries]) : [];
  const total = parseInt(String(feed["opensearch:totalResults"] ?? list.length), 10);

  const papers: Paper[] = list.map((entry: Record<string, unknown>) => {
    const idUrl = String(entry.id ?? "");
    const arxivId = idUrl.split("/abs/")[1]?.replace(/v\d+$/, "") ?? idUrl;
    const title = String(entry.title ?? "Untitled").replace(/\s+/g, " ").trim();
    const summary = String(entry.summary ?? "").replace(/\s+/g, " ").trim();

    let authors: string[] = [];
    const authorField = entry.author as { name?: string } | { name?: string }[] | undefined;
    if (Array.isArray(authorField)) {
      authors = authorField.map((a) => String(a.name ?? "")).filter(Boolean);
    } else if (authorField?.name) {
      authors = [String(authorField.name)];
    }

    type ArxivLink = { "@_href"?: string; "@_type"?: string; "@_title"?: string };
    const links = entry.link as ArxivLink | ArxivLink[] | undefined;
    const linkArr = Array.isArray(links) ? links : links ? [links] : [];
    const pdfLink = linkArr.find(
      (l) => l["@_type"] === "application/pdf" || l["@_title"] === "pdf"
    );

    const categories: string[] = [];
    const cat = entry.category as { "@_term"?: string } | { "@_term"?: string }[] | undefined;
    if (Array.isArray(cat)) categories.push(...cat.map((c) => c["@_term"]).filter((t): t is string => Boolean(t)));
    else if (cat?.["@_term"]) categories.push(cat["@_term"]);

    const published = String(entry.published ?? "");
    const year = published ? parseInt(published.slice(0, 4), 10) : undefined;

    return buildPaper({
      id: makePaperId("arxiv", arxivId),
      source: "arxiv",
      externalId: arxivId,
      title,
      authors,
      abstract: summary,
      publishedDate: published,
      year,
      url: `https://arxiv.org/abs/${arxivId}`,
      pdfUrl: pdfLink?.["@_href"] ?? `https://arxiv.org/pdf/${arxivId}.pdf`,
      publicationType: "preprint",
      concepts: categories,
      arxivId,
      isOpenAccess: true,
    });
  });

  return {
    source: "arxiv",
    papers,
    total,
    page,
    hasMore: startIndex + papers.length < total,
    durationMs: Date.now() - start,
  };
}
