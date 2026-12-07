import { SearchIcon, SearchXIcon } from "lucide-react";

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

import { MediaListItem } from "../media/media-list-item";
import { ListContent } from "../shared/list-content";

interface SearchListProps {
  /** The query the results answer. */
  query: string;
  results: {
    id: number;
    media_type?: string;
    vote_average?: number;
  }[];
}

const describeEmptyResults = (query: string) =>
  query === ""
    ? {
        description: "Type the name of a movie, a TV show, or a person.",
        icon: SearchIcon,
        title: "Search the catalog",
      }
    : {
        description:
          "Check the spelling, or search for a movie, TV show, or person by name.",
        icon: SearchXIcon,
        title: `No matches for "${query}"`,
      };

export const SearchList = ({ query, results }: SearchListProps) => {
  const empty = describeEmptyResults(query);

  return results.length > 0 ? (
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
          <empty.icon />
        </EmptyMedia>
        <EmptyTitle>{empty.title}</EmptyTitle>
        <EmptyDescription>{empty.description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
};
