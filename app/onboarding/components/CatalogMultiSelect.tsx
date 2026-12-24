"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CatalogRow } from "./types";
import { TextInput } from "./ui";

interface CatalogMultiSelectProps {
  /** Category → rows. For a flat catalog (skills) pass a single-group object. */
  groups: Record<string, CatalogRow[]>;
  value: string[];
  onChange: (ids: string[]) => void;
  /** Optional cap on selections (undefined = unlimited). */
  max?: number;
  placeholder?: string;
}

/**
 * Searchable, category-grouped multi-select bound to real catalog UUIDs.
 *
 * Selections are the catalogue ids (not display strings) so the step route can
 * validate them server-side against the catalog tables and store them
 * relationally. Filtering is purely local to the list.
 */
export function CatalogMultiSelect({
  groups,
  value,
  onChange,
  max,
  placeholder = "Search…",
}: CatalogMultiSelectProps) {
  const [query, setQuery] = useState("");

  const selected = useMemo(() => new Set(value), [value]);

  const visibleGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return Object.entries(groups)
      .map(([category, rows]) => ({
        category,
        rows: q ? rows.filter((r) => r.name.toLowerCase().includes(q)) : rows,
      }))
      .filter((g) => g.rows.length > 0);
  }, [groups, query]);

  const toggle = (id: string) => {
    if (selected.has(id)) {
      onChange(value.filter((v) => v !== id));
      return;
    }
    if (max !== undefined && value.length >= max) return;
    onChange([...value, id]);
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search
          className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <TextInput
          type="search"
          className="pl-10"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          aria-label="Search options"
        />
      </div>

      <p className="text-xs text-muted-foreground" aria-live="polite">
        {value.length} selected
        {max !== undefined ? ` of up to ${max}` : ""}
      </p>

      {visibleGroups.length === 0 ? (
        <p className="text-sm text-muted-foreground py-4 text-center">No matches found.</p>
      ) : (
        <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
          {visibleGroups.map(({ category, rows }) => (
            <div key={category}>
              {Object.keys(groups).length > 1 ? (
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">
                  {category}
                </p>
              ) : null}
              <div className="flex flex-col">
                {rows.map((row) => {
                  const isOn = selected.has(row.id);
                  return (
                    <button
                      key={row.id}
                      type="button"
                      onClick={() => toggle(row.id)}
                      aria-pressed={isOn}
                      className={cn(
                        "flex items-center gap-3 w-full text-left px-3.5 py-2.5 rounded-xl border transition-colors",
                        isOn
                          ? "border-primary bg-accent text-foreground"
                          : "border-border bg-background text-foreground hover:bg-muted",
                      )}
                    >
                      <span
                        className={cn(
                          "flex items-center justify-center w-4 h-4 rounded-full border-2 shrink-0",
                          isOn ? "border-primary bg-primary text-background" : "border-input",
                        )}
                        aria-hidden="true"
                      >
                        {isOn ? (
                          <svg
                            className="w-2.5 h-2.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={3}
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        ) : null}
                      </span>
                      <span className="text-sm truncate">{row.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
