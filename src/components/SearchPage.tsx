"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { fetchSearch } from "@/lib/search-client";
import {
  getSavedPapers,
  isPaperSaved,
  removeSavedPaper,
  savePaper,
} from "@/lib/storage";
import type { Paper, SearchFilters, SourceSearchResult } from "@/lib/types";
import { FREE_SOURCES } from "@/lib/types";
import { FiltersSidebar } from "./FiltersSidebar";
import { Header } from "./Header";
import { PaperCard } from "./PaperCard";
import { PaperDetailModal } from "./PaperDetailModal";
import { SettingsModal } from "./SettingsModal";
import { StatsPanel } from "./StatsPanel";

const defaultFilters: SearchFilters = {
  sources: [...FREE_SOURCES],
};

export function SearchPage() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(initialQ);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQ);
  const [filters, setFilters] = useState<SearchFilters>(defaultFilters);
  const [papers, setPapers] = useState<Paper[]>([]);
  const [sourceResults, setSourceResults] = useState<SourceSearchResult[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [selected, setSelected] = useState<Paper | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const pageRef = useRef(1);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSavedIds(new Set(getSavedPapers().map((p) => p.id)));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 400);
    return () => clearTimeout(t);
  }, [query]);

  const runSearch = useCallback(
    async (append: boolean) => {
      if (debouncedQuery.length < 2) {
        setPapers([]);
        setSourceResults([]);
        return;
      }

      setLoading(true);
      setError(null);

      const nextPage = append ? pageRef.current + 1 : 1;

      try {
        const data = await fetchSearch(debouncedQuery, nextPage, filters);

        setSourceResults(data.sources);
        setHasMore(data.hasMore);
        pageRef.current = data.page;
        setPage(data.page);

        if (append) {
          setPapers((prev) => {
            const ids = new Set(prev.map((p) => p.id));
            const added = data.papers.filter((p) => !ids.has(p.id));
            return [...prev, ...added];
          });
        } else {
          setPapers(data.papers);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Search failed");
      } finally {
        setLoading(false);
      }
    },
    [debouncedQuery, filters]
  );

  useEffect(() => {
    pageRef.current = 1;
    setPage(1);
    void runSearch(false);
  }, [debouncedQuery, filters, runSearch]);

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || !hasMore || loading) return;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) void runSearch(true);
      },
      { rootMargin: "200px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasMore, loading, runSearch]);

  const handleSave = (paper: Paper) => {
    if (isPaperSaved(paper.id)) {
      removeSavedPaper(paper.id);
      setSavedIds((s) => {
        const n = new Set(s);
        n.delete(paper.id);
        return n;
      });
    } else {
      savePaper(paper);
      setSavedIds((s) => new Set(s).add(paper.id));
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Fixed search bar */}
      <div className="sticky top-[49px] z-30 bg-white border-b-2 border-black">
        <div className="flex items-stretch">
          <button
            type="button"
            className="lg:hidden px-3 border-r-2 border-black text-xs uppercase font-bold"
            onClick={() => setFiltersOpen(true)}
            aria-label="Open filters"
          >
            Filters
          </button>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="SEARCH PAPERS ACROSS OPEN SOURCES…"
            className="flex-1 px-4 py-4 text-sm font-mono uppercase tracking-wide bg-white border-0 focus:outline-none focus:ring-0"
            aria-label="Search papers"
            autoFocus
          />
          <div className="flex border-l-2 border-black">
            <button
              type="button"
              className={`px-3 text-xs uppercase ${view === "grid" ? "bg-black text-white" : ""}`}
              onClick={() => setView("grid")}
              aria-pressed={view === "grid"}
            >
              Grid
            </button>
            <button
              type="button"
              className={`px-3 text-xs uppercase border-l-2 border-black ${
                view === "list" ? "bg-black text-white" : ""
              }`}
              onClick={() => setView("list")}
              aria-pressed={view === "list"}
            >
              List
            </button>
            <button
              type="button"
              className="px-3 text-xs uppercase border-l-2 border-black hover:bg-black hover:text-white"
              onClick={() => setSettingsOpen(true)}
            >
              Settings
            </button>
          </div>
        </div>
        {loading && (
          <div className="h-0.5 bg-black animate-pulse w-full" aria-hidden />
        )}
      </div>

      <div className="flex flex-1 min-h-0">
        <FiltersSidebar
          filters={filters}
          onChange={setFilters}
          open={filtersOpen}
          onClose={() => setFiltersOpen(false)}
        />

        <main className="flex-1 min-w-0 p-4 lg:p-6">
          {error && (
            <div className="pf-border p-4 mb-4 bg-[#f5f5f5] text-sm" role="alert">
              <strong className="uppercase">Error:</strong> {error}
            </div>
          )}

          {debouncedQuery.length < 2 ? (
            <div className="text-center py-20 text-[#666]">
              <p className="text-4xl font-bold text-black mb-4">▌</p>
              <p className="uppercase tracking-widest text-sm">
                Type at least 2 characters to search
              </p>
              <p className="mt-2 text-xs max-w-md mx-auto">
                Querying OpenAlex, Semantic Scholar, arXiv, PubMed, Crossref, and Europe PMC in
                parallel.
              </p>
            </div>
          ) : papers.length === 0 && !loading ? (
            <div className="text-center py-20 uppercase text-sm tracking-widest">
              No results
            </div>
          ) : (
            <>
              <p className="text-xs uppercase tracking-widest mb-4 text-[#666]">
                {papers.length} unified results · page {page}
                {loading && " · loading…"}
              </p>
              <div
                className={
                  view === "grid"
                    ? "grid sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4"
                    : "flex flex-col gap-4"
                }
              >
                {papers.map((paper) => (
                  <PaperCard
                    key={paper.id}
                    paper={paper}
                    view={view}
                    onSelect={setSelected}
                    onSave={handleSave}
                    saved={savedIds.has(paper.id)}
                  />
                ))}
              </div>
              <div ref={loadMoreRef} className="h-8 mt-4" aria-hidden />
            </>
          )}
        </main>

        <StatsPanel
          sourceResults={sourceResults}
          papers={papers}
          query={debouncedQuery}
          loading={loading}
        />
      </div>

      <PaperDetailModal
        paper={selected}
        onClose={() => setSelected(null)}
        onSave={handleSave}
        saved={selected ? savedIds.has(selected.id) : false}
      />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
