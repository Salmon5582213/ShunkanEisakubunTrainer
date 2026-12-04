function home() {
  stopMic();
  S = null;
  const lv = D.lv,
    srt = D.sort || "reg",
    vis = D.units.filter((u) => !u.hid),
    hid = D.units.filter((u) => u.hid);
  const rv = vis.reduce((a, u) => a + u.s.filter((x) => x.w >= 2).length, 0),
    td = D.days[today()] || { min: 0, cnt: 0 };
  let h =
    "<h1>🗣️ 瞬間英作文</h1>" +
    (D.helped
      ? ""
      : '<div class="card"><b>はじめての方へ</b><div class="mut">先に使い方を見ておくと、スムーズに始められます。</div><button class="b" onclick="help()">📖 使い方を見る</button></div>');
  if (!D.units.length) {
    h +=
      '<div class="card"><h2>はじめましょう</h2><p class="mut">学習する英文のデータがありません。JSONを読み込むか、英文を作成してください。</p><button class="b" onclick="impUI()">📂 JSONを読み込む</button><button class="b s" onclick="create()">✏️ 英文を作成する</button></div>';
    return view(h);
  }
  const rem = (u) => u.s.filter((x) => !learned(x, lv)).length;
  const key = {
    reg: () => 0,
    name: (a, b) => a.name.localeCompare(b.name, "ja"),
    rem: (a, b) => rem(b) - rem(a),
    recent: (a, b) => (b.last || 0) - (a.last || 0),
  };
  const SN = {
    reg: "登録順",
    name: "名前順",
    rem: "未習得順",
    recent: "最近学習",
  };
  h += `<div class="card"><div class="mut">今日の学習：${td.cnt}文 / ${Math.round(td.min * 10) / 10}分</div><div class="mut" style="margin-top:8px">隠す単語の割合（難易度）</div><div class="row seg" style="margin-top:4px">${LV.map((l) => `<button class="${l == lv ? "on" : ""}" onclick="D.lv=${l};save();home()">${LN[l]}<br>${l}%</button>`).join("")}</div>
  <div class="mut" style="margin-top:10px">単元の並び順</div><div class="row seg" style="margin-top:4px">${Object.keys(
    SN,
  )
    .map(
      (k) =>
        `<button class="${k == srt ? "on" : ""}" onclick="D.sort='${k}';save();home()">${SN[k]}</button>`,
    )
    .join("")}</div></div>`;
  h += `<div class="card"><h2>🔁 復習（ミス2回以上）</h2><div class="mut">対象：<b>${rv}</b> 文</div><button class="b ng" ${rv ? "" : "disabled"} onclick="start(null,'rev')">復習する</button></div>`;
  const gs = [];
  vis.forEach((u) => {
    const g = u.group || "その他";
    if (!gs.includes(g)) gs.push(g);
  });
  gs.forEach((g) => {
    const l = vis.filter((u) => (u.group || "その他") == g).sort(key[srt]);
    const n = l.reduce((a, u) => a + u.s.length, 0),
      m = l.reduce((a, u) => a + u.s.filter((x) => learned(x, lv)).length, 0);
    h += `<details class="card" data-g="${esc(g)}" ${D.og && D.og[g] ? "open" : ""} ontoggle="tg(this)"><summary><b>📂 ${esc(g)}</b>　<span class="mut">${l.length}単元・習得 ${m}/${n}文</span></summary>${l.map((u) => cardH(u, lv)).join("")}</details>`;
  });
  if (hid.length)
    h += `<details class="card"><summary>非表示の単元（${hid.length}）</summary>${hid.map((u) => `<div class="row" style="align-items:center;margin-top:8px"><span>${esc(u.name)}</span><button class="b g sm" style="margin:0" onclick="hide('${u.id}',0)">再表示</button></div>`).join("")}</details>`;
  h += `<div class="card"><button class="b s" onclick="help()">📖 使い方・ルール</button><button class="b s" onclick="create()">✏️ 英文を作成する</button><button class="b s" onclick="impUI()">📂 JSONを読み込む</button><button class="b s" onclick="expAll()">💾 全データを保存（進捗つき）</button></div>
  <details class="card"><summary>🧹 リセット（久しぶりの学習・難易度を変えたいとき）</summary>
  <p class="mut">単元の追加や削除はありません。記録だけを戻します。</p>
  <button class="b g" onclick="resetW()">ミスの記録を消す（全単元・ミス回数を0に）</button>
  <button class="b g" onclick="resetC(1)">${LN[lv]}の習得をやり直す（未学習に戻す）</button>
  <button class="b g" onclick="resetC(0)">全難易度の習得をやり直す</button></details>`;
  view(h);
}
function cardH(u, lv) {
  const m = u.s.filter((x) => learned(x, lv)).length;
  return `<details style="border-top:1px solid var(--bd);margin-top:10px;padding-top:10px"><summary>📘 ${esc(u.name)}<div class="mut">${u.s.length}文 ／ 習得 ${m}文</div><div class="bar" style="margin:4px 0"><i style="width:${u.s.length ? (m / u.s.length) * 100 : 0}%"></i></div></summary>
  <div class="row"><button class="b" onclick="start('${u.id}','seq')">順番に学習</button><button class="b" onclick="start('${u.id}','rnd')">ランダム学習</button></div>
  <div class="row" style="margin-top:6px"><button class="b g sm" onclick="exp('${u.id}',0)">共有</button><button class="b g sm" onclick="create('${u.id}')">編集</button><button class="b g sm" onclick="hide('${u.id}',1)">非表示</button><button class="b g sm" onclick="del('${u.id}')">削除</button></div></details>`;
}
function tg(e) {
  D.og = D.og || {};
  D.og[e.dataset.g] = e.open;
  save();
}
function resetW() {
  if (confirm("全単元のミス回数を0にします。よろしいですか？")) {
    D.units.forEach((u) => u.s.forEach((x) => (x.w = 0)));
    save();
    home();
    toast("ミス回数を0にしました");
  }
}
function resetC(one) {
  if (
    confirm(
      (one ? LN[D.lv] + "の" : "全難易度の") +
        "習得状況を未学習に戻します。よろしいですか？",
    )
  ) {
    D.units.forEach((u) =>
      u.s.forEach((x) => {
        if (one) x.c[D.lv] = 0;
        else x.c = {};
      }),
    );
    save();
    home();
    toast("未学習に戻しました");
  }
}
function hide(id, f) {
  D.units.find((u) => u.id == id).hid = f;
  save();
  home();
}
function del(id) {
  const u = D.units.find((u) => u.id == id);
  if (confirm("「" + u.name + "」を削除します。元に戻せません。")) {
    D.units = D.units.filter((x) => x.id != id);
    save();
    home();
  }
}
