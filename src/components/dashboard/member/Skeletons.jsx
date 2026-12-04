/**
 * Loading skeletons for the member dashboard.
 * Shimmer animation respects prefers-reduced-motion (see index.css).
 */

const shimmerClass =
  'animate-shimmer bg-gray-100 dark:bg-white/10 rounded-xl';

export const MemberCardSkeleton = () => (
  <div
    className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm p-5"
    aria-hidden="true"
  >
    <div className="flex items-start gap-4">
      <div className={`w-12 h-12 ${shimmerClass}`} />
      <div className="flex-1 space-y-2.5">
        <div className={`h-4 w-2/3 ${shimmerClass}`} />
        <div className={`h-3 w-full ${shimmerClass}`} />
        <div className={`h-3 w-1/2 ${shimmerClass}`} />
      </div>
    </div>
  </div>
);

export const StatTileSkeleton = () => (
  <div
    className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm p-5"
    aria-hidden="true"
  >
    <div className="flex items-center justify-between mb-4">
      <div className={`w-10 h-10 ${shimmerClass}`} />
      <div className={`w-5 h-5 ${shimmerClass}`} />
    </div>
    <div className={`h-7 w-1/2 mb-2 ${shimmerClass}`} />
    <div className={`h-3 w-3/4 ${shimmerClass}`} />
  </div>
);

export const ListRowSkeleton = ({ rows = 3 }) => (
  <div className="p-2" aria-hidden="true">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-3.5 p-3.5">
        <div className={`w-11 h-11 ${shimmerClass}`} />
        <div className="flex-1 space-y-2">
          <div className={`h-3.5 w-2/3 ${shimmerClass}`} />
          <div className={`h-3 w-1/3 ${shimmerClass}`} />
        </div>
      </div>
    ))}
  </div>
);

export const WideCardSkeleton = ({ height = 'h-64' }) => (
  <div
    className={`bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm ${height} ${shimmerClass}`}
    aria-hidden="true"
  />
);
