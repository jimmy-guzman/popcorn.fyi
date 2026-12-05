import { Link } from "@tanstack/react-router";
import type { CellContext } from "@tanstack/react-table";
import { cn } from "cn";
import { isTruthy } from "remeda";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { tmdbImageUrl } from "@/lib/tmdb-images";

import type { features } from "./table-features";

const initials = (label: string) => {
  const parts = label.trim().split(/\s+/u).filter(isTruthy);

  if (parts.length >= 2) {
    const first = parts[0]?.[0];
    const last = parts.at(-1)?.[0];

    if (isTruthy(first) && isTruthy(last)) {
      return `${first}${last}`.toUpperCase();
    }
  }

  return label.slice(0, 2).toUpperCase() || "?";
};

export const TitleNameTableCell = <
  TData extends {
    id: number;
    media_type?: string;
    name?: string;
    poster_path?: string;
  },
>({
  getValue,
  row,
}: CellContext<typeof features, TData, string | undefined>) => {
  const credit = row.original;
  const title = getValue() ?? credit.name ?? "Untitled";

  return (
    <Link
      className={cn(
        "flex items-center gap-3 text-primary underline-offset-4 hover:underline",
      )}
      params={{ id: credit.id }}
      to={credit.media_type === "movie" ? "/movies/$id" : "/tv-shows/$id"}
    >
      <Avatar className="hidden size-12 md:inline-flex">
        {isTruthy(credit.poster_path) ? (
          <AvatarImage alt={title} src={tmdbImageUrl(credit.poster_path)} />
        ) : null}
        <AvatarFallback>{initials(title)}</AvatarFallback>
      </Avatar>
      {title}
    </Link>
  );
};
