import { cn } from "@/lib/utils";
import { SMART_LISTS, type SmartListId } from "@/lib/smart-list";

interface MobileSmartListNavProps {
  activeList: SmartListId;
  onListChange: (id: SmartListId) => void;
}

export function MobileSmartListNav({
  activeList,
  onListChange,
}: MobileSmartListNavProps) {
  return (
    <div className="relative mb-2 md:hidden" data-testid="mobile-smart-lists-wrap">
      <nav
        className="scroll-fade-x scrollbar-hide flex gap-2 overflow-x-auto px-3 pb-2 pt-1"
        aria-label="Smart lists"
        data-testid="mobile-smart-lists"
      >
        {SMART_LISTS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onListChange(item.id)}
            className={cn(
              "pressable shrink-0 snap-start whitespace-nowrap rounded-full px-3 py-1.5 text-xs transition-colors",
              activeList === item.id
                ? "bg-accent text-white"
                : "border border-border bg-white/[0.06] text-muted",
            )}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}