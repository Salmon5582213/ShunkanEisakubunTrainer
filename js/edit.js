function help() {
  D.helped = 1;
  save();
  const sec = (t, b, o) =>
    `<details class="card" ${o ? "open" : ""}><summary><b>${t}</b></summary><div style="margin-top:8px;font-size:15px">${b}</div></details>`;
  const ol = (a) =>
    `<ol style="padding-left:20px;margin:0">${a.map((x) => `<li>${x}</li>`).join("")}</ol>`;
  const ul = (a) =>
    `<ul style="padding-left:20px;margin:0">${a.map((x) => `<li>${x}</li>`).join("")}</ul>`;
  view(
    "<h1>📖 使い方・ルール</h1>" +
      sec(
        "🚀 学習の流れ",
        ol([
          "ホームで難易度（隠す割合）を選びます。",
          "学年を開き、単元を開いて「順番に学習」か「ランダム学習」を押します。",
          "日本語訳を見ながら、灰色に隠れた単語を、頭の中や手元のメモで英作文します（入力は不要です）。",
          "思い浮かんだら「正解を表示」を押します。",
          "自分の答えが合っていれば⭕、違っていれば❌を押します。判定は自分で行います。",
          "正解の英文を確認したら「次へ」を押します。やめるときは「やめる」を押すと、学習時間と完了した文の数が表示されます。",
        ]),
        1,
      ) +
      sec(
        "🎚️ 難易度",
        ul([
          "やさしい＝40%、ふつう＝70%、むずかしい＝100%の単語を隠します。",
          "隠す単語は、出題のたびにランダムで変わります。",
          "習得状況は難易度ごとに別々に記録されます。",
        ]),
      ) +
      sec(
        "✅ 習得とミスのルール",
        ul([
          "⭕を押すと、連続正解数が1増えます。同じ難易度で2回連続で⭕になると「習得済み」です。",
          "❌を押すと、連続正解数が0に戻り、ミス回数が1増えます。",
          "ミス回数は、難易度に関係なく文ごとに1つ記録されます。",
          "ランダム学習は、未習得の文を先に出します。順番に学習は、登録順に出します。",
        ]),
      ) +
      sec(
        "🔁 復習",
        ul([
          "ミスが2回以上の文が対象です。ホームに対象の数が表示されます。",
          "復習で⭕を押すと、「もう一度復習」か「覚えた」を選べます。",
          "「覚えた」を選ぶと、その文のミス回数が0になります。",
          "復習で❌を押した文は、あとでもう一度出題されます。",
        ]),
      ) +
      sec(
        "📂 学年と単元",
        ul([
          "単元は、学年などのグループごとにまとまっています。グループの名前を押すと開閉できます。",
          "単元の並び順は「登録順・名前順・未習得順・最近学習」から選べます。",
          "単元を押すと、学習・共有・編集・非表示・削除のボタンが出ます。",
          "非表示にした単元は、ホーム下部から再表示できます。削除は元に戻せません。",
        ]),
      ) +
      sec(
        "✏️ 英文を作る・編集する",
        ul([
          "「英文を作成する」から、自分の英文を追加できます。単元名は必須です。",
          "1行に1文、「英文 | 日本語訳」の形で入力します。",
          "編集は、単元の「編集」ボタンから行います。",
          "英文を書き換えると、その文の記録はリセットされます。日本語訳だけの修正なら、記録は残ります。",
        ]),
      ) +
      sec(
        "📤 共有・保存・引き継ぎ",
        ul([
          "「共有」は、英文と日本語訳だけのJSONです。ほかの人に渡すときに使います。",
          "「全データを保存」は、進捗つきのJSONです。バックアップや機種変更に使います。",
          "読み込みは、ファイルを選ぶか、JSONを貼り付けて行います。",
          "同じ名前の単元を読み込むと、新しい英文だけが追加されます。進捗つきのJSONなら、進捗も反映されます。",
        ]),
      ) +
      sec(
        "🎤 録音と書き起こし",
        ul([
          "「声に出して録音」を押すと録音と書き起こしが始まり、もう一度押すと止まります。",
          "これは正解と見比べるための参考です。正誤は自動では判定しません。",
          "次の英文に進むまで、正解を表示したあとも残ります。",
          "ブラウザによっては、書き起こしができない場合があります。マイクの許可が必要です。",
        ]),
      ) +
      sec(
        "💾 データの保存について",
        ul([
          "学習の記録は、この端末のブラウザに自動で保存されます。",
          "ブラウザのデータを消したときや、別の端末では引き継がれません。",
          "ときどき「全データを保存」でバックアップを取っておくと安心です。",
        ]),
      ) +
      sec(
        "🧹 リセット",
        ul([
          "ホーム下部の「リセット」から、ミスの記録を消したり、習得をやり直したりできます。",
          "久しぶりに学習するときや、難易度を変えて挑戦し直したいときに使います。",
        ]),
      ) +
      '<button class="b" onclick="home()">ホームへ戻る</button>',
  );
}
function parse(t) {
  const ok = [];
  let ng = 0;
  t.split(/\n/).forEach((l) => {
    if (!l.trim()) return;
    const p = l.split(/\s*[|｜\t]\s*/);
    if (p.length >= 2 && p[0].trim() && p[1].trim())
      ok.push({ en: p[0].trim(), ja: p.slice(1).join(" ").trim() });
    else ng++;
  });
  return { ok, ng };
}
function create(id) {
  const u = id ? D.units.find((x) => x.id == id) : null;
  const gl = [...new Set(D.units.map((x) => x.group).filter(Boolean))];
  view(`<h1>${u ? "✏️ 単元を編集" : "✏️ 英文を作成"}</h1><div class="card"><div class="mut">単元名（本・サイト名など／必須）</div><input id="un" placeholder="例：中学英語1000文">
  <div class="mut" style="margin-top:12px">学年・カテゴリ（任意。例：中1）</div><input id="ug" list="gl" placeholder="未入力なら「その他」"><datalist id="gl">${gl.map((g) => `<option value="${esc(g)}">`).join("")}</datalist>
  <div class="mut" style="margin-top:12px">1行に「英文 | 日本語訳」の形式で入力${u ? "（行の追加・修正・削除ができます）" : ""}</div><textarea id="ut" placeholder="I went to the park yesterday. | 私は昨日公園に行きました。&#10;She likes reading books. | 彼女は本を読むのが好きです。"></textarea>
  <div class="mut" id="cn" style="margin-top:6px"></div>${u ? '<div class="mut" style="margin-top:6px">※英文を書き換えると、その文のミス回数・習得状況・単元名タグはリセットされます。日本語訳だけの修正なら保持されます。</div>' : ""}
  <button class="b" onclick="addU(${u ? `'${u.id}'` : ""})">${u ? "変更を保存" : "追加して保存"}</button></div><button class="b s" onclick="home()">もどる</button>`);
  $("#ut").oninput = () => {
    const r = parse($("#ut").value);
    $("#cn").textContent =
      r.ok.length + "文を認識" + (r.ng ? `（形式エラー ${r.ng}行）` : "");
  };
  if (u) {
    $("#un").value = u.name;
    $("#ug").value = u.group || "";
    $("#ut").value = u.s.map((x) => x.en + " | " + x.ja).join("\n");
    $("#ut").oninput();
  }
}
function addU(id) {
  const name = $("#un").value.trim(),
    group = $("#ug").value.trim(),
    r = parse($("#ut").value);
  if (!name) return toast("単元名を入力してください");
  if (!r.ok.length) return toast("英文が1つもありません");
  if (r.ng && !confirm(r.ng + "行は形式エラーのため無視されます。続けますか？"))
    return;
  if (id) {
    const u = D.units.find((x) => x.id == id);
    if (D.units.some((x) => x.id != id && x.name == name))
      return toast("同じ名前の単元があります");
    const old = u.s;
    u.name = name;
    u.group = group;
    u.s = r.ok.map((n) => {
      const o = old.find((x) => x.en == n.en);
      return o
        ? { en: n.en, ja: n.ja, t: o.t || "", w: o.w, c: o.c }
        : { en: n.en, ja: n.ja, t: "", w: 0, c: {} };
    });
    save();
    home();
    toast("変更を保存しました");
  } else {
    imp(
      JSON.stringify({
        format: "eigo-v1",
        unit: name,
        group,
        sentences: r.ok,
      }),
    );
  }
}
