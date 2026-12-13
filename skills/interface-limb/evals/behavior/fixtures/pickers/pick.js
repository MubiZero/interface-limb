// The device's scanner types the code and presses Enter.
let buf = "";
addEventListener("keydown", e => {
  if (e.key === "Enter") { onScan(buf); buf = ""; } else buf += e.key;
});
function onScan(code) {
  document.getElementById("last").textContent = "Scanned " + code;
  next();
}
function next() { /* loads the next line of the order */ }
