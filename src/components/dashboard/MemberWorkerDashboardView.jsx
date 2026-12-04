import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays, BookOpen, Heart, ClipboardList,
  Flame, ArrowRight, Clock, Building2, CalendarCheck,
} from 'lucide-react';
import {
  loadMyDepartments,
  loadMyGiving,
  getSampleGivingEntries,
  loadMyPrayerRequests,
  loadMyAttendance,
  loadAnnouncementsForMember,
  getVerseOfTheDay,
  getServiceStatus,
  getJourneyProgress,
} from '../../services/memberData';
import { DEPARTMENT_ICONS } from '../../pages/DepartmentsPage';
import StatTiles from './member/StatTiles';
import { ServiceCountdown, VerseOfTheDay } from './member/ServiceAndVerse';
import {
  AnnouncementsCard,
  PrayerRequestsCard,
  GivingCard,
  JourneyChecklist,
} from './member/MemberCards';
import { ListRowSkeleton, WideCardSkeleton } from './member/Skeletons';

/**
 * Member / Worker dashboard view.
 *
 * All card data is assembled in loadMemberDashboardData() — swap its
 * internals for real API calls when the backend goes live. Nothing is
 * invented: empty stores render honest empty states.
 */
export const MemberWorkerDashboardView = ({
  user,
  events = [],
  sermons = [],
  rosters = [],
}) => {
  const firstName = user?.profile?.firstName || 'Beloved';
  const lastName = user?.profile?.lastName || '';
  const isWorker = user?.role === 'WORKER' || user?.role === 'DEPARTMENT_HEAD';

  const [dash, setDash] = useState(null);
  const [loading, setLoading] = useState(true);

  // ── Single data-loading boundary for every card ─────────────────────────
  const loadMemberDashboardData = async (userId) => {
    await new Promise((resolve) => setTimeout(resolve, 450)); // simulated latency
    const departments = loadMyDepartments(userId);
    const giving = loadMyGiving(userId);
    const prayers = loadMyPrayerRequests(userId);
    const attendance = loadMyAttendance(userId);
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();
    return {
      departments,
      giving,
      givingSamples: getSampleGivingEntries(3),
      prayers,
      attendanceThisMonth: attendance.filter(
        (a) => new Date(a.date || a.createdAt).getMonth() === thisMonth
      ).length,
      givingThisYear: giving
        .filter((g) => new Date(g.createdAt).getFullYear() === thisYear)
        .reduce((sum, g) => sum + (Number(g.amount) || 0), 0),
      announcements: loadAnnouncementsForMember(),
      verse: getVerseOfTheDay(now),
      serviceStatus: getServiceStatus(now),
      journey: getJourneyProgress(user),
    };
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    loadMemberDashboardData(user?.id).then((data) => {
      if (!cancelled) {
        setDash(data);
        setLoading(false);
      }
    });
    // Re-read localStorage stores whenever the window regains focus,
    // so joining a department or submitting a prayer request reflects here.
    const onFocus = () => {
      loadMemberDashboardData(user?.id).then((data) => {
        if (!cancelled) setDash(data);
      });
    };
    window.addEventListener('focus', onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', onFocus);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // Rosters for workers — from existing mock rosters
  const myRosters = useMemo(
    () =>
      rosters.filter((r) =>
        r.workers?.some((w) => w.profile?.firstName === firstName || w.id === user?.id)
      ),
    [rosters, firstName, user?.id]
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── 1. Profile & Status Hero ─────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary via-primary-light to-primary-dark text-white p-6 md:p-8 shadow-xl stagger-item">
        <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4 md:gap-6">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-accent-gradient flex items-center justify-center font-display font-extrabold text-2xl md:text-3xl text-white shadow-lg shrink-0">
              {firstName[0]}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-accent/20 text-accent border border-accent/30">
                  {user?.role || 'MEMBER'}
                </span>
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                {firstName} {lastName}
              </h2>
              <p className="text-white/70 text-xs md:text-sm mt-0.5">
                Remnant Christian Network • Apostolic Mandate Community
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link to="/give" className="btn-secondary text-xs px-5 py-2.5">
              <Heart className="w-4 h-4" aria-hidden="true" /> Give Online
            </Link>
            <Link
              to="/dashboard/my/prayer-requests"
              className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-4 py-2.5 rounded-full border border-white/20 transition-all inline-flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Flame className="w-4 h-4 text-accent" aria-hidden="true" /> Submit Prayer Request
            </Link>
          </div>
        </div>
      </div>

      {/* ── 2. Stat Tiles ────────────────────────────────────────────────── */}
      <div className="stagger-item stagger-1">
      {loading || !dash ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <WideCardSkeleton key={i} height="h-[148px]" />
          ))}
        </div>
      ) : (
        <StatTiles
          stats={[
            {
              id: 'departments',
              icon: Building2,
              label: 'Departments',
              value: dash.departments.length,
              caption:
                dash.departments.length === 0
                  ? 'You haven\u2019t joined a department yet'
                  : `${dash.departments.filter((d) => d.status === 'Pending').length} pending approval`,
              to: '/dashboard/my/departments',
              empty: dash.departments.length === 0,
            },
            {
              id: 'attendance',
              icon: CalendarCheck,
              label: 'Attendance this month',
              value: dash.attendanceThisMonth,
              caption:
                dash.attendanceThisMonth === 0
                  ? 'No service check-ins recorded yet'
                  : 'Services attended',
              to: '/dashboard/my/events',
              empty: dash.attendanceThisMonth === 0,
            },
            {
              id: 'giving',
              icon: Heart,
              label: 'Giving this year',
              value: dash.givingThisYear
                ? `₦${dash.givingThisYear.toLocaleString()}`
                : '₦0',
              caption:
                dash.giving.length === 0
                  ? 'No gifts recorded on your account yet'
                  : `${dash.giving.length} recorded gift${dash.giving.length === 1 ? '' : 's'}`,
              to: '/dashboard/my/giving',
              empty: dash.giving.length === 0,
            },
            {
              id: 'prayers',
              icon: Flame,
              label: 'Prayer requests',
              value: dash.prayers.length,
              caption:
                dash.prayers.length === 0
                  ? 'None submitted yet — the team is ready to pray'
                  : 'Requests you\u2019ve shared',
              to: '/dashboard/my/prayer-requests',
              empty: dash.prayers.length === 0,
            },
          ]}
        />
      )}
      </div>

      {/* ── 3. Countdown · Verse · Journey ────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 stagger-item stagger-2">
        {loading || !dash ? (
          <WideCardSkeleton />
        ) : (
          <ServiceCountdown serviceStatus={dash.serviceStatus} />
        )}
        {loading || !dash ? (
          <WideCardSkeleton />
        ) : (
          <VerseOfTheDay verse={dash.verse} />
        )}
        <JourneyChecklist
          steps={dash?.journey || []}
          loading={loading || !dash}
          skeleton={<ListRowSkeleton rows={4} />}
        />
      </div>

      {/* ── 4. Announcements · Prayer · Giving ────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 stagger-item stagger-3">
        <AnnouncementsCard
          announcements={dash?.announcements || []}
          loading={loading || !dash}
          skeleton={<ListRowSkeleton rows={4} />}
        />
        <PrayerRequestsCard
          requests={dash?.prayers || []}
          loading={loading || !dash}
          skeleton={<ListRowSkeleton rows={3} />}
        />
        <GivingCard
          giving={dash?.giving || []}
          samples={dash?.givingSamples || []}
          loading={loading || !dash}
          skeleton={<ListRowSkeleton rows={3} />}
        />
      </div>

      {/* ── 5. Service Rosters (workers) ─────────────────────────────────── */}
      {isWorker && (
        <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 p-6 shadow-sm stagger-item stagger-4">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100 dark:border-white/10">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-accent" aria-hidden="true" />
              <h3 className="font-semibold text-gray-900 dark:text-white text-base">My Service Rosters</h3>
            </div>
            <Link to="/dashboard/rosters" className="text-xs text-primary dark:text-accent font-semibold hover:underline">
              View Department Schedule
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(myRosters.length > 0
              ? myRosters
              : [
                  { id: 'ros-demo', serviceDate: 'Next Sunday, 3:00 PM', department: { name: 'Ushering & Protocol' }, notes: 'Main sanctuary setup & welcoming', isSample: true },
                  { id: 'ros-demo-2', serviceDate: 'Wednesday Prayer Altar, 5:30 PM', department: { name: 'Intercession Team' }, notes: 'Pre-service intercessory watch', isSample: true },
                ]
            ).map((r) => (
              <div key={r.id} className="p-4 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-900 dark:text-white text-xs md:text-sm">
                    {r.department?.name || 'Sanctuary Team'}
                    {r.isSample && (
                      <span className="ml-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Sample</span>
                    )}
                  </p>
                  <p className="text-xs text-primary dark:text-accent font-medium mt-0.5">{r.serviceDate}</p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">{r.notes}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── 6. My Departments · Conferences · Sermons ──────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-item stagger-5">
        {/* My Departments */}
        <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden flex flex-col h-full">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10">
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm flex items-center gap-2">
              <Building2 className="w-4 h-4 text-accent" aria-hidden="true" /> My Departments
            </h3>
            <Link to="/dashboard/my/departments" className="text-xs text-primary dark:text-accent font-semibold hover:underline">
              Browse All
            </Link>
          </div>

          {loading || !dash ? (
            <ListRowSkeleton rows={3} />
          ) : dash.departments.length > 0 ? (
            <div className="divide-y divide-gray-100 dark:divide-white/5 flex-1">
              {dash.departments.map((dept) => {
                const IconComp = DEPARTMENT_ICONS[dept.id] || Building2;
                return (
                  <Link
                    key={dept.id}
                    to="/dashboard/my/departments"
                    className="p-4 md:px-6 flex items-center justify-between gap-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-accent/15 text-accent flex items-center justify-center shrink-0 shadow-sm">
                        <IconComp className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900 dark:text-white text-sm group-hover:text-accent transition-colors truncate">
                          {dept.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                          {dept.description || 'Active Sanctuary Unit'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {dept.status === 'Pending' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400">
                          Pending
                        </span>
                      )}
                      <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-accent group-hover:translate-x-1 transition-all shrink-0" aria-hidden="true" />
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="p-8 text-center flex-1 flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-2xl bg-accent/10 text-accent flex items-center justify-center mb-3">
                <Building2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 font-medium mb-1">
                You haven&rsquo;t joined any department yet
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 max-w-xs mb-4">
                Serve with your spiritual gifts in worship, media, ushering or prayer.
              </p>
              <Link to="/join-department" className="btn-primary text-xs px-5 py-2.5 rounded-full inline-flex items-center gap-1.5">
                Join a Department <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>

        {/* Upcoming Conferences */}
        <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden flex flex-col h-full">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10">
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-accent" aria-hidden="true" /> Upcoming Conferences
            </h3>
            <Link to="/dashboard/my/events" className="text-xs text-primary dark:text-accent font-semibold hover:underline">
              Browse All
            </Link>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-white/5 flex-1">
            {events.slice(0, 3).map((evt) => (
              <Link
                key={evt.id}
                to={`/events/${evt.id}`}
                className="p-4 md:px-6 flex items-center justify-between gap-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-accent text-white flex flex-col items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                    <span>{new Date(evt.startDate).toLocaleDateString('en-GB', { day: 'numeric' })}</span>
                    <span className="text-[10px] font-normal uppercase">{new Date(evt.startDate).toLocaleDateString('en-GB', { month: 'short' })}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-white text-sm group-hover:text-accent transition-colors truncate">
                      {evt.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{evt.location}</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-accent group-hover:translate-x-1 transition-all shrink-0" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>

        {/* Latest Sermons */}
        <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden flex flex-col h-full">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10">
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-accent" aria-hidden="true" /> Latest Apostolic Sermons
            </h3>
            <Link to="/dashboard/my/sermons" className="text-xs text-primary dark:text-accent font-semibold hover:underline">
              Audio Archive
            </Link>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-white/5 flex-1">
            {sermons.slice(0, 3).map((ser) => (
              <Link
                key={ser.id}
                to={`/sermons/${ser.id}`}
                className="p-4 md:px-6 flex items-center justify-between gap-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="w-11 h-11 rounded-xl bg-cover bg-center bg-gray-100 dark:bg-white/10 shrink-0 shadow-sm"
                    style={ser.thumbnailUrl ? { backgroundImage: `url(${ser.thumbnailUrl})` } : undefined}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-white text-sm group-hover:text-accent transition-colors truncate">
                      {ser.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{ser.speaker}</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-accent group-hover:translate-x-1 transition-all shrink-0" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
