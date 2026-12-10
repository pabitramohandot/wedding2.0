// The wedding programme, shared by the countdown and the timeline.
// `at` is the start time in India (IST, +05:30). `x` and `flag` place the stop
// and the day sign along the timeline's road (in cqw).

export const DAYS = [
  {
    day: "1st February", short: "1st Feb", flag: 70,
    events: [
      { x: 110, time: "11:00 AM", name: "Bhaat", icon: "bhaat", at: "2027-02-01T11:00:00+05:30" },
      { x: 190, time: "4:00 PM", name: "Tilak", icon: "tilak", at: "2027-02-01T16:00:00+05:30" },
      { x: 270, time: "5:30 PM", name: "Sangeet", icon: "sangeet", at: "2027-02-01T17:30:00+05:30" },
    ],
  },
  {
    day: "2nd February", short: "2nd Feb", flag: 330,
    events: [
      { x: 380, time: "7:00 AM", name: "Haldi & Carnival", icon: "haldi", at: "2027-02-02T07:00:00+05:30" },
      { x: 460, time: "2:30 PM", name: "Korath", icon: "korath", at: "2027-02-02T14:30:00+05:30" },
      { x: 540, time: "5:00 PM", name: "Varmala", icon: "varmala", at: "2027-02-02T17:00:00+05:30" },
    ],
  },
];

export const EVENTS = DAYS.flatMap((d) => d.events.map((e) => ({ ...e, day: d.day, short: d.short })));

export const VENUE = "Swosti Premium Beach Resorts, Sipasarubali, Baliapanda, New Marine Drive Road, Puri, Odisha 752001";
