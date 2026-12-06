import { ListRestartIcon } from "lucide-react";
import { useEffect, useRef } from "react";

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
}: TableGlobalFilterProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  // Hydration keeps text typed before React loaded but fires no onChange for it.
  useEffect(() => {
    const input = inputRef.current;

    if (input && input.value !== input.defaultValue) {
      setGlobalFilter(input.value);
    }
  }, [setGlobalFilter]);

  return (
    <div className="flex w-full flex-wrap items-center gap-2">
      <Input
        aria-label="Filter credits"
        className="max-w-sm"
        onChange={(event) => {
          setGlobalFilter(event.target.value);
        }}
        placeholder="Filter…"
        ref={inputRef}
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
};
