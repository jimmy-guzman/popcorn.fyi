import type { CellContext, RowData } from "@tanstack/react-table";
import { isTruthy } from "remeda";

import { year } from "@/lib/date";

import type { features } from "./table-features";

export const YearTableCell = <TData extends RowData>(
  props: CellContext<typeof features, TData, string | undefined>,
) => {
  const value = props.getValue();

  return isTruthy(value) ? year(value) : "N/A";
};
