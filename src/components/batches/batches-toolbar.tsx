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

const labelClassName =
  "block text-[0.66rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase";

const selectClassName =
  "h-10 w-full appearance-none rounded-xl border border-input bg-background/80 px-3 pr-9 text-sm text-foreground shadow-xs outline-none transition-[border-color,box-shadow,background-color] duration-200 hover:border-primary/30 hover:bg-background focus-visible:border-ring focus-visible:bg-background focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50";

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

function ChevronDownIcon({ className }: { className?: string }) {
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
      <path d="m6 9 6 6 6-6" />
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
    <div className="card-surface relative overflow-hidden rounded-[1.75rem] border border-border/80 p-4 shadow-lg shadow-primary/5 sm:p-5">
      <div
        aria-hidden="true"
        className="accent-rule pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-70"
      />

      <div className="relative flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div>
          <p className="font-heading text-lg leading-snug font-semibold tracking-tight text-primary sm:text-xl">
            Find your next harvest
          </p>
          <p className="mt-0.5 text-xs leading-5 text-muted-foreground sm:text-sm">
            Search by batch title or crop name, then narrow by category,
            district or sort order.
          </p>
        </div>
        <span className="hidden shrink-0 rounded-full border border-primary/10 bg-secondary/80 px-3 py-1 text-[0.65rem] font-semibold tracking-[0.14em] text-primary uppercase sm:inline-flex">
          Live catalogue
        </span>
      </div>

      <form
        role="search"
        aria-label="Search and filter harvest batches"
        onSubmit={handleSearchSubmit}
        className="relative mt-4 space-y-3.5"
      >
        <div>
          <label htmlFor="batches-search" className={labelClassName}>
            Search harvests
          </label>
          <div className="group/search relative mt-1.5 flex items-center gap-2 rounded-[1.15rem] border border-primary/15 bg-gradient-to-r from-card via-background to-secondary/35 p-1.5 shadow-[0_10px_24px_-18px_rgba(31,81,55,0.55)] transition-[border-color,box-shadow,background-color] duration-200 focus-within:border-primary/40 focus-within:shadow-[0_12px_28px_-16px_rgba(31,81,55,0.45)] focus-within:ring-4 focus-within:ring-primary/10 hover:border-primary/30">
            <div className="relative min-w-0 flex-1">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-2.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors duration-200 group-focus-within/search:bg-primary group-focus-within/search:text-primary-foreground"
              >
                <SearchIcon className="size-3.5" />
              </span>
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
                className="h-10 border-transparent bg-transparent pr-9 pl-11 text-sm shadow-none placeholder:text-muted-foreground/75 hover:border-transparent hover:bg-transparent focus-visible:border-transparent focus-visible:bg-transparent focus-visible:ring-0 md:text-sm [&::-webkit-search-cancel-button]:appearance-none"
              />
              {params.search ? (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  className={cn(
                    "absolute top-1/2 right-1.5 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                    focusRing
                  )}
                >
                  <CloseIcon className="size-3.5" />
                </button>
              ) : null}
            </div>
            <button
              type="submit"
              className={cn(
                "inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-br from-primary to-[#173d2a] px-4 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/25 ring-1 ring-white/10 ring-inset transition-all duration-200 hover:-translate-y-px hover:shadow-md hover:brightness-105 active:translate-y-0",
                focusRing
              )}
            >
              <SearchIcon className="size-4" />
              <span>Search</span>
            </button>
          </div>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-3">
          <div>
            <label htmlFor="batches-category" className={labelClassName}>
              Category
            </label>
            <div className="relative mt-1.5">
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
              <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          <div>
            <label htmlFor="batches-district" className={labelClassName}>
              District
            </label>
            <div className="relative mt-1.5">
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
              <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          <div>
            <label htmlFor="batches-sort" className={labelClassName}>
              Sort by
            </label>
            <div className="relative mt-1.5">
              <select
                id="batches-sort"
                name="sort"
                value={params.sort}
                onChange={(event) => {
                  updateParamsRef.current({
                    sort: event.target.value || null,
                  });
                }}
                className={selectClassName}
              >
                {BATCH_SORT_OPTIONS.map((option) => (
                  <option key={option.value || "newest"} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>
        </div>
      </form>

      <div className="relative mt-4 flex flex-col gap-3 border-t border-border/80 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
        <p
          role="status"
          aria-live="polite"
          className="flex items-start gap-2 text-xs leading-5 text-muted-foreground sm:items-center"
        >
          {isPending ? (
            <>
              <span
                aria-hidden="true"
                className="mt-1 size-3.5 shrink-0 animate-spin rounded-full border-2 border-border border-t-primary sm:mt-0"
              />
              Updating results...
            </>
          ) : (
            <>
              <span
                aria-hidden="true"
                className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary/60 sm:mt-0"
              />
              <span>
                Search, filters, sorting and pagination are applied on the
                server.
              </span>
            </>
          )}
        </p>

        {filtersActive ? (
          <button
            type="button"
            onClick={handleClearAll}
            className={cn(
              "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 self-start rounded-xl border border-primary/15 bg-background px-3.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-primary/30 hover:bg-secondary/60 sm:self-auto",
              focusRing
            )}
          >
            <CloseIcon className="size-3.5" />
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
      className="card-surface rounded-[1.75rem] border border-border/80 p-4 shadow-sm sm:p-5"
    >
      <div className="h-5 w-48 animate-pulse rounded bg-muted" />
      <div className="mt-1.5 h-3 w-72 max-w-full animate-pulse rounded bg-muted" />
      <div className="mt-4">
        <div className="h-3 w-24 animate-pulse rounded bg-muted" />
        <div className="mt-1.5 flex items-center gap-2 rounded-[1.15rem] border border-border/70 p-1.5">
          <div className="h-10 flex-1 animate-pulse rounded-xl bg-muted/70" />
          <div className="h-10 w-24 shrink-0 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
      <div className="mt-3.5 grid gap-3.5 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index}>
            <div className="h-3 w-16 animate-pulse rounded bg-muted" />
            <div className="mt-1.5 h-10 w-full animate-pulse rounded-xl bg-muted" />
          </div>
        ))}
      </div>
      <div className="mt-4 border-t border-border/80 pt-3.5">
        <div className="h-3 w-64 max-w-full animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}
