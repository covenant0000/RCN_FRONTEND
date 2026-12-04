import { Link } from 'react-router-dom';
import {
  Megaphone, Pin, Info, Flame, Heart, ArrowRight, CheckCircle2, Circle,
  Clock, Lock, Building2, TrendingUp,
} from 'lucide-react';

/* ── Announcements card ─────────────────────────────────────────────────── */

const priorityStyles = {
  HIGH: 'bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400',
  MEDIUM: 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400',
  LOW: 'bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300',
};

export const AnnouncementsCard = ({ announcements = [], loading = false, skeleton }) => (
  <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden flex flex-col h-full">
    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10">
      <h3 className="font-semibold text-gray-900 dark:text-white text-sm flex items-center gap-2">
        <Megaphone className="w-4 h-4 text-accent" aria-hidden="true" /> Announcements
      </h3>
      <Link to="/dashboard/my/announcements" className="text-xs text-primary dark:text-accent font-semibold hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded">
        View All
      </Link>
    </div>

    {loading ? skeleton : (
      <div className="divide-y divide-gray-100 dark:divide-white/5 flex-1">
        {announcements.slice(0, 4).map((ann) => (
          <div
            key={ann.id}
            className={`px-6 py-3.5 ${ann.pinned ? 'bg-accent/5' : ''}`}
          >
            <div className="flex items-center gap-2 flex-wrap mb-1">
              {ann.pinned && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-accent text-primary uppercase tracking-wide">
                  <Pin className="w-2.5 h-2.5" aria-hidden="true" /> Pinned
                </span>
              )}
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${priorityStyles[ann.priority] || priorityStyles.LOW}`}>
                {ann.priority}
              </span>
              {ann.isSample && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border border-dashed border-gray-300 dark:border-gray-500 text-gray-400 dark:text-gray-500">
                  <Info className="w-2.5 h-2.5" aria-hidden="true" /> Sample
                </span>
              )}
            </div>
            <p className="text-xs font-semibold text-gray-900 dark:text-white">{ann.title}</p>
            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">
              {ann.content}
            </p>
          </div>
        ))}
      </div>
    )}
  </div>
);

/* ── My Prayer Requests card ─────────────────────────────────────────────── */

const prayerStatusStyles = {
  Submitted: 'bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400',
  InPrayer: 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400',
  Answered: 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400',
};

export const PrayerRequestsCard = ({ requests = [], loading = false, skeleton }) => (
  <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden flex flex-col h-full">
    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10">
      <h3 className="font-semibold text-gray-900 dark:text-white text-sm flex items-center gap-2">
        <Flame className="w-4 h-4 text-accent" aria-hidden="true" /> My Prayer Requests
      </h3>
      <Link to="/dashboard/my/prayer-requests" className="text-xs text-primary dark:text-accent font-semibold hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded">
        View All
      </Link>
    </div>

    {loading ? skeleton : requests.length === 0 ? (
      <div className="p-8 text-center flex-1 flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-2xl bg-accent/10 text-accent flex items-center justify-center mb-3">
          <Flame className="w-6 h-6" aria-hidden="true" />
        </div>
        <p className="text-xs text-gray-600 dark:text-gray-300 font-medium mb-1">
          No prayer requests yet
        </p>
        <p className="text-[11px] text-gray-400 dark:text-gray-500 max-w-[240px] mb-4">
          Let the prayer team stand with you in prayer.
        </p>
        <Link
          to="/dashboard/my/prayer-requests"
          className="btn-secondary text-[11px] px-4 py-2"
        >
          Submit Prayer Request <ArrowRight className="w-3 h-3" aria-hidden="true" />
        </Link>
      </div>
    ) : (
      <div className="divide-y divide-gray-100 dark:divide-white/5 flex-1">
        {requests.slice(0, 3).map((req) => (
          <div key={req.id} className="px-6 py-3.5">
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                {req.title}
              </p>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${prayerStatusStyles[req.status] || prayerStatusStyles.Submitted}`}>
                <Clock className="w-2.5 h-2.5" aria-hidden="true" /> {req.status}
              </span>
            </div>
            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
              {req.category}
              {req.isConfidential && (
                <span className="inline-flex items-center gap-1 ml-1.5 text-gray-400">
                  <Lock className="w-2.5 h-2.5" aria-hidden="true" /> Confidential
                </span>
              )}
            </p>
          </div>
        ))}
        <div className="px-6 py-3">
          <Link
            to="/dashboard/my/prayer-requests"
            className="text-[11px] font-semibold text-primary dark:text-accent hover:underline inline-flex items-center gap-1"
          >
            Submit another request <ArrowRight className="w-3 h-3" aria-hidden="true" />
          </Link>
        </div>
      </div>
    )}
  </div>
);

/* ── My Giving card ──────────────────────────────────────────────────────── */

const formatMoney = (amount, currency = 'NGN') =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount || 0);

export const GivingCard = ({ giving = [], samples = [], loading = false, skeleton }) => {
  const last3 = [...giving].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3);

  return (
    <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden flex flex-col h-full">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10">
        <h3 className="font-semibold text-gray-900 dark:text-white text-sm flex items-center gap-2">
          <Heart className="w-4 h-4 text-accent" aria-hidden="true" /> My Giving
        </h3>
        <Link to="/dashboard/my/giving" className="text-xs text-primary dark:text-accent font-semibold hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded">
          Full List
        </Link>
      </div>

      {loading ? skeleton : (
        <>
          {last3.length > 0 ? (
            <div className="divide-y divide-gray-100 dark:divide-white/5 flex-1">
              {last3.map((g) => (
                <div key={g.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-gray-900 dark:text-white">{g.purpose || 'Gift'}</p>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                      {new Date(g.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <p className="text-xs font-bold text-gray-900 dark:text-white tabular-nums shrink-0">
                    {formatMoney(g.amount, g.currency)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-5 text-center">
              <div className="w-11 h-11 rounded-2xl bg-accent/10 text-accent flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="w-5 h-5" aria-hidden="true" />
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-300 font-medium mb-0.5">
                No gifts recorded yet
              </p>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-4">
                Your giving history will appear here once online giving is connected.
              </p>
            </div>
          )}

          {/* Labelled sample entries (existing mock data only) */}
          <div className="border-t border-dashed border-gray-200 dark:border-white/10 bg-gray-50/60 dark:bg-white/[0.02]">
            <p className="px-6 pt-2.5 text-[10px] font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500 flex items-center gap-1.5">
              <Info className="w-3 h-3" aria-hidden="true" /> Sample entries — not your gifts
            </p>
            <div className="divide-y divide-gray-100 dark:divide-white/5 pb-1">
              {samples.slice(0, 2).map((g) => (
                <div key={g.id} className="px-6 py-2.5 flex items-center justify-between gap-4">
                  <p className="text-[11px] font-medium text-gray-700 dark:text-gray-300">{g.purpose}</p>
                  <p className="text-[11px] font-semibold text-gray-600 dark:text-gray-400 tabular-nums">
                    {formatMoney(g.amount, g.currency)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="px-6 py-3 border-t border-gray-100 dark:border-white/10">
            <Link to="/give" className="btn-secondary text-[11px] w-full py-2">
              <Heart className="w-3.5 h-3.5" aria-hidden="true" /> Give Online
            </Link>
          </div>
        </>
      )}
    </div>
  );
};

/* ── Member journey checklist ────────────────────────────────────────────── */

export const JourneyChecklist = ({ steps = [], loading = false, skeleton }) => {
  const doneCount = steps.filter((s) => s.done).length;
  const percent = steps.length ? Math.round((doneCount / steps.length) * 100) : 0;

  return (
    <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900 dark:text-white text-sm flex items-center gap-2">
          <Building2 className="w-4 h-4 text-accent" aria-hidden="true" /> New Member Journey
        </h3>
        <span className="text-[11px] font-bold text-primary dark:text-accent tabular-nums">
          {doneCount}/{steps.length} done
        </span>
      </div>

      {/* Progress bar */}
      <div
        className="h-2 rounded-full bg-gray-100 dark:bg-white/10 overflow-hidden mb-5"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Member journey progress"
      >
        <div
          className="h-full bg-accent-gradient rounded-full transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>

      {loading ? skeleton : (
        <ul className="space-y-2.5 flex-1">
          {steps.map((step) => (
            <li key={step.id}>
              <Link
                to={step.link}
                className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  step.done
                    ? 'opacity-75 hover:opacity-100'
                    : 'hover:bg-gray-50 dark:hover:bg-white/5'
                }`}
              >
                {step.done ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-300 dark:text-gray-600 shrink-0 mt-0.5 group-hover:text-accent transition-colors" aria-hidden="true" />
                )}
                <div className="min-w-0">
                  <p className={`text-xs font-semibold ${step.done ? 'text-gray-400 dark:text-gray-500 line-through' : 'text-gray-900 dark:text-white'}`}>
                    {step.label}
                  </p>
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">{step.detail}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {doneCount === steps.length && steps.length > 0 && (
        <p className="text-[11px] text-center text-emerald-600 dark:text-emerald-400 font-semibold pt-3 border-t border-gray-100 dark:border-white/10 mt-4">
          Journey complete — welcome to the family! 🎉
        </p>
      )}
    </div>
  );
};
