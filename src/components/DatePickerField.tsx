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
}

export function DatePickerField({
  label,
  value,
  onChange,
  testId,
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
            "h-9 min-w-[10.5rem] justify-start gap-2 font-mono text-xs font-normal",
            !value && "text-muted",
          )}
          data-testid={testId}
        >
          <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-accent-link" />
          {value ? format(value, "yyyy-MM-dd") : `Pick ${label.toLowerCase()}`}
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