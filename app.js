/* Wykład na żywo. Ekran studenta (adres z ?k=KOD) i panel prowadzącej (#panel). */
(function () {
  "use strict";
  var $app = document.getElementById("app");
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var LET = "ABCDEFGHIJKL";
  var DEMO = !window.FIREBASE_CONFIG;
  var IS_PANEL = location.hash === "#panel";
  window.addEventListener("hashchange", function () { location.reload(); });
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- program wykładu ---------- */
  function itemsOf(lec) {
    var out = [];
    lec.blocks.forEach(function (b) {
      if (b.mode === "razem") out.push({ type: "group", block: b, key: b.id });
      else {
        out.push({ type: "intro", block: b, key: "i_" + b.id });
        b.questions.forEach(function (q) { out.push({ type: "q", block: b, q: q, key: q.id }); });
      }
    });
    return out;
  }
  function allQuestions(lec) { var o = []; lec.blocks.forEach(function (b) { b.questions.forEach(function (q) { o.push(q); }); }); return o; }
  function isRight(q, choice) {
    if (!q.correct || !q.correct.length || !choice) return null;
    var a = choice.slice().sort().join(","), b = q.correct.slice().sort().join(",");
    return a === b;
  }

  /* ---------- zaplecze demo: jedna przeglądarka, wiele kart ---------- */
  function DemoBackend() {
    var subs = {};
    var uid = sessionStorage.getItem("nz:uid");
    if (!uid) { uid = "u" + Math.random().toString(36).slice(2, 10); sessionStorage.setItem("nz:uid", uid); }
    function put(k, v) { store.set(k, v); (subs[k] || []).forEach(function (f) { f(v); }); }
    window.addEventListener("storage", function (e) { if (subs[e.key]) { var v = store.get(e.key); subs[e.key].forEach(function (f) { f(v); }); } });
    function sub(k, cb) { (subs[k] = subs[k] || []).push(cb); setTimeout(function () { cb(store.get(k)); }, 0); return function () { subs[k] = subs[k].filter(function (f) { return f !== cb; }); }; }
    return {
      demo: true,
      init: function () { return Promise.resolve({ uid: uid }); },
      hostUser: function () { return { email: "tryb demo" }; },
      hostSignIn: function () { return Promise.resolve({ email: "tryb demo" }); },
      hostSignOut: function () { return Promise.resolve(); },
      createSession: function (code, data) { put("nz:s:" + code, data); return Promise.resolve(); },
      getSession: function (code) { return Promise.resolve(store.get("nz:s:" + code)); },
      watchSession: function (code, cb) { return sub("nz:s:" + code, cb); },
      updateSession: function (code, patch) {
        var s = store.get("nz:s:" + code) || {};
        Object.keys(patch).forEach(function (k) {
          if (k.indexOf(".") > 0) { var p = k.split("."); s[p[0]] = s[p[0]] || {}; s[p[0]][p[1]] = patch[k]; } else s[k] = patch[k];
        });
        put("nz:s:" + code, s); return Promise.resolve();
      },
      join: function (code, nick) { var p = store.get("nz:p:" + code) || {}; p[uid] = { nick: nick, at: Date.now() }; put("nz:p:" + code, p); return Promise.resolve(); },
      watchPlayers: function (code, cb) { return sub("nz:p:" + code, function (v) { cb(v || {}); }); },
      answer: function (code, a) {
        var s = store.get("nz:s:" + code);
        if (!s || (s.open !== a.qid && s.open !== a.blk)) return Promise.reject(new Error("closed"));
        var all = store.get("nz:a:" + code) || {};
        all[a.qid + "_" + uid] = { qid: a.qid, blk: a.blk, choice: a.choice, uid: uid, at: Date.now() };
        put("nz:a:" + code, all); return Promise.resolve();
      },
      watchAnswers: function (code, field, val, cb) { return sub("nz:a:" + code, function (v) { cb(Object.values(v || {}).filter(function (x) { return x[field] === val; })); }); },
      mine: function (code) { var all = store.get("nz:a:" + code) || {}, o = {}; Object.values(all).forEach(function (x) { if (x.uid === uid) o[x.qid] = x.choice; }); return Promise.resolve(o); },
      uid: function () { return uid; }
    };
  }

  /* ---------- zaplecze Firebase ---------- */
  function FirebaseBackend(cfg) {
    var base = "https://www.gstatic.com/firebasejs/10.12.2/";
    return Promise.all([import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js")]).then(function (m) {
      var A = m[0], Au = m[1], F = m[2];
      var app = A.initializeApp(cfg), auth = Au.getAuth(app), db = F.getFirestore(app);
      var sref = function (c) { return F.doc(db, "sessions", c); };
      return new Promise(function (res) { var u = Au.onAuthStateChanged(auth, function () { u(); res(); }); }).then(function () {
        return {
          demo: false,
          init: function () {
            var go = auth.currentUser ? Promise.resolve() : Au.signInAnonymously(auth);
            return go.then(function () { return { uid: auth.currentUser.uid }; });
          },
          hostUser: function () { var u = auth.currentUser; return u && !u.isAnonymous ? { email: u.email } : null; },
          hostSignIn: function () { return Au.signInWithPopup(auth, new Au.GoogleAuthProvider()).then(function (r) { return { email: r.user.email }; }); },
          hostSignOut: function () { return Au.signOut(auth); },
          createSession: function (code, data) { data.createdAt = F.serverTimestamp(); return F.setDoc(sref(code), data); },
          getSession: function (code) { return F.getDoc(sref(code)).then(function (s) { return s.exists() ? s.data() : null; }); },
          watchSession: function (code, cb) { return F.onSnapshot(sref(code), function (s) { cb(s.exists() ? s.data() : null); }, function (e) { console.error(e); cb(null); }); },
          updateSession: function (code, patch) { return F.updateDoc(sref(code), patch); },
          join: function (code, nick) { return F.setDoc(F.doc(db, "sessions", code, "players", auth.currentUser.uid), { nick: nick, at: F.serverTimestamp() }); },
          watchPlayers: function (code, cb) { return F.onSnapshot(F.collection(db, "sessions", code, "players"), function (qs) { var o = {}; qs.forEach(function (d) { o[d.id] = d.data(); }); cb(o); }, function (e) { console.error(e); }); },
          answer: function (code, a) {
            var uid = auth.currentUser.uid;
            return F.setDoc(F.doc(db, "sessions", code, "answers", a.qid + "_" + uid), { qid: a.qid, blk: a.blk, choice: a.choice, uid: uid, at: F.serverTimestamp() });
          },
          watchAnswers: function (code, field, val, cb) {
            return F.onSnapshot(F.query(F.collection(db, "sessions", code, "answers"), F.where(field, "==", val)), function (qs) { var o = []; qs.forEach(function (d) { o.push(d.data()); }); cb(o); }, function (e) { console.error(e); });
          },
          mine: function (code) {
            var uid = auth.currentUser.uid;
            return F.getDocs(F.query(F.collection(db, "sessions", code, "answers"), F.where("uid", "==", uid))).then(function (qs) { var o = {}; qs.forEach(function (d) { var x = d.data(); o[x.qid] = x.choice; }); return o; });
          },
          uid: function () { return auth.currentUser && auth.currentUser.uid; }
        };
      });
    });
  }

  /* ---------- wspólne kawałki widoku ---------- */
  function barsHtml(q, counts, n, myChoice, showCorrect) {
    var rows = q.options.map(function (o, i) {
      var c = counts && counts[i] ? counts[i] : 0, pct = n ? Math.round(100 * c / n) : 0;
      var cls = "bar" + (showCorrect && q.correct && q.correct.indexOf(i) >= 0 ? " ok" : "") + (myChoice && myChoice.indexOf(i) >= 0 ? " me" : "");
      return '<div class="' + cls + '"><span class="lab">' + (q.options.length > 2 ? LET[i] + ". " : "") + esc(o) + '</span><span class="val">' + pct + " % · " + c + '</span><span class="track"><i style="width:' + pct + '%"></i></span></div>';
    }).join("");
    return '<div class="bars">' + rows + "</div>";
  }
  function countAnswers(q, list) {
    var counts = q.options.map(function () { return 0; }), n = 0;
    list.forEach(function (a) { if (a.qid !== q.id) return; n++; (a.choice || []).forEach(function (i) { if (i >= 0 && i < counts.length) counts[i]++; }); });
    return { c: counts, n: n };
  }
  function demoBadge() { return DEMO ? '<div class="demo">tryb demo</div>' : ""; }
  function sessionUrl(code) { return location.origin + location.pathname + "?k=" + code; }
  function fail(msg) { $app.innerHTML = '<div class="setup">' + demoBadge() + '<p class="eyebrow">Błąd</p><h1>Coś poszło nie tak</h1><p>' + esc(msg) + "</p></div>"; }

  /* ==========================================================
     EKRAN STUDENTA
     ========================================================== */
  function Student(be) {
    var code = (new URLSearchParams(location.search).get("k") || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    var S = { sess: null, lec: null, items: [], nick: null, my: {}, tab: "live", draft: {}, msg: "", loaded: false };
    var myKey = function () { return "nz:my:" + code + ":" + be.uid(); };

    function hero(img, eyebrow, title, tall) {
      return '<header class="hero' + (tall ? " tall" : "") + '">' + (img ? '<img src="' + esc(img) + '" alt="">' : "") +
        '<p class="eyebrow">' + esc(eyebrow) + "</p><h1>" + esc(title) + "</h1></header>";
    }
    function tabbar() {
      if (!S.nick) return "";
      return '<nav class="tabbar"><button data-tab="live" class="' + (S.tab === "live" ? "on" : "") + '">Na żywo</button><button data-tab="hist" class="' + (S.tab === "hist" ? "on" : "") + '">Moje odpowiedzi</button></nav>';
    }

    function askCode() {
      $app.innerHTML = '<div class="st">' + demoBadge() + hero("cover.jpg", "Wykład na żywo", "Wpisz kod z ekranu", true) +
        '<div class="body"><div class="field"><label for="kod">Kod sesji</label><input id="kod" maxlength="6" autocomplete="off" autocapitalize="characters"></div>' +
        '<button class="btn" id="go">Dalej</button><p class="muted small">Kod jest na ekranie obok kodu QR.</p></div></div>';
      document.getElementById("go").onclick = function () { var v = document.getElementById("kod").value.trim().toUpperCase(); if (v) location.search = "?k=" + encodeURIComponent(v); };
    }

    function joinView() {
      var lec = S.lec;
      $app.innerHTML = '<div class="st">' + demoBadge() + hero(lec ? lec.image : "cover.jpg", lec ? lec.subtitle : "Wykład", lec ? lec.title : "Wykład na żywo", true) +
        '<div class="body"><h2>Dołącz do sesji ' + esc(code) + "</h2>" +
        '<div class="field"><label for="nick">Twój nick</label><input id="nick" maxlength="20" autocomplete="off" placeholder="np. Sowa42"></div>' +
        '<div class="note yel">Nie wpisuj imienia i nazwiska. Nick widzi tylko prowadząca, a na ekranie pokazujemy wyłącznie zbiorcze wyniki.</div>' +
        '<button class="btn" id="join">Dołącz</button><p class="muted small" id="err">' + esc(S.msg) + "</p></div></div>";
      var inp = document.getElementById("nick");
      inp.focus();
      var go = function () {
        var n = inp.value.trim().replace(/\s+/g, " ");
        if (n.length < 2) { document.getElementById("err").textContent = "Nick musi mieć co najmniej 2 znaki."; return; }
        document.getElementById("join").disabled = true;
        be.join(code, n).then(function () { S.nick = n; store.set("nz:nick:" + code + ":" + be.uid(), n); render(); })
          .catch(function (e) { console.error(e); document.getElementById("join").disabled = false; document.getElementById("err").textContent = "Nie udało się dołączyć. Sprawdź internet i spróbuj jeszcze raz."; });
      };
      document.getElementById("join").onclick = go;
      inp.onkeydown = function (e) { if (e.key === "Enter") go(); };
    }

    function optionBtns(q, enabled) {
      var mine = S.my[q.id] || [], draft = S.draft[q.id];
      var sel = q.multi && draft ? draft : mine;
      var pair = q.options.length === 2;
      var html = q.options.map(function (o, i) {
        var on = sel.indexOf(i) >= 0;
        return '<button class="opt' + (on ? " sel" : "") + '" data-q="' + esc(q.id) + '" data-i="' + i + '"' + (enabled ? "" : " disabled") + ">" +
          (pair ? "" : '<span class="k">' + LET[i] + "</span>") + "<span>" + esc(o) + "</span></button>";
      }).join("");
      html = pair ? '<div class="pair">' + html + "</div>" : html;
      if (q.multi && enabled) html += '<button class="btn" data-send="' + esc(q.id) + '" style="margin-top:12px">' + (mine.length ? "Zapisz zmianę" : "Wyślij") + "</button>";
      return html;
    }
    function resultBlock(q) {
      var r = S.sess.res && S.sess.res[q.id], mine = S.my[q.id];
      var v = isRight(q, mine);
      var verdict = !mine ? '<p class="verdict muted">Nie odpowiedziałeś na to pytanie.</p>' :
        v === null ? "" : '<p class="verdict ' + (v ? "ok" : "bad") + '">' + (v ? "Dobra odpowiedź" : "Tym razem nie") + "</p>";
      return verdict + (r ? barsHtml(q, r.c, r.n, mine, true) : '<p class="muted">Wyniki pojawią się za chwilę.</p>') +
        (q.explain ? '<div class="note">' + esc(q.explain) + "</div>" : "");
    }

    function live() {
      var s = S.sess;
      if (!s) return hero("cover.jpg", "Sesja " + code, "Czekamy na start", true) + '<div class="body"><p>Sesja jeszcze się nie zaczęła albo kod jest błędny. Strona odświeży się sama.</p></div>';
      var it = S.items[s.cur];
      if (s.phase === "end") return endView();
      if (!it || s.phase === "lobby") return hero(S.lec.image, S.lec.subtitle, S.lec.title, true) +
        '<div class="body"><h2>Jesteś w sesji jako ' + esc(S.nick) + "</h2><p>Prowadząca za chwilę otworzy pierwszą bramkę. Zostaw tę stronę otwartą.</p></div>";
      var b = it.block;
      if (it.type === "intro") return hero(b.image, "Kolejna bramka", b.title, true) + '<div class="body"><p class="lead">' + esc(b.lead || "") + '</p><p class="muted">Pytanie za chwilę.</p></div>';
      if (it.type === "group") {
        var qs = b.questions, done = qs.filter(function (q) { return S.my[q.id]; }).length;
        var top = hero(b.image, S.lec.title, b.title, false);
        if (s.phase === "ready") return top + '<div class="body"><p>' + esc(b.lead || "") + '</p><p class="muted">Ankieta za chwilę się otworzy.</p></div>';
        if (s.phase === "open") return top + '<div class="body"><p>' + esc(b.lead || "") + '</p><p class="small"><b>' + done + " z " + qs.length + '</b> odpowiedzi</p><div class="progress"><i style="width:' + Math.round(100 * done / qs.length) + '%"></i></div>' +
          qs.map(function (q, i) { return '<div class="q"><p class="num">' + (i + 1) + '</p><p class="txt">' + esc(q.text) + "</p>" + optionBtns(q, true) + "</div>"; }).join("") +
          '<p class="muted small">Odpowiedzi zapisują się od razu. Możesz je zmieniać, dopóki ankieta jest otwarta.</p></div>';
        if (s.phase === "closed") return top + '<div class="body"><h2>Ankieta zamknięta</h2><p>Zapisane odpowiedzi: <b>' + done + " z " + qs.length + "</b>. Wyniki pojawią się w trakcie wykładu, także w zakładce „Moje odpowiedzi”.</p></div>";
        return top + '<div class="body">' + qs.map(function (q, i) { return '<div class="q"><p class="num">' + (i + 1) + '</p><p class="txt">' + esc(q.text) + "</p>" + resultBlock(q) + "</div>"; }).join("") + "</div>";
      }
      var q = it.q, head = hero(b.image, b.title, q.sub || b.title, false);
      var qtext = '<p class="txt" style="font-weight:700;font-size:20px">' + esc(q.text) + "</p>" + (q.image ? '<img class="qimg" src="' + esc(q.image) + '" alt="Ilustracja do pytania">' : "");
      if (s.phase === "ready") return head + '<div class="body">' + qtext + '<p class="muted">Głosowanie za chwilę się otworzy.</p></div>';
      if (s.phase === "open") return head + '<div class="body">' + qtext + (q.multi ? '<p class="small muted">Możesz zaznaczyć kilka odpowiedzi.</p>' : "") + optionBtns(q, true) +
        (S.my[q.id] ? '<p class="small" style="color:var(--green);font-weight:700">Zapisano. Możesz zmienić odpowiedź, dopóki głosowanie trwa.</p>' : "") + (S.msg ? '<div class="note mag">' + esc(S.msg) + "</div>" : "") + "</div>";
      if (s.phase === "closed") return head + '<div class="body">' + qtext + optionBtns(q, false) + '<p class="muted">Głosowanie zamknięte. Czekaj na wyniki.</p></div>';
      return head + '<div class="body">' + qtext + resultBlock(q) + "</div>";
    }

    function history() {
      var s = S.sess || {}, res = s.res || {};
      var list = allQuestions(S.lec).filter(function (q) { return S.my[q.id] || res[q.id]; });
      if (!list.length) return hero(S.lec.image, "Moje odpowiedzi", S.nick || "", false) + '<div class="body"><p>Tu zobaczysz swoje odpowiedzi i porównasz je z wynikami sali, kiedy prowadząca pokaże wyniki.</p></div>';
      return hero(S.lec.image, "Moje odpowiedzi", S.nick || "", false) + '<div class="body hist">' + list.map(function (q) {
        var mine = S.my[q.id], r = res[q.id];
        var mineTxt = mine && mine.length ? mine.map(function (i) { return q.options[i]; }).join(", ") : "brak odpowiedzi";
        var v = r ? isRight(q, mine) : null;
        var tag = r && mine ? (v === null ? "" : '<span class="tag' + (v ? "" : " bad") + '">' + (v ? "dobrze" : "źle") + "</span>") : "";
        var same = r && mine && mine.length === 1 && r.n ? Math.round(100 * (r.c[mine[0]] || 0) / r.n) : null;
        return '<div class="q">' + (q.sub ? '<p class="sub">' + esc(q.sub) + "</p>" : "") + '<p class="txt">' + esc(q.text) + "</p>" +
          '<p class="small">Twoja odpowiedź: <b>' + esc(mineTxt) + "</b>" + tag + "</p>" +
          (same !== null ? '<p class="small muted">Tak samo odpowiedziało ' + same + " % sali.</p>" : "") +
          (r ? barsHtml(q, r.c, r.n, mine, true) : '<p class="small muted">Wyniki sali jeszcze nie są pokazane.</p>') + "</div>";
      }).join("") + "</div>";
    }

    function endView() {
      var qs = allQuestions(S.lec), res = S.sess.res || {}, ok = 0, tot = 0;
      qs.forEach(function (q) { if (!res[q.id]) return; var v = isRight(q, S.my[q.id]); if (v !== null) { tot++; if (v) ok++; } });
      return hero(S.lec.image, "Koniec", "Dziękuję za udział", true) + '<div class="body"><p class="lead">Dobrych odpowiedzi: <b>' + ok + " z " + tot + "</b>.</p><p>Wszystkie pytania i wyniki sali są w zakładce „Moje odpowiedzi”.</p></div>";
    }

    function render() {
      if (!S.loaded) return;
      if (!S.nick) return joinView();
      var y = window.scrollY, html = S.tab === "hist" ? history() : live();
      $app.innerHTML = '<div class="st">' + demoBadge() + html + "</div>" + tabbar();
      if (S.tab === "live" && S.sess && S.items[S.sess.cur] && S.items[S.sess.cur].type === "group" && S.sess.phase === "open") window.scrollTo(0, y);
      bind();
    }

    function submit(q, choice) {
      var it = S.items[S.sess.cur];
      var prev = S.my[q.id];
      S.my[q.id] = choice; S.msg = ""; store.set(myKey(), S.my); render();
      be.answer(code, { qid: q.id, blk: it.block.id, choice: choice }).catch(function (e) {
        console.error(e);
        if (prev) S.my[q.id] = prev; else delete S.my[q.id];
        store.set(myKey(), S.my);
        S.msg = "Nie zapisano odpowiedzi. Głosowanie mogło się już zamknąć.";
        render();
      });
    }

    function bind() {
      $app.querySelectorAll("[data-tab]").forEach(function (b) { b.onclick = function () { S.tab = b.getAttribute("data-tab"); window.scrollTo(0, 0); render(); }; });
      $app.querySelectorAll(".opt[data-q]").forEach(function (b) {
        b.onclick = function () {
          var qid = b.getAttribute("data-q"), i = +b.getAttribute("data-i");
          var q = allQuestions(S.lec).filter(function (x) { return x.id === qid; })[0];
          if (!q) return;
          if (q.multi) {
            var d = (S.draft[qid] || (S.my[qid] || []).slice());
            var k = d.indexOf(i); if (k >= 0) d.splice(k, 1); else d.push(i);
            S.draft[qid] = d; render();
          } else submit(q, [i]);
        };
      });
      $app.querySelectorAll("[data-send]").forEach(function (b) {
        b.onclick = function () {
          var qid = b.getAttribute("data-send"), q = allQuestions(S.lec).filter(function (x) { return x.id === qid; })[0];
          var d = S.draft[qid] || S.my[qid] || [];
          if (!d.length) { S.msg = "Zaznacz co najmniej jedną odpowiedź."; render(); return; }
          delete S.draft[qid]; submit(q, d.slice().sort());
        };
      });
    }

    if (!code) return askCode();
    be.init().then(function () {
      S.nick = store.get("nz:nick:" + code + ":" + be.uid());
      S.my = store.get(myKey()) || {};
      be.mine(code).then(function (m) { Object.keys(m).forEach(function (k) { S.my[k] = m[k]; }); store.set(myKey(), S.my); render(); }).catch(function () {});
      be.watchSession(code, function (s) {
        S.sess = s;
        if (s && (!S.lec || S.lec !== window.WYKLADY[s.lecture])) { S.lec = window.WYKLADY[s.lecture]; S.items = S.lec ? itemsOf(S.lec) : []; }
        if (s && !S.lec) return fail("Nie znam wykładu „" + s.lecture + "”. Sprawdź plik wyklady.js.");
        if (!S.lec) S.lec = { title: "Wykład na żywo", subtitle: "Sesja " + code, image: "cover.jpg", blocks: [] };
        S.loaded = true; S.msg = ""; render();
      });
    }).catch(function (e) { console.error(e); fail("Nie udało się połączyć z bazą. Odśwież stronę."); });
  }

  /* ==========================================================
     PANEL PROWADZĄCEJ
     ========================================================== */
  function Panel(be) {
    var P = { code: null, sess: null, lec: null, items: [], players: {}, answers: [], live: false, showNicks: false, qr: false, unA: null, unS: null, unP: null, aKey: null };

    function login() {
      $app.innerHTML = '<div class="setup">' + demoBadge() + '<p class="eyebrow">Panel prowadzącej</p><h1>Zaloguj się kontem Google</h1>' +
        '<p>Panel otwiera się tylko dla adresu wpisanego w regułach bazy.</p><button class="btn" id="g">Zaloguj przez Google</button><p class="muted small" id="err"></p></div>';
      document.getElementById("g").onclick = function () {
        be.hostSignIn().then(function (u) { checkHost(u); }).catch(function (e) { console.error(e); document.getElementById("err").textContent = "Logowanie nie powiodło się: " + (e.code || e.message); });
      };
    }
    function checkHost(u) {
      if (!be.demo && window.HOST_EMAIL && u.email !== window.HOST_EMAIL) {
        $app.innerHTML = '<div class="setup"><h1>To konto nie ma dostępu</h1><p>Zalogowano jako ' + esc(u.email) + '.</p><button class="btn ghost" id="out">Wyloguj</button></div>';
        document.getElementById("out").onclick = function () { be.hostSignOut().then(login); };
        return;
      }
      setup();
    }

    function setup() {
      var keys = Object.keys(window.WYKLADY || {}), last = store.get("nz:host:last") || [];
      $app.innerHTML = '<div class="setup">' + demoBadge() + '<p class="eyebrow">Panel prowadzącej</p><h1>Nowa sesja</h1>' +
        '<div class="field"><label for="lec">Wykład</label><select id="lec">' + keys.map(function (k) { return '<option value="' + esc(k) + '">' + esc(window.WYKLADY[k].title) + "</option>"; }).join("") + "</select></div>" +
        '<button class="btn" id="new">Rozpocznij nową sesję</button>' +
        (last.length ? '<h2 style="margin-top:36px">Wróć do sesji</h2><div class="list">' + last.map(function (c) { return '<button class="btn ghost" data-code="' + esc(c.code) + '">' + esc(c.code) + " · " + esc(c.title) + " · " + esc(c.date) + "</button>"; }).join("") + "</div>" : "") +
        '<div class="field" style="margin-top:24px"><label for="kod">Albo wpisz kod sesji</label><input id="kod" maxlength="6" autocomplete="off"></div><button class="btn dark" id="open">Otwórz</button><p class="muted small" id="err"></p></div>';
      document.getElementById("new").onclick = function () {
        var lec = document.getElementById("lec").value, A = "ABCDEFGHJKLMNPRSTUWXYZ23456789", code = "";
        for (var i = 0; i < 4; i++) code += A[Math.floor(Math.random() * A.length)];
        be.createSession(code, { lecture: lec, cur: -1, phase: "lobby", open: null, res: {} }).then(function () {
          var l = (store.get("nz:host:last") || []).filter(function (x) { return x.code !== code; });
          l.unshift({ code: code, title: window.WYKLADY[lec].title, date: new Date().toLocaleDateString("pl-PL") });
          store.set("nz:host:last", l.slice(0, 6)); start(code);
        }).catch(function (e) { console.error(e); document.getElementById("err").textContent = "Nie udało się utworzyć sesji. Sprawdź reguły bazy i adres e-mail."; });
      };
      $app.querySelectorAll("[data-code]").forEach(function (b) { b.onclick = function () { start(b.getAttribute("data-code")); }; });
      document.getElementById("open").onclick = function () { var v = document.getElementById("kod").value.trim().toUpperCase(); if (v) start(v); };
    }

    function start(code) {
      P.code = code;
      [P.unS, P.unP, P.unA].forEach(function (u) { if (u) u(); });
      P.unS = be.watchSession(code, function (s) {
        if (!s) { $app.innerHTML = '<div class="setup"><h1>Nie ma sesji ' + esc(code) + '</h1><button class="btn ghost" id="b">Wróć</button></div>'; document.getElementById("b").onclick = setup; return; }
        P.sess = s; P.lec = window.WYKLADY[s.lecture]; P.items = itemsOf(P.lec);
        watchAnswersFor(P.items[s.cur]); render();
      });
      P.unP = be.watchPlayers(code, function (p) { P.players = p || {}; render(); });
    }

    function watchAnswersFor(it) {
      var key = !it || it.type === "intro" ? null : it.type === "group" ? "blk:" + it.block.id : "qid:" + it.q.id;
      if (key === P.aKey) return;
      if (P.unA) { P.unA(); P.unA = null; }
      P.aKey = key; P.answers = [];
      if (!key) return;
      var f = key.split(":");
      P.unA = be.watchAnswers(P.code, f[0], f[1], function (list) { P.answers = list || []; render(); });
    }

    function upd(patch) { return be.updateSession(P.code, patch).catch(function (e) { console.error(e); alertBox("Nie udało się zapisać zmiany w bazie."); }); }
    function alertBox(t) { var d = document.createElement("div"); d.className = "demo"; d.style.background = "#F7C9DD"; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 4000); }

    function goTo(i) {
      if (i < -1 || i >= P.items.length) return;
      var it = P.items[i];
      upd({ cur: i, phase: i < 0 ? "lobby" : it.type === "intro" ? "intro" : "ready", open: null });
    }
    function openVote() { var it = P.items[P.sess.cur]; upd({ phase: "open", open: it.type === "group" ? it.block.id : it.q.id }); }
    function closeVote() { upd({ phase: "closed", open: null }); }
    function showResults() {
      var it = P.items[P.sess.cur], qs = it.type === "group" ? it.block.questions : [it.q], patch = { phase: "results", open: null };
      qs.forEach(function (q) { patch["res." + q.id] = countAnswers(q, P.answers); });
      upd(patch);
    }

    function qrHtml() { return '<div class="qrbox"><div id="qr"></div><p class="url">' + esc(sessionUrl(P.code).replace(/^https?:\/\//, "")) + '</p><p class="small muted">albo kod <b>' + esc(P.code) + "</b></p></div>"; }
    function drawQr(size) {
      var el = document.getElementById("qr"); if (!el) return;
      if (window.QRCode) new window.QRCode(el, { text: sessionUrl(P.code), width: size, height: size, colorDark: "#141414", colorLight: "#ffffff" });
      else el.textContent = "Kod QR niedostępny";
    }

    function mainView() {
      var s = P.sess, it = P.items[s.cur], N = Object.keys(P.players).length;
      if (s.phase === "end") {
        var qs = allQuestions(P.lec), res = s.res || {};
        return '<p class="phase">Koniec</p><h1>Podsumowanie</h1><div class="grid9">' + qs.filter(function (q) { return res[q.id]; }).map(function (q) {
          return '<div class="cell"><p class="t">' + esc(q.sub ? q.sub + " · " : "") + esc(q.text) + "</p>" + barsHtml(q, res[q.id].c, res[q.id].n, null, true) + "</div>";
        }).join("") + "</div>";
      }
      if (!it) {
        var nicks = Object.keys(P.players).map(function (k) { return P.players[k].nick; });
        return '<div class="lobby"><div><p class="eyebrow">' + esc(P.lec.subtitle) + "</p><h1>" + esc(P.lec.title) + '</h1><p class="lead">Zeskanuj kod, wpisz nick i czekaj na pierwszą bramkę.</p>' +
          '<p style="font-size:30px;font-weight:700">Dołączyło: ' + N + "</p>" + (P.showNicks ? '<div class="nicks">' + nicks.map(function (n) { return "<span>" + esc(n) + "</span>"; }).join("") + "</div>" : "") + "</div>" + qrHtml() + "</div>";
      }
      var b = it.block;
      var badge = '<p class="phase ' + (s.phase === "open" ? "open" : s.phase === "results" ? "results" : "") + '">' + ({ intro: "Bramka", ready: "Czeka na otwarcie", open: "Głosowanie otwarte", closed: "Głosowanie zamknięte", results: "Wyniki" }[s.phase] || s.phase) + "</p>";
      if (it.type === "intro") return badge + '<p class="eyebrow">' + esc(P.lec.title) + "</p><h1>" + esc(b.title) + '</h1><p class="lead">' + esc(b.lead || "") + '</p><img class="big-img" src="' + esc(b.image) + '" alt="">';
      var show = s.phase === "results" || P.live;
      if (it.type === "group") {
        var uids = {}; P.answers.forEach(function (a) { uids[a.uid] = 1; });
        var who = Object.keys(uids).length;
        return badge + '<p class="eyebrow">' + esc(P.lec.title) + "</p><h1>" + esc(b.title) + '</h1><p class="lead">Odpowiada: <b>' + who + "</b> z " + N + ' osób</p><div class="grid9">' +
          b.questions.map(function (q, i) {
            var r = s.phase === "results" && s.res && s.res[q.id] ? s.res[q.id] : countAnswers(q, P.answers);
            return '<div class="cell"><p class="t">' + (i + 1) + ". " + esc(q.text) + "</p>" + (show ? barsHtml(q, r.c, r.n, null, s.phase === "results") : '<p class="muted small">Odpowiedzi: ' + r.n + "</p>") + "</div>";
          }).join("") + "</div>";
      }
      var q = it.q, r2 = s.phase === "results" && s.res && s.res[q.id] ? s.res[q.id] : countAnswers(q, P.answers);
      return badge + '<p class="eyebrow">' + esc(b.title) + "</p>" + (q.sub ? '<p class="sub">' + esc(q.sub) + "</p>" : "") + "<h1>" + esc(q.text) + "</h1>" +
        (q.image ? '<img class="big-img" src="' + esc(q.image) + '" alt="">' : "") +
        '<p class="lead">Odpowiedzi: <b>' + r2.n + "</b> z " + N + "</p>" +
        (show ? barsHtml(q, r2.c, r2.n, null, s.phase === "results") : '<div class="bars">' + q.options.map(function (o, i) { return '<div class="bar"><span class="lab">' + (q.options.length > 2 ? LET[i] + ". " : "") + esc(o) + "</span></div>"; }).join("") + "</div>") +
        (s.phase === "results" && q.explain ? '<div class="note" style="font-size:20px;max-width:1100px">' + esc(q.explain) + "</div>" : "");
    }

    function ctrl() {
      var s = P.sess, it = P.items[s.cur], ph = s.phase;
      var canVote = it && it.type !== "intro" && ph !== "end";
      var b = function (id, label, cls, dis) { return '<button id="' + id + '" class="' + (cls || "") + '"' + (dis ? " disabled" : "") + ">" + label + "</button>"; };
      return '<div class="ctrl">' + b("prev", "Wstecz", "ghost", s.cur < 0) +
        b("open", "Otwórz głosowanie", "go", !canVote || ph === "open") +
        b("close", "Zamknij", "", !canVote || ph !== "open") +
        b("res", "Pokaż wyniki", "mag", !canVote || ph === "results") +
        b("next", s.cur < 0 ? "Pierwsza bramka" : "Dalej", "go", s.cur >= P.items.length - 1) +
        '<span class="sp"></span><label><input type="checkbox" id="live"' + (P.live ? " checked" : "") + "> wyniki na żywo na ekranie</label>" +
        (s.cur < 0 ? '<label><input type="checkbox" id="nicks"' + (P.showNicks ? " checked" : "") + "> pokaż nicki</label>" : "") + "</div>";
    }

    function side() {
      var s = P.sess, res = s.res || {};
      return '<aside class="side"><button class="it' + (s.cur < 0 ? " cur" : "") + '" data-go="-1">Poczekalnia</button>' + P.items.map(function (it, i) {
        var done = it.type === "q" ? !!res[it.q.id] : it.type === "group" ? it.block.questions.every(function (q) { return res[q.id]; }) : false;
        var label = it.type === "q" ? (it.q.sub || it.q.text) : it.block.title;
        return '<button class="it' + (it.type !== "q" ? " blk" : "") + (i === s.cur ? " cur" : "") + (done ? " done" : "") + '" data-go="' + i + '">' + esc(label.length > 60 ? label.slice(0, 58) + "…" : label) + "</button>";
      }).join("") + "</aside>";
    }

    function render() {
      if (!P.sess || !P.lec) return;
      var N = Object.keys(P.players).length;
      $app.innerHTML = '<div class="pn">' + demoBadge() + '<div class="top"><span>Sesja</span><span class="code">' + esc(P.code) + '</span><span class="cnt">Uczestników: <b>' + N + '</b></span><span class="sp"></span>' +
        '<button id="qrbtn">Kod QR</button><button id="end">Zakończ sesję</button><button id="back">Zmień sesję</button></div>' + side() + '<main class="main">' + mainView() + "</main>" + ctrl() + "</div>" +
        (P.qr ? '<div class="overlay" id="ov">' + qrHtml() + "</div>" : "");
      if (P.sess.cur < 0 || P.qr) drawQr(P.qr ? 300 : 280);
      var on = function (id, f) { var e = document.getElementById(id); if (e) e.onclick = f; };
      on("prev", function () { goTo(P.sess.cur - 1); });
      on("next", function () { goTo(P.sess.cur + 1); });
      on("open", openVote); on("close", closeVote); on("res", showResults);
      on("qrbtn", function () { P.qr = true; render(); });
      on("ov", function () { P.qr = false; render(); });
      on("end", function () { upd({ phase: "end", open: null }); });
      on("back", function () { [P.unS, P.unP, P.unA].forEach(function (u) { if (u) u(); }); P.aKey = null; P.sess = null; setup(); });
      var lv = document.getElementById("live"); if (lv) lv.onchange = function () { P.live = lv.checked; render(); };
      var nk = document.getElementById("nicks"); if (nk) nk.onchange = function () { P.showNicks = nk.checked; render(); };
      $app.querySelectorAll("[data-go]").forEach(function (x) { x.onclick = function () { goTo(+x.getAttribute("data-go")); }; });
    }

    document.addEventListener("keydown", function (e) {
      if (!P.sess || e.target.tagName === "INPUT") return;
      if (e.key === "ArrowRight" || e.key === "PageDown") goTo(P.sess.cur + 1);
      if (e.key === "ArrowLeft" || e.key === "PageUp") goTo(P.sess.cur - 1);
    });

    var u = be.hostUser();
    if (be.demo) setup(); else if (u) checkHost(u); else login();
  }

  /* ---------- start ---------- */
  (DEMO ? Promise.resolve(DemoBackend()) : FirebaseBackend(window.FIREBASE_CONFIG))
    .then(function (be) { if (IS_PANEL) Panel(be); else Student(be); })
    .catch(function (e) { console.error(e); fail("Nie udało się załadować aplikacji. Sprawdź połączenie z internetem."); });
})();
