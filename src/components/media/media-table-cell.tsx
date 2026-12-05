import { ClapperboardIcon, TvIcon } from "lucide-react";

interface MediaTableCellProps {
  getValue: () => string | undefined;
}

export const MediaTableCell = ({ getValue }: MediaTableCellProps) =>
  getValue() === "tv" ? (
    <>
      <TvIcon className="inline size-4 align-text-bottom" /> TV Show
    </>
  ) : (
    <>
      <ClapperboardIcon className="inline size-4 align-text-bottom" /> Movie
    </>
  );
