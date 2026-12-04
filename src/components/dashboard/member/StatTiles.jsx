import { Link } from 'react-router-dom';
import { Building2, CalendarCheck, Heart, Flame, ArrowRight } from 'lucide-react';

/**
 * Row of 4 stat tiles — every number comes from the member's real data
 * (localStorage stores); 0 with an honest caption when nothing exists.
 */
const StatTiles = ({ stats }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
    {stats.map(({ id, icon: Icon, label, value, caption, to, empty }) => (
      <Link
        key={id}
        to={to}
        className="group bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm p-5 flex flex-col hover:border-accent/40 hover:shadow-card-hover transition-all motion-safe:hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        aria-label={`${label}: ${value}. ${caption}`}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="w-10 h-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center shadow-sm">
            <Icon className="w-5 h-5" aria-hidden="true" />
          </div>
          <ArrowRight
            className="w-4 h-4 text-gray-300 group-hover:text-accent group-hover:translate-x-0.5 transition-all"
            aria-hidden="true"
          />
        </div>
        <p className="font-display text-2xl font-bold text-gray-900 dark:text-white tabular-nums">
          {value}
        </p>
        <p className="text-xs font-semibold text-gray-600 dark:text-gray-300 mt-0.5">{label}</p>
        <p className={`text-[11px] mt-1.5 leading-snug ${empty ? 'text-gray-400 dark:text-gray-500 italic' : 'text-gray-400 dark:text-gray-500'}`}>
          {caption}
        </p>
      </Link>
    ))}
  </div>
);

export default StatTiles;
