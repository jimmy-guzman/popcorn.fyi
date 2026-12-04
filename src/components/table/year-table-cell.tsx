import type { CellContext, RowData } from "@tanstack/react-table";

import { year } from "@/lib/date";

import type { features } from "./table-features";

export const YearTableCell = <TData extends RowData>(
  props: CellContext<typeof features, TData, string | undefined>,
) => {
  const value = props.getValue();

  return value ? year(value) : "N/A";
};
