import { NextRequest, NextResponse } from "next/server";
import { cacheKey, getCached, setCached } from "@/lib/cache";
import { deduplicatePapers } from "@/lib/dedupe";
import { searchAllSources } from "@/lib/sources";
import type { SearchFilters, SourceId, UnifiedSearchResponse } from "@/lib/types";
import { FREE_SOURCES, SOURCE_IDS } from "@/lib/types";

function parseSources(param: string | null): SourceId[] {
  if (!param || param === "all") return [...FREE_SOURCES];
  const ids = param.split(",").filter((s): s is SourceId => SOURCE_IDS.includes(s as SourceId));
  return ids.length ? ids : [...FREE_SOURCES];
}

function parseFilters(searchParams: URLSearchParams): SearchFilters {
  const sources = parseSources(searchParams.get("sources"));
  const keywords = searchParams.get("keywords");
  const fields = searchParams.get("fields");
  const publicationTypes = searchParams.get("publicationTypes");
  const arxivCategories = searchParams.get("arxivCategories");

  return {
    sources,
    dateFrom: searchParams.get("dateFrom") ?? undefined,
    dateTo: searchParams.get("dateTo") ?? undefined,
    authors: searchParams.get("authors") ?? undefined,
    openAccess: searchParams.get("openAccess") === "true",
    minCitations: searchParams.get("minCitations")
      ? parseInt(searchParams.get("minCitations")!, 10)
      : undefined,
    journal: searchParams.get("journal") ?? undefined,
    doi: searchParams.get("doi") ?? undefined,
    pmid: searchParams.get("pmid") ?? undefined,
    arxivId: searchParams.get("arxivId") ?? undefined,
    language: searchParams.get("language") ?? undefined,
    keywords: keywords ? keywords.split(",").map((k) => k.trim()).filter(Boolean) : undefined,
    fields: fields ? fields.split(",").map((f) => f.trim()).filter(Boolean) : undefined,
    publicationTypes: publicationTypes
      ? publicationTypes.split(",").map((t) => t.trim()).filter(Boolean)
      : undefined,
    arxivCategories: arxivCategories
      ? arxivCategories.split(",").map((c) => c.trim()).filter(Boolean)
      : undefined,
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const query = (searchParams.get("q") ?? "").trim();

  if (!query || query.length < 2) {
    return NextResponse.json(
      { error: "Query must be at least 2 characters" },
      { status: 400 }
    );
  }

  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const filters = parseFilters(searchParams);
  const europePmcCursor = searchParams.get("europePmcCursor") ?? undefined;

  const key = cacheKey({
    q: query,
    page,
    sources: filters.sources.join(","),
    ...Object.fromEntries(
      Object.entries(filters).map(([k, v]) => [
        k,
        Array.isArray(v) ? v.join(",") : v === true ? "1" : v === false ? "0" : v,
      ])
    ),
    europePmcCursor,
  });

  const cached = getCached<UnifiedSearchResponse>(key);
  if (cached) {
    return NextResponse.json({ ...cached, cached: true });
  }

  try {
    const sourceResults = await searchAllSources(query, page, filters, {
      europePmcCursor: europePmcCursor ?? undefined,
    });

    const allPapers = sourceResults.flatMap((r) => r.papers);
    const papers = deduplicatePapers(allPapers);
    const hasMore = sourceResults.some((r) => r.hasMore);

    const response: UnifiedSearchResponse = {
      papers,
      total: papers.length,
      page,
      hasMore,
      sources: sourceResults,
      query,
    };

    setCached(key, response);
    return NextResponse.json(response);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Search failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
