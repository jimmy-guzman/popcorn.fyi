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
import { MovieCard } from "./movie-card";

interface Movie {
  id: number;
  poster_path?: string;
  release_date?: string;
  title?: string;
  vote_average?: number;
}

interface MovieDiscoverListOptions {
  movies: Movie[];
  page?: number;
  totalPages?: number;
}

export const MovieDiscoverList = ({
  movies,
  page,
  totalPages,
}: MovieDiscoverListOptions) =>
  movies.length > 0 ? (
    <div className="flex flex-col gap-4">
      <ListContent>
        {movies.map((movie) => (
          <li key={movie.id}>
            <MovieCard movie={movie} />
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
