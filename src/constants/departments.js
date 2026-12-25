/**
 * RCN Anambra — Ministry Departments
 *
 * Each entry has:
 *   id          — URL-safe slug, matches the DepartmentCard icon map
 *   name        — Display name
 *   icon        — Key into DepartmentCard's ICON_MAP (lucide-react icon name)
 *   description — Full text. Cards show a 4-line preview with "Read more".
 *                 Leave as empty string '' if none yet; no empty space rendered.
 *   joinLink    — Link for the "Join Dept" CTA
 */

export const DEPARTMENTS = [
  {
    id: 'church-care',
    legacyId: 'dep-001',
    name: 'Church Care',
    icon: 'Heart',
    description:
      "The Church Care Department looks after the wellbeing of the congregation. Its members visit, pray with and encourage those who are sick, grieving or going through difficult seasons, so that no one in the house feels alone.",
    joinLink: '/join-department',
  },
  {
    id: 'ushering',
    legacyId: 'dep-002',
    name: 'Ushering',
    icon: 'Users',
    description:
      "The Ushering Department welcomes everyone who comes through the doors. Ushers greet members and visitors with a warm smile, help them find a seat, keep order during services and make every guest feel at home.",
    joinLink: '/join-department',
  },
  {
    id: 'protocol',
    legacyId: 'dep-003',
    name: 'Protocol',
    icon: 'UserCheck',
    description:
      "The Protocol Department makes sure services and events run smoothly and in good order. Its members receive and look after ministers and special guests, and help coordinate arrangements behind the scenes so the programme flows without distraction.",
    joinLink: '/join-department',
  },
  {
    id: 'choir',
    legacyId: 'dep-004',
    name: 'Choir',
    icon: 'Music',
    description:
      "The Choir Department leads the church in praise and worship through song. Members use their voices and gifts to usher the congregation into God's presence and to minister through music in every service.",
    joinLink: '/join-department',
  },
  {
    id: 'children',
    legacyId: 'dep-005',
    name: 'Children',
    icon: 'Smile',
    description:
      "The Children Department teaches and nurtures the youngest members of the church. Teachers and helpers share God's Word in age-appropriate ways and provide a safe, caring and joyful place for children to learn and grow in faith.",
    joinLink: '/join-department',
  },
  {
    id: 'media',
    legacyId: 'dep-006',
    name: 'Media',
    icon: 'Megaphone',
    description:
      "The Media Department serves the church through technology and creativity. Its members handle sound, cameras, live streaming, photography, graphics and recordings, so the message of every service can reach people near and far.",
    joinLink: '/join-department',
  },
  {
    id: 'missions',
    legacyId: 'dep-007',
    name: 'Missions',
    icon: 'Globe2',
    description:
      "The Missions Department carries the gospel beyond the church walls. Members take part in outreaches, evangelism and support for mission work, helping to reach people in their communities and in other places with the love of Christ.",
    joinLink: '/join-department',
  },
];

export default DEPARTMENTS;
