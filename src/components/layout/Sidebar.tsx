import { Briefcase } from "lucide-react";
import { StatsWidget } from "@/components/StatsWidget";
import { cn } from "@/lib/utils";
import type { SmartListId } from "@/lib/smart-list";
import { SMART_LISTS } from "@/lib/smart-list";

interface SidebarProps {
  activeList: SmartListId;
  onListChange: (id: SmartListId) => void;
  totalOpen: number;
  newThisWeek: number;
  savedCount: number;
  companies?: string[];
  activeCompany: string | null;
  onCompanySelect: (company: string) => void;
}

export function Sidebar({
  activeList,
  onListChange,
  totalOpen,
  newThisWeek,
  savedCount,
  companies = [],
  activeCompany,
  onCompanySelect,
}: SidebarProps) {
  return (
    <div className="flex h-full flex-col gap-6 p-4" data-testid="sidebar">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-tint text-accent-link">
          <Briefcase className="h-4 w-4" aria-hidden />
        </span>
        <div>
          <p className="text-sm font-semibold leading-tight">Intern board</p>
          <p className="text-[10px] text-muted">India · SWE</p>
        </div>
      </div>

      <nav aria-label="Smart lists">
        <p className="mb-2 font-mono text-[10px] uppercase tracking-wide text-muted">
          Smart lists
        </p>
        <ul className="space-y-0.5">
          {SMART_LISTS.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onListChange(item.id)}
                className={cn(
                  "pressable w-full rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                  activeList === item.id
                    ? "bg-accent-tint-strong font-medium text-foreground"
                    : "text-muted hover:bg-white/[0.04] hover:text-foreground",
                )}
                data-testid={`smart-list-${item.id}`}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {activeList === "by-company" && companies.length > 0 ? (
        <nav aria-label="Companies" className="min-h-0 flex-1 overflow-y-auto">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-wide text-muted">
            Companies
          </p>
          <ul className="space-y-0.5">
            {companies.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => onCompanySelect(name)}
                  className={cn(
                    "pressable w-full truncate rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors",
                    activeCompany === name
                      ? "bg-accent-tint text-accent-link"
                      : "text-muted hover:bg-white/[0.04] hover:text-foreground",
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

      <StatsWidget
        totalOpen={totalOpen}
        newThisWeek={newThisWeek}
        savedCount={savedCount}
      />
    </div>
  );
}