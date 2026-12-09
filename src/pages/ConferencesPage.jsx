import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, ArrowRight, MapPin } from 'lucide-react';
import PublicLayout from '../components/layout/PublicLayout';
import { CONFERENCES, logMissingConferenceFields } from '../constants/conferences';

const ConferencesPage = () => {
  useEffect(() => {
    if (import.meta.env.DEV) {
      logMissingConferenceFields();
    }
  }, []);

  return (
    <PublicLayout>
      {/* Hero */}
      <div className="relative pt-28 pb-16 md:pt-36 md:pb-20 bg-primary-gradient text-white">
        <div className="relative container-custom text-center">
          <nav className="mb-4" aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-white/60">
              <li>
                <Link
                  to="/"
                  className="hover:text-white transition-colors focus:outline-none focus:underline"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-[#D4A84F] font-medium" aria-current="page">
                RCN Global Conference
              </li>
            </ol>
          </nav>

          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white tracking-tight">
            RCN Global Conference
          </h1>
        </div>
      </div>

      {/* Conferences Grid */}
      <section className="section-padding bg-[#FAF8F2] dark:bg-[#0D1527] transition-colors">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CONFERENCES.map((conf) => (
              <Link
                key={conf.slug}
                to={`/conferences/${conf.slug}`}
                className="group block h-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#D4A84F]"
              >
                <div className="h-full bg-white dark:bg-[#141F36] rounded-2xl border border-[rgba(20,33,61,0.08)] dark:border-white/10 shadow-sm hover:shadow-md hover:border-[#D4A84F]/40 dark:hover:border-[#D4A84F]/40 transition-all duration-300 overflow-hidden flex flex-col justify-between">
                  <div>
                    {conf.image && (
                      <div className="aspect-video w-full overflow-hidden bg-[#14213D]/5 dark:bg-white/5">
                        <img
                          src={conf.image}
                          alt={conf.name}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    )}

                    <div className="p-6 sm:p-7">
                      {!conf.image && (
                        <div className="w-12 h-12 rounded-xl bg-[#D4A84F]/10 dark:bg-[#D4A84F]/15 text-[#14213D] dark:text-[#D4A84F] flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-105">
                          <CalendarDays className="w-6 h-6" aria-hidden="true" />
                        </div>
                      )}

                      <h2 className="font-display text-xl font-bold text-[#14213D] dark:text-white group-hover:text-[#D4A84F] transition-colors">
                        {conf.name}
                      </h2>

                      {conf.tagline && (
                        <p className="mt-2.5 text-sm leading-relaxed text-[#6B7280] dark:text-[#D1D5DB]">
                          {conf.tagline}
                        </p>
                      )}

                      {(conf.dates || conf.venue) && (
                        <div className="mt-4 space-y-1.5 text-xs text-[#6B7280] dark:text-gray-400">
                          {conf.dates && (
                            <div className="flex items-center gap-2">
                              <CalendarDays className="w-3.5 h-3.5 text-[#D4A84F] shrink-0" aria-hidden="true" />
                              <span>{conf.dates}</span>
                            </div>
                          )}
                          {conf.venue && (
                            <div className="flex items-center gap-2">
                              <MapPin className="w-3.5 h-3.5 text-[#D4A84F] shrink-0" aria-hidden="true" />
                              <span>{conf.venue}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-6 sm:px-7 pb-6 pt-4 border-t border-[rgba(20,33,61,0.06)] dark:border-white/10">
                    <span className="min-h-[44px] sm:min-h-0 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#D4A84F] group-hover:text-[#E0BA68] transition-colors">
                      <span>View Details</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default ConferencesPage;
