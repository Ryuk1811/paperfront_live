import type { SourceId } from "@/lib/types";

const LABELS: Record<SourceId, string> = {
  openalex: "OpenAlex",
  "semantic-scholar": "S2",
  arxiv: "arXiv",
  pubmed: "PubMed",
  crossref: "Crossref",
  europepmc: "EPMC",
};

export function SourceBadge({ source }: { source: SourceId }) {
  return <span className="pf-chip bg-white">{LABELS[source] ?? source}</span>;
}

export function SourceBadges({ sources }: { sources: SourceId[] }) {
  return (
    <span className="flex flex-wrap gap-1">
      {sources.map((s) => (
        <SourceBadge key={s} source={s} />
      ))}
    </span>
  );
}
