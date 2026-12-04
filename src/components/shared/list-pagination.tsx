import { createLink } from "@tanstack/react-router";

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

const MAX_TOTAL_PAGES = 500;

const PaginationRouterLink = createLink(PaginationLink);
const PaginationRouterPrevious = createLink(PaginationPrevious);
const PaginationRouterNext = createLink(PaginationNext);

function clampPage(n: number, max: number) {
  return Math.min(Math.max(n, 1), max);
}

interface PageSearch {
  page?: number;
}

interface ListPaginationProps {
  page: number;
  totalPages: number;
}

export const ListPagination = ({ page, totalPages }: ListPaginationProps) => {
  const cappedTotalPages = Math.min(totalPages, MAX_TOTAL_PAGES);
  const pageNumbers = composePageNumbers(page, cappedTotalPages);

  return (
    <Pagination aria-label="Pagination Navigation">
      <PaginationContent>
        {page === 1 ? null : (
          <PaginationItem>
            <PaginationRouterPrevious
              aria-label="Previous Page"
              search={(prev: PageSearch) => {
                const next = page - 1;

                return { ...prev, page: clampPage(next, cappedTotalPages) };
              }}
              text=""
              to="."
            />
          </PaginationItem>
        )}
        {pageNumbers.map((pageNum) => {
          return pageNum === "ellipsis-before" ||
            pageNum === "ellipsis-after" ? (
            <PaginationItem key={pageNum}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={pageNum}>
              <PaginationRouterLink
                isActive={pageNum === page}
                search={(prev: PageSearch) => {
                  return {
                    ...prev,
                    page: pageNum,
                  };
                }}
                size="default"
                to="."
              >
                {pageNum}
              </PaginationRouterLink>
            </PaginationItem>
          );
        })}
        {page >= cappedTotalPages ? null : (
          <PaginationItem>
            <PaginationRouterNext
              aria-label="Next Page"
              search={(prev: PageSearch) => {
                const next = page + 1;

                return { ...prev, page: clampPage(next, cappedTotalPages) };
              }}
              text=""
              to="."
            />
          </PaginationItem>
        )}
      </PaginationContent>
    </Pagination>
  );
};
