import Link from "next/link";

const SOURCES = [
  { name: "OpenAlex", url: "https://openalex.org" },
  { name: "Semantic Scholar", url: "https://www.semanticscholar.org" },
  { name: "arXiv", url: "https://arxiv.org" },
  { name: "PubMed", url: "https://pubmed.ncbi.nlm.nih.gov" },
  { name: "Crossref", url: "https://www.crossref.org" },
  { name: "Europe PMC", url: "https://europepmc.org" },
];

export function Footer() {
  return (
    <footer className="mt-auto pf-border border-t-2 border-b-0 border-x-0 bg-[#f5f5f5]">
      <div className="grid md:grid-cols-2 gap-0">
        <div className="p-6 border-b-2 md:border-b-0 md:border-r-2 border-black">
          <h3 className="font-bold uppercase tracking-widest mb-3 text-xs">
            Data sources
          </h3>
          <ul className="space-y-1 text-xs">
            {SOURCES.map((s) => (
              <li key={s.name}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:no-underline"
                >
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="p-6 text-xs text-[#666] leading-relaxed">
          <p className="mb-2">
            PaperFront aggregates metadata from third-party APIs. Results, availability,
            and accuracy depend on each provider. Not affiliated with any source.
          </p>
          <p>
            Respect API rate limits. Optional keys (NCBI, Semantic Scholar) improve
            throughput — configure via{" "}
            <Link href="/search" className="text-black underline">
              Settings
            </Link>
            .
          </p>
          <p className="mt-4 text-black">© {new Date().getFullYear()} PaperFront</p>
        </div>
      </div>
    </footer>
  );
}
