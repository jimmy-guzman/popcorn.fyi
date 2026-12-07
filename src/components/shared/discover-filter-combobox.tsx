"use client";

import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { useMemo } from "react";

import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox";

const DiscoverFilterComboboxItems = ({
  labels,
}: {
  labels: ReadonlyMap<string, string>;
}) => {
  const filtered = ComboboxPrimitive.useFilteredItems<string>();

  return (
    <>
      {filtered.map((value) => (
        <ComboboxItem key={value} value={value}>
          {labels.get(value) ?? value}
        </ComboboxItem>
      ))}
    </>
  );
};

interface DiscoverFilterComboboxProps<TValue extends string> {
  /** A choice the list always has, like the sort order. It cannot be cleared and does not count as a filter. */
  isRequired?: boolean;
  /** Names what the choice narrows, like "Genre". */
  label: string;
  onChange: (value: null | TValue) => void;
  options: { label: string; value: TValue }[];
  /** `sm` in the row above the results, `lg` in the phone panel. */
  size: "lg" | "sm";
  value: null | TValue;
}

/**
 * A filter shown as a button that names itself and its current choice. `null`
 * is the empty value, never `undefined`, which Base UI would read as
 * "uncontrolled".
 */
export const DiscoverFilterCombobox = <TValue extends string>({
  isRequired = false,
  label,
  onChange,
  options,
  size,
  value,
}: DiscoverFilterComboboxProps<TValue>) => {
  const rows = useMemo(() => {
    if (value === null || options.some((option) => option.value === value)) {
      return options;
    }

    return [...options, { label: value, value }];
  }, [options, value]);

  const labels = useMemo(
    () => new Map<string, string>(rows.map((row) => [row.value, row.label])),
    [rows],
  );

  const items = useMemo(() => rows.map((row) => row.value), [rows]);
  const isFiltering = value !== null && !isRequired;

  return (
    <Combobox
      autoHighlight
      items={items}
      itemToStringLabel={(item) => labels.get(item) ?? item}
      onValueChange={onChange}
      value={value}
    >
      <ComboboxTrigger
        aria-label={label}
        className="touch-target justify-between"
        render={
          <Button size={size} variant={isFiltering ? "secondary" : "outline"} />
        }
      >
        {value === null ? (
          label
        ) : (
          <span>
            <span className="text-muted-foreground">{label}</span>{" "}
            {labels.get(value) ?? value}
          </span>
        )}
      </ComboboxTrigger>
      <ComboboxContent className="flex min-w-60 flex-col">
        <ComboboxInput
          className="shrink-0"
          aria-label={`Search ${label.toLowerCase()}`}
          placeholder="Search"
          showTrigger={false}
        />
        <ComboboxEmpty>No results.</ComboboxEmpty>
        <ComboboxList>
          <DiscoverFilterComboboxItems labels={labels} />
        </ComboboxList>
        {isFiltering ? (
          <div className="shrink-0 border-t p-1">
            <Button
              onClick={() => {
                onChange(null);
              }}
              size="sm"
              variant="ghost"
            >
              Clear {label.toLowerCase()}
            </Button>
          </div>
        ) : null}
      </ComboboxContent>
    </Combobox>
  );
};
