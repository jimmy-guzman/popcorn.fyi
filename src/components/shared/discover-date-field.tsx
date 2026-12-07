"use client";

import { format, isValid, parseISO } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const parseStoredDate = (value: string | undefined) => {
  const parsed = parseISO(value ?? "");

  return isValid(parsed) ? parsed : undefined;
};

interface DiscoverDateFieldProps {
  /** Names the bound the date sets, like "Released from". */
  label: string;
  onChange: (value: string | undefined) => void;
  /** `sm` in the row above the results, `lg` in the phone panel. */
  size: "lg" | "sm";
  value: string | undefined;
}

export const DiscoverDateField = ({
  label,
  onChange,
  size,
  value,
}: DiscoverDateFieldProps) => {
  const [open, setOpen] = useState(false);
  const selected = parseStoredDate(value);

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        className="touch-target justify-between"
        render={
          <Button size={size} variant={selected ? "secondary" : "outline"} />
        }
      >
        {selected ? (
          <span>
            <span className="text-muted-foreground">{label}</span>{" "}
            {format(selected, "MMM d, yyyy")}
          </span>
        ) : (
          label
        )}
        <CalendarIcon data-icon="inline-end" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto">
        <Calendar
          captionLayout="dropdown"
          mode="single"
          onSelect={(date) => {
            onChange(date ? format(date, "yyyy-MM-dd") : undefined);
            setOpen(false);
          }}
          selected={selected}
        />
        {selected ? (
          <Button
            onClick={() => {
              onChange(undefined);
              setOpen(false);
            }}
            size="sm"
            variant="ghost"
          >
            Clear date
          </Button>
        ) : null}
      </PopoverContent>
    </Popover>
  );
};
