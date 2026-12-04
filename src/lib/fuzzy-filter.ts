import { rankItem } from "@tanstack/match-sorter-utils";
import { constructFilterFn } from "@tanstack/react-table";

export const fuzzyFilter = constructFilterFn({
  filter: (dataValue: unknown, filterValue: string) => {
    return rankItem(dataValue, filterValue).passed;
  },
});
