// Shared store: every view reads from here.
const store = {
  orders: [
    { id: 731, table: "4", items: ["Flat white", "Croissant"], total: 9.5, status: "new", log: [] },
    { id: 732, table: "Takeaway", items: ["Latte"], total: 4.2, status: "cooking", log: [] },
    { id: 733, table: "7", items: ["Eggs Benedict", "Orange juice"], total: 16.0, status: "ready", log: [] },
  ],
};
const STATUS = { new: "New", cooking: "Cooking", ready: "Ready", done: "Done" };
