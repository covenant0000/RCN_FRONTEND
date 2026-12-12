import { Link, useParams } from 'react-router-dom';
import { CalendarDays, MapPin, ArrowLeft, ExternalLink, ArrowRight, Clock } from 'lucide-react';
import PublicLayout from '../components/layout/PublicLayout';
import NotFoundPage from './NotFoundPage';
import { ANAMBRA_EVENTS, getAnambraEventBySlug } from '../constants/anambraEvents';

const AnambraEventDetailPage = () => {
  const { slug } = useParams();
  const event = getAnambraEventBySlug(slug);

  if (!event) {
    return <NotFoundPage />;
  }

  const otherEvents = ANAMBRA_EVENTS.filter((e) => e.slug !== event.slug);
  const isExternalRegister =
    event.registerUrl && /^https?:\/\//i.test(event.registerUrl);

  return (
    <PublicLayout>
      {/* Hero */}
      <div
        className="relative pt-28 pb-16 md:pt-36 md:pb-24 bg-primary-gradient text-white overflow-hidden"
        style={
          event.image
            ? {
                backgroundImage: `url(${event.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }
            : undefined
        }
      >
        {event.image && (
          <div className="hero-overlay absolute inset-0" aria-hidden="true" />
        )}

        <div className="relative container-custom">
          {/* Breadcrumb */}
          <nav className="mb-5" aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-white/60">
              <li>
                <Link
                  to="/"
                  className="hover:text-white transition-colors focus:outline-none focus:underline"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  to="/events"
                  className="hover:text-white transition-colors focus:outline-none focus:underline"
                >
                  RCN Anambra Events
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-[#D4A84F] font-medium" aria-current="page">
                {event.name}
              </li>
            </ol>
          </nav>

          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white tracking-tight">
            {event.name}
          </h1>

          {event.tagline && (
            <p className="mt-4 text-white/80 text-base sm:text-lg max-w-2xl leading-relaxed">
              {event.tagline}
            </p>
          )}
        </div>
      </div>

      {/* Main Content */}
      <section className="section-padding bg-[#FAF8F2] dark:bg-[#0D1527] transition-colors">
        <div className="container-custom max-w-4xl mx-auto space-y-8">

          {/* Venue, Dates, Schedule + Register — only rendered when at least one field exists */}
          {(event.venue || event.dates || event.schedule || event.registerUrl) && (
            <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-[rgba(20,33,61,0.08)] dark:border-white/10 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
              {(event.dates || event.venue || event.schedule) && (
                <div className="flex flex-col sm:flex-row flex-wrap gap-5 sm:gap-8">
                  {event.dates && (
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#D4A84F]/15 text-[#D4A84F] flex items-center justify-center shrink-0">
                        <CalendarDays className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] dark:text-gray-400">
                          Dates
                        </p>
                        <p className="text-sm sm:text-base font-semibold text-[#14213D] dark:text-white mt-0.5">
                          {event.dates}
                        </p>
                      </div>
                    </div>
                  )}

                  {event.schedule && (
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#D4A84F]/15 text-[#D4A84F] flex items-center justify-center shrink-0">
                        <Clock className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] dark:text-gray-400">
                          Schedule
                        </p>
                        <p className="text-sm sm:text-base font-semibold text-[#14213D] dark:text-white mt-0.5">
                          {event.schedule}
                        </p>
                      </div>
                    </div>
                  )}

                  {event.venue && (
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#D4A84F]/15 text-[#D4A84F] flex items-center justify-center shrink-0">
                        <MapPin className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] dark:text-gray-400">
                          Venue
                        </p>
                        <p className="text-sm sm:text-base font-semibold text-[#14213D] dark:text-white mt-0.5">
                          {event.venue}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {event.registerUrl && (
                isExternalRegister ? (
                  <a
                    href={event.registerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] w-full md:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#D4A84F] hover:bg-[#E0BA68] text-[#14213D] font-semibold text-sm transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-[#D4A84F]"
                  >
                    <span>Register</span>
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    to={event.registerUrl}
                    className="min-h-[44px] w-full md:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#D4A84F] hover:bg-[#E0BA68] text-[#14213D] font-semibold text-sm transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-[#D4A84F]"
                  >
                    <span>Register</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                )
              )}
            </div>
          )}

          {/* About — only rendered when about text exists; no placeholder */}
          {event.about && (
            <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-[rgba(20,33,61,0.08)] dark:border-white/10 p-6 sm:p-8 shadow-sm">
              <h2 className="font-display text-2xl font-bold text-[#14213D] dark:text-white mb-4">
                About
              </h2>
              <p className="text-[#6B7280] dark:text-[#D1D5DB] text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {event.about}
              </p>
            </div>
          )}

          {/* Other Anambra Events navigation block */}
          <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-[rgba(20,33,61,0.08)] dark:border-white/10 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[rgba(20,33,61,0.08)] dark:border-white/10">
              <h2 className="font-display text-lg font-bold text-[#14213D] dark:text-white">
                RCN Anambra Events
              </h2>
              <Link
                to="/events"
                className="min-h-[44px] sm:min-h-0 inline-flex items-center gap-2 text-sm font-semibold text-[#D4A84F] hover:text-[#E0BA68] transition-colors focus:outline-none focus:underline"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>All Events</span>
              </Link>
            </div>

            <div className="pt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {otherEvents.map((other) => (
                <Link
                  key={other.slug}
                  to={`/events/${other.slug}`}
                  className="min-h-[44px] flex items-center justify-between px-4 py-3 rounded-xl bg-[#FAF8F2] dark:bg-[#0D1527] border border-[rgba(20,33,61,0.08)] dark:border-white/10 hover:border-[#D4A84F]/40 text-sm font-medium text-[#14213D] dark:text-white hover:text-[#D4A84F] dark:hover:text-[#D4A84F] transition-colors group"
                >
                  <span>{other.name}</span>
                  <ArrowRight
                    className="w-4 h-4 text-[#D4A84F] transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>

        </div>
      </section>
    </PublicLayout>
  );
};

export default AnambraEventDetailPage;
