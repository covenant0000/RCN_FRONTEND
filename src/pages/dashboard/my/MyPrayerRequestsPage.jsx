import { useEffect, useState } from 'react';
import { Flame, Send, CheckCircle2, Lock, Clock } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { loadMyPrayerRequests, saveMyPrayerRequest } from '../../../services/memberData';
import PageHeader from '../../../components/dashboard/member/PageHeader';
import { ListRowSkeleton } from '../../../components/dashboard/member/Skeletons';

const CATEGORIES = ['Health', 'Family', 'Finance', 'Salvation', 'Career', 'Relationships', 'Spiritual Growth', 'Other'];

const statusStyles = {
  Submitted: 'bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400',
  InPrayer: 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400',
  Answered: 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400',
};

/**
 * My Prayer Requests — requests this member submitted through the portal.
 * Loads via loadMyPrayerRequests(); swap for an API call later.
 */
const MyPrayerRequestsPage = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [form, setForm] = useState({ title: '', category: 'Spiritual Growth', request: '', isConfidential: false });
  const [formError, setFormError] = useState('');

  const refresh = () => setRequests(loadMyPrayerRequests(user?.id));

  useEffect(() => {
    const timer = setTimeout(() => {
      refresh();
      setLoading(false);
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.title.trim()) {
      setFormError('Please give your request a short title.');
      return;
    }
    if (form.request.trim().length < 10) {
      setFormError('Please share a little more detail (at least 10 characters).');
      return;
    }
    setSubmitting(true);
    // Simulated network delay — replace with the API call later
    await new Promise((r) => setTimeout(r, 500));
    saveMyPrayerRequest(user?.id, form);
    refresh();
    setForm({ title: '', category: 'Spiritual Growth', request: '', isConfidential: false });
    setJustSubmitted(true);
    setSubmitting(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Flame}
        title="My Prayer Requests"
        subtitle="Requests you have shared with the prayer team, with their prayer status."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Request list */}
        <div className="lg:col-span-2 bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-white/10">
            <h2 className="font-semibold text-gray-900 dark:text-white text-sm">
              My requests ({requests.length})
            </h2>
          </div>

          {loading ? (
            <ListRowSkeleton rows={3} />
          ) : requests.length === 0 ? (
            <div className="p-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-accent/10 text-accent flex items-center justify-center mx-auto mb-4">
                <Flame className="w-7 h-7" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-gray-900 dark:text-white mb-2">
                No prayer requests yet
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
                Share your first request using the form — the prayer team intercedes over every one.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-white/5">
              {requests.map((req) => (
                <li key={req.id} className="px-6 py-4">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 dark:text-white text-sm">{req.title}</p>
                      <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">
                        {req.category} ·{' '}
                        {new Date(req.submittedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        {req.isConfidential && (
                          <span className="inline-flex items-center gap-1 ml-2 text-gray-400 dark:text-gray-500">
                            <Lock className="w-3 h-3" aria-hidden="true" /> Confidential
                          </span>
                        )}
                      </p>
                    </div>
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${statusStyles[req.status] || statusStyles.Submitted}`}>
                      <Clock className="w-3 h-3" aria-hidden="true" /> {req.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 leading-relaxed line-clamp-3">
                    {req.request}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Submit form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm p-5 space-y-4"
          noValidate
        >
          <h2 className="font-semibold text-gray-900 dark:text-white text-sm">
            Submit a prayer request
          </h2>

          {justSubmitted && (
            <div role="status" aria-live="polite" className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Request submitted. The prayer team is standing with you.</span>
            </div>
          )}
          {formError && (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">{formError}</p>
          )}

          <div>
            <label htmlFor="pr-title" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Short title <span className="text-red-500">*</span>
            </label>
            <input
              id="pr-title"
              type="text"
              value={form.title}
              onChange={(e) => { setForm((f) => ({ ...f, title: e.target.value })); setJustSubmitted(false); }}
              placeholder="e.g. Healing for my family"
              className="input-base text-sm"
              maxLength={80}
            />
          </div>

          <div>
            <label htmlFor="pr-category" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Category
            </label>
            <select
              id="pr-category"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="input-base text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pr-body" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Your request <span className="text-red-500">*</span>
            </label>
            <textarea
              id="pr-body"
              rows={4}
              value={form.request}
              onChange={(e) => { setForm((f) => ({ ...f, request: e.target.value })); setJustSubmitted(false); }}
              placeholder="Share as much or as little as you'd like..."
              className="input-base text-sm resize-y"
            />
          </div>

          <label className="flex items-center gap-2.5 text-xs text-gray-600 dark:text-gray-400 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isConfidential}
              onChange={(e) => setForm((f) => ({ ...f, isConfidential: e.target.checked }))}
              className="w-4 h-4 rounded text-accent focus:ring-accent"
            />
            Keep this request confidential
          </label>

          <button type="submit" disabled={submitting} className="btn-primary w-full text-xs">
            {submitting ? 'Submitting…' : (<><Send className="w-4 h-4" aria-hidden="true" /> Submit Request</>)}
          </button>
        </form>
      </div>
    </div>
  );
};

export default MyPrayerRequestsPage;
