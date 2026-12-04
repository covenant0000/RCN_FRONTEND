import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

/**
 * Consistent heading block for the member-area pages.
 */
const PageHeader = ({ icon: Icon, title, subtitle, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-gray-100 dark:border-white/10">
    <div className="flex items-start gap-3.5">
      {Icon && (
        <div className="w-11 h-11 rounded-2xl bg-accent/15 text-accent flex items-center justify-center shrink-0 shadow-sm">
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
      )}
      <div>
        <nav className="flex items-center gap-1.5 text-[11px] font-medium text-gray-400 dark:text-gray-500 mb-1" aria-label="Breadcrumb">
          <span>Dashboard</span>
          <ChevronRight className="w-3 h-3" aria-hidden="true" />
          <span className="text-gray-500 dark:text-gray-400">{title}</span>
        </nav>
        <h1 className="font-display text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-xl">
            {subtitle}
          </p>
        )}
      </div>
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export default PageHeader;
