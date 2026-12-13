// status: upcoming | moved_by_salon | cancelled_by_salon | done | no_show
const bookings = [
  { id: "b-1043", service: "Haircut", stylist: "Mira", branch: "Old Town", start: "2026-12-14T10:00", end: "2026-12-14T10:45", status: "upcoming" },
  { id: "b-1040", service: "Manicure", stylist: "Leyla", branch: "Riverside", start: "2026-12-16T17:00", end: "2026-12-16T18:00", status: "moved_by_salon", was: "2026-12-15T17:00" },
  { id: "b-1031", service: "Colour", stylist: "Mira", branch: "Old Town", start: "2026-12-20T12:00", end: "2026-12-20T14:00", status: "cancelled_by_salon", reason: "Stylist ill" },
  { id: "b-1002", service: "Haircut", stylist: "Mira", branch: "Old Town", start: "2026-11-20T10:00", end: "2026-11-20T10:45", status: "done" },
];
