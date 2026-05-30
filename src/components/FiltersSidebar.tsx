"use client";

import { getActiveFilterFields, SOURCE_METADATA } from "@/lib/filters-meta";
import type { SearchFilters, SourceId } from "@/lib/types";
import { FREE_SOURCES } from "@/lib/types";

interface FiltersSidebarProps {
  filters: SearchFilters;
  onChange: (filters: SearchFilters) => void;
  open: boolean;
  onClose: () => void;
}

export function FiltersSidebar({
  filters,
  onChange,
  open,
  onClose,
}: FiltersSidebarProps) {
  const activeFields = getActiveFilterFields(filters.sources);
  const allSelected = filters.sources.length === FREE_SOURCES.length;

  const toggleSource = (id: SourceId) => {
    const has = filters.sources.includes(id);
    let next: SourceId[];
    if (has) {
      next = filters.sources.filter((s) => s !== id);
      if (next.length === 0) next = [id];
    } else {
      next = [...filters.sources, id];
    }
    onChange({ ...filters, sources: next });
  };

  const selectAll = () => onChange({ ...filters, sources: [...FREE_SOURCES] });

  const update = <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => {
    onChange({ ...filters, [key]: value });
  };

  const content = (
    <div className="space-y-6 p-4 text-sm">
      <section>
        <h3 className="text-xs font-bold uppercase tracking-widest mb-3 border-b-2 border-black pb-1">
          Sources
        </h3>
        <div className="flex flex-wrap gap-2 mb-2">
          <button
            type="button"
            className={`pf-btn text-[10px] py-1 px-2 ${allSelected ? "pf-btn-active" : ""}`}
            onClick={selectAll}
          >
            All
          </button>
          {SOURCE_METADATA.map((meta) => (
            <button
              key={meta.id}
              type="button"
              title={meta.description}
              className={`pf-btn text-[10px] py-1 px-2 ${
                filters.sources.includes(meta.id) ? "pf-btn-active" : ""
              }`}
              onClick={() => toggleSource(meta.id)}
            >
              {meta.name}
            </button>
          ))}
        </div>
      </section>

      {activeFields
        .filter((f) => f.key !== "sources")
        .map((field) => (
          <section key={field.key}>
            <label className="text-xs font-bold uppercase tracking-widest block mb-2 border-b border-[#ccc] pb-1">
              {field.label}
            </label>

            {field.type === "boolean" && (
              <input
                type="checkbox"
                className="w-4 h-4 accent-black"
                checked={Boolean(filters[field.key as keyof SearchFilters])}
                onChange={(e) =>
                  update(field.key as keyof SearchFilters, e.target.checked as never)
                }
              />
            )}

            {field.type === "text" && (
              <input
                type="text"
                className="w-full border-2 border-black p-2 text-xs font-mono"
                value={String(filters[field.key as keyof SearchFilters] ?? "")}
                onChange={(e) =>
                  update(field.key as keyof SearchFilters, e.target.value as never)
                }
              />
            )}

            {field.type === "date" && (
              <input
                type="date"
                className="w-full border-2 border-black p-2 text-xs font-mono"
                value={String(filters[field.key as keyof SearchFilters] ?? "")}
                onChange={(e) =>
                  update(field.key as keyof SearchFilters, e.target.value as never)
                }
              />
            )}

            {field.type === "number" && (
              <input
                type="number"
                min={0}
                className="w-full border-2 border-black p-2 text-xs font-mono"
                value={filters.minCitations ?? ""}
                onChange={(e) =>
                  update(
                    "minCitations",
                    e.target.value ? parseInt(e.target.value, 10) : undefined
                  )
                }
              />
            )}

            {field.type === "multiselect" && field.options && (
              <div className="flex flex-wrap gap-1">
                {field.options.map((opt) => {
                  const key =
                    field.key === "arxivCategories"
                      ? "arxivCategories"
                      : field.key === "publicationTypes"
                        ? "publicationTypes"
                        : "fields";
                  const arr = (filters[key as keyof SearchFilters] as string[]) ?? [];
                  const active = arr.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className={`pf-chip cursor-pointer ${active ? "bg-black text-white" : ""}`}
                      onClick={() => {
                        const next = active
                          ? arr.filter((v) => v !== opt.value)
                          : [...arr, opt.value];
                        update(key as keyof SearchFilters, next as never);
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            )}

            {field.type === "multiselect" && !field.options && field.key === "keywords" && (
              <input
                type="text"
                placeholder="comma-separated"
                className="w-full border-2 border-black p-2 text-xs font-mono"
                value={(filters.keywords ?? []).join(", ")}
                onChange={(e) =>
                  update(
                    "keywords",
                    e.target.value
                      .split(",")
                      .map((k) => k.trim())
                      .filter(Boolean)
                  )
                }
              />
            )}

            {field.type === "multiselect" && !field.options && field.key === "fields" && (
              <input
                type="text"
                placeholder="e.g. Computer Science, Biology"
                className="w-full border-2 border-black p-2 text-xs font-mono"
                value={(filters.fields ?? []).join(", ")}
                onChange={(e) =>
                  update(
                    "fields",
                    e.target.value
                      .split(",")
                      .map((k) => k.trim())
                      .filter(Boolean)
                  )
                }
              />
            )}
          </section>
        ))}

      <button
        type="button"
        className="pf-btn text-xs w-full"
        onClick={() =>
          onChange({
            sources: [...FREE_SOURCES],
          })
        }
      >
        Reset filters
      </button>
    </div>
  );

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={onClose}
          aria-hidden
        />
      )}

      <aside
        className={`
          fixed lg:sticky top-[49px] lg:top-0 left-0 z-40
          w-[min(100%,320px)] lg:w-72 h-[calc(100vh-49px)] lg:h-auto
          bg-white pf-border border-r-2 border-t-0 lg:border-t-0
          overflow-y-auto pf-scrollbar
          transition-transform lg:translate-x-0
          ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        <div className="lg:hidden flex justify-between items-center p-3 border-b-2 border-black">
          <span className="text-xs font-bold uppercase">Filters</span>
          <button type="button" className="pf-btn text-xs py-1 px-2" onClick={onClose}>
            Done
          </button>
        </div>
        {content}
      </aside>
    </>
  );
}
