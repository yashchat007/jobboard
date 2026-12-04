import { Briefcase } from "lucide-react";
import { LiquidGlass } from "@/components/liquid/LiquidGlass";
import { cn } from "@/lib/utils";
import type { SmartListId } from "@/lib/smart-list";
import { SMART_LISTS } from "@/lib/smart-list";

interface SidebarProps {
  activeList: SmartListId;
  onListChange: (id: SmartListId) => void;
  companies?: string[];
  activeCompany: string | null;
  onCompanySelect: (company: string) => void;
}

function SmartListButton({
  active,
  label,
  onClick,
  testId,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  testId: string;
}) {
  const inner = (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "pressable w-full rounded-full px-2.5 py-1.5 text-left text-sm transition-colors",
        active
          ? "font-medium text-foreground shadow-sm ring-1 ring-inset ring-[color:color-mix(in_srgb,var(--accent)_45%,transparent)]"
          : "text-muted hover:bg-hover hover:text-foreground",
      )}
      data-testid={testId}
    >
      {label}
    </button>
  );

  if (!active) return inner;

  return (
    <LiquidGlass className="w-full" radius={999} strength={10} contentClassName="p-0">
      {inner}
    </LiquidGlass>
  );
}

export function Sidebar({
  activeList,
  onListChange,
  companies = [],
  activeCompany,
  onCompanySelect,
}: SidebarProps) {
  return (
    <div className="flex h-full flex-col gap-4 p-3" data-testid="sidebar">
      <div className="flex items-center gap-2 px-1">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-hover text-muted">
          <Briefcase className="h-4 w-4" aria-hidden />
        </span>
        <div>
          <p className="font-display text-sm font-semibold leading-tight text-foreground">
            Intern board
          </p>
          <p className="text-[10px] text-muted">India · SWE</p>
        </div>
      </div>

      <nav aria-label="Smart lists">
        <p className="mb-1.5 px-1 font-mono text-[10px] uppercase tracking-wide text-muted">
          Smart lists
        </p>
        <ul className="space-y-0.5">
          {SMART_LISTS.map((item) => (
            <li key={item.id}>
              <SmartListButton
                active={activeList === item.id}
                label={item.label}
                onClick={() => onListChange(item.id)}
                testId={`smart-list-${item.id}`}
              />
            </li>
          ))}
        </ul>
      </nav>

      {activeList === "by-company" && companies.length > 0 ? (
        <nav aria-label="Companies" className="min-h-0 flex-1 overflow-y-auto px-1">
          <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wide text-muted">
            Companies
          </p>
          <ul className="space-y-0.5">
            {companies.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => onCompanySelect(name)}
                  className={cn(
                    "pressable w-full truncate rounded-full px-2.5 py-1 text-left text-xs transition-colors",
                    activeCompany === name
                      ? "bg-accent-tint-strong font-medium text-accent-link"
                      : "text-muted hover:bg-hover hover:text-foreground",
                  )}
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      ) : (
        <div className="flex-1" />
      )}
    </div>
  );
}