import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface DatePickerFieldProps {
  label: string;
  value: Date | null;
  onChange: (date: Date | null) => void;
  testId: string;
  compact?: boolean;
  segment?: boolean;
  className?: string;
}

export function DatePickerField({
  label,
  value,
  onChange,
  testId,
  compact = false,
  segment = false,
  className,
}: DatePickerFieldProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            "justify-start gap-1.5 font-mono text-xs font-normal shadow-none",
            segment
              ? "h-9 rounded-none border-0 bg-transparent px-2.5 hover:bg-hover"
              : "pill-control",
            compact && !segment ? "h-9 px-2.5" : !segment && "h-9 min-w-[9.5rem]",
            !value && "text-muted",
            className,
          )}
          data-testid={testId}
        >
          {!segment ? (
            <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-accent-link" />
          ) : null}
          <span className="truncate">
            {value
              ? format(value, compact || segment ? "MMM d" : "yyyy-MM-dd")
              : label}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2" align="start">
        <Calendar
          mode="single"
          selected={value ?? undefined}
          onSelect={(d) => {
            onChange(d ?? null);
            if (d) setOpen(false);
          }}
          defaultMonth={value ?? new Date()}
        />
      </PopoverContent>
    </Popover>
  );
}