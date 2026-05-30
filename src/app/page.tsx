import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

const FEATURES = [
  {
    title: "Unified search",
    desc: "One query hits OpenAlex, Semantic Scholar, arXiv, PubMed, Crossref, and Europe PMC in parallel.",
  },
  {
    title: "Live results",
    desc: "Debounced real-time search with deduplication by DOI and title. No mock data.",
  },
  {
    title: "Adaptive filters",
    desc: "Source-specific filters: arXiv categories, PubMed types, date ranges, OA, citations, DOI/PMID.",
  },
  {
    title: "No account",
    desc: "Free public APIs only. Optional keys for higher rate limits. Save papers locally.",
  },
  {
    title: "Export",
    desc: "Copy BibTeX from any result. Grid or list view. Keyboard-accessible modals.",
  },
  {
    title: "Brutalist UI",
    desc: "Monochrome, monospaced, high-contrast. Structure visible. Function over decoration.",
  },
];

const SOURCES_LIST = [
  "OpenAlex",
  "Semantic Scholar",
  "arXiv",
  "PubMed",
  "Crossref",
  "Europe PMC",
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header minimal />

      <main>
        <section className="pf-border border-x-0 border-t-0 p-8 md:p-16 lg:p-24">
          <p className="text-xs uppercase tracking-[0.3em] mb-6 text-[#666]">
            Research infrastructure / v1.0
          </p>
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold uppercase leading-[1.1] tracking-tight max-w-4xl mb-8">
            Universal aggregator of scientific research.
          </h1>
          <p className="text-sm md:text-base max-w-2xl leading-relaxed mb-8 text-[#333]">
            PaperFront searches{" "}
            {SOURCES_LIST.join(", ")} in one place. Real API integrations. No auth. No simulated
            results.
          </p>
          <Link href="/search" className="pf-btn inline-block text-sm md:text-base">
            Start your research →
          </Link>
        </section>

        <section className="border-t-2 border-black grid md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className={`p-6 md:p-8 border-b-2 md:border-b-0 border-black ${
                i % 2 === 0 ? "md:border-r-2" : ""
              } ${i < FEATURES.length - 1 && i % 3 !== 2 ? "lg:border-r-2" : ""}`}
            >
              <h2 className="text-xs font-bold uppercase tracking-widest mb-3">
                {String(i + 1).padStart(2, "0")} — {f.title}
              </h2>
              <p className="text-sm text-[#666]">{f.desc}</p>
            </div>
          ))}
        </section>

        <section className="border-t-2 border-black p-8 md:p-12 bg-black text-white">
          <h2 className="text-xs uppercase tracking-widest mb-6 text-[#999]">
            Active sources (free tier)
          </h2>
          <ul className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm uppercase tracking-wider">
            {SOURCES_LIST.map((s) => (
              <li key={s} className="border border-white/30 p-3">
                {s}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-xs text-[#999] max-w-xl">
            Paid sources (Google Scholar, Scopus, Web of Science, BASE) will appear when API keys
            are configured. See README for setup.
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
