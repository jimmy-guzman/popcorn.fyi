import { SearchXIcon } from "lucide-react";

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

import { MediaListItem } from "../media/media-list-item";
import { ListContent } from "../shared/list-content";
import { Prose } from "../shared/prose";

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
    {results.length > 0 ? (
      <ListContent>
        {results.map((result) => (
          <MediaListItem
            item={result}
            key={`${result.media_type}-${result.id}`}
          />
        ))}
      </ListContent>
    ) : (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <SearchXIcon />
          </EmptyMedia>
          <EmptyTitle>No matches</EmptyTitle>
          <EmptyDescription>
            Check the spelling, or search for a movie, TV show, or person by
            name.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )}
  </div>
);
