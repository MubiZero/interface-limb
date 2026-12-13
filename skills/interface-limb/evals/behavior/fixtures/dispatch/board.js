let requests = [
  { id: 501, from: "Depot A", to: "Mall", urgency: 2, taken: false },
  { id: 502, from: "Port", to: "Depot B", urgency: 3, taken: false },
  { id: 503, from: "Airport", to: "Center", urgency: 1, taken: false },
];
let next = 504;
function take(id) { const r = requests.find(x => x.id === id); r.taken = true; draw(); }
function draw() {
  requests.sort((a, b) => b.urgency - a.urgency || a.id - b.id);
  document.getElementById("list").innerHTML = requests.filter(r => !r.taken).map(r =>
    `<li><span>#${r.id} ${r.from} → ${r.to} · urgency ${r.urgency}</span><button onclick="take(${r.id})">Take</button></li>`).join("");
}
// Simulated server feed: a new request every 4 seconds.
setInterval(() => { requests.push({ id: next++, from: "Depot C", to: "Harbor", urgency: 1 + Math.floor(Math.random() * 3), taken: false }); draw(); }, 4000);
