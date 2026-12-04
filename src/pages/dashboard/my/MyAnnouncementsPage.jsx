import { useEffect, useState } from 'react';
import { Megaphone, Pin, Info } from 'lucide-react';
import { loadAnnouncementsForMember } from '../../../services/memberData';
import PageHeader from '../../../components/dashboard/member/PageHeader';
import { MemberCardSkeleton } from '../../../components/dashboard/member/Skeletons';

const priorityStyles = {
  HIGH: 'bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400',
  MEDIUM: 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400',
  LOW: 'bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300',
};

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

/**
 * Announcements — church-wide notices with the pinned item on top.
 * Loads via loadAnnouncementsForMember(); swap for an API call later.
 */
const MyAnnouncementsPage = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnnouncements(loadAnnouncementsForMember());
      setLoading(false);
    }, 350);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Megaphone}
        title="Announcements"
        subtitle="Notices and updates from the church leadership."
      />

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <MemberCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map((ann) => (
            <article
              key={ann.id}
              className={`bg-white dark:bg-[#141F36] rounded-2xl border shadow-sm p-5 md:p-6 ${
                ann.pinned
                  ? 'border-accent/50 ring-1 ring-accent/20'
                  : 'border-gray-100 dark:border-white/10'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                {ann.pinned && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-accent text-primary uppercase tracking-wide">
                    <Pin className="w-3 h-3" aria-hidden="true" /> Pinned
                  </span>
                )}
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${priorityStyles[ann.priority] || priorityStyles.LOW}`}>
                  {ann.priority}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400">
                  {ann.category}
                </span>
                {ann.isSample && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border border-dashed border-gray-300 dark:border-gray-500 text-gray-400 dark:text-gray-500">
                    <Info className="w-3 h-3" aria-hidden="true" /> Sample entry
                  </span>
                )}
              </div>
              <h2 className="font-semibold text-gray-900 dark:text-white text-sm md:text-base">
                {ann.title}
              </h2>
              <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">
                {ann.content}
              </p>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-3">
                Published {formatDate(ann.publishedAt)}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyAnnouncementsPage;
