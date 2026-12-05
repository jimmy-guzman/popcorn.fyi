import type { Header, RowData } from "@tanstack/react-table";
import { flexRender } from "@tanstack/react-table";
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

import type { features } from "./table-features";

const sortIcons = { asc: ArrowUpIcon, desc: ArrowDownIcon } as const;

const sortDirectionLabels = {
  asc: "sorted ascending",
  desc: "sorted descending",
} as const;

export const TableHeaderContent = <T extends RowData>({
  header,
}: {
  header: Header<typeof features, T>;
}) => {
  if (header.isPlaceholder) {
    return null;
  }

  const headerContent = flexRender(
    header.column.columnDef.header,
    header.getContext(),
  );

  const sorted = header.column.getIsSorted();

  const SortIcon = sorted ? sortIcons[sorted] : ArrowUpDownIcon;

  const sortDirectionLabel = sorted
    ? sortDirectionLabels[sorted]
    : "not sorted";

  return header.column.getCanSort() ? (
    <Button
      className="-ml-3 h-8 px-3 capitalize"
      onClick={header.column.getToggleSortingHandler()}
      size="sm"
      type="button"
      variant="ghost"
    >
      {headerContent}
      <SortIcon aria-hidden data-icon="inline-end" />
      <span className="sr-only">{sortDirectionLabel}</span>
    </Button>
  ) : (
    <span className="capitalize">{headerContent}</span>
  );
};
