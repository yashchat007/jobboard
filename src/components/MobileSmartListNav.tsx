import { LiquidGlass } from "@/components/liquid/LiquidGlass";
import { cn } from "@/lib/utils";
import { SMART_LISTS, type SmartListId } from "@/lib/smart-list";

interface MobileSmartListNavProps {
  activeList: SmartListId;
  onListChange: (id: SmartListId) => void;
}

function MobileListPill({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  const button = (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "pressable shrink-0 snap-start whitespace-nowrap rounded-full px-3 py-1.5 text-xs transition-colors",
        active
          ? "border border-border bg-hover font-medium text-foreground ring-1 ring-inset ring-[color:color-mix(in_srgb,var(--accent)_45%,transparent)]"
          : "border border-border bg-surface text-muted",
      )}
    >
      {label}
    </button>
  );

  if (!active) return button;

  return (
    <LiquidGlass radius={999} strength={10} contentClassName="p-0">
      {button}
    </LiquidGlass>
  );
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
          <MobileListPill
            key={item.id}
            active={activeList === item.id}
            label={item.label}
            onClick={() => onListChange(item.id)}
          />
        ))}
      </nav>
    </div>
  );
}