/** Client-side localStorage helpers for saved papers and optional settings */

import type { Paper } from "./types";

const SAVED_KEY = "paperfront:saved";
const SETTINGS_KEY = "paperfront:settings";

export interface ClientSettings {
  semanticScholarApiKey?: string;
  ncbiApiKey?: string;
  contactEmail?: string;
}

export function getSavedPapers(): Paper[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    return raw ? (JSON.parse(raw) as Paper[]) : [];
  } catch {
    return [];
  }
}

export function savePaper(paper: Paper): void {
  const existing = getSavedPapers();
  if (existing.some((p) => p.id === paper.id)) return;
  localStorage.setItem(SAVED_KEY, JSON.stringify([paper, ...existing].slice(0, 200)));
}

export function removeSavedPaper(id: string): void {
  const existing = getSavedPapers().filter((p) => p.id !== id);
  localStorage.setItem(SAVED_KEY, JSON.stringify(existing));
}

export function isPaperSaved(id: string): boolean {
  return getSavedPapers().some((p) => p.id === id);
}

export function getClientSettings(): ClientSettings {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? (JSON.parse(raw) as ClientSettings) : {};
  } catch {
    return {};
  }
}

export function setClientSettings(settings: ClientSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function exportBibTeX(paper: Paper): string {
  const authors = paper.authors.join(" and ");
  const key = (paper.doi ?? paper.id).replace(/[^\w]/g, "_");
  return `@article{${key},
  title = {${paper.title}},
  author = {${authors}},
  year = {${paper.year ?? ""}},
  doi = {${paper.doi ?? ""}},
  url = {${paper.url ?? ""}},
  journal = {${paper.journal ?? ""}},
}`;
}
