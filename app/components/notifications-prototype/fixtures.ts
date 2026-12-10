// PROTOTYPE — throwaway. Answers wayfinder ticket "How should the notification
// feed look and behave?" (mkrds/software-factories-test#4). Lives on the
// prototype/notification-feed branch only; never merge.
//
// In-memory fixtures drawn from the v1 catalog ("Which events notify whom, and
// when?", #3). Copy is the catalog's draft copy; links are the catalog's links.

export type Audience = "student" | "instructor" | "admin" | "teamAdmin";

export interface ProtoNotification {
  id: string;
  /** Catalog type number, 1–10. */
  type: number;
  typeLabel: string;
  actor: string | null;
  text: string;
  href: string;
  createdAt: number;
  seen: boolean;
  read: boolean;
}

type Seed = Omit<ProtoNotification, "id" | "createdAt" | "seen" | "read"> & {
  minutesAgo: number;
  read?: boolean;
};

const MIN = 60_000;

const studentSeeds: Seed[] = [
  {
    type: 3,
    typeLabel: "Comment reply",
    actor: "Sarah Chen",
    text: "Sarah Chen (Instructor) replied to your comment on “Your First TypeScript Program”",
    href: "/courses/introduction-to-typescript/lessons/3#comment-41",
    minutesAgo: 4,
  },
  {
    type: 2,
    typeLabel: "Refund Request decided",
    actor: null,
    text: "Your refund request for Introduction to TypeScript was approved",
    href: "/settings",
    minutesAgo: 95,
  },
  {
    type: 3,
    typeLabel: "Comment reply",
    actor: "James Park",
    text: "James Park replied to your comment on “Generics Basics”",
    href: "/courses/introduction-to-typescript/lessons/9#comment-38",
    minutesAgo: 60 * 26,
    read: true,
  },
  {
    type: 9,
    typeLabel: "Role changed",
    actor: null,
    text: "You're now a Student",
    href: "/dashboard",
    minutesAgo: 60 * 24 * 6,
    read: true,
  },
];

const teamAdminSeeds: Seed[] = [
  {
    type: 8,
    typeLabel: "Seat claimed",
    actor: "Ava Nakamura",
    text: "Ava Nakamura claimed a Seat on Building REST APIs with Node.js (3 of 10 left)",
    href: "/team",
    minutesAgo: 12,
  },
  {
    type: 2,
    typeLabel: "Refund Request decided",
    actor: null,
    text: "Your refund request for Design Systems with Tailwind was declined",
    href: "/team",
    minutesAgo: 180,
  },
  {
    type: 8,
    typeLabel: "Seat claimed",
    actor: "Noah Blackwood",
    text: "Noah Blackwood claimed a Seat on Building REST APIs with Node.js (4 of 10 left)",
    href: "/team",
    minutesAgo: 60 * 30,
    read: true,
  },
  ...studentSeeds.slice(0, 1),
];

const instructorSeeds: Seed[] = [
  {
    type: 4,
    typeLabel: "New comment on your course",
    actor: "Emma Wilson",
    text: "Emma Wilson commented on “Primitive Types” in Introduction to TypeScript",
    href: "/courses/introduction-to-typescript/lessons/4#comment-52",
    minutesAgo: 2,
  },
  {
    type: 5,
    typeLabel: "New Enrollment",
    actor: "Olivia Martinez",
    text: "Olivia Martinez enrolled in Introduction to TypeScript",
    href: "/instructor/1/students",
    minutesAgo: 18,
  },
  {
    type: 7,
    typeLabel: "Course rated",
    actor: "Liam Thompson",
    text: "Liam Thompson rated Design Systems with Tailwind 4★",
    href: "/courses/design-systems-with-tailwind",
    minutesAgo: 47,
  },
  {
    type: 6,
    typeLabel: "Team Licence bought",
    actor: "Bossy McBossface",
    text: "Bossy McBossface bought 10 Seats on Introduction to TypeScript",
    href: "/instructor/1/students",
    minutesAgo: 60 * 5,
  },
  {
    type: 10,
    typeLabel: "Course status changed by an Admin",
    actor: "A Platform Admin",
    text: "A Platform Admin published Design Systems with Tailwind",
    href: "/instructor/3",
    minutesAgo: 60 * 28,
    read: true,
  },
  {
    type: 3,
    typeLabel: "Comment reply",
    actor: "Sophia Davis",
    text: "Sophia Davis replied to your comment on “Type Guards and Narrowing”",
    href: "/courses/introduction-to-typescript/lessons/14#comment-30",
    minutesAgo: 60 * 50,
    read: true,
  },
  {
    type: 9,
    typeLabel: "Role changed",
    actor: null,
    text: "You're now an Instructor",
    href: "/instructor",
    minutesAgo: 60 * 24 * 9,
    read: true,
  },
];

const adminSeeds: Seed[] = [
  {
    type: 1,
    typeLabel: "Refund Request raised",
    actor: "Liam Thompson",
    text: "Liam Thompson asked for a refund on Introduction to TypeScript",
    href: "/admin/refunds?status=open",
    minutesAgo: 6,
  },
  {
    type: 1,
    typeLabel: "Refund Request raised",
    actor: "Bossy McBossface",
    text: "Bossy McBossface asked for a refund on Design Systems with Tailwind",
    href: "/admin/refunds?status=open",
    minutesAgo: 60 * 3,
  },
  {
    type: 3,
    typeLabel: "Comment reply",
    actor: "Emma Wilson",
    text: "Emma Wilson replied to your comment on “What is TypeScript?”",
    href: "/courses/introduction-to-typescript/lessons/1#comment-12",
    minutesAgo: 60 * 27,
    read: true,
  },
  {
    type: 9,
    typeLabel: "Role changed",
    actor: null,
    text: "You're now a Platform Admin",
    href: "/admin/users",
    minutesAgo: 60 * 24 * 12,
    read: true,
  },
];

/** Notifications that "arrive live" when you press Simulate in the switcher. */
const livePool: Record<Audience, Omit<Seed, "minutesAgo">[]> = {
  student: [
    {
      type: 3,
      typeLabel: "Comment reply",
      actor: "Alex Rivera",
      text: "Alex Rivera (Admin) replied to your comment on “Union and Intersection Types”",
      href: "/courses/introduction-to-typescript/lessons/7#comment-77",
    },
  ],
  teamAdmin: [
    {
      type: 8,
      typeLabel: "Seat claimed",
      actor: "Isla Fernandes",
      text: "Isla Fernandes claimed a Seat on Building REST APIs with Node.js (2 of 10 left)",
      href: "/team",
    },
  ],
  instructor: [
    {
      type: 5,
      typeLabel: "New Enrollment",
      actor: "Ethan Okafor",
      text: "Ethan Okafor enrolled in Introduction to TypeScript",
      href: "/instructor/1/students",
    },
    {
      type: 4,
      typeLabel: "New comment on your course",
      actor: "Mia Lindqvist",
      text: "Mia Lindqvist commented on “Mapped Types” in Introduction to TypeScript",
      href: "/courses/introduction-to-typescript/lessons/15#comment-80",
    },
  ],
  admin: [
    {
      type: 1,
      typeLabel: "Refund Request raised",
      actor: "Zara Haddad",
      text: "Zara Haddad asked for a refund on Practical Data Visualisation",
      href: "/admin/refunds?status=open",
    },
  ],
};

export function audienceFor(
  role: string | null | undefined,
  isTeamAdmin: boolean
): Audience | null {
  if (!role) return null;
  if (role === "admin") return "admin";
  if (role === "instructor") return "instructor";
  return isTeamAdmin ? "teamAdmin" : "student";
}

function materialise(seed: Seed, i: number, now: number): ProtoNotification {
  const { minutesAgo, read = false, ...rest } = seed;
  return {
    ...rest,
    id: `seed-${i}`,
    createdAt: now - minutesAgo * MIN,
    seen: read,
    read,
  };
}

export function initialNotifications(
  audience: Audience | null,
  now: number
): ProtoNotification[] {
  const seeds = {
    student: studentSeeds,
    teamAdmin: teamAdminSeeds,
    instructor: instructorSeeds,
    admin: adminSeeds,
  }[audience ?? "student"];
  return audience ? seeds.map((s, i) => materialise(s, i, now)) : [];
}

let liveCounter = 0;
export function nextLiveNotification(audience: Audience): ProtoNotification {
  const pool = livePool[audience];
  const pick = pool[liveCounter % pool.length];
  liveCounter += 1;
  return {
    ...pick,
    id: `live-${liveCounter}`,
    createdAt: Date.now(),
    seen: false,
    read: false,
  };
}

export function timeAgo(ts: number, now = Date.now()): string {
  const mins = Math.max(0, Math.round((now - ts) / MIN));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

export function isToday(ts: number): boolean {
  return new Date(ts).toDateString() === new Date().toDateString();
}
