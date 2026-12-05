import { ListContent } from "../shared/list-content";
import { Prose } from "../shared/prose";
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
  <div className="grid grid-cols-1 gap-8">
    <Prose>
      <h1>{title}</h1>
    </Prose>
    <ListContent>
      {movies.map((movie) => (
        <li key={movie.id}>
          <MovieCard movie={movie} />
        </li>
      ))}
    </ListContent>
  </div>
);
