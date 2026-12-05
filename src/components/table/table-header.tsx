import type { Header, RowData } from "@tanstack/react-table";

import { TableHead } from "@/components/ui/table";

import type { features } from "./table-features";
import { TableHeaderContent } from "./table-header-content";

const ariaSortValues = { asc: "ascending", desc: "descending" } as const;

export const TableColumnHeader = <T extends RowData>({
  header,
}: {
  header: Header<typeof features, T>;
}) => {
  const sorted = header.column.getIsSorted();
  const ariaSort = sorted ? ariaSortValues[sorted] : undefined;

  return (
    <TableHead
      aria-sort={ariaSort}
      className="capitalize"
      colSpan={header.colSpan}
    >
      <div className="min-w-0">
        <TableHeaderContent header={header} />
      </div>
    </TableHead>
  );
};
