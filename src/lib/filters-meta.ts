import type { FilterFieldMeta, SourceId, SourceMeta } from "./types";

const COMMON_FILTERS: FilterFieldMeta[] = [
  { key: "sources", label: "Sources", type: "sources" },
  { key: "dateFrom", label: "Published from", type: "date" },
  { key: "dateTo", label: "Published to", type: "date" },
  { key: "authors", label: "Author", type: "text" },
  { key: "openAccess", label: "Open access only", type: "boolean" },
  { key: "minCitations", label: "Min citations", type: "number" },
  { key: "journal", label: "Journal / venue", type: "text" },
  { key: "doi", label: "DOI", type: "text" },
  { key: "language", label: "Language (ISO)", type: "text" },
  { key: "keywords", label: "Keywords", type: "multiselect" },
];

export const SOURCE_METADATA: SourceMeta[] = [
  {
    id: "openalex",
    name: "OpenAlex",
    description: "Open catalog of scholarly works, authors, institutions.",
    requiresApiKey: false,
    free: true,
    docsUrl: "https://docs.openalex.org/",
    filters: [
      ...COMMON_FILTERS,
      {
        key: "publicationTypes",
        label: "Publication type",
        type: "multiselect",
        sources: ["openalex"],
        options: [
          { value: "article", label: "Article" },
          { value: "preprint", label: "Preprint" },
          { value: "review", label: "Review" },
          { value: "book", label: "Book" },
          { value: "dataset", label: "Dataset" },
        ],
      },
      { key: "fields", label: "Concepts / topics", type: "multiselect", sources: ["openalex"] },
    ],
  },
  {
    id: "semantic-scholar",
    name: "Semantic Scholar",
    description: "AI-powered academic graph (papers, citations, fields).",
    requiresApiKey: false,
    free: true,
    docsUrl: "https://api.semanticscholar.org/api-docs/",
    filters: [
      ...COMMON_FILTERS,
      {
        key: "publicationTypes",
        label: "Publication type",
        type: "multiselect",
        sources: ["semantic-scholar"],
        options: [
          { value: "JournalArticle", label: "Journal article" },
          { value: "Conference", label: "Conference" },
          { value: "Review", label: "Review" },
          { value: "Book", label: "Book" },
        ],
      },
      { key: "fields", label: "Fields of study", type: "multiselect", sources: ["semantic-scholar"] },
    ],
  },
  {
    id: "arxiv",
    name: "arXiv",
    description: "Preprint repository for physics, math, CS, and more.",
    requiresApiKey: false,
    free: true,
    docsUrl: "https://info.arxiv.org/help/api/index.html",
    filters: [
      ...COMMON_FILTERS.filter((f) => f.key !== "journal"),
      {
        key: "arxivCategories",
        label: "arXiv categories",
        type: "multiselect",
        sources: ["arxiv"],
        options: [
          { value: "cs.AI", label: "cs.AI" },
          { value: "cs.LG", label: "cs.LG" },
          { value: "cs.CL", label: "cs.CL" },
          { value: "stat.ML", label: "stat.ML" },
          { value: "math.CO", label: "math.CO" },
          { value: "physics.comp-ph", label: "physics.comp-ph" },
          { value: "q-bio", label: "q-bio" },
        ],
      },
      { key: "arxivId", label: "arXiv ID", type: "text", sources: ["arxiv"] },
    ],
  },
  {
    id: "pubmed",
    name: "PubMed",
    description: "Biomedical literature from NCBI.",
    requiresApiKey: false,
    free: true,
    docsUrl: "https://www.ncbi.nlm.nih.gov/home/develop/api/",
    filters: [
      ...COMMON_FILTERS,
      { key: "pmid", label: "PMID", type: "text", sources: ["pubmed"] },
      {
        key: "publicationTypes",
        label: "Publication type",
        type: "multiselect",
        sources: ["pubmed"],
        options: [
          { value: "Journal Article", label: "Journal article" },
          { value: "Review", label: "Review" },
          { value: "Clinical Trial", label: "Clinical trial" },
        ],
      },
    ],
  },
  {
    id: "crossref",
    name: "Crossref",
    description: "DOI registration agency metadata for scholarly works.",
    requiresApiKey: false,
    free: true,
    docsUrl: "https://api.crossref.org/swagger-ui/index.html",
    filters: [...COMMON_FILTERS],
  },
  {
    id: "europepmc",
    name: "Europe PMC",
    description: "Life sciences literature and preprints (Europe PMC REST).",
    requiresApiKey: false,
    free: true,
    docsUrl: "https://europepmc.org/RestfulWebService",
    filters: [
      ...COMMON_FILTERS,
      { key: "pmid", label: "PMID / PMC ID", type: "text", sources: ["europepmc"] },
    ],
  },
];

export function getActiveFilterFields(activeSources: SourceId[]): FilterFieldMeta[] {
  const seen = new Set<string>();
  const fields: FilterFieldMeta[] = [];

  for (const meta of SOURCE_METADATA) {
    if (!activeSources.includes(meta.id)) continue;
    for (const f of meta.filters) {
      if (seen.has(f.key)) continue;
      if (f.sources && !f.sources.some((s) => activeSources.includes(s))) continue;
      seen.add(f.key);
      fields.push(f);
    }
  }

  return fields;
}
