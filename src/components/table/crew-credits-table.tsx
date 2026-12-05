import { createColumnHelper } from "@tanstack/react-table";

import { MediaTableCell } from "../media/media-table-cell";
import { Table } from "./table";
import type { features } from "./table-features";
import { TitleNameTableCell } from "./title-name-table-cell";
import { YearTableCell } from "./year-table-cell";

interface Credit {
  department?: string;
  first_air_date?: string;
  id: number;
  job?: string;
  media_type?: string;
  name?: string;
  poster_path?: string;
  release_date?: string;
  title?: string;
}

const columnHelper = createColumnHelper<typeof features, Credit>();

const columns = columnHelper.columns([
  columnHelper.accessor("media_type", {
    cell: MediaTableCell,
    enableSorting: false,
    header: "Media",
  }),
  columnHelper.accessor(
    (originalRow) => originalRow.release_date ?? originalRow.first_air_date,
    {
      cell: YearTableCell,
      header: "Year",
      sortDescFirst: true,
      sortUndefined: "first",
    },
  ),
  columnHelper.accessor(
    (originalRow) => originalRow.title ?? originalRow.name,
    {
      cell: TitleNameTableCell,
      id: "Title/Name",
    },
  ),
  columnHelper.accessor("job", {
    cell: (info) => info.getValue(),
    header: "Job",
  }),
  columnHelper.accessor("department", {
    cell: (info) => info.getValue(),
    header: "Department",
  }),
]);

interface CrewCreditsTableProps {
  credits: Credit[];
}

export const CrewCreditsTable = ({ credits }: CrewCreditsTableProps) => (
  <Table columns={columns} data={credits} />
);
