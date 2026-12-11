import React from 'react';
import { NavLink } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { UserDropdown } from '@/components/UserDropdown';
import AlertsBell from '@/components/alerts/AlertsBell';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Records', to: '/all-records' },
  { label: 'Cases', to: '/cases' },
  { label: 'Compliance', to: '/compliance' },
  { label: 'Bulk', to: '/bulk-analysis' },
  { label: 'Audit', to: '/audit-logs' },
  { label: 'API', to: '/api-docs' },
];

const navClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'shrink-0 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
    isActive ? 'fx-nav-active' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60',
  );

interface AppHeaderProps {
  /** Optional slot rendered to the left of alerts/user (page actions) */
  actions?: React.ReactNode;
  /** Optional slot rendered before the logo (e.g. a back button) */
  leading?: React.ReactNode;
  /** Optional subtitle replacing the default tagline */
  subtitle?: string;
}

export function AppHeader({ actions, leading, subtitle }: AppHeaderProps) {
  return (
    <header className="fx-header border-b border-border/50 bg-background/75 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center gap-4">
          {leading}

          <NavLink to="/dashboard" className="flex items-center gap-2.5 shrink-0">
            <span className="fx-icon-tile !w-9 !h-9 !rounded-lg">
              <Shield className="w-5 h-5 text-primary" />
            </span>
            <div className="leading-tight">
              <span className="font-display text-base font-bold tracking-tight block">
                <span className="text-aurora">Rìan</span> Intelligence
              </span>
              <span className="block font-mono text-[9px] text-muted-foreground uppercase tracking-[0.2em]">
                {subtitle ?? 'Digital Asset Risk Intelligence'}
              </span>
            </div>
          </NavLink>

          <nav className="hidden md:flex items-center gap-1 ml-2" aria-label="Main">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={navClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 ml-auto">
            {actions}
            <AlertsBell />
            <UserDropdown />
          </div>
        </div>

        {/* Small screens: the same links in a swipeable row */}
        <nav className="md:hidden fx-no-scrollbar -mx-4 mt-3 flex gap-1 overflow-x-auto px-4" aria-label="Main">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={navClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default AppHeader;
