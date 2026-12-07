import { ListContent } from "../shared/list-content";
import { MovieCard } from "./movie-card";

interface MovieListProps {
  movies: {
    id: number;
    poster_path?: string;
    release_date?: string;
    title?: string;
    vote_average?: number;
  }[];
  title: string;
}

export const MovieList = ({ movies, title }: MovieListProps) => (
  <div className="flex flex-col gap-6">
    <h1 className="text-2xl font-semibold tracking-tight text-balance">
      {title}
    </h1>
    <ListContent>
      {movies.map((movie) => (
        <li key={movie.id}>
          <MovieCard movie={movie} />
        </li>
      ))}
    </ListContent>
  </div>
);
