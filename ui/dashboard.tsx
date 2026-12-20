// BoardUI MIT · adapted from dashboard-sidebar and stat-cards. See LICENSE-BoardUI.
import type { ComponentType, ReactNode } from 'react';
import { cx } from '@/utils/cx';
import { Chip, type ChipColor } from '@/components/base/badges/chip';
type Stat = {
  label: string;
  value: string;
  icon: IconComponent;
  delta?: string;
  deltaColor?: ChipColor;
};
type IconComponent = ComponentType<{
  className?: string;
  'aria-hidden'?: boolean | 'true' | 'false';
}>;

/**
 * Collapsible text/badge slot: blurs + fades + shrinks away when the rail
 * closes, and blurs back in on expand. The icons/rows themselves stay pinned in
 * place — only these label/badge slots animate — so nothing jumps to center.
 */
function Collapsible({
  collapsed,
  children,
  className,
}: {
  collapsed: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cx(
        'flex min-w-0 items-center overflow-hidden transition-[max-width,opacity,filter] duration-300 ease-in-out',
        // Expanded, the cap is the row itself: a fixed cap (it was 160px)
        // clipped any label wider than it, "Components and Blocks" included.
        collapsed ? 'max-w-0 opacity-0 blur-[3px]' : 'max-w-full opacity-100 blur-0',
        className,
      )}
    >
      {children}
    </span>
  );
}

export function NavItem({
  icon: Icon,
  label,
  badge,
  isSelected = false,
  collapsed = false,
  href = '#',
  onClick,
}: {
  icon: IconComponent;
  label: string;
  badge?: ReactNode;
  isSelected?: boolean;
  collapsed?: boolean;
  href?: string;
  /** Action rows (e.g. Settings → modal) intercept the navigation. */
  onClick?: () => void;
}) {
  return (
    <a
      href={href}
      onClick={
        onClick
          ? (event) => {
              event.preventDefault();
              onClick();
            }
          : undefined
      }
      aria-current={isSelected ? 'page' : undefined}
      aria-label={label}
      title={collapsed ? label : undefined}
      className={cx(
        'flex items-center justify-between overflow-hidden rounded-2lg p-2',
        'transition-[width,background-color] duration-300 ease-in-out',
        collapsed ? 'w-9' : 'w-full',
        isSelected
          ? 'bg-linear-to-b from-accent-500 to-accent-600 shadow-nav-selected'
          : 'hover:bg-background-secondary-hover',
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <Icon
          className={cx(
            'size-5 shrink-0',
            isSelected ? 'text-white' : 'text-foreground-icon-secondary',
          )}
          aria-hidden
        />
        <Collapsible collapsed={collapsed}>
          <span
            className={cx(
              'text-body-medium whitespace-nowrap',
              isSelected ? 'text-white' : 'text-text-secondary',
            )}
          >
            {label}
          </span>
        </Collapsible>
      </span>
      {badge && <Collapsible collapsed={collapsed}>{badge}</Collapsible>}
    </a>
  );
}

export function PlainStatCard({ stat }: { stat: Stat }) {
  return (
    <section className="flex min-h-[98px] sm:min-h-[122px] gap-2 min-w-0 flex-col items-start justify-between rounded-2xl bg-background-secondary-default p-2 sm:p-4">
      <span className="flex items-center rounded-md bg-stat-card-icon-background p-1.5">
        <stat.icon className="size-5 shrink-0 text-foreground-icon-primary" aria-hidden />
      </span>
      <div className="flex w-full flex-col gap-0.5">
        <p className="w-full text-body-medium text-text-secondary">{stat.label}</p>
        <div className="flex w-full flex-wrap items-center gap-2">
          <p className="text-title-3-medium sm:text-title-1-medium break-all text-text-primary">
            {stat.value}
          </p>
          {stat.delta && (
            <Chip variant="caption" color={stat.deltaColor}>
              {stat.delta}
            </Chip>
          )}
        </div>
      </div>
    </section>
  );
}
