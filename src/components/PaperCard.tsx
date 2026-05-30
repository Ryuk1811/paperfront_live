import type { Paper } from "@/lib/types";
import { SourceBadges } from "./SourceBadge";

interface PaperCardProps {
  paper: Paper;
  view: "grid" | "list";
  onSelect: (paper: Paper) => void;
  onSave?: (paper: Paper) => void;
  saved?: boolean;
}

export function PaperCard({ paper, view, onSelect, onSave, saved }: PaperCardProps) {
  const isList = view === "list";

  return (
    <article
      className={`pf-border bg-white hover:bg-[#f5f5f5] transition-colors cursor-pointer flex flex-col ${
        isList ? "p-4" : "p-4 h-full"
      }`}
      onClick={() => onSelect(paper)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(paper);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`View details for ${paper.title}`}
    >
      <div className="flex justify-between gap-2 mb-2">
        <SourceBadges sources={paper.sources} />
        {paper.citationCount != null && (
          <span className="text-xs text-[#666] whitespace-nowrap">
            {paper.citationCount.toLocaleString()} cites
          </span>
        )}
      </div>

      <h3
        className={`font-bold leading-tight mb-2 ${isList ? "text-base" : "text-sm"}`}
      >
        {paper.title}
      </h3>

      {paper.authors.length > 0 && (
        <p className="text-xs text-[#666] mb-2 line-clamp-2">
          {paper.authors.slice(0, 5).join(" · ")}
          {paper.authors.length > 5 ? " et al." : ""}
        </p>
      )}

      {paper.abstract && (
        <p className={`text-xs text-[#333] mb-2 ${isList ? "line-clamp-3" : "line-clamp-4"}`}>
          {paper.abstract}
        </p>
      )}

      <div className="mt-auto pt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] uppercase tracking-wide text-[#666]">
        {paper.year && <span>{paper.year}</span>}
        {paper.journal && <span className="truncate max-w-[200px]">{paper.journal}</span>}
        {paper.isOpenAccess && <span className="text-black font-bold">OA</span>}
        {paper.doi && <span className="truncate max-w-[140px]">DOI</span>}
      </div>

      <div className="flex gap-2 mt-3 pt-2 border-t border-[#ccc]">
        {paper.url && (
          <a
            href={paper.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs underline"
            onClick={(e) => e.stopPropagation()}
          >
            Open
          </a>
        )}
        {paper.pdfUrl && (
          <a
            href={paper.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs underline font-bold"
            onClick={(e) => e.stopPropagation()}
          >
            PDF
          </a>
        )}
        {onSave && (
          <button
            type="button"
            className="text-xs uppercase ml-auto hover:font-bold"
            onClick={(e) => {
              e.stopPropagation();
              onSave(paper);
            }}
          >
            {saved ? "Saved" : "Save"}
          </button>
        )}
      </div>
    </article>
  );
}
