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
    <nav
      className="mb-2 flex gap-1 overflow-x-auto px-1 pb-1 md:hidden"
      aria-label="Smart lists"
      data-testid="mobile-smart-lists"
    >
      {SMART_LISTS.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onListChange(item.id)}
          className={cn(
            "pressable shrink-0 rounded-full px-3 py-1.5 text-xs transition-colors",
            activeList === item.id
              ? "bg-accent text-white"
              : "bg-surface/80 text-muted border border-border",
          )}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}