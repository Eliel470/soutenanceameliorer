import React from 'react';
import { motion } from 'motion/react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  className?: string;
  showBg?: boolean;
  sticky?: boolean;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  icon,
  breadcrumbs,
  className = '',
  showBg = true,
  sticky = true
}) => {
  return (
    <motion.header 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${showBg ? 'bg-gradient-to-b from-bg-base to-white border-b border-border-base' : ''} ${sticky ? 'sticky top-16 z-40' : ''}`}
    >
      <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 ${className}`}>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <div className="flex items-center gap-2 mb-4 text-sm">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="text-text-muted">/</span>}
                {crumb.href ? (
                  <a href={crumb.href} className="text-primary hover:underline font-medium">
                    {crumb.label}
                  </a>
                ) : (
                  <span className={idx === breadcrumbs.length - 1 ? 'text-text-main font-semibold' : 'text-text-muted'}>
                    {crumb.label}
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        )}
        
        <div className="flex items-start gap-4">
          {icon && (
            <div className="flex-shrink-0 mt-1">
              {icon}
            </div>
          )}
          <div className="flex-grow">
            <h1 className="text-3xl md:text-4xl font-black text-text-main tracking-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 text-text-muted font-medium">
                {subtitle}
              </p>
            )}
          </div>
        </div>
      </div>
    </motion.header>
  );
};
