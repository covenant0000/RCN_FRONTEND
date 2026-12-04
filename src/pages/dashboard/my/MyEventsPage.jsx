import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, ArrowRight } from 'lucide-react';
import { loadUpcomingEvents } from '../../../services/memberData';
import PageHeader from '../../../components/dashboard/member/PageHeader';
import { MemberCardSkeleton } from '../../../components/dashboard/member/Skeletons';

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

/**
 * Events — church-wide upcoming events from existing mock data.
 * Loads via loadUpcomingEvents(); swap for GET /api/v1/events later.
 */
const MyEventsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setEvents(loadUpcomingEvents());
      setLoading(false);
    }, 350);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={CalendarDays}
        title="Events & Conferences"
        subtitle="Gatherings, conferences and programmes across the RCN network."
        action={
          <Link to="/events" className="btn-primary text-xs px-5 py-2.5">
            Public Events Page <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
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
          {events.map((evt) => (
            <Link
              key={evt.id}
              to={`/events/${evt.id}`}
              className="group bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm p-5 flex flex-col gap-3 hover:border-accent/40 hover:shadow-card-hover transition-all motion-safe:hover:-translate-y-0.5"
            >
              <div className="w-12 h-12 rounded-xl bg-accent text-white flex flex-col items-center justify-center font-bold shrink-0 shadow-sm">
                <span className="text-sm leading-none">
                  {new Date(evt.startDate).toLocaleDateString('en-GB', { day: 'numeric' })}
                </span>
                <span className="text-[9px] font-normal uppercase leading-tight">
                  {new Date(evt.startDate).toLocaleDateString('en-GB', { month: 'short' })}
                </span>
              </div>
              <div>
                <h2 className="font-semibold text-gray-900 dark:text-white text-sm group-hover:text-accent transition-colors line-clamp-2">
                  {evt.title}
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{evt.location}</span>
                </p>
                <p className="text-xs text-primary dark:text-accent font-medium mt-1.5">
                  {formatDate(evt.startDate)}
                </p>
              </div>
              <span className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-primary dark:text-accent">
                View details
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyEventsPage;
