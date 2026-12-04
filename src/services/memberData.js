/**
 * Member data service
 * ─────────────────────────────────────────────────────────────────────────
 * Every dashboard card / member page loads its data through ONE clearly
 * named function in this file. When the backend goes live, replace the
 * body of each loader with the matching API call — components stay intact.
 *
 * Data sources today:
 *  - localStorage stores scoped to the logged-in user (departments,
 *    prayer requests, giving, attendance)
 *  - existing mock data (services/mock/mockData) — clearly labelled
 *    as samples wherever it is shown as "yours"
 */

import { DEPARTMENTS } from '../constants/departments';
import { SERVICE_SCHEDULE } from '../constants';
import {
  mockDepartments,
  mockEvents,
  mockSermons,
  mockAnnouncements,
  mockDonations,
} from './mock/mockData';
import { getDepartmentStorageKey } from '../pages/DepartmentsPage';

/* ── localStorage keys (all scoped per user) ─────────────────────────────── */

const PRAYER_KEY = (userId) =>
  userId ? `rcn_my_prayer_requests_${userId}` : 'rcn_my_prayer_requests_guest';
const GIVING_KEY = (userId) =>
  userId ? `rcn_my_giving_${userId}` : 'rcn_my_giving_guest';
const ATTENDANCE_KEY = (userId) =>
  userId ? `rcn_my_attendance_${userId}` : 'rcn_my_attendance_guest';

const readJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : fallback;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable — fail silently
  }
};

/* ── My Departments ──────────────────────────────────────────────────────── */

/**
 * Departments the member has joined or requested to join.
 * Reads the same store the public "Join a Department" flow writes to.
 * Swap with GET /api/v1/members/me/departments later.
 */
export function loadMyDepartments(userId) {
  let saved = [];
  try {
    const raw = localStorage.getItem(getDepartmentStorageKey(userId));
    saved = raw ? JSON.parse(raw) : [];
  } catch {
    saved = [];
  }
  if (!Array.isArray(saved)) return [];

  return saved
    .map((entry) => {
      if (typeof entry === 'string') {
        const match =
          DEPARTMENTS.find((d) => d.id === entry || d.name === entry) ||
          mockDepartments.find((d) => d.id === entry);
        return match ? { ...match, status: null } : null;
      }
      if (entry && typeof entry === 'object') {
        const match =
          DEPARTMENTS.find(
            (d) =>
              d.id === entry.id ||
              d.id === entry.departmentId ||
              d.name.toLowerCase() ===
                (entry.name || entry.departmentName || '').toLowerCase()
          ) || mockDepartments.find((d) => d.id === entry.id);

        return {
          ...(match || {}),
          id: entry.id || match?.id || entry.name,
          name: entry.name || entry.departmentName || match?.name,
          description: match?.description || 'Ministry Department',
          status: entry.status || 'Pending',
          requestedAt: entry.requestedAt || null,
        };
      }
      return null;
    })
    .filter(Boolean);
}

/* ── My Prayer Requests ─────────────────────────────────────────────────── */

/**
 * Prayer requests submitted by this member from the member portal.
 * Swap with GET /api/v1/members/me/prayer-requests later.
 */
export function loadMyPrayerRequests(userId) {
  const list = readJson(PRAYER_KEY(userId), []);
  return Array.isArray(list) ? list : [];
}

/**
 * Persist a new prayer request for this member.
 * Swap with POST /api/v1/members/me/prayer-requests later.
 */
export function saveMyPrayerRequest(userId, { title, category, request, isConfidential }) {
  const list = loadMyPrayerRequests(userId);
  const newRequest = {
    id: `pr-me-${Date.now()}`,
    title: title.trim(),
    category: category || 'Other',
    request: request.trim(),
    isConfidential: Boolean(isConfidential),
    status: 'Submitted',
    submittedAt: new Date().toISOString(),
  };
  writeJson(PRAYER_KEY(userId), [...list, newRequest]);
  return newRequest;
}

/* ── My Giving ──────────────────────────────────────────────────────────── */

/**
 * Gifts recorded for this member. There is no backend yet and the public
 * Give page does not persist, so this is typically empty — the UI shows an
 * empty state instead of invented numbers.
 * Swap with GET /api/v1/members/me/donations later.
 */
export function loadMyGiving(userId) {
  const list = readJson(GIVING_KEY(userId), []);
  return Array.isArray(list) ? list : [];
}

/**
 * Existing mock donation entries, used ONLY as clearly-labelled samples
 * so the giving card can demonstrate its layout. Never presented as the
 * member's own giving totals.
 */
export function getSampleGivingEntries(limit = 3) {
  return mockDonations.slice(0, limit).map((d) => ({ ...d, isSample: true }));
}

/* ── My Attendance ──────────────────────────────────────────────────────── */

/**
 * Service check-ins recorded for this member. No source exists yet,
 * so this returns [] and the UI shows 0 / an empty state.
 * Swap with GET /api/v1/members/me/attendance later.
 */
export function loadMyAttendance(userId) {
  const list = readJson(ATTENDANCE_KEY(userId), []);
  return Array.isArray(list) ? list : [];
}

/* ── Events / Sermons / Announcements (church-wide mock data) ───────────── */

/**
 * Upcoming events for the member area — existing mock data only.
 * Swap with GET /api/v1/events?status=PUBLISHED later.
 */
export function loadUpcomingEvents() {
  const now = new Date();
  const upcoming = mockEvents
    .filter((e) => new Date(e.startDate) > now)
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
  // All mock events are in the past relative to "today" — fall back to
  // the newest-first list rather than showing nothing.
  return upcoming.length > 0
    ? upcoming
    : [...mockEvents].sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
}

/**
 * Sermons for the member area — existing mock data only.
 * Swap with GET /api/v1/sermons later.
 */
export function loadSermons() {
  return [...mockSermons].sort(
    (a, b) => new Date(b.preachedAt || 0) - new Date(a.preachedAt || 0)
  );
}

/**
 * Announcements for the member area. Uses existing mock entries plus one
 * clearly-labelled pinned sample so the pinned slot is visible.
 * Swap with GET /api/v1/announcements later.
 */
export function loadAnnouncementsForMember() {
  const pinnedSample = {
    id: 'ann-sample-pinned',
    title: 'Sample · Welcome to your member portal',
    content:
      'This pinned announcement is a labelled sample. Church-wide announcements from the admin team will appear here.',
    publishedAt: new Date().toISOString(),
    priority: 'MEDIUM',
    category: 'MEMBERSHIP',
    pinned: true,
    isSample: true,
  };
  const sorted = [...mockAnnouncements].sort(
    (a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)
  );
  return [pinnedSample, ...sorted];
}

/* ── Verse of the day ───────────────────────────────────────────────────── */

// Public-domain (KJV) scriptures — safe to hard-code.
// 60 verses across faith, prayer, the Kingdom, worship, service and hope,
// rotating by day of the year.
const DAILY_VERSES = [
  // ── Faith ────────────────────────────────────────────────────────────────
  { ref: 'Hebrews 11:1', text: 'Now faith is the substance of things hoped for, the evidence of things not seen.' },
  { ref: 'Hebrews 11:6', text: 'But without faith it is impossible to please him: for he that cometh to God must believe that he is, and that he is a rewarder of them that diligently seek him.' },
  { ref: 'Hebrews 12:2', text: 'Looking unto Jesus the author and finisher of our faith; who for the joy that was set before him endured the cross, despising the shame, and is set down at the right hand of the throne of God.' },
  { ref: 'Mark 11:24', text: 'Therefore I say unto you, What things soever ye desire, when ye pray, believe that ye receive them, and ye shall have them.' },
  { ref: 'Romans 1:17', text: 'For therein is the righteousness of God revealed from faith to faith: as it is written, The just shall live by faith.' },
  { ref: 'Romans 10:17', text: 'So then faith cometh by hearing, and hearing by the word of God.' },
  { ref: '2 Corinthians 5:7', text: '(For we walk by faith, not by sight:)' },
  { ref: 'Galatians 2:20', text: 'I am crucified with Christ: nevertheless I live; yet not I, but Christ liveth in me: and the life which I now live in the flesh I live by the faith of the Son of God, who loved me, and gave himself for me.' },
  { ref: 'Ephesians 2:8', text: 'For by grace are ye saved through faith; and that not of yourselves: it is the gift of God:' },
  { ref: '2 Corinthians 4:18', text: 'While we look not at the things which are seen, but at the things which are not seen: for the things which are seen are temporal; but the things which are not seen are eternal.' },
  { ref: 'Hebrews 10:23', text: 'Let us hold fast the profession of our faith without wavering; (for he is faithful that promised;)' },
  // ── Prayer ───────────────────────────────────────────────────────────────
  { ref: 'Matthew 21:22', text: 'And all things, whatsoever ye shall ask in prayer, believing, ye shall receive.' },
  { ref: 'John 15:7', text: 'If ye abide in me, and my words abide in you, ye shall ask what ye will, and it shall be done unto you.' },
  { ref: '1 John 5:14', text: 'And this is the confidence that we have in him, that, if we ask any thing according to his will, he heareth us:' },
  { ref: 'Philippians 4:6', text: 'Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.' },
  { ref: '1 Thessalonians 5:17', text: 'Pray without ceasing.' },
  { ref: 'Matthew 26:41', text: 'Watch and pray, that ye enter not into temptation: the spirit indeed is willing, but the flesh is weak.' },
  { ref: 'Jeremiah 33:3', text: 'Call unto me, and I will answer thee, and shew thee great and mighty things, which thou knowest not.' },
  { ref: 'Psalm 145:18', text: 'The LORD is nigh unto all them that call upon him, to all that call upon him in truth.' },
  { ref: 'James 5:16', text: 'Confess your faults one to another, and pray one for another, that ye may be healed. The effectual fervent prayer of a righteous man availeth much.' },
  { ref: 'Matthew 7:7', text: 'Ask, and it shall be given you; seek, and ye shall find; knock, and it shall be opened unto you:' },
  // ── The Kingdom ──────────────────────────────────────────────────────────
  { ref: 'Matthew 6:10', text: 'Thy kingdom come. Thy will be done in earth, as it is in heaven.' },
  { ref: 'Luke 12:32', text: 'Fear not, little flock; for it is your Father\u2019s good pleasure to give you the kingdom.' },
  { ref: 'Matthew 13:44', text: 'Again, the kingdom of heaven is like unto treasure hid in a field; the which when a man hath found, he hideth, and for joy thereof goeth and selleth all that he hath, and buyeth that field.' },
  { ref: 'Romans 14:17', text: 'For the kingdom of God is not meat and drink; but righteousness, and peace, and joy in the Holy Ghost.' },
  { ref: 'Psalm 103:19', text: 'The LORD hath prepared his throne in the heavens; and his kingdom ruleth over all.' },
  { ref: '1 Corinthians 4:20', text: 'For the kingdom of God is not in word, but in power.' },
  // ── Worship ───────────────────────────────────────────────────────────────
  { ref: 'Psalm 100:2', text: 'Serve the LORD with gladness: come before his presence with singing.' },
  { ref: 'Psalm 95:6', text: 'O come, let us worship and bow down: let us kneel before the LORD our maker.' },
  { ref: 'Psalm 29:2', text: 'Give unto the LORD the glory due unto his name; worship the LORD in the beauty of holiness.' },
  { ref: 'John 4:23-24', text: 'But the hour cometh, and now is, when the true worshippers shall worship the Father in spirit and in truth: for the Father seeketh such to worship him. God is a Spirit: and they that worship him must worship him in spirit and in truth.' },
  { ref: 'Psalm 122:1', text: 'I was glad when they said unto me, Let us go into the house of the LORD.' },
  { ref: 'Revelation 4:8', text: 'And the four beasts had each of them six wings about him; and they were full of eyes within: and they rest not day and night, saying, Holy, holy, holy, Lord God Almighty, which was, and is, and is to come.' },
  { ref: 'Psalm 63:1', text: 'O God, thou art my God; early will I seek thee: my soul thirsteth for thee, my flesh longeth for thee in a dry and thirsty land, where no water is;' },
  { ref: 'Psalm 118:24', text: 'This is the day which the LORD hath made; we will rejoice and be glad in it.' },
  // ── Service ──────────────────────────────────────────────────────────────
  { ref: 'Joshua 24:15', text: 'And if it seem evil unto you to serve the LORD, choose you this day whom ye will serve; whether the gods which your fathers served that were on the other side of the flood, or the gods of the Amorites, in whose land ye dwell: but as for me and my house, we will serve the LORD.' },
  { ref: 'Colossians 3:23-24', text: 'And whatsoever ye do, do it heartily, as to the Lord, and not unto men; Knowing that of the Lord ye shall receive the reward of the inheritance: for ye serve the Lord Christ.' },
  { ref: 'Galatians 6:9', text: 'And let us not be weary in well doing: for in due season we shall reap, if we faint not.' },
  { ref: 'Mark 10:45', text: 'For even the Son of man came not to be ministered unto, but to minister, and to give his life a ransom for many.' },
  { ref: 'Matthew 23:11', text: 'But he that is greatest among you shall be your servant.' },
  { ref: '1 Peter 4:10', text: 'As every man hath received the gift, even so minister the same one to another, as good stewards of the manifold grace of God.' },
  { ref: 'Romans 12:1', text: 'I beseech you therefore, brethren, by the mercies of God, that ye present your bodies a living sacrifice, holy, acceptable unto God, which is your reasonable service.' },
  { ref: '2 Corinthians 9:7', text: 'Every man according as he purposeth in his heart, so let him give; not grudgingly, or of necessity: for God loveth a cheerful giver.' },
  { ref: 'Psalm 84:10', text: 'For a day in thy courts is better than a thousand. I had rather be a doorkeeper in the house of my God, than to dwell in the tents of wickedness.' },
  // ── Hope ──────────────────────────────────────────────────────────────────
  { ref: 'Jeremiah 29:11', text: 'For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.' },
  { ref: 'Romans 15:13', text: 'Now the God of hope fill you with all joy and peace in believing, that ye may abound in hope, through the power of the Holy Ghost.' },
  { ref: 'Psalm 42:11', text: 'Why art thou cast down, O my soul? and why art thou disquieted within me? hope thou in God: for I shall yet praise him, who is the health of my countenance, and my God.' },
  { ref: 'Isaiah 41:10', text: 'Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.' },
  { ref: '1 Peter 1:3', text: 'Blessed be the God and Father of our Lord Jesus Christ, which according to his abundant mercy hath begotten us again unto a lively hope by the resurrection of Jesus Christ from the dead,' },
  { ref: 'Titus 2:13', text: 'Looking for that blessed hope, and the glorious appearing of the great God and our Saviour Jesus Christ;' },
  { ref: 'Psalm 27:14', text: 'Wait on the LORD: be of good courage, and he shall strengthen thine heart: wait, I say, on the LORD.' },
  { ref: 'Psalm 130:5', text: 'I wait for the LORD, my soul doth wait, and in his word do I hope.' },
  { ref: 'Revelation 21:4', text: 'And God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying, neither shall there be any more pain: for the former things are passed away.' },
  // ── Original seven (kept) ─────────────────────────────────────────────────
  { ref: 'Psalm 34:1', text: 'I will bless the LORD at all times: his praise shall continually be in my mouth.' },
  { ref: 'Proverbs 3:5-6', text: 'Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.' },
  { ref: 'Isaiah 40:31', text: 'But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.' },
  { ref: 'Matthew 6:33', text: 'But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you.' },
  { ref: 'Romans 8:28', text: 'And we know that all things work together for good to them that love God, to them who are the called according to his purpose.' },
  { ref: 'Philippians 4:13', text: 'I can do all things through Christ which strengtheneth me.' },
  { ref: 'Lamentations 3:22-23', text: 'It is of the LORD\u2019s mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.' },
];

/**
 * Rotates through the KJV list by calendar day — no external API needed.
 */
export function getVerseOfTheDay(date = new Date()) {
  const dayOfYear = Math.floor(
    (date - new Date(date.getFullYear(), 0, 0)) / 86400000
  );
  return DAILY_VERSES[dayOfYear % DAILY_VERSES.length];
}

/* ── Next service countdown ─────────────────────────────────────────────── */

/**
 * Service timing derived from SERVICE_SCHEDULE (Africa/Lagos, WAT = UTC+1),
 * so it counts down correctly even when the member's device is set to a
 * different time zone. WAT has no daylight saving, so a fixed offset is safe.
 */
const WAT_OFFSET_MS = SERVICE_SCHEDULE.utcOffsetMinutes * 60 * 1000;

/**
 * Returns the current service state:
 *   { status: 'IN_PROGRESS', startsAt, endsAt, nextStartsAt }
 *   { status: 'UPCOMING', startsAt }
 * - startsAt is the next Sunday 3:00 PM (WAT) as a real UTC instant.
 * - Once the service begins, IN_PROGRESS is returned for
 *   SERVICE_SCHEDULE.durationMinutes, after which the target rolls
 *   to the following Sunday.
 */
export function getServiceStatus(now = new Date()) {
  const { dayOfWeek, hour, minute, durationMinutes } = SERVICE_SCHEDULE;
  const nowMs = now.getTime();

  // Work on a timestamp shifted so UTC getters/setters read WAT wall-clock
  const watNow = nowMs + WAT_OFFSET_MS;

  // Next Sunday hh:mm in WAT wall-clock
  const nextWat = watNow;
  const daysAhead = (dayOfWeek - new Date(nextWat).getUTCDay() + 7) % 7;
  const targetWat = nextWat + daysAhead * 86400000;
  const alignedWat = new Date(targetWat);
  alignedWat.setUTCHours(hour, minute, 0, 0);
  if (alignedWat.getTime() <= watNow) {
    alignedWat.setUTCDate(alignedWat.getUTCDate() + 7);
  }

  // The most recent Sunday hh:mm in WAT wall-clock
  const prevWat = new Date(alignedWat.getTime() - 7 * 86400000);

  // Service window: started within durationMinutes
  const progressEndWat = prevWat.getTime() + durationMinutes * 60 * 1000;

  if (watNow >= prevWat.getTime() && watNow < progressEndWat) {
    return {
      status: 'IN_PROGRESS',
      startsAt: new Date(prevWat.getTime() - WAT_OFFSET_MS),
      endsAt: new Date(progressEndWat - WAT_OFFSET_MS),
      nextStartsAt: new Date(alignedWat.getTime() - WAT_OFFSET_MS),
    };
  }

  return {
    status: 'UPCOMING',
    startsAt: new Date(alignedWat.getTime() - WAT_OFFSET_MS),
  };
}


/* ── Member journey checklist ───────────────────────────────────────────── */

/**
 * Evaluates each journey step from what the app already knows.
 * Nothing is assumed — a step is only done when there is evidence.
 */
export function getJourneyProgress(user) {
  const profile = user?.profile || {};
  const departments = loadMyDepartments(user?.id);
  const giving = loadMyGiving(user?.id);
  const prayers = loadMyPrayerRequests(user?.id);

  return [
    {
      id: 'profile',
      label: 'Complete your profile',
      detail: 'Name, phone and gender filled in',
      done: Boolean(
        profile.firstName?.trim() &&
          profile.lastName?.trim() &&
          profile.phone?.trim() &&
          profile.gender
      ),
      link: '/dashboard/profile',
    },
    {
      id: 'department',
      label: 'Join a department',
      detail: 'Serve with your gifts in a ministry unit',
      done: departments.length > 0,
      link: '/dashboard/my/departments',
    },
    {
      id: 'giving',
      label: 'Give online',
      detail: 'Your first recorded gift through the portal',
      done: giving.length > 0,
      link: '/dashboard/my/giving',
    },
    {
      id: 'prayer',
      label: 'Submit a prayer request',
      detail: 'Let the prayer team stand with you',
      done: prayers.length > 0,
      link: '/dashboard/my/prayer-requests',
    },
  ];
}
