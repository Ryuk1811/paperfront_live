"use client";

import type { Paper } from "@/lib/types";
import { exportBibTeX } from "@/lib/storage";
import { SourceBadges } from "./SourceBadge";

interface PaperDetailModalProps {
  paper: Paper | null;
  onClose: () => void;
  onSave?: (paper: Paper) => void;
  saved?: boolean;
}

export function PaperDetailModal({
  paper,
  onClose,
  onSave,
  saved,
}: PaperDetailModalProps) {
  if (!paper) return null;

  const copyBibTeX = () => {
    void navigator.clipboard.writeText(exportBibTeX(paper));
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="paper-detail-title"
      onClick={onClose}
    >
      <div
        className="bg-white pf-border max-w-3xl w-full max-h-[90vh] overflow-y-auto pf-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-start border-b-2 border-black p-4 sticky top-0 bg-white">
          <SourceBadges sources={paper.sources} />
          <button
            type="button"
            onClick={onClose}
            className="pf-btn text-xs py-1 px-2"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-4">
          <h2 id="paper-detail-title" className="text-lg font-bold leading-snug">
            {paper.title}
          </h2>

          {paper.authors.length > 0 && (
            <p className="text-sm text-[#666]">{paper.authors.join(" · ")}</p>
          )}

          <dl className="grid grid-cols-2 gap-2 text-xs uppercase">
            {paper.year && (
              <>
                <dt className="text-[#666]">Year</dt>
                <dd>{paper.year}</dd>
              </>
            )}
            {paper.journal && (
              <>
                <dt className="text-[#666]">Venue</dt>
                <dd>{paper.journal}</dd>
              </>
            )}
            {paper.doi && (
              <>
                <dt className="text-[#666]">DOI</dt>
                <dd className="break-all">
                  <a href={`https://doi.org/${paper.doi}`} className="underline">
                    {paper.doi}
                  </a>
                </dd>
              </>
            )}
            {paper.pmid && (
              <>
                <dt className="text-[#666]">PMID</dt>
                <dd>{paper.pmid}</dd>
              </>
            )}
            {paper.arxivId && (
              <>
                <dt className="text-[#666]">arXiv</dt>
                <dd>{paper.arxivId}</dd>
              </>
            )}
            {paper.citationCount != null && (
              <>
                <dt className="text-[#666]">Citations</dt>
                <dd>{paper.citationCount.toLocaleString()}</dd>
              </>
            )}
            {paper.publicationType && (
              <>
                <dt className="text-[#666]">Type</dt>
                <dd>{paper.publicationType}</dd>
              </>
            )}
          </dl>

          {paper.abstract && (
            <div>
              <h3 className="text-xs uppercase tracking-widest font-bold mb-2">
                Abstract
              </h3>
              <p className="text-sm leading-relaxed">{paper.abstract}</p>
            </div>
          )}

          {paper.concepts && paper.concepts.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {paper.concepts.map((c) => (
                <span key={c} className="pf-chip">
                  {c}
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-4 border-t-2 border-black">
            {paper.url && (
              <a href={paper.url} target="_blank" rel="noopener noreferrer" className="pf-btn text-xs">
                View source
              </a>
            )}
            {paper.pdfUrl && (
              <a
                href={paper.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pf-btn text-xs"
              >
                PDF
              </a>
            )}
            <button type="button" className="pf-btn text-xs" onClick={copyBibTeX}>
              Copy BibTeX
            </button>
            {onSave && (
              <button
                type="button"
                className="pf-btn text-xs"
                onClick={() => onSave(paper)}
              >
                {saved ? "Saved" : "Save locally"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
