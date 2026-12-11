import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface PageHeadingProps {
  icon?: LucideIcon;
  /** Small label above the title, e.g. the section the page belongs to */
  eyebrow?: string;
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}

/** Shared title block shown under the app header on every signed-in page. */
export function PageHeading({ icon: Icon, eyebrow, title, description, actions }: PageHeadingProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 pt-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          {Icon && (
            <span className="fx-icon-tile shrink-0">
              <Icon className="w-5 h-5 text-primary" />
            </span>
          )}
          <div className="min-w-0">
            {eyebrow && (
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-primary mb-1">{eyebrow}</p>
            )}
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">{title}</h1>
            {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
          </div>
        </div>
        {actions}
      </div>
      <div className="fx-rule mt-6" />
    </div>
  );
}

export default PageHeading;
