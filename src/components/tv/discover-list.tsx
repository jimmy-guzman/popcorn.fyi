import { SearchXIcon } from "lucide-react";
import { isTruthy } from "remeda";

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

import { ListContent } from "../shared/list-content";
import { ListPagination } from "../shared/list-pagination";
import { TVShowCard } from "./tv-show-card";

interface TvDiscoverListProps {
  page?: number;
  totalPages?: number;
  tv: {
    first_air_date?: string;
    id: number;
    media_type?: string;
    name?: string;
    poster_path?: string;
    vote_average?: number;
  }[];
}

export const TvDiscoverList = ({ page, totalPages, tv }: TvDiscoverListProps) =>
  tv.length > 0 ? (
    <div className="flex flex-col gap-4">
      <ListContent>
        {tv.map((tvSeries) => (
          <li key={tvSeries.id}>
            <TVShowCard tvShow={tvSeries} />
          </li>
        ))}
      </ListContent>
      {isTruthy(page) && isTruthy(totalPages) && totalPages > 1 ? (
        <ListPagination page={page} totalPages={totalPages} />
      ) : null}
    </div>
  ) : (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SearchXIcon />
        </EmptyMedia>
        <EmptyTitle>No results</EmptyTitle>
        <EmptyDescription>
          No results available based on your filters.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
