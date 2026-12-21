"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useTransition,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "cn";
import { Input } from "@/components/ui/input";
import {
  BATCH_SORT_OPTIONS,
  hasActiveBatchFilters,
  type BatchesQueryParams,
} from "@/lib/batches";
import { BANGLADESH_DISTRICTS } from "@/lib/districts";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const labelClassName = "block text-sm font-semibold text-foreground";

const selectClassName =
  "mt-1.5 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50";

type FilterKey = "search" | "category" | "district" | "sort";
type FilterUpdates = Partial<Record<FilterKey, string | null>>;

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </svg>
  );
}

type BatchesToolbarProps = {
  params: BatchesQueryParams;
  categories: readonly string[];
};

export function BatchesToolbar({ params, categories }: BatchesToolbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentQuery = searchParams.toString();
  const [isPending, startTransition] = useTransition();

  const searchInputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<number | null>(null);

  const updateParams = useCallback(
    (updates: FilterUpdates) => {
      const next = new URLSearchParams(currentQuery);

      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "") {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }

      // Any search, filter or sort change starts again from the first page.
      next.delete("page");

      const query = next.toString();
      startTransition(() => {
        router.push(query ? `${pathname}?${query}` : pathname, {
          scroll: false,
        });
      });
    },
    [currentQuery, pathname, router]
  );

  // Keep the latest updater available to the debounced search timer so rapid
  // filter changes are never overwritten by a stale URL snapshot.
  const updateParamsRef = useRef(updateParams);
  useEffect(() => {
    updateParamsRef.current = updateParams;
  }, [updateParams]);

  useEffect(() => {
    return () => {
      if (debounceRef.current !== null) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, []);

  // Reflect browser back/forward navigation in the uncontrolled search field.
  useEffect(() => {
    const input = searchInputRef.current;

    if (!input) {
      return;
    }

    if (input.value.trim() !== params.search) {
      input.value = params.search;
    }
  }, [params.search]);

  function cancelPendingSearch() {
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
  }

  function handleSearchChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;

    cancelPendingSearch();
    debounceRef.current = window.setTimeout(() => {
      debounceRef.current = null;
      updateParamsRef.current({ search: value.trim() || null });
    }, 350);
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    cancelPendingSearch();

    const value = searchInputRef.current?.value.trim() ?? "";
    updateParamsRef.current({ search: value || null });
  }

  function handleClearSearch() {
    cancelPendingSearch();

    if (searchInputRef.current) {
      searchInputRef.current.value = "";
      searchInputRef.current.focus();
    }

    updateParamsRef.current({ search: null });
  }

  function handleClearAll() {
    cancelPendingSearch();

    if (searchInputRef.current) {
      searchInputRef.current.value = "";
    }

    updateParamsRef.current({
      search: null,
      category: null,
      district: null,
      sort: null,
    });
  }

  const filtersActive = hasActiveBatchFilters(params);
  const categoryOptions =
    params.category && !categories.includes(params.category)
      ? [...categories, params.category]
      : categories;

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5">
      <form
        role="search"
        aria-label="Search and filter harvest batches"
        onSubmit={handleSearchSubmit}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] lg:items-end"
      >
        <div className="sm:col-span-2 lg:col-span-1">
          <label htmlFor="batches-search" className={labelClassName}>
            Search harvests
          </label>
          <div className="relative mt-1.5">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={searchInputRef}
              id="batches-search"
              name="search"
              type="search"
              defaultValue={params.search}
              onChange={handleSearchChange}
              onKeyDown={(event) => {
                if (event.key === "Escape" && event.currentTarget.value) {
                  event.preventDefault();
                  handleClearSearch();
                }
              }}
              placeholder="Search by batch title or crop name"
              autoComplete="off"
              className="h-10 pr-10 pl-9"
            />
            {params.search ? (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className={cn(
                  "absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                  focusRing
                )}
              >
                <CloseIcon className="size-4" />
              </button>
            ) : null}
          </div>
        </div>

        <div>
          <label htmlFor="batches-category" className={labelClassName}>
            Category
          </label>
          <select
            id="batches-category"
            name="category"
            value={params.category}
            onChange={(event) => {
              updateParamsRef.current({
                category: event.target.value || null,
              });
            }}
            className={selectClassName}
          >
            <option value="">All categories</option>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="batches-district" className={labelClassName}>
            District
          </label>
          <select
            id="batches-district"
            name="district"
            value={params.district}
            onChange={(event) => {
              updateParamsRef.current({
                district: event.target.value || null,
              });
            }}
            className={selectClassName}
          >
            <option value="">All districts</option>
            {BANGLADESH_DISTRICTS.map((district) => (
              <option key={district} value={district}>
                {district}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="batches-sort" className={labelClassName}>
            Sort by
          </label>
          <select
            id="batches-sort"
            name="sort"
            value={params.sort}
            onChange={(event) => {
              updateParamsRef.current({ sort: event.target.value || null });
            }}
            className={selectClassName}
          >
            {BATCH_SORT_OPTIONS.map((option) => (
              <option key={option.value || "newest"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </form>

      <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 text-xs text-muted-foreground"
        >
          {isPending ? (
            <>
              <span
                aria-hidden="true"
                className="size-3.5 animate-spin rounded-full border-2 border-border border-t-primary"
              />
              Updating results...
            </>
          ) : (
            "Search, filters, sorting and pagination are applied on the server."
          )}
        </p>

        {filtersActive ? (
          <button
            type="button"
            onClick={handleClearAll}
            className={cn(
              "inline-flex h-9 items-center justify-center self-start rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted sm:self-auto",
              focusRing
            )}
          >
            Clear all filters
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function BatchesToolbarSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
        <div className="sm:col-span-2 lg:col-span-1">
          <div className="h-4 w-28 animate-pulse rounded bg-muted" />
          <div className="mt-2 h-10 w-full animate-pulse rounded-lg bg-muted" />
        </div>
        <div>
          <div className="h-4 w-16 animate-pulse rounded bg-muted" />
          <div className="mt-2 h-10 w-full animate-pulse rounded-lg bg-muted" />
        </div>
        <div>
          <div className="h-4 w-16 animate-pulse rounded bg-muted" />
          <div className="mt-2 h-10 w-full animate-pulse rounded-lg bg-muted" />
        </div>
        <div>
          <div className="h-4 w-16 animate-pulse rounded bg-muted" />
          <div className="mt-2 h-10 w-full animate-pulse rounded-lg bg-muted" />
        </div>
      </div>
    </div>
  );
}
