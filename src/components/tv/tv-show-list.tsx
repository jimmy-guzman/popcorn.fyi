import { ListContent } from "../shared/list-content";
import { TVShowCard } from "./tv-show-card";

interface TVShowListProps {
  title: string;
  tvShows: {
    first_air_date?: string;
    id: number;
    name?: string;
    poster_path?: string;
    vote_average?: number;
  }[];
}

export const TVShowList = ({ title, tvShows }: TVShowListProps) => (
  <div className="flex flex-col gap-6">
    <h1 className="text-2xl font-semibold tracking-tight text-balance">
      {title}
    </h1>
    <ListContent>
      {tvShows.map((tvShow) => (
        <li key={tvShow.id}>
          <TVShowCard tvShow={tvShow} />
        </li>
      ))}
    </ListContent>
  </div>
);
