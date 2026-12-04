const $ = (s) => document.querySelector(s),
  LV = [40, 70, 100],
  LN = { 40: "やさしい", 70: "ふつう", 100: "むずかしい" };
let D;
try {
  D = JSON.parse(localStorage.getItem("eng1"));
} catch (e) {}
if (!D || !D.units) D = { units: [], days: {}, lv: 40 };
if (!D.seeded) D.seeded = [];
const save = () => {
  try {
    localStorage.setItem("eng1", JSON.stringify(D));
  } catch (e) {}
};
const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
const uid = () => Math.random().toString(36).slice(2, 9);
const shuf = (a) =>
  a
    .map((x) => [Math.random(), x])
    .sort((p, q) => p[0] - q[0])
    .map((p) => p[1]);
const today = () => {
  const d = new Date();
  return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
};
const view = (h) => {
  $("#app").innerHTML = h;
  scrollTo(0, 0);
};
function toast(t) {
  const e = document.createElement("div");
  e.className = "tg";
  e.textContent = t;
  document.body.appendChild(e);
  setTimeout(() => e.remove(), 2200);
}
const learned = (x, l) => (x.c[l] || 0) >= 2;
let S = null,
  rc = null,
  mr = null;

const PRESET = [];
