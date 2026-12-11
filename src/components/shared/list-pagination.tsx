import { createLink } from "@tanstack/react-router";
import { cn } from "cn";
import { clamp } from "remeda";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { composePageNumbers } from "@/lib/pagination";
import { MAX_PAGE } from "@/schemas/pagination";

const PaginationRouterLink = createLink(PaginationLink);
const PaginationRouterPrevious = createLink(PaginationPrevious);
const PaginationRouterNext = createLink(PaginationNext);

interface PageSearch {
  page?: number;
}

interface ListPaginationProps {
  page: number;
  totalPages: number;
}

export const ListPagination = ({ page, totalPages }: ListPaginationProps) => {
  const cappedTotalPages = Math.min(totalPages, MAX_PAGE);
  const pageNumbers = composePageNumbers(page, cappedTotalPages);
  const isFirstPage = page === 1;
  const isLastPage = page >= cappedTotalPages;

  return (
    <Pagination aria-label="Pagination">
      <PaginationContent>
        <PaginationItem>
          <PaginationRouterPrevious
            aria-label="Previous page"
            className={cn("touch-target", isFirstPage && "invisible")}
            disabled={isFirstPage}
            search={(prev: PageSearch) => ({
              ...prev,
              page: clamp(page - 1, { max: cappedTotalPages, min: 1 }),
            })}
            text=""
            to="."
          />
        </PaginationItem>
        {pageNumbers.map((pageNum) =>
          pageNum === "ellipsis-before" || pageNum === "ellipsis-after" ? (
            <PaginationItem key={pageNum}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={pageNum}>
              <PaginationRouterLink
                className="touch-target"
                isActive={pageNum === page}
                search={(prev: PageSearch) => ({
                  ...prev,
                  page: pageNum,
                })}
                size="default"
                to="."
              >
                {pageNum}
              </PaginationRouterLink>
            </PaginationItem>
          ),
        )}
        <PaginationItem>
          <PaginationRouterNext
            aria-label="Next page"
            className={cn("touch-target", isLastPage && "invisible")}
            disabled={isLastPage}
            search={(prev: PageSearch) => ({
              ...prev,
              page: clamp(page + 1, { max: cappedTotalPages, min: 1 }),
            })}
            text=""
            to="."
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};
