import type { SourceSearchResult } from "@/lib/types";
import type { Paper } from "@/lib/types";

interface StatsPanelProps {
  sourceResults: SourceSearchResult[];
  papers: Paper[];
  query: string;
  loading: boolean;
}

export function StatsPanel({ sourceResults, papers, query, loading }: StatsPanelProps) {
  return (
    <aside className="hidden xl:block w-56 shrink-0 border-l-2 border-black bg-[#f5f5f5] p-4 text-xs">
      <h3 className="font-bold uppercase tracking-widest mb-4 border-b-2 border-black pb-2">
        Query stats
      </h3>

      {loading ? (
        <p className="animate-pulse">Searching…</p>
      ) : query ? (
        <>
          <p className="mb-4">
            <span className="text-[#666]">Unified results:</span>
            <br />
            <span className="text-2xl font-bold">{papers.length}</span>
          </p>

          <ul className="space-y-3">
            {sourceResults.map((r) => (
              <li key={r.source} className="border border-black p-2 bg-white">
                <div className="font-bold uppercase text-[10px] mb-1">{r.source}</div>
                {r.error ? (
                  <span className="text-red-700">{r.error}</span>
                ) : (
                  <>
                    <span>{r.papers.length} papers</span>
                    {r.durationMs != null && (
                      <span className="text-[#666] block">{r.durationMs}ms</span>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="text-[#666]">Enter a query to see per-source stats.</p>
      )}

      <div className="mt-8 pt-4 border-t-2 border-black">
        <h4 className="font-bold uppercase text-[10px] mb-2">Tips</h4>
        <ul className="text-[#666] space-y-1 list-disc pl-4">
          <li>Use DOI filter for exact match</li>
          <li>Toggle arXiv for preprints</li>
          <li>Results dedupe by DOI/title</li>
        </ul>
      </div>
    </aside>
  );
}
