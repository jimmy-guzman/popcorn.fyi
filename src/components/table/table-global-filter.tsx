import { ListRestartIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface TableGlobalFilterProps {
  globalFilter: string;
  resetGlobalFilter: (defaultState?: boolean) => void;
  setGlobalFilter: (value: string) => void;
}

export const TableGlobalFilter = ({
  globalFilter,
  resetGlobalFilter,
  setGlobalFilter,
}: TableGlobalFilterProps) => (
  <div className="flex w-full flex-wrap items-center gap-2">
    <Input
      aria-label="Filter credits"
      className="max-w-sm"
      onChange={(event) => {
        setGlobalFilter(event.target.value);
      }}
      placeholder="Filter…"
      type="text"
      value={globalFilter}
    />
    {globalFilter ? (
      <Button
        onClick={() => {
          resetGlobalFilter();
        }}
        size="sm"
        type="button"
        variant="outline"
      >
        Reset <ListRestartIcon data-icon="inline-end" />
      </Button>
    ) : null}
  </div>
);
