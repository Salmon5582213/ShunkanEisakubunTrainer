function toJ(u, p) {
  return {
    format: "eigo-v1",
    unit: u.name,
    group: u.group || "",
    sentences: u.s.map((x) => {
      const o = { en: x.en, ja: x.ja };
      if (x.t) o.t = x.t;
      if (p) {
        o.w = x.w;
        o.c = x.c;
      }
      return o;
    }),
  };
}
function imp(t) {
  let j;
  try {
    j = JSON.parse(t);
  } catch (e) {
    toast("JSONの形式が正しくありません");
    return false;
  }
  const us = j.units || (j.sentences ? [j] : []);
  let n = 0;
  us.forEach((o) => {
    const name = String(o.unit || o.name || "").trim();
    if (!name || !Array.isArray(o.sentences)) return;
    let u = D.units.find((x) => x.name == name);
    if (!u) {
      u = { id: uid(), name, hid: 0, group: o.group || "", s: [] };
      D.units.push(u);
    }
    if (!u.group && o.group) u.group = o.group;
    o.sentences.forEach((s) => {
      if (!s.en || !s.ja) return;
      const e = u.s.find((x) => x.en == s.en);
      if (e) {
        if (s.c) {
          e.w = +s.w || 0;
          e.c = s.c;
        }
        if (s.t && !e.t) e.t = s.t;
      } else {
        u.s.push({
          en: String(s.en).trim(),
          ja: String(s.ja).trim(),
          t: s.t || "",
          w: +s.w || 0,
          c: s.c || {},
        });
        n++;
      }
    });
  });
  if (j.days)
    for (const k in j.days) {
      const a = D.days[k],
        b = j.days[k];
      D.days[k] = a
        ? { min: Math.max(a.min, b.min), cnt: Math.max(a.cnt, b.cnt) }
        : b;
    }
  if (!us.length) {
    toast("単元データが見つかりません");
    return false;
  }
  save();
  home();
  toast(n + "文を追加しました");
  return true;
}
function exp(id, p) {
  const u = D.units.find((u) => u.id == id);
  modal(toJ(u, p), u.name + (p ? "_進捗つき" : ""));
}
function expAll() {
  modal(
    {
      format: "eigo-v1",
      units: D.units.map((u) => toJ(u, 1)),
      days: D.days,
    },
    "eigo_all",
  );
}
function modal(o, n) {
  const t = JSON.stringify(o, null, 1),
    m = document.createElement("div");
  m.className = "mod";
  m.innerHTML =
    '<div><h2>JSON</h2><p class="mut">コピーして共有・保存してください。</p><textarea id="jt" readonly></textarea><button class="b" id="cp">📋 コピー</button><button class="b s" id="fs">⬇️ ファイルに保存</button><button class="b g" id="cl">閉じる</button></div>';
  document.body.appendChild(m);
  $("#jt").value = t;
  $("#cp").onclick = async () => {
    try {
      await navigator.clipboard.writeText(t);
    } catch (e) {
      $("#jt").select();
      document.execCommand("copy");
    }
    toast("コピーしました");
  };
  $("#fs").onclick = () => {
    try {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([t], { type: "application/json" }));
      a.download = n + ".json";
      a.click();
    } catch (e) {
      toast("保存できないためコピーを使ってください");
    }
  };
  $("#cl").onclick = () => m.remove();
}
function impUI() {
  const m = document.createElement("div");
  m.className = "mod";
  m.innerHTML =
    '<div><h2>JSONを読み込む</h2><input type="file" id="if" accept=".json,application/json"><p class="mut">またはここに貼り付け：</p><textarea id="it" placeholder="JSONを貼り付け"></textarea><button class="b" id="ok">読み込む</button><button class="b g" id="cl">閉じる</button></div>';
  document.body.appendChild(m);
  $("#if").onchange = (e) => {
    const f = e.target.files[0];
    if (f) f.text().then((t) => ($("#it").value = t));
  };
  $("#ok").onclick = () => {
    if (imp($("#it").value)) m.remove();
  };
  $("#cl").onclick = () => m.remove();
}
