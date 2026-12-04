import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/lib/utils";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-1", className)}
      classNames={{
        months: "flex flex-col",
        month: "space-y-2",
        month_caption: "flex justify-center pt-1 relative items-center font-mono text-xs",
        caption_label: "text-foreground",
        nav: "flex items-center gap-1",
        button_previous: cn(
          "absolute left-1 inline-flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent-tint",
        ),
        button_next: cn(
          "absolute right-1 inline-flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent-tint",
        ),
        month_grid: "w-full border-collapse",
        weekdays: "flex",
        weekday: "w-8 font-mono text-[10px] text-muted",
        week: "mt-1 flex w-full",
        day: "relative p-0 text-center",
        day_button: cn(
          "inline-flex h-8 w-8 items-center justify-center rounded-md font-mono text-xs tabular-nums text-foreground hover:bg-accent-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        ),
        selected:
          "bg-accent text-accent-text hover:bg-accent hover:text-accent-text focus:bg-accent focus:text-accent-text",
        today: "bg-accent-tint-strong font-semibold",
        outside: "text-muted opacity-50",
        disabled: "text-muted opacity-40",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === "left" ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          ),
      }}
      {...props}
    />
  );
}

export { Calendar };