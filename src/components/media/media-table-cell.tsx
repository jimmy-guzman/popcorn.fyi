import type { CellContext, RowData } from "@tanstack/react-table";

import { ClapperboardIcon, TvIcon } from "lucide-react";

import type { features } from "../table/table-features";

export const MediaTableCell = <TData extends RowData>({
  getValue,
}: CellContext<typeof features, TData, string | undefined>) => {
  return getValue() === "tv" ? (
    <>
      <TvIcon className="inline size-4 align-text-bottom" /> TV Show
    </>
  ) : (
    <>
      <ClapperboardIcon className="inline size-4 align-text-bottom" /> Movie
    </>
  );
};
