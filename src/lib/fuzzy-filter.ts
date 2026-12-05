import { rankItem } from "@tanstack/match-sorter-utils";
import { constructFilterFn } from "@tanstack/react-table";

export const fuzzyFilter = constructFilterFn({
  filter: (dataValue: number | string | undefined, filterValue: string) =>
    rankItem(dataValue, filterValue).passed,
});
