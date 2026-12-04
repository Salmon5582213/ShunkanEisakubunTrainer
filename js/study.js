function start(id, mode) {
  const lv = D.lv;
  let q;
  if (mode == "rev")
    q = shuf(
      D.units.filter((u) => !u.hid).flatMap((u) => u.s.filter((x) => x.w >= 2)),
    );
  else {
    const u = D.units.find((u) => u.id == id);
    u.last = Date.now();
    q =
      mode == "seq"
        ? [...u.s]
        : [
            ...shuf(u.s.filter((x) => !learned(x, lv))),
            ...shuf(u.s.filter((x) => learned(x, lv))),
          ];
  }
  if (!q.length) return toast("対象の英文がありません");
  S = {
    q,
    i: 0,
    lv,
    rev: mode == "rev",
    t0: Date.now(),
    done: 0,
    ok: 0,
    h: null,
    st: 0,
    total: q.length,
  };
  card();
}
function card() {
  stopMic();
  const x = S.q[S.i];
  if (!x) return fin();
  const ws = x.en.split(/\s+/).filter(Boolean);
  if (!S.h) {
    const n = Math.max(1, Math.round((ws.length * S.lv) / 100));
    S.h = new Set(shuf([...ws.keys()]).slice(0, n));
  }
  const sh = S.st >= 1,
    mic = !!(
      window.SpeechRecognition ||
      window.webkitSpeechRecognition ||
      window.MediaRecorder
    );
  let h = `<div class="row" style="align-items:center"><span class="mut">${S.rev ? "復習 " : ""}${S.done}文完了 ／ 残り${S.q.length - S.i}文 ・ ${LN[S.lv]}</span><button class="b g sm" style="margin:0;flex:0 0 auto;width:auto;padding:8px 16px" onclick="fin()">やめる</button></div>
  <div class="bar" style="margin:8px 0"><i style="width:${(S.done / (S.done + S.q.length - S.i)) * 100}%"></i></div>
  <div class="card"><div class="en">${ws.map((w, i) => (S.h.has(i) ? `<span class="w h ${sh ? "r" : ""}">${esc(w)}</span>` : `<span class="w">${esc(w)}</span>`)).join(" ")}</div><div class="ja">${esc(x.ja)}</div>${sh && x.t ? `<div class="mut" style="margin-top:8px">📌 ${esc(x.t)}</div>` : ""}</div>`;
  if (mic && (S.st == 0 || S.used))
    h += `<div class="card">${S.st == 0 ? `<button class="b g" id="mic" onclick="mic()" style="margin:0">🎤 声に出して録音</button>` : '<div class="mut">あなたの回答</div>'}<div id="tr" style="margin-top:8px">${S.tr ? "📝 " + esc(S.tr) : ""}</div><audio id="au" controls ${S.au ? `src="${S.au}"` : "hidden"} style="width:100%;margin-top:8px"></audio></div>`;
  if (S.st == 0) {
    h += `<button class="b" onclick="stopMic();S.st=1;card()">👀 正解を表示</button>`;
  } else if (S.st == 1) {
    h += `<div class="mut" style="text-align:center">自分の答えは合っていましたか？</div><div class="row"><button class="b ok" style="font-size:28px" onclick="judge(1)">⭕</button><button class="b ng" style="font-size:28px" onclick="judge(0)">❌</button></div>`;
  } else if (S.st == 2) {
    h += `<button class="b" onclick="next()">次へ ▶</button>`;
  } else {
    h += `<div class="mut" style="text-align:center">正解です！この文は？</div><div class="row"><button class="b s" onclick="again()">🔁 もう一度復習</button><button class="b ok" onclick="memo()">✅ 覚えた</button></div>`;
  }
  view(h);
}
function pop(ok) {
  const e = document.createElement("div");
  e.className = "pop";
  e.textContent = ok ? "🎉" : "💦";
  document.body.appendChild(e);
  if (navigator.vibrate) navigator.vibrate(ok ? [40] : [80, 50, 80]);
  setTimeout(() => e.remove(), 800);
}
function judge(ok) {
  const x = S.q[S.i];
  pop(ok);
  if (ok) {
    x.c[S.lv] = (x.c[S.lv] || 0) + 1;
    S.ok++;
    if (!S.rev || x.w < 2) {
    }
  } else {
    x.c[S.lv] = 0;
    x.w = (x.w || 0) + 1;
  }
  save();
  S.last = ok;
  if (S.rev && ok) {
    S.st = 3;
  } else {
    S.st = 2;
  }
  if (!S.rev || !ok) S.done++;
  card();
}
function next() {
  const x = S.q[S.i];
  if (S.rev && !S.last) S.q.push(x);
  S.i++;
  S.h = null;
  S.st = 0;
  S.tr = S.au = "";
  S.used = 0;
  S.st = 0;
  card();
}
function again() {
  S.q.push(S.q[S.i]);
  S.i++;
  S.h = null;
  S.st = 0;
  S.tr = S.au = "";
  S.used = 0;
  S.st = 0;
  card();
}
function memo() {
  S.q[S.i].w = 0;
  save();
  S.done++;
  S.i++;
  S.h = null;
  S.st = 0;
  S.tr = S.au = "";
  S.used = 0;
  S.st = 0;
  toast("ミス回数を0にしました");
  card();
}

function stopMic() {
  try {
    rc && rc.stop();
  } catch (e) {}
  try {
    mr && mr.state == "recording" && mr.stop();
  } catch (e) {}
  rc = mr = null;
}
async function mic() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const b = $("#mic");
  if (rc || mr) {
    stopMic();
    b.textContent = "🎤 もう一度録音";
    if (!S.tr)
      $("#tr").textContent = SR
        ? "（文字起こしできませんでした）"
        : "（このブラウザは文字起こしに未対応です。録音のみ残ります）";
    return;
  }
  S.used = 1;
  S.tr = "";
  S.au = "";
  b.textContent = "⏹ 停止";
  $("#au").hidden = true;
  $("#tr").textContent = SR
    ? "聞いています…"
    : "録音中…（このブラウザは文字起こしに未対応です）";
  if (SR) {
    try {
      rc = new SR();
      rc.lang = "en-US";
      rc.continuous = true;
      rc.interimResults = true;
      rc.onresult = (e) => {
        const v = [...e.results].map((r) => r[0].transcript).join(" ");
        if (S) S.tr = v;
        const t = $("#tr");
        if (t) t.textContent = "📝 " + v;
      };
      rc.onerror = () => {};
      rc.onend = () => {
        const t = $("#tr");
        if (t && S && !S.tr) t.textContent = "（文字起こしできませんでした）";
      };
      rc.start();
    } catch (e) {
      rc = null;
    }
  }
  if (window.MediaRecorder && navigator.mediaDevices) {
    try {
      const st = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      const ch = [],
        m = new MediaRecorder(st);
      mr = m;
      m.ondataavailable = (e) => ch.push(e.data);
      m.onstop = () => {
        st.getTracks().forEach((t) => t.stop());
        const u = URL.createObjectURL(new Blob(ch, { type: m.mimeType }));
        if (S) S.au = u;
        const a = $("#au");
        if (a) {
          a.src = u;
          a.hidden = false;
        }
      };
      m.start();
    } catch (e) {
      mr = null;
      if (!rc) {
        toast("マイクを使えませんでした");
        b.textContent = "🎤 声に出して録音";
        $("#tr").textContent = "";
      }
    }
  }
}

function fin() {
  stopMic();
  if (!S) return home();
  const sec = Math.round((Date.now() - S.t0) / 1000),
    m = Math.floor(sec / 60),
    s = sec % 60,
    t = D.days[today()] || { min: 0, cnt: 0 };
  t.min += sec / 60;
  t.cnt += S.done;
  D.days[today()] = t;
  save();
  view(`<h1>🎊 おつかれさま！</h1><div class="card"><div class="mut">今回の学習時間</div><div class="big">${m}分${s}秒</div><div class="mut">完了した文</div><div class="big">${S.done}文</div><div class="mut" style="text-align:center">⭕ ${S.ok}回 ／ ❌ ${S.done - S.ok}回</div></div>
  <div class="card"><p class="mut">進捗はこの端末に自動保存されています。端末の変更やデータ消去に備えて、JSONでも保存しておくと安心です。</p><button class="b" onclick="expAll()">💾 進捗をJSONで保存</button></div><button class="b s" onclick="home()">ホームへ戻る</button>`);
  S = null;
}
