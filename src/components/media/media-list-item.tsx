import { MovieCard } from "../movie/movie-card";
import { PersonCard } from "../people/person-card";
import { TVShowCard } from "../tv/tv-show-card";

interface MediaListItemProps {
  item: {
    id: number;
    media_type?: string;
  };
}

export const MediaListItem = ({ item }: MediaListItemProps) => {
  if (item.media_type === "movie") {
    return (
      <li>
        <MovieCard kind="Movie" movie={item} />
      </li>
    );
  }

  if (item.media_type === "tv") {
    return (
      <li>
        <TVShowCard kind="TV show" tvShow={item} />
      </li>
    );
  }

  if (item.media_type === "person") {
    return (
      <li>
        <PersonCard kind="Person" person={item} />
      </li>
    );
  }

  return null;
};
