import type { ColumnDef, RowData, SortingState } from "@tanstack/react-table";
import { flexRender, useTable } from "@tanstack/react-table";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
  Table as UITable,
} from "@/components/ui/table";
import { fuzzyFilter } from "@/lib/fuzzy-filter";

import { features } from "./table-features";
import { TableGlobalFilter } from "./table-global-filter";
import { TableColumnHeader } from "./table-header";

/** Prolific people have hundreds of credits; render a screenful until asked. */
const ROW_PREVIEW_LIMIT = 50;

export const Table = <TData extends RowData>({
  className,
  columns,
  data,
}: {
  className?: string;
  // oxlint-disable-next-line typescript/no-explicit-any -- TODO: refactor
  columns: ColumnDef<typeof features, TData, any>[];
  data: TData[];
}) => {
  const [globalFilter, setGlobalFilter] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [showAllRows, setShowAllRows] = useState(false);

  const table = useTable({
    columns,
    data,
    features,
    globalFilterFn: fuzzyFilter,
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
    state: { globalFilter, sorting },
  });

  const { rows } = table.getRowModel();
  const visibleRows = showAllRows ? rows : rows.slice(0, ROW_PREVIEW_LIMIT);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center py-4">
        <TableGlobalFilter
          globalFilter={globalFilter}
          resetGlobalFilter={table.resetGlobalFilter}
          setGlobalFilter={setGlobalFilter}
        />
      </div>
      <div className="overflow-hidden rounded-md border">
        <UITable className={className}>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableColumnHeader header={header} key={header.id} />
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length > 0 ? (
              visibleRows.map((row) => (
                <TableRow key={row.id}>
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <span className="tabular-nums">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </span>
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  className="h-24 text-center"
                  colSpan={table.getAllLeafColumns().length || 1}
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </UITable>
      </div>
      {rows.length > ROW_PREVIEW_LIMIT ? (
        <div>
          <Button
            aria-expanded={showAllRows}
            onClick={() => {
              setShowAllRows(!showAllRows);
            }}
            type="button"
            variant="outline"
          >
            {showAllRows ? "Show fewer rows" : `Show all ${rows.length} rows`}
          </Button>
        </div>
      ) : null}
    </div>
  );
};
