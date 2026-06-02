import React from 'react';
import { ProjectSpecification } from '@/contexts/ProjectsContext';

const IMPORTANT_LABELS = ['cooling load', 'capacity', 'airflow', 'cfm', 'esp', 'external static pressure'];

const scoreSpecification = (spec: ProjectSpecification) => {
  const label = spec.label.toLowerCase();
  let score = 0;
  // Important keywords get big boost
  if (IMPORTANT_LABELS.some(k => label.includes(k))) score += 100;
  // Numeric values rank higher
  if (/\d/.test(spec.value)) score += 10;
  // Short labels slightly preferred
  if (spec.label.length <= 20) score += 2;
  return score;
};

interface ProjectSpecificationsProps {
  specifications?: ProjectSpecification[];
  compact?: boolean;
  variant?: 'section' | 'hero';
}

const ProjectSpecifications: React.FC<ProjectSpecificationsProps> = ({ specifications = [], compact = false, variant = 'section' }) => {
  const visibleSpecifications = specifications
    .map(specification => ({
      ...specification,
      label: specification.label.trim(),
      value: specification.value.trim(),
      unit: specification.unit?.trim() || '',
      icon: specification.icon?.trim() || '',
    }))
    .filter(specification => specification.label && specification.value)
    .sort((a, b) => {
      const sa = scoreSpecification(a);
      const sb = scoreSpecification(b);
      if (sa !== sb) return sb - sa; // higher score first
      return a.label.localeCompare(b.label);
    });

  if (visibleSpecifications.length === 0) return null;

  // Split important (engineering) specs to show as compact key cards first
  const IMPORTANT_LABELS = ['cooling load', 'capacity', 'airflow', 'cfm', 'esp', 'external static pressure'];
  const isImportant = (label: string) => IMPORTANT_LABELS.some(k => label.toLowerCase().includes(k));

  const importantSpecs = visibleSpecifications.filter(s => isImportant(s.label)).slice(0, 6);
  const otherSpecs = visibleSpecifications.filter(s => !isImportant(s.label));

  return (
    <section className={variant === 'hero' ? 'mt-6' : compact ? 'mb-8' : 'mb-12'}>
      {/* Header */}
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-lg md:text-2xl font-bold text-foreground truncate">Project Specifications</h3>
          <p className="mt-1 text-sm text-muted-foreground">A concise engineering summary — key values and quick references.</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Placeholder for future actions (export, copy) */}
        </div>
      </div>

      {/* Unified specs grid (important items shown larger) */}
      {compact ? (
        <div className="grid grid-flow-col auto-cols-[minmax(13rem,1fr)] grid-rows-2 gap-2 overflow-x-auto pb-1 sm:auto-cols-[minmax(15rem,1fr)]">
          {visibleSpecifications.map((specification, index) => (
            <div key={`${specification.label}-${index}`} className="group rounded-2xl border border-border/70 bg-card/80 shadow-sm px-3 py-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {specification.icon ? (
                    <div className="flex items-center justify-center rounded-xl border border-border/70 bg-background/80 shadow-sm h-7 w-7 text-xs">
                      <span aria-hidden="true">{specification.icon}</span>
                    </div>
                  ) : null}
                  <div className="min-w-0">
                    <p className="truncate font-semibold uppercase tracking-[0.2em] text-muted-foreground text-[10px]">{specification.label}</p>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="truncate font-semibold tracking-tight text-foreground text-sm">{specification.value}</span>
                      {specification.unit ? (
                        <span className="shrink-0 rounded-full px-2 py-0.5 font-medium text-[10px] text-muted-foreground">{specification.unit}</span>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {visibleSpecifications.map((s, i) => {
            const important = IMPORTANT_LABELS.some(k => s.label.toLowerCase().includes(k));
            return important ? (
              <div key={`imp-${i}`} className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-background/60 to-card/70 p-4 shadow-lg border border-border/50 hover:scale-[1.01] transition-transform">
                <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-primary to-primary/60 opacity-90" />
                <div className="relative flex w-full items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground truncate">{s.label}</div>
                    <div className="mt-2 flex items-baseline gap-3">
                      <div className="text-2xl font-extrabold text-foreground leading-tight tracking-tight">{s.value}</div>
                      {s.unit ? <div className="text-sm font-medium text-muted-foreground">{s.unit}</div> : null}
                    </div>
                  </div>
                  {s.icon ? (
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-background/80 border border-border/60 text-sm text-muted-foreground">
                      {s.icon}
                    </div>
                  ) : null}
                </div>
              </div>
            ) : (
              <div key={`oth-${i}`} className="flex items-center justify-between gap-4 px-3 py-2 rounded-lg hover:shadow-md transition-shadow bg-background/30 border border-border/60">
                <div className="flex items-center gap-3 min-w-0">
                  {s.icon ? (
                    <div className="flex items-center justify-center rounded-md border border-border/60 bg-background/80 h-8 w-8 text-sm">
                      <span aria-hidden="true">{s.icon}</span>
                    </div>
                  ) : null}
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide truncate">{s.label}</div>
                  </div>
                </div>
                <div className="flex items-baseline gap-2">
                  <div className="text-sm font-semibold text-foreground truncate">{s.value}</div>
                  {s.unit ? <div className="text-xs text-muted-foreground">{s.unit}</div> : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default ProjectSpecifications;