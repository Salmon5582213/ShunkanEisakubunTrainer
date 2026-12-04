function seed() {
  PRESET.forEach((p) => {
    if (D.seeded.includes(p.name)) return;
    D.seeded.push(p.name);
    if (D.units.some((u) => u.name == p.name)) return;
    D.units.push({
      id: uid(),
      name: p.name,
      group: p.group,
      hid: 0,
      s: p.s.map(([en, ja, t]) => ({ en, ja, t, w: 0, c: {} })),
    });
  });
  save();
}
seed();
home();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
