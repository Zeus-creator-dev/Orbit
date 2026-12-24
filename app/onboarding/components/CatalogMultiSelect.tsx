"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CatalogRow } from "./types";
import { TextInput, Chip, OptionCard } from "./ui";

interface CatalogMultiSelectProps {
  /** Category → rows. For a flat catalog (skills) pass a single-group object. */
  groups: Record<string, CatalogRow[]>;
  value: string[];
  onChange: (ids: string[]) => void;
  /** Optional cap on selections (undefined = unlimited). */
  max?: number;
  placeholder?: string;
  /**
   * "chips" (default) is a wrapping pill list — good for dense interest/skill
   * browsing. "cards" renders larger tappable option cards in a grid — good
   * for small, meaningful sets like ambitions.
   */
  variant?: "chips" | "cards";
  /** Optional icon per option name (matched on the raw catalog name/slug). */
  iconFor?: (name: string) => ReactNode | null;
  /** Compact chip sizing for dense optional sections. */
  compact?: boolean;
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
  variant = "chips",
  iconFor,
  compact = false,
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

  // Human-readable labels for the chip (kebab slugs → Title Case).
  const label = (name: string) =>
    name
      .split(/[-_]/)
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
      .join(" ");

  const atMax = max !== undefined && value.length >= max;

  const renderRows = (rows: CatalogRow[]) =>
    variant === "cards" ? (
      <div className="grid gap-2.5 sm:grid-cols-2">
        {rows.map((row) => (
          <OptionCard
            key={row.id}
            selected={selected.has(row.id)}
            onSelect={() => toggle(row.id)}
            title={label(row.name)}
            icon={iconFor?.(row.name) ?? undefined}
            className={cn(atMax && !selected.has(row.id) && "opacity-40 cursor-not-allowed")}
          />
        ))}
      </div>
    ) : (
      <div className="flex flex-wrap gap-2">
        {rows.map((row) => (
          <Chip
            key={row.id}
            selected={selected.has(row.id)}
            onToggle={() => toggle(row.id)}
            className={cn(
              compact && "min-h-8 px-3 text-xs",
              atMax && !selected.has(row.id) && "opacity-40 cursor-not-allowed",
            )}
          >
            {label(row.name)}
          </Chip>
        ))}
      </div>
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <p className="text-xs font-medium text-muted-foreground sm:w-28 shrink-0" aria-live="polite">
          {value.length} selected
          {max !== undefined ? ` of ${max}` : ""}
        </p>
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <TextInput
            type="search"
            className="h-9 pl-9 text-sm"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            aria-label="Search options"
          />
        </div>
      </div>

      {visibleGroups.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">No matches found.</p>
      ) : (
        <div className="space-y-5">
          {visibleGroups.map(({ category, rows }) => (
            <fieldset key={category} className="min-w-0">
              {Object.keys(groups).length > 1 ? (
                <legend className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  {category}
                </legend>
              ) : null}
              {renderRows(rows)}
            </fieldset>
          ))}
        </div>
      )}
    </div>
  );
}
