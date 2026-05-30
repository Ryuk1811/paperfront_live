/** PaperFront shared types for unified search across free academic APIs */

export const SOURCE_IDS = [
  "openalex",
  "semantic-scholar",
  "arxiv",
  "pubmed",
  "crossref",
  "europepmc",
] as const;

export type SourceId = (typeof SOURCE_IDS)[number];

export const FREE_SOURCES: SourceId[] = [...SOURCE_IDS];

export interface Paper {
  /** Stable id for React keys: `${sourceId}:${externalId}` or merged id */
  id: string;
  title: string;
  authors: string[];
  abstract?: string;
  publishedDate?: string;
  year?: number;
  doi?: string;
  url?: string;
  pdfUrl?: string;
  citationCount?: number;
  isOpenAccess?: boolean;
  publicationType?: string;
  journal?: string;
  concepts?: string[];
  arxivId?: string;
  pmid?: string;
  /** Primary source that returned this record */
  source: SourceId;
  /** All sources after deduplication merge */
  sources: SourceId[];
  externalId: string;
  language?: string;
  affiliations?: string[];
}

export interface SearchFilters {
  sources: SourceId[];
  dateFrom?: string;
  dateTo?: string;
  fields?: string[];
  authors?: string;
  publicationTypes?: string[];
  openAccess?: boolean;
  minCitations?: number;
  journal?: string;
  doi?: string;
  pmid?: string;
  arxivId?: string;
  language?: string;
  keywords?: string[];
  /** arXiv-specific: cs.AI, math.CO, etc. */
  arxivCategories?: string[];
}

export interface SourceSearchResult {
  source: SourceId;
  papers: Paper[];
  total?: number;
  page: number;
  hasMore: boolean;
  error?: string;
  durationMs?: number;
}

export interface UnifiedSearchResponse {
  papers: Paper[];
  total: number;
  page: number;
  hasMore: boolean;
  sources: SourceSearchResult[];
  query: string;
  cached?: boolean;
}

export interface SourceMeta {
  id: SourceId;
  name: string;
  description: string;
  requiresApiKey: boolean;
  free: boolean;
  filters: FilterFieldMeta[];
  docsUrl: string;
}

export interface FilterFieldMeta {
  key: keyof SearchFilters | "arxivCategories";
  label: string;
  type: "text" | "boolean" | "number" | "date" | "multiselect" | "sources";
  sources?: SourceId[];
  options?: { value: string; label: string }[];
}
