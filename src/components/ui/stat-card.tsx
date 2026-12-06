import React from 'react';
import { cn } from '../../utils/cn';
import {
  STAT_CARD_CONTAINER_CLASS,
  STAT_CARD_TITLE_CLASS,
  resolveStatCardValueClass,
} from '../../utils/stat-card-style';

export interface StatCardProps {
  title: React.ReactNode;
  mobileTitle?: React.ReactNode;
  value: React.ReactNode;
  mobileValue?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
  titleClassName?: string;
  valueClassName?: string;
  onClick?: () => void;
  titleAttr?: string;
}

export function StatCard({
  title,
  mobileTitle,
  value,
  mobileValue,
  icon,
  className,
  titleClassName,
  valueClassName,
  onClick,
  titleAttr,
}: StatCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        STAT_CARD_CONTAINER_CLASS,
        onClick && 'cursor-pointer transition-all',
        className
      )}
    >
      <div className={cn(STAT_CARD_TITLE_CLASS, titleClassName)}>
        <span className="truncate" title={titleAttr}>
          {mobileTitle ? (
            <>
              <span className="sm:hidden">{mobileTitle}</span>
              <span className="hidden sm:inline">{title}</span>
            </>
          ) : (
            title
          )}
        </span>
        {icon && <span className="hidden sm:inline-flex shrink-0">{icon}</span>}
      </div>

      <div className={resolveStatCardValueClass(valueClassName)}>
        {mobileValue !== undefined ? (
          <>
            <span className="sm:hidden">{mobileValue}</span>
            <span className="hidden sm:inline">{value}</span>
          </>
        ) : (
          value
        )}
      </div>
    </div>
  );
}
