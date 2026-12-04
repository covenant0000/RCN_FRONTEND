import { useEffect, useState } from 'react';
import { CalendarClock, BookOpen, Sparkles, Radio } from 'lucide-react';
import { SERVICE_SCHEDULE } from '../../../constants';

/**
 * Next-service countdown — live ticking, targeting Sunday 3:00 PM
 * Africa/Lagos (WAT) regardless of the viewer's device time zone.
 * While the service is running (SERVICE_SCHEDULE.durationMinutes), a
 * "Service in progress" state is shown instead of a countdown.
 */
export const ServiceCountdown = ({ serviceStatus }) => {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, []);

  const inProgress = serviceStatus?.status === 'IN_PROGRESS';

  const diff = Math.max(0, new Date(serviceStatus?.nextStartsAt || serviceStatus?.startsAt).getTime() - now);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);

  const units = [
    { value: days, label: 'Days' },
    { value: hours, label: 'Hours' },
    { value: minutes, label: 'Mins' },
    { value: seconds, label: 'Secs' },
  ];

  const targetDate = serviceStatus?.nextStartsAt || serviceStatus?.startsAt;

  return (
    <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900 dark:text-white text-sm flex items-center gap-2">
          <CalendarClock className="w-4 h-4 text-accent" aria-hidden="true" /> Next Service
        </h3>
        <span className="text-[11px] font-semibold text-primary dark:text-accent bg-accent/10 px-2.5 py-0.5 rounded-full">
          {SERVICE_SCHEDULE.label}
        </span>
      </div>

      {inProgress ? (
        <div className="rounded-xl bg-primary dark:bg-white/5 border border-white/10 py-6 text-center mb-4" role="status">
          <div className="w-10 h-10 rounded-full bg-accent/20 text-accent flex items-center justify-center mx-auto mb-2.5">
            <Radio className="w-5 h-5 animate-pulse" aria-hidden="true" />
          </div>
          <p className="font-display text-lg font-bold text-white">Service in progress</p>
          <p className="text-[11px] text-white/60 mt-1">
            Started{' '}
            {new Date(serviceStatus.startsAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: SERVICE_SCHEDULE.timeZone })}{' '}
            WAT · concludes about{' '}
            {new Date(serviceStatus.endsAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: SERVICE_SCHEDULE.timeZone })}{' '}
            WAT
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2.5 mb-4" role="timer" aria-live="off" aria-label="Time until next service">
          {units.map((u) => (
            <div
              key={u.label}
              className="rounded-xl bg-primary dark:bg-white/5 border border-white/10 py-3 text-center"
            >
              <p className="font-display text-xl md:text-2xl font-bold text-white tabular-nums">
                {String(u.value).padStart(2, '0')}
              </p>
              <p className="text-[10px] uppercase tracking-widest text-white/50 mt-0.5">{u.label}</p>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-500 dark:text-gray-400 mt-auto">
        {inProgress ? 'Next service' : 'Service'} ·{' '}
        {new Date(targetDate).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}{' '}
        · {new Date(targetDate).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', timeZone: SERVICE_SCHEDULE.timeZone })} WAT
      </p>
    </div>
  );
};

/**
 * Verse of the day — public-domain KJV, rotating by calendar date.
 */
export const VerseOfTheDay = ({ verse }) => (
  <div className="bg-primary-gradient rounded-2xl border border-white/10 shadow-sm p-6 h-full flex flex-col relative overflow-hidden">
    <div
      className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-accent/10 blur-2xl"
      aria-hidden="true"
    />
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-white text-sm flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-accent" aria-hidden="true" /> Verse of the Day
        </h3>
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-accent">
          <Sparkles className="w-3 h-3" aria-hidden="true" /> KJV
        </span>
      </div>

      <blockquote className="text-white/90 text-sm leading-relaxed italic">
        &ldquo;{verse.text}&rdquo;
      </blockquote>
      <p className="text-accent font-semibold text-xs mt-4">— {verse.ref}</p>
    </div>
  </div>
);
