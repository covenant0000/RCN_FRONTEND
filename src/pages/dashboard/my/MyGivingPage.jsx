import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight, Info, Receipt, TrendingUp } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { loadMyGiving, getSampleGivingEntries } from '../../../services/memberData';
import PageHeader from '../../../components/dashboard/member/PageHeader';
import { MemberCardSkeleton } from '../../../components/dashboard/member/Skeletons';

const formatMoney = (amount, currency = 'NGN') =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount || 0);

/**
 * My Giving — the member's recorded giving history. There is no backend
 * yet, so loadMyGiving() reads the member's local store and the page
 * honestly shows an empty state when there is nothing recorded. The
 * labelled sample entries below use existing mock data only.
 */
const MyGivingPage = () => {
  const { user } = useAuth();
  const [giving, setGiving] = useState([]);
  const [samples, setSamples] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setGiving(loadMyGiving(user?.id));
      setSamples(getSampleGivingEntries(16));
      setLoading(false);
    }, 350);
    return () => clearTimeout(timer);
  }, [user?.id]);

  const totalThisYear = giving
    .filter((g) => new Date(g.createdAt).getFullYear() === new Date().getFullYear())
    .reduce((sum, g) => sum + (Number(g.amount) || 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Heart}
        title="My Giving"
        subtitle="Your tithes, offerings and seeds sown into the vision."
        action={
          <Link to="/give" className="btn-secondary text-xs px-5 py-2.5">
            <Heart className="w-4 h-4" aria-hidden="true" /> Give Online
          </Link>
        }
      />

      {loading ? (
        <div className="space-y-4">
          <MemberCardSkeleton />
          <MemberCardSkeleton />
        </div>
      ) : (
        <>
          {/* Summary — real member data only, 0 when nothing recorded */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" aria-hidden="true" />
                </div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Given this year
                </p>
              </div>
              <p className="font-display text-2xl font-bold text-gray-900 dark:text-white">
                {formatMoney(totalThisYear)}
              </p>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1.5">
                {giving.length === 0
                  ? 'No gifts recorded yet — your giving will appear here once online giving is connected.'
                  : `${giving.length} recorded gift${giving.length === 1 ? '' : 's'}`}
              </p>
            </div>
            <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center">
                  <Receipt className="w-5 h-5" aria-hidden="true" />
                </div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Total gifts recorded
                </p>
              </div>
              <p className="font-display text-2xl font-bold text-gray-900 dark:text-white">
                {giving.length}
              </p>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1.5">
                Counts only gifts linked to your account.
              </p>
            </div>
          </div>

          {/* Member's own giving history */}
          {giving.length > 0 ? (
            <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 dark:border-white/10">
                <h2 className="font-semibold text-gray-900 dark:text-white text-sm">
                  My giving history
                </h2>
              </div>
              <div className="divide-y divide-gray-100 dark:divide-white/5">
                {giving.map((g) => (
                  <div key={g.id} className="px-6 py-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white text-sm">{g.purpose || 'Gift'}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {new Date(g.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">
                      {formatMoney(g.amount, g.currency)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm p-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-accent/10 text-accent flex items-center justify-center mx-auto mb-4">
                <Heart className="w-7 h-7" aria-hidden="true" />
              </div>
              <h2 className="font-display text-lg font-bold text-gray-900 dark:text-white mb-2">
                No giving recorded yet
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto mb-5">
                Once online giving is connected to your account, your gifts and receipts
                will appear here automatically.
              </p>
              <Link to="/give" className="btn-primary text-xs px-5 py-2.5">
                Give Online <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}

          {/* Clearly-labelled sample entries (existing mock data) */}
          <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-dashed border-gray-300 dark:border-gray-600 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-white/10 flex items-center justify-between gap-3">
              <h2 className="font-semibold text-gray-900 dark:text-white text-sm">
                How your history will look
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border border-dashed border-gray-300 dark:border-gray-500 text-gray-400 dark:text-gray-500 shrink-0">
                <Info className="w-3 h-3" aria-hidden="true" /> Sample entries — not your gifts
              </span>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-white/5">
              {samples.slice(0, 8).map((g) => (
                <div key={g.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white text-sm">{g.purpose}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {new Date(g.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · {g.donor?.name}
                    </p>
                  </div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">
                    {formatMoney(g.amount, g.currency)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default MyGivingPage;
