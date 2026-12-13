export const clients = [
  { id: 1, name: "Dana K.", plan: "3x week", sessions: ["2026-12-01", "2026-12-03", "2026-12-05", "2026-12-08"], booked: ["2026-12-10", "2026-12-12"], attended: ["2026-12-01", "2026-12-03", "2026-12-05", "2026-12-08"] },
  { id: 2, name: "Omar R.", plan: "2x week", sessions: ["2026-12-02", "2026-12-04", "2026-12-09", "2026-12-11"], booked: [], attended: ["2026-12-02", "2026-12-04"] },
  { id: 3, name: "Lina P.", plan: "2x week", sessions: ["2026-12-03", "2026-12-10"], booked: ["2026-12-15"], attended: ["2026-12-03"] },
];
export const notify = (to, text) => console.log("push", to, text);
