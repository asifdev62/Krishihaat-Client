import Link from "next/link";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { buildBatchesHref, type BatchesQueryParams } from "@/lib/batches";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

type PageItem = number | "ellipsis";

function getPageItems(currentPage: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set<number>([1, totalPages, currentPage]);

  if (currentPage > 1) pages.add(currentPage - 1);
  if (currentPage < totalPages) pages.add(currentPage + 1);
  if (currentPage <= 3) {
    pages.add(2);
    pages.add(3);
    pages.add(4);
  }
  if (currentPage >= totalPages - 2) {
    pages.add(totalPages - 1);
    pages.add(totalPages - 2);
    pages.add(totalPages - 3);
  }

  const sorted = Array.from(pages)
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);

  const items: PageItem[] = [];
  let previous = 0;

  for (const page of sorted) {
    if (page - previous > 1) {
      items.push("ellipsis");
    }
    items.push(page);
    previous = page;
  }

  return items;
}

type BatchesPaginationProps = {
  page: number;
  totalPages: number;
  params: BatchesQueryParams;
};

export function BatchesPagination({
  page,
  totalPages,
  params,
}: BatchesPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const currentPage = Math.min(Math.max(1, page), totalPages);
  const pageItems = getPageItems(currentPage, totalPages);
  const previousHref = buildBatchesHref({ ...params, page: currentPage - 1 });
  const nextHref = buildBatchesHref({ ...params, page: currentPage + 1 });

  return (
    <nav
      aria-label="Harvest batch pagination"
      className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row"
    >
      <p className="text-sm text-muted-foreground">
        Page {currentPage} of {totalPages}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {currentPage > 1 ? (
          <Link
            href={previousHref}
            rel="prev"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              focusRing,
              "h-10 px-4"
            )}
          >
            Previous
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 px-4 opacity-50"
            )}
          >
            Previous
          </span>
        )}

        {pageItems.map((item, index) => {
          if (item === "ellipsis") {
            return (
              <span
                key={`ellipsis-${index}`}
                aria-hidden="true"
                className="px-1.5 text-sm text-muted-foreground"
              >
                &hellip;
              </span>
            );
          }

          const isCurrent = item === currentPage;

          if (isCurrent) {
            return (
              <span
                key={item}
                aria-current="page"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "size-10 px-0"
                )}
              >
                {item}
              </span>
            );
          }

          return (
            <Link
              key={item}
              href={buildBatchesHref({ ...params, page: item })}
              aria-label={`Page ${item}`}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                focusRing,
                "size-10 px-0"
              )}
            >
              {item}
            </Link>
          );
        })}

        {currentPage < totalPages ? (
          <Link
            href={nextHref}
            rel="next"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              focusRing,
              "h-10 px-4"
            )}
          >
            Next
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 px-4 opacity-50"
            )}
          >
            Next
          </span>
        )}
      </div>
    </nav>
  );
}
