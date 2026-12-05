import { MovieCard } from "../movie/movie-card";
import { PersonCard } from "../people/person-card";
import { ListContent } from "../shared/list-content";
import { Prose } from "../shared/prose";
import { TVShowCard } from "../tv/tv-show-card";

interface SearchListProps {
  query: string;
  results: {
    id: number;
    media_type?: string;
    vote_average?: number;
  }[];
}

export const SearchList = ({ query, results }: SearchListProps) => (
  <div className="grid grid-cols-1 gap-8">
    <Prose>
      <h1>Search results for &quot;{query}&quot;</h1>
    </Prose>
    <ListContent>
      {results.map((result) => {
        if (result.media_type === "movie") {
          return (
            <li key={result.id}>
              <MovieCard movie={result} />
            </li>
          );
        }

        if (result.media_type === "tv") {
          return (
            <li key={result.id}>
              <TVShowCard tvShow={result} />
            </li>
          );
        }

        if (result.media_type === "person") {
          return (
            <li key={result.id}>
              <PersonCard person={result} />
            </li>
          );
        }

        return null;
      })}
    </ListContent>
  </div>
);
