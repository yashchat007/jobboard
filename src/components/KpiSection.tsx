import { HandGlass } from "@/components/handglass/HandGlass";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CompanyFilterButton } from "@/components/CompanyFilterButton";
import { CompanyLogo } from "@/components/CompanyLogo";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";
import type { Job } from "@/types/job";

interface KpiSectionProps {
  jobs: Job[];
  total: number;
  newThisWeek: number;
  missingLocation: number;
  topCompanies: { company: string; count: number }[];
  activeCompany: string | null;
  careersUrlFor: (company: string) => string | null;
  onCompanyFilter: (company: string) => void;
}

function jobForCompany(jobs: Job[], company: string): Job {
  return (
    jobs.find((j) => j.company === company) ?? {
      company,
      title: "",
      location: "",
      link: "",
      first_seen: "",
      location_listed: true,
    }
  );
}

export function KpiSection({
  jobs,
  total,
  newThisWeek,
  missingLocation,
  topCompanies,
  activeCompany,
  careersUrlFor,
  onCompanyFilter,
}: KpiSectionProps) {
  const kpis = [
    { label: "Total internships", value: total },
    { label: "New this week", value: newThisWeek, hint: "by first_seen" },
    { label: "No location listed", value: missingLocation },
  ];

  return (
    <div className="kpi-row-backdrop">
      <div
        className="kpi-section-grid grid gap-2 sm:grid-cols-2 lg:grid-cols-4"
        data-testid="kpi-section"
      >
        {kpis.map((kpi, i) => (
          <Reveal key={kpi.label}>
            <HandGlass className="h-full">
              <Card className="h-full border-0 border-t-2 border-accent bg-transparent shadow-none">
                <CardHeader>
                  <CardTitle data-testid={`kpi-label-${i}`}>
                    {kpi.label}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p
                    className="text-3xl font-semibold tabular-nums text-accent-num"
                    data-testid={`kpi-value-${i}`}
                  >
                    {kpi.value}
                  </p>
                  {kpi.hint ? (
                    <p
                      className="mt-1 font-mono text-[10px] uppercase text-muted-glass"
                      data-testid="kpi-hint-by-first-seen"
                    >
                      {kpi.hint}
                    </p>
                  ) : null}
                </CardContent>
              </Card>
            </HandGlass>
          </Reveal>
        ))}
        <Reveal className="sm:col-span-2 lg:col-span-1">
          <HandGlass className="h-full">
            <Card className="h-full border-0 border-t-2 border-accent bg-transparent shadow-none">
              <CardHeader>
                <CardTitle data-testid="kpi-label-3">Top companies</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {topCompanies.length === 0 ? (
                  <p className="text-sm text-muted">No companies in range</p>
                ) : (
                  topCompanies.map(({ company, count }) => {
                    const careersUrl = careersUrlFor(company);
                    const active = activeCompany === company;
                    return (
                      <div
                        key={company}
                        className={cn(
                          "flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition-colors",
                          active && "bg-accent-tint-strong",
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          {careersUrl ? (
                            <a
                              href={careersUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="link-accent inline-flex min-w-0 items-center gap-2 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                              data-testid={`careers-link-${company}`}
                            >
                              <CompanyLogo
                                job={jobForCompany(jobs, company)}
                                size={28}
                              />
                              <span className="truncate">{company}</span>
                            </a>
                          ) : (
                            <>
                              <CompanyLogo
                                job={jobForCompany(jobs, company)}
                                size={28}
                              />
                              <span className="truncate">{company}</span>
                            </>
                          )}
                        </span>
                        <span className="flex shrink-0 items-center gap-1">
                          <span className="font-mono text-xs tabular-nums text-muted">
                            {count}
                          </span>
                          <CompanyFilterButton
                            company={company}
                            active={active}
                            onToggle={onCompanyFilter}
                            size="sm"
                          />
                        </span>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </HandGlass>
        </Reveal>
      </div>
    </div>
  );
}