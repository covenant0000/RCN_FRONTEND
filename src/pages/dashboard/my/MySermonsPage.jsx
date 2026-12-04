import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, Mic } from 'lucide-react';
import { loadSermons } from '../../../services/memberData';
import PageHeader from '../../../components/dashboard/member/PageHeader';
import { MemberCardSkeleton } from '../../../components/dashboard/member/Skeletons';

/**
 * Sermons — the apostolic audio archive, existing mock data only.
 * Loads via loadSermons(); swap for GET /api/v1/sermons later.
 */
const MySermonsPage = () => {
  const [sermons, setSermons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSermons(loadSermons());
      setLoading(false);
    }, 350);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={BookOpen}
        title="Sermons"
        subtitle="Apostolic teachings and messages from the RCN pulpit."
        action={
          <Link to="/sermons" className="btn-primary text-xs px-5 py-2.5">
            Audio Archive <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <MemberCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {sermons.map((ser) => (
            <Link
              key={ser.id}
              to={`/sermons/${ser.id}`}
              className="group bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden hover:border-accent/40 hover:shadow-card-hover transition-all motion-safe:hover:-translate-y-0.5"
            >
              <div
                className="h-32 bg-gray-100 dark:bg-white/10 bg-cover bg-center"
                style={ser.thumbnailUrl ? { backgroundImage: `url(${ser.thumbnailUrl})` } : undefined}
                aria-hidden="true"
              />
              <div className="p-5">
                <h2 className="font-semibold text-gray-900 dark:text-white text-sm group-hover:text-accent transition-colors line-clamp-2">
                  {ser.title}
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 flex items-center gap-1.5">
                  <Mic className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {ser.speaker}
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary dark:text-accent mt-3">
                  Listen
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default MySermonsPage;
