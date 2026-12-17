/* Wykład na żywo. Ekran studenta (adres z ?k=KOD) i panel prowadzącej (#panel). */
(function () {
  "use strict";
  var $app = document.getElementById("app");
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var LET = "ABCDEFGHIJKL";
  function dot(x) { x = String(x); return /[.!?]$/.test(x) ? x : x + "."; }
  var DEMO = !window.FIREBASE_CONFIG;
  /* #pilot: uproszczony panel na telefon prowadzącej, działa równolegle z panelem na komputerze */
  /* pilot: link #pilot albo zwykły panel na wąskim ekranie (telefon); wybór „Panel” / „Ten ekran jako pilot” zapamiętuje urządzenie */
  var IS_PANEL = location.hash === "#panel" || location.hash === "#pilot";
  /* ?full=1 wymusza pełny panel bez względu na szerokość (wersja próbna, gdzie panel ma wąską kolumnę) */
  var PILOT = location.hash === "#pilot" || (IS_PANEL && !/[?&]full=1/.test(location.search) && (function () {
    var v = null; try { v = localStorage.getItem("nz:pilot"); } catch (e) {}
    return v === "1" || (v !== "0" && window.innerWidth < 760);
  })());
  if (PILOT) document.documentElement.classList.add("pilotmode");
  var PREVIEW = new URLSearchParams(location.search).has("podglad");
  if (PREVIEW) {
    document.documentElement.classList.add("preview");
    document.addEventListener("keydown", function (e) { e.preventDefault(); try { parent.postMessage({ nzKey: e.key }, location.origin); } catch (x) {} }, true);
  }
  window.addEventListener("hashchange", function () { location.reload(); });
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- program wykładu ---------- */
  function itemsOf(lec) {
    var out = [];
    lec.blocks.forEach(function (b) {
      if (b.intro) out.push({ type: "intro", block: b, key: b.id + ":intro" });
      if (b.mode === "umowa") out.push({ type: "umowa", block: b, key: b.id });
      else if (b.mode === "razem" || b.mode === "dopasuj") out.push({ type: "group", block: b, key: b.id });
      else {
        /* razem: listy pytań, które w prezentacji są na kolejnych slajdach i otwierają się naraz */
        var packs = (b.razem || []).map(function (ids) { return b.questions.filter(function (q) { return ids.indexOf(q.id) >= 0; }); }).filter(function (g) { return g.length > 1; });
        b.questions.forEach(function (q) {
          var g = packs.filter(function (x) { return x.indexOf(q) >= 0; })[0];
          if (!g) out.push({ type: "q", block: b, q: q, key: q.id });
          else if (g[0] === q) out.push({ type: "group", block: b, qs: g, part: true, key: b.id + ":" + q.id });
        });
      }
    });
    return out;
  }
  Object.keys(window.WYKLADY || {}).forEach(function (k) { (window.WYKLADY[k].blocks || []).forEach(function (b) { b.questions.forEach(function (q) { q.reveal = !!b.reveal; }); }); });
  function qsOf(it) { return !it ? [] : it.type === "group" ? it.qs || it.block.questions : it.type === "q" ? [it.q] : []; }
  /* „pytanie 5” albo „pytania 2 do 4” według numeracji w całej grze */
  function partLabel(it) {
    var all = it.block.questions, qs = qsOf(it), a = all.indexOf(qs[0]) + 1, z = all.indexOf(qs[qs.length - 1]) + 1;
    return qs.length > 2 ? "pytania " + a + " do " + z : qs.length === 2 ? "pytania " + a + " i " + z : "pytanie " + a;
  }
  function allQuestions(lec) { var o = []; lec.blocks.forEach(function (b) { b.questions.forEach(function (q) { o.push(q); }); }); return o; }
  /* widoczność wyników na telefonach (16.12.2026): osobno dla każdego pytania, w = wyniki, p = podział, c = poprawna odpowiedź */
  function visOf(sess, qid) { var v = sess && sess.vis && sess.vis[qid]; return { w: !!(v && v.w), p: !!(v && v.p), c: !!(v && v.c) }; }
  function qById(lec, id) { var f = null; (lec ? lec.blocks : []).forEach(function (b) { b.questions.forEach(function (q) { if (q.id === id) f = q; }); }); return f; }
  function blockOfQ(lec, q) { return (lec ? lec.blocks : []).filter(function (b) { return b.questions.indexOf(q) >= 0; })[0] || null; }
  function fkey(k) { return String(k).replace(/[^A-Za-z0-9_]/g, "_"); }

  /* ---------- zaplecze demo: jedna przeglądarka, wiele kart ---------- */
  function DemoBackend() {
    var subs = {};
    var uid = new URLSearchParams(location.search).get("u");
    if (!uid) { try { uid = sessionStorage.getItem("nz:uid"); } catch (e) {} }
    if (!uid) { uid = "u" + Math.random().toString(36).slice(2, 10); try { sessionStorage.setItem("nz:uid", uid); } catch (e) {} }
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
      join: function (code, d) { var p = store.get("nz:p:" + code) || {}; p[uid] = { nick: d.nick, at: Date.now(), prof: d.prof || {}, av: d.av || null, ph: d.ph || null, pid: d.pid }; put("nz:p:" + code, p); return Promise.resolve(); },
      clearPlayers: function (code) { put("nz:p:" + code, {}); return Promise.resolve(); },
      getProfile: function (pid) { var p = store.get("nz:prof:" + pid); return Promise.resolve(p ? { pid: pid, nick: p.nick, av: p.av || null, ph: p.ph || null } : null); },
      nickFree: function (nick) { return Promise.resolve(!store.get("nz:nk:" + nick.toLowerCase())); },
      createProfile: function (pid, d) {
        if (store.get("nz:nk:" + d.nick.toLowerCase())) return Promise.reject(new Error("taken"));
        store.set("nz:nk:" + d.nick.toLowerCase(), { uid: uid });
        store.set("nz:prof:" + pid, { nick: d.nick, av: d.av || null, ph: d.ph || null, uids: [uid] }); return Promise.resolve();
      },
      recover: function (pid) { var p = store.get("nz:prof:" + pid); if (!p) return Promise.reject(new Error("nf")); if (p.uids.indexOf(uid) < 0) p.uids.push(uid); store.set("nz:prof:" + pid, p); return Promise.resolve(); },
      deleteProfile: function (pid, nick) { localStorage.removeItem("nz:prof:" + pid); localStorage.removeItem("nz:nk:" + nick.toLowerCase()); return Promise.resolve(); },
      purgeProfiles: function () { var n = 0; Object.keys(localStorage).forEach(function (k) { if (k.indexOf("nz:prof:") === 0 || k.indexOf("nz:nk:") === 0) { localStorage.removeItem(k); if (k.indexOf("nz:prof:") === 0) n++; } }); return Promise.resolve(n); },
      updateProfile: function (pid, patch) { var p = store.get("nz:prof:" + pid) || {}; Object.keys(patch).forEach(function (k) { p[k] = patch[k]; }); store.set("nz:prof:" + pid, p); return Promise.resolve(); },
      watchPlayers: function (code, cb) { return sub("nz:p:" + code, function (v) { cb(v || {}); }); },
      answer: function (code, a) {
        var s = store.get("nz:s:" + code);
        if (!s || (s.open !== a.qid && s.open !== a.blk)) return Promise.reject(new Error("closed"));
        var all = store.get("nz:a:" + code) || {};
        all[a.qid + "_" + uid] = { qid: a.qid, blk: a.blk, choice: a.choice, uid: uid, at: Date.now() };
        put("nz:a:" + code, all); return Promise.resolve();
      },
      resetSession: function (code) { ["nz:p:", "nz:a:", "nz:q:", "nz:ack:"].forEach(function (k) { put(k + code, {}); }); return Promise.resolve(); },
      ack: function (code, step) { var all = store.get("nz:ack:" + code) || {}; all[uid] = { step: step, at: Date.now() }; put("nz:ack:" + code, all); return Promise.resolve(); },
      watchAcks: function (code, cb) { return sub("nz:ack:" + code, function (v) { cb(v || {}); }); },
      saveArchive: function (id, data) { store.set("nz:arch:" + id, data); return Promise.resolve(); },
      updateArchive: function (id, patch) { var a = store.get("nz:arch:" + id); if (!a) return Promise.reject(new Error("nf")); Object.keys(patch).forEach(function (k) { a[k] = patch[k]; }); store.set("nz:arch:" + id, a); return Promise.resolve(); },
      getArchive: function (id) { return Promise.resolve(store.get("nz:arch:" + id)); },
      snapshot: function (code) { return Promise.resolve({ players: JSON.parse(JSON.stringify(store.get("nz:p:" + code) || {})), answers: JSON.parse(JSON.stringify(store.get("nz:a:" + code) || {})) }); },
      saveParked: function (id, data) { store.set("nz:park:" + id, data); return Promise.resolve(); },
      setActive: function (code) { put("nz:active", { code: code, at: Date.now() }); return Promise.resolve(); },
      getActive: function () { return Promise.resolve(store.get("nz:active")); },
      watchActive: function (cb) { return sub("nz:active", function (v) { cb(v || null); }); },
      getParked: function (id) { return Promise.resolve(store.get("nz:park:" + id)); },
      deleteParked: function (id) { try { localStorage.removeItem("nz:park:" + id); } catch (e) {} return Promise.resolve(); },
      listParked: function (code) { var o = [], pre = "nz:park:" + code + "_"; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(pre) === 0) o.push(k.slice(8)); } return Promise.resolve(o); },
      restoreSnap: function (code, snap) { put("nz:p:" + code, snap.players || {}); put("nz:a:" + code, snap.answers || {}); return Promise.resolve(); },
      listArchives: function (code) {
        var o = [], pre = "nz:arch:" + code + "_";
        for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(pre) === 0) { var v = store.get(k); if (v) { v.id = k.slice(8); o.push(v); } } }
        return Promise.resolve(o);
      },
      ask: function (code, q) {
        var all = store.get("nz:q:" + code) || {}, id = Date.now() + "_" + uid;
        all[id] = { id: id, text: tx(q, "text"), nick: q.nick, uid: uid, at: Date.now(), status: "new" };
        put("nz:q:" + code, all); return Promise.resolve();
      },
      watchQuestions: function (code, cb) { return sub("nz:q:" + code, function (v) { cb(Object.values(v || {})); }); },
      updateQuestion: function (code, id, patch) {
        var all = store.get("nz:q:" + code) || {}; if (all[id]) Object.keys(patch).forEach(function (k) { all[id][k] = patch[k]; });
        put("nz:q:" + code, all); return Promise.resolve();
      },
      watchAnswers: function (code, field, val, cb) { return sub("nz:a:" + code, function (v) { cb(Object.values(v || {}).filter(function (x) { return x[field] === val; })); }); },
      allAnswers: function (code) { return Promise.resolve(Object.values(store.get("nz:a:" + code) || {})); },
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
          hostSignIn: function () {
            /* zawsze pokazuj wybór konta i podpowiadaj konto prowadzącej; bez tego Google bierze konto zalogowane w przeglądarce (np. uczelniane) */
            var gp = new Au.GoogleAuthProvider();
            gp.setCustomParameters({ prompt: "select_account", login_hint: (window.HOST_EMAIL || "kataswierczynska@gmail.com") });
            return Au.signInWithPopup(auth, gp).then(function (r) { return { email: r.user.email }; });
          },
          hostSignOut: function () { return Au.signOut(auth); },
          createSession: function (code, data) { data.createdAt = F.serverTimestamp(); return F.setDoc(sref(code), data); },
          getSession: function (code) { return F.getDoc(sref(code)).then(function (s) { return s.exists() ? s.data() : null; }); },
          watchSession: function (code, cb) { return F.onSnapshot(sref(code), function (s) { cb(s.exists() ? s.data() : null); }, function (e) { console.error(e); fail(t("connLost")); }); },
          updateSession: function (code, patch) { return F.updateDoc(sref(code), patch); },
          join: function (code, d) {
            var x = { nick: d.nick, at: F.serverTimestamp(), prof: d.prof || {}, pid: d.pid };
            if (d.av) x.av = d.av; if (d.ph) x.ph = d.ph;
            return F.setDoc(F.doc(db, "sessions", code, "players", auth.currentUser.uid), x);
          },
          getProfile: function (pid) { return F.getDoc(F.doc(db, "profiles", pid)).then(function (d) { if (!d.exists()) return null; var x = d.data(); return { pid: pid, nick: x.nick, av: x.av || null, ph: x.ph || null }; }); },
          nickFree: function (nick) { return F.getDoc(F.doc(db, "nicks", nick.toLowerCase())).then(function (d) { return !d.exists(); }); },
          createProfile: function (pid, d) {
            var b = F.writeBatch(db), x = { nick: d.nick, uids: [auth.currentUser.uid], at: F.serverTimestamp() };
            if (d.av) x.av = d.av; if (d.ph) x.ph = d.ph;
            b.set(F.doc(db, "profiles", pid), x); b.set(F.doc(db, "nicks", d.nick.toLowerCase()), { uid: auth.currentUser.uid });
            return b.commit();
          },
          recover: function (pid) { return F.updateDoc(F.doc(db, "profiles", pid), { uids: F.arrayUnion(auth.currentUser.uid) }); },
          deleteProfile: function (pid, nick) {
            return F.deleteDoc(F.doc(db, "profiles", pid)).then(function () { return F.deleteDoc(F.doc(db, "nicks", nick.toLowerCase())).catch(function () {}); });
          },
          purgeProfiles: function () {
            var n = 0;
            return Promise.all(["profiles", "nicks"].map(function (c) {
              return F.getDocs(F.collection(db, c)).then(function (qs) {
                var refs = []; qs.forEach(function (d) { refs.push(d.ref); }); if (c === "profiles") n = refs.length; var jobs = [];
                for (var i = 0; i < refs.length; i += 400) { var b = F.writeBatch(db); refs.slice(i, i + 400).forEach(function (r) { b.delete(r); }); jobs.push(b.commit()); }
                return Promise.all(jobs);
              });
            })).then(function () { return n; });
          },
          updateProfile: function (pid, patch) {
            var x = {}; Object.keys(patch).forEach(function (k) { x[k] = patch[k] === null ? F.deleteField() : patch[k]; });
            return F.updateDoc(F.doc(db, "profiles", pid), x);
          },
          clearPlayers: function (code) {
            return F.getDocs(F.collection(db, "sessions", code, "players")).then(function (qs) {
              var refs = []; qs.forEach(function (d) { refs.push(d.ref); }); var jobs = [];
              for (var i = 0; i < refs.length; i += 400) { var b = F.writeBatch(db); refs.slice(i, i + 400).forEach(function (r) { b.delete(r); }); jobs.push(b.commit()); }
              return Promise.all(jobs);
            });
          },
          watchPlayers: function (code, cb) { return F.onSnapshot(F.collection(db, "sessions", code, "players"), function (qs) { var o = {}; qs.forEach(function (d) { o[d.id] = d.data(); }); cb(o); }, function (e) { console.error(e); }); },
          answer: function (code, a) {
            var uid = auth.currentUser.uid;
            return F.setDoc(F.doc(db, "sessions", code, "answers", a.qid + "_" + uid), { qid: a.qid, blk: a.blk, choice: a.choice, uid: uid, at: F.serverTimestamp() });
          },
          ack: function (code, step) { var uid = auth.currentUser.uid; return F.setDoc(F.doc(db, "sessions", code, "acks", uid), { step: step, at: F.serverTimestamp() }); },
          watchAcks: function (code, cb) { return F.onSnapshot(F.collection(db, "sessions", code, "acks"), function (qs) { var o = {}; qs.forEach(function (d) { o[d.id] = d.data(); }); cb(o); }, function (e) { console.error(e); }); },
          saveArchive: function (id, data) { data.savedAt = F.serverTimestamp(); return F.setDoc(F.doc(db, "archives", id), data); },
          getArchive: function (id) { return F.getDoc(F.doc(db, "archives", id)).then(function (d) { return d.exists() ? d.data() : null; }); },
          updateArchive: function (id, patch) { return F.updateDoc(F.doc(db, "archives", id), patch); },
          snapshot: function (code) {
            var o = { players: {}, answers: {} };
            return Promise.all(["players", "answers"].map(function (c) {
              return F.getDocs(F.collection(db, "sessions", code, c)).then(function (qs) { qs.forEach(function (d) { o[c][d.id] = d.data(); }); });
            })).then(function () { return o; });
          },
          saveParked: function (id, data) { return F.setDoc(F.doc(db, "parked", id), data); },
          /* sesja prowadzona na komputerze; pilot na telefonie idzie za nią */
          setActive: function (code) { return F.setDoc(F.doc(db, "control", "active"), { code: code, at: F.serverTimestamp() }); },
          getActive: function () { return F.getDoc(F.doc(db, "control", "active")).then(function (d) { return d.exists() ? d.data() : null; }); },
          watchActive: function (cb) { return F.onSnapshot(F.doc(db, "control", "active"), function (d) { cb(d.exists() ? d.data() : null); }, function (e) { console.error(e); }); },
          getParked: function (id) { return F.getDoc(F.doc(db, "parked", id)).then(function (d) { return d.exists() ? d.data() : null; }); },
          deleteParked: function (id) { return F.deleteDoc(F.doc(db, "parked", id)); },
          listParked: function (code) {
            var q = F.query(F.collection(db, "parked"), F.where(F.documentId(), ">=", code + "_"), F.where(F.documentId(), "<", code + "_\uf8ff"));
            return F.getDocs(q).then(function (qs) { var o = []; qs.forEach(function (d) { o.push(d.id); }); return o; });
          },
          restoreSnap: function (code, snap) {
            var w = [];
            ["players", "answers"].forEach(function (c) { Object.keys(snap[c] || {}).forEach(function (k) { w.push([F.doc(db, "sessions", code, c, k), snap[c][k]]); }); });
            var jobs = [];
            for (var i = 0; i < w.length; i += 400) { var b = F.writeBatch(db); w.slice(i, i + 400).forEach(function (x) { b.set(x[0], x[1]); }); jobs.push(b.commit()); }
            return Promise.all(jobs);
          },
          listArchives: function (code) {
            var q = F.query(F.collection(db, "archives"), F.where(F.documentId(), ">=", code + "_"), F.where(F.documentId(), "<", code + "_\uf8ff"));
            return F.getDocs(q).then(function (qs) { var o = []; qs.forEach(function (d) { var v = d.data(); v.id = d.id; o.push(v); }); return o; });
          },
          allAnswers: function (code) {
            return F.getDocs(F.collection(db, "sessions", code, "answers")).then(function (qs) { var o = []; qs.forEach(function (d) { o.push(d.data()); }); return o; });
          },
          resetSession: function (code) {
            return Promise.all(["players", "answers", "questions", "acks"].map(function (c) {
              return F.getDocs(F.collection(db, "sessions", code, c)).then(function (qs) {
                var refs = []; qs.forEach(function (d) { refs.push(d.ref); });
                var jobs = [];
                for (var i = 0; i < refs.length; i += 400) { var b = F.writeBatch(db); refs.slice(i, i + 400).forEach(function (r) { b.delete(r); }); jobs.push(b.commit()); }
                return Promise.all(jobs);
              });
            }));
          },
          ask: function (code, q) {
            var uid = auth.currentUser.uid, key = "nz:qn:" + code + ":" + uid;
            var tryN = function (n) {
              if (n > 9) return Promise.reject(new Error("limit"));
              return F.setDoc(F.doc(db, "sessions", code, "questions", uid + "_" + n), { text: tx(q, "text"), nick: q.nick, uid: uid, at: F.serverTimestamp(), status: "new" })
                .then(function () { store.set(key, n + 1); }, function (e) { if (e && e.code === "permission-denied") return tryN(n + 1); throw e; });
            };
            return tryN(store.get(key) || 0);
          },
          watchQuestions: function (code, cb) {
            return F.onSnapshot(F.collection(db, "sessions", code, "questions"), function (qs) {
              var o = []; qs.forEach(function (d) { var x = d.data(); o.push({ id: d.id, text: x.text, nick: x.nick, status: x.status, at: x.at && x.at.toMillis ? x.at.toMillis() : Date.now() }); }); cb(o);
            }, function (e) { console.error(e); });
          },
          updateQuestion: function (code, id, patch) { return F.updateDoc(F.doc(db, "sessions", code, "questions", id), patch); },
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
  function isCorrect(q, i) { return !!(q.reveal && q.correct && q.correct.indexOf(i) >= 0); }
  function barKey(q, mine, reveal) {
    var has = mine && mine.length, rv = reveal && q.reveal && q.correct;
    var k = rv && has ? "keyBoth" : rv ? "keyOkOnly" : has ? "keyMeOnly" : "";
    return k ? '<p class="bkey">' + t(k) + "</p>" : "";
  }
  function barsHtml(q, counts, n, myChoice, reveal) {
    var rows = tx(q, "options").map(function (o, i) {
      var c = counts && counts[i] ? counts[i] : 0, pct = n ? Math.round(100 * c / n) : 0;
      var cls = "bar" + (myChoice && myChoice.indexOf(i) >= 0 ? " me" : "") + (reveal && isCorrect(q, i) ? " ok" : "");
      return '<div class="' + cls + '"><span class="lab">' + (reveal && isCorrect(q, i) ? '<span class="okm" aria-hidden="true">✓ </span>' : "") + (tx(q, "options").length > 2 ? LET[i] + ". " : "") + esc(o) + (myChoice && myChoice.indexOf(i) >= 0 ? '<span class="sr"> ' + t("keyMe") + "</span>" : "") + (reveal && isCorrect(q, i) ? '<span class="sr"> ' + t("keyOk") + "</span>" : "") + '</span><span class="val">' + pct + " % · " + c + '</span><span class="track"><i style="width:' + pct + '%"></i></span></div>';
    }).join("");
    return '<div class="bars">' + rows + "</div>";
  }

  /* ---------- znaczki liter i wiersze wyników (wspólne dla telefonu i panelu) ---------- */
  var CHK = '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12l5 5L20 6"/></svg>';
  function lbadge(i, kind, big) {
    // kind: ok (poprawna), me (Twój wybór), okme (Twój wybór i poprawna), n (pozostałe)
    return '<span class="lb ' + kind + (big ? " big" : "") + '" aria-hidden="true">' + LET[i] + (kind === "ok" || kind === "okme" ? '<span class="lbc">' + CHK + "</span>" : "") + "</span>";
  }
  function same(a, b) { return !!(a && b && a.length === b.length && a.every(function (i) { return b.indexOf(i) >= 0; })); }
  /* host = panel prowadzącej: właściwa odpowiedź zaznaczona zawsze, także w trakcie głosowania i w grach bez reveal */
  function optRows(q, counts, n, mine, reveal, host) {
    var opts = tx(q, "options");
    return '<ul class="orows">' + opts.map(function (o, i) {
      var c = counts && counts[i] ? counts[i] : 0, p = n ? Math.round(100 * c / n) : 0;
      var ok = host ? !!(q.correct && q.correct.indexOf(i) >= 0) : reveal && isCorrect(q, i), me = mine && mine.indexOf(i) >= 0;
      var kind = ok && me ? "okme" : ok ? "ok" : me ? "me" : "n";
      return '<li class="orow ' + kind + (host && ok ? " hok" : "") + '">' + lbadge(i, kind) + '<span class="ot">' + esc(o) + (host && ok ? ' <span class="hokt">właściwa</span>' : "") +
        (me ? '<span class="sr"> ' + t("keyMe") + "</span>" : "") + (ok ? '<span class="sr"> ' + t("keyOk") + "</span>" : "") + "</span>" +
        '<span class="op">' + p + ' %<small> · ' + c + '</small></span><span class="ob"><i style="width:' + p + '%"></i></span></li>';
    }).join("") + "</ul>";
  }
  function countAnswers(q, list, players) {
    var counts = tx(q, "options").map(function () { return 0; }), n = 0, seen = {};
    list.forEach(function (a) {
      var who = players && players[a.uid] && players[a.uid].pid ? players[a.uid].pid : a.uid;
      if (a.qid !== q.id || seen[who]) return;
      if (players && !players[a.uid]) return;
      var ch = (Array.isArray(a.choice) ? a.choice : []).filter(function (i, k, arr) { return i === Math.floor(i) && i >= 0 && i < counts.length && arr.indexOf(i) === k; });
      if (!ch.length || (!q.multi && ch.length !== 1)) return;
      seen[who] = 1; n++; ch.forEach(function (i) { counts[i]++; });
    });
    return { c: counts, n: n };
  }
  var MIN_GROUP = 5;
  /* ---------- języki: napisy aplikacji (UL) i treść wykładu (CL) ---------- */
  var UL = "pl", CL = "pl";
  var I18N = {
    pl: {
      appName: "Wykład na żywo", enterCode: "Wpisz kod z ekranu", codeLbl: "Kod sesji", next: "Dalej", codeHint: "Kod jest na ekranie obok kodu QR.",
      step1: "Krok 1 z 3", step2: "Krok 2 z 3", step3: "Krok 3 z 3", pickNick: "Wybierz swój nick",
      hi: "Cześć! Nick zostanie z Tobą na kolejnych wykładach. To nie są sprawdziany, gry nie wpływają na ocenę.",
      nickLabel: "Nick", nickPh: "np. Sowa42",
      nickHelp: "Od 2 do 20 znaków. Litery bez polskich znaków, cyfry, myślnik i podkreślnik. Nie wpisuj imienia i nazwiska.",
      consent: "Dołączając, zgadzasz się na zapisanie nicka, awatara i odpowiedzi w tej aplikacji. Administratorem danych jest Uniwersytet Ekonomiczny w Poznaniu. Udział jest dobrowolny, zgodę możesz wycofać w każdej chwili.",
      moreData: "Więcej o danych", agree: "Zgadzam się, dalej", haveCode: "Mam już nick i kod powrotu",
      errPl: "Bez polskich liter: zamiast ą, ć, ę, ł, ń, ó, ś, ź, ż wpisz a, c, e, l, n, o, s, z.",
      errSpace: "Nick nie może mieć spacji. Możesz użyć podkreślnika, na przykład Sowa_42.",
      errLen: "Nick musi mieć od 2 do 20 znaków.",
      errChars: "Nick może mieć tylko litery, cyfry, myślnik i podkreślnik, w tym co najmniej jedną literę albo cyfrę.",
      nickTaken: "Ten nick jest już zajęty. Wybierz inny.", noConn: "Brak połączenia. Spróbuj jeszcze raz.",
      pickAvatar: "Wybierz awatar", changeNick: "Zmień nick",
      nickRace: "Ten nick ktoś właśnie zajął albo zabrakło połączenia. Spróbuj innego.",
      yourPhoto: "Twoje zdjęcie", addPhoto: "Dodaj zdjęcie z telefonu",
      photoNote: "Możesz dodać zdjęcie albo obrazek. Nie dodawaj zdjęć innych osób ani obrazów, do których nie masz praw. Zdjęcie widzisz Ty i prowadząca.",
      photoErr: "Nie udało się wczytać zdjęcia.",
      codeTitle: "Twój kod powrotu", copy: "Kopiuj kod", copied: "Skopiowano", copiedSay: "Kod skopiowany.",
      codeNote: "Zrób zrzut ekranu albo zapisz ten kod. Wpiszesz go, jeśli zmienisz telefon, przeglądarkę albo wyczyścisz dane. Kod zobaczysz też później w „Mój profil”.",
      codeOk: "Mam zapisany kod, dalej", recoverTitle: "Wróć do swojego nicka",
      recoverHint: "Kod powrotu znajdziesz w „Mój profil” na poprzednim telefonie albo na zrzucie ekranu z pierwszego logowania.",
      recoverLabel: "Kod powrotu", recoverPh: "np. lis-most-kawa-zegar-42", recoverGo: "Wróć do nicka", newNick: "Wybiorę nowy nick",
      recoverFmt: "Kod ma cztery słowa i liczbę, rozdzielone myślnikami.", recoverNf: "Nie znaleziono takiego kodu. Sprawdź pisownię.",
      myProfile: "Mój profil", saveAv: "Zapisz awatar", close: "Zamknij", yourData: "Twoje dane w aplikacji",
      delArm: "Kliknij jeszcze raz, aby usunąć profil", del: "Usuń mój profil", deleted: "Profil usunięty.",
      delErr: "Nie udało się usunąć profilu.", saveErr: "Nie udało się zapisać.",
      joinErr: "Nie udało się dołączyć. Sprawdź internet i spróbuj jeszcze raz.",
      statsTitle: "Kilka pytań statystycznych",
      statsHi: "Dzięki tym odpowiedziom zobaczymy, czy różne grupy na sali odpowiadają podobnie, czy inaczej.",
      splitHidden: "Za mało osób w jednej z grup. Podział jest ukryty.", statsNote: "Pokazujemy tylko wyniki zbiorcze. Jeśli w którejkolwiek grupie jest mniej niż {0} osób, cały podział jest ukryty. Po zakończeniu sesji Twoje odpowiedzi na te pytania usuwamy, zostają tylko wyniki zbiorcze. Każde pytanie możesz pominąć. Telefon zapamięta Twoje odpowiedzi najdłużej przez 6 miesięcy i sam doda je na kolejnych wykładach, więc o każde pytanie pytamy tylko raz. Zapis usuniesz w „Mój profil”.",
      preferNot: "Wolę nie odpowiadać", joinBtn: "Dołącz do sesji",
      profReset: "Odpowiedz ponownie na pytania statystyczne", profResetDone: "Gotowe. Pytania statystyczne pojawią się przy następnym dołączeniu do sesji. Do tego czasu telefon nie ma zapisanych odpowiedzi. Odpowiedzi wysłane na trwający wykład znikną po jego zakończeniu.", profAutoNote: "Dodaliśmy Twoje zapisane odpowiedzi na pytania statystyczne. Zmienisz to w „Mój profil”.",
      sending: "Wysyłam…", saved: "✓ Zapisano", notSaved: "Nie zapisano. Spróbuj jeszcze raz.",
      yourAns: "Twoja odpowiedź: ", noAns: "Bez Twojej odpowiedzi.", resSoon: "Wyniki pojawią się za chwilę.", pctOk: "{0} % poprawnie", topAns: "najczęściej {0} · {1} %", cdClose: "Zamykamy", cdSay: "Głosowanie zamknie się za {0} sekund.", cdLabel: "Do zamknięcia",
      correctAns: "Poprawna odpowiedź: ", groupRes: "Wyniki całej grupy. Liczba odpowiedzi: {0}.", solution: "Rozwiązanie.",
      splitBy: "W podziale: ", keepOpen: "Zostaw tę stronę otwartą.", horseName: "Sudan myśli", yourAnswersN: "Twoje odpowiedzi: ", of: " z ", answersWord: "odpowiedzi",
      eachSaves: "Każda odpowiedź zapisuje się od razu. Gdy skończysz, kliknij Gotowe.", surveyClosed: "Głosowanie zamknięte",
      groupResults: "Wyniki grupy", game: "Gra", multiNote: "Możesz zaznaczyć kilka odpowiedzi. Każde zaznaczenie zapisuje się od razu.",
      pickThenDone: "Wybierz odpowiedź. Potem kliknij Gotowe.", illus: "Ilustracja do pytania",
      done: "Gotowe", doneArm: "Na pewno? Bez odpowiedzi: {0}. Kliknij jeszcze raz",
      codeEy: "Kod ", noSess: "Nie ma takiej sesji",
      noSessTxt: "Sesja o kodzie {0} jeszcze się nie zaczęła albo kod jest błędny. Jeśli prowadząca dopiero ją otwiera, strona sama się odświeży.",
      otherCode: "Wpisz inny kod", endEy: "Koniec", thanks: "Dziękuję za udział", endCount: "Liczba Twoich odpowiedzi na tym wykładzie: ",
      hide: "Ukryj", hideAria: "Ukryj pytanie z sali", fromRoom: "Pytanie z sali",
      askNext: "Następne pytanie do prowadzącej możesz wysłać za {0} s", ask: "Zadaj pytanie prowadzącej",
      previewNick: "Tak widzą to studenci", saidSaved: "Zapisano odpowiedź.", ansErr: "Nie zapisano odpowiedzi. Głosowanie mogło się już zamknąć.",
      askTitle: "Pytanie do prowadzącej",
      askNote: "Prowadząca zobaczy pytanie razem z Twoim nickiem. Jeśli pokaże je innym, to bez nicka. Nie wpisuj danych o sobie ani o innych osobach. Pytania usuwamy po zakończeniu sesji.",
      askAria: "Treść pytania", send: "Wyślij", cancel: "Anuluj", askShort: "Pytanie jest za krótkie.", askSent: "Pytanie wysłane do prowadzącej.",
      askErr: "Nie udało się wysłać pytania. Spróbuj jeszcze raz.", wait: "Poczekaj chwilę, odpowiedź jeszcze się wysyła.", doneSay: "Gotowe. Odpowiedzi zapisane.",
      unknownLec: "Nie znam wykładu „{0}”. Sprawdź plik wyklady.js.",
      tooMany: "Za dużo osób loguje się naraz z tej samej sieci. Odczekaj minutę i odśwież stronę albo przełącz telefon na dane komórkowe.",
      connErr: "Nie udało się połączyć z bazą. Sprawdź internet i odśwież stronę.", connLost: "Połączenie z bazą zostało przerwane.",
      failTitle: "Coś poszło nie tak", reload: "Odśwież stronę", errEy: "Błąd", lang: "Język",
      phLobby: "POCZEKALNIA", phStart: "START", phOpen: "GŁOSOWANIE", phClosed: "ZAMKNIĘTE", phResults: "WYNIKI", phPause: "PAUZA", phEnd: "KONIEC", gameN: "GRA {0}",
      liveCount: "{0} z {1} osób odpowiedziało", nAnswers: "Odpowiedzi {0}", myProgress: "Twoje odpowiedzi {0} z {1}", yourResult: "TWÓJ WYNIK",
      sameShare: "Tak samo jak Ty odpowiedziało {0} % grupy.", groupHow: "JAK ODPOWIEDZIAŁA GRUPA · {0}", showSplit: "Pokaż podział na grupy", hideSplit: "Ukryj podział na grupy",
      askShort: "Zapytaj", pickFirst: "Wybierz odpowiedź", stSaved: "Zapisane", matchedSol: "zgodne z rozwiązaniem", yourAnsCount: "Twoje odpowiedzi",
      tapForAll: "Pod każdym pytaniem są odpowiedzi całej grupy. Dotknij pytania, żeby je zwinąć.", sameShort: "{0} % tak samo", qWord1: "pytanie", qWord2: "pytania", qWord5: "pytań", aWord1: "odpowiedź", aWord2: "odpowiedzi", aWord5: "odpowiedzi",
      waitOthers: "Czekamy na pozostałe osoby.",
      yourAnsL: "Twoja odpowiedź", correctAnsL: "Poprawna odpowiedź", sameAns: "Twoja odpowiedź to poprawna odpowiedź.", keyOk: "poprawna odpowiedź", keyMe: "Twój wybór", keyOther: "pozostałe", keyBoth: "Różowe tło to Twój wybór, a znak ✓ to poprawna odpowiedź.", keyOkOnly: "Znak ✓ to poprawna odpowiedź.", keyMeOnly: "Różowe tło to Twój wybór.",
      matchHow: "Kliknij wydarzenie, a potem państwo u góry ekranu. Para dostaje kolor państwa. Pary możesz zmieniać, dopóki nie klikniesz Gotowe.", matchPick: "Bez pary", matchNow: "Wybierz państwo u góry", matchFor: "Wydarzenie {0}. Wybierz państwo.",
      matchDup: "Jedno państwo jest przypisane do dwóch wydarzeń. Każde wydarzenie pasuje do innego państwa.",
      ukLive: "{0} z {1} osób wysłało umowę", ukYou: "Ty", ukDistT: "Twój wynik na tle grupy", ukDistCap: "Każdy słupek to liczba osób z danym wynikiem. Twój słupek jest różowy, mediana grupy zielona.", ukDistAria: "Rozkład punktów w grupie. Twój wynik {0} pkt, mediana {1} pkt, wysłane umowy {2}.", ukMissing: "Gra z umową się nie wczytała. Odśwież stronę.", ukW1: "wysłana umowa", ukW2: "wysłane umowy", ukW5: "wysłanych umów", ukNav: "Przejdź do paragrafu umowy", ukScore: "Bilans", ukSaid: "Umowa wysłana.", histUk: "umowa wysłana", histUkWait: "Bilans i podsumowanie grupy pojawią się tutaj po zakończeniu wykładu. Poniżej jest Twoja wysłana umowa.",
      histTitle: "Moje ćwiczenia", histNote: "Twoje odpowiedzi i pytania są zapisane tylko na tym telefonie. Wyniki całej grupy pojawiają się po zakończeniu wykładu.",
      histEmpty: "Nie masz jeszcze zapisanych ćwiczeń na tym telefonie.", histAnswers: "liczba odpowiedzi ", histBack: "← Wróć do listy", histLoading: "Wczytuję podsumowanie…",
      histWait: "Wyniki całej grupy będą dostępne po zakończeniu wykładu.", histHidden: "Wyniki całej grupy pojawią się tutaj, gdy prowadząca je udostępni.", histSum: "Średnio w grupie {0} z {1} poprawnych odpowiedzi. Najwyższy wynik {2} z {1}.", histNoRes: "Wyniki tego pytania nie były pokazywane.", histAsked: "Moje pytania do prowadzącej",
      histShown: "Pytania z sali pokazane wszystkim", histNothing: "W tym ćwiczeniu nie ma zapisanych odpowiedzi.", histErr: "Nie udało się wczytać podsumowania. Spróbuj później.",
      histGone: "Tego wykładu nie ma już w aplikacji.", histDel: "Usuń historię z tego telefonu", histDelArm: "Kliknij jeszcze raz, aby usunąć historię",
      histOpen: "Zobacz podsumowanie", histLater: "Podsumowanie znajdziesz też później w „Mój profil”, w „Moje ćwiczenia”.",
      fewer: "mniej niż {0} osób", tooFew: "Za mało osób, żeby pokazać wynik", whole: "Cała grupa", correctTag: "(poprawna)", noSplitData: "Brak danych do podziału dla tego pytania.",
      person1: "osoba", person234: "osoby", person5: "osób"
    },
    en: {
      appName: "Live lecture", enterCode: "Enter the code from the screen", codeLbl: "Session code", next: "Continue", codeHint: "The code is on the screen next to the QR code.",
      step1: "Step 1 of 3", step2: "Step 2 of 3", step3: "Step 3 of 3", pickNick: "Choose your nickname",
      hi: "Hi! Your nickname stays with you for the next lectures. These are not tests and the games do not affect your grade.",
      nickLabel: "Nickname", nickPh: "e.g. Owl42",
      nickHelp: "2 to 20 characters. Letters without diacritics, digits, hyphen and underscore. Do not use your real name.",
      consent: "By joining, you agree that your nickname, avatar and answers are stored in this app. The data controller is Poznań University of Economics and Business. Participation is voluntary and you can withdraw your consent at any time.",
      moreData: "More about your data", agree: "I agree, continue", haveCode: "I already have a nickname and a return code",
      errPl: "No letters with diacritics: use a, c, e, l, n, o, s, z instead of ą, ć, ę, ł, ń, ó, ś, ź, ż.",
      errSpace: "No spaces, please. You can use an underscore, for example Owl_42.",
      errLen: "The nickname must have 2 to 20 characters.",
      errChars: "Only letters, digits, hyphen and underscore, including at least one letter or digit.",
      nickTaken: "This nickname is already taken. Choose another one.", noConn: "No connection. Try again.",
      pickAvatar: "Choose an avatar", changeNick: "Change nickname",
      nickRace: "Someone has just taken this nickname or the connection failed. Try another one.",
      yourPhoto: "Your photo", addPhoto: "Add a photo from your phone",
      photoNote: "You can add a photo or a picture. Do not add photos of other people or images you have no rights to. Only you and the lecturer can see the photo.",
      photoErr: "Could not load the photo.",
      codeTitle: "Your return code", copy: "Copy code", copied: "Copied", copiedSay: "Code copied.",
      codeNote: "Take a screenshot or write this code down. You will need it if you change your phone or browser or clear your data. You can also find it later in “My profile”.",
      codeOk: "I have saved the code, continue", recoverTitle: "Return to your nickname",
      recoverHint: "You will find the return code in “My profile” on your previous phone or on the screenshot from your first login.",
      recoverLabel: "Return code", recoverPh: "e.g. lis-most-kawa-zegar-42", recoverGo: "Return to my nickname", newNick: "I will choose a new nickname",
      recoverFmt: "The code has four words and a number, separated by hyphens.", recoverNf: "Code not found. Check the spelling.",
      myProfile: "My profile", saveAv: "Save avatar", close: "Close", yourData: "Your data in this app",
      delArm: "Tap again to delete your profile", del: "Delete my profile", deleted: "Profile deleted.",
      delErr: "Could not delete the profile.", saveErr: "Could not save.",
      joinErr: "Could not join. Check your connection and try again.",
      statsTitle: "A few statistical questions",
      statsHi: "These answers show us whether different groups in the room answer in a similar or a different way.",
      splitHidden: "Too few people in one of the groups. The split is hidden.", statsNote: "We only show aggregated results. If any group has fewer than {0} people, the whole split is hidden. When the session ends, we delete your answers to these questions and keep only aggregated results. You can skip any question. Your phone remembers your answers for up to 6 months and adds them by itself at later lectures, so we ask each question only once. You can delete them in “My profile”.",
      preferNot: "Prefer not to say", joinBtn: "Join the session",
      profReset: "Answer the statistical questions again", profResetDone: "Done. The statistical questions will appear the next time you join a session. Until then your phone keeps no answers. Answers already sent to the current lecture are deleted when it ends.", profAutoNote: "We added your saved answers to the statistical questions. You can change this in “My profile”.",
      sending: "Sending…", saved: "✓ Saved", notSaved: "Not saved. Try again.",
      yourAns: "Your answer: ", noAns: "You did not answer.", resSoon: "Results will appear in a moment.", pctOk: "{0}% correct", topAns: "most often {0} · {1}%", cdClose: "Closing", cdSay: "Voting closes in {0} seconds.", cdLabel: "Closing in",
      correctAns: "Correct answer: ", groupRes: "Results of the whole group. Number of answers: {0}.", solution: "Solution.",
      splitBy: "Split by: ", keepOpen: "Keep this page open.", horseName: "Sudan thinks", yourAnswersN: "Your answers: ", of: " of ", answersWord: "answers",
      eachSaves: "Each answer is saved right away. When you finish, tap Done.", surveyClosed: "Voting is closed",
      groupResults: "Group results", game: "Game", multiNote: "You can select several answers. Each selection is saved right away.",
      pickThenDone: "Choose an answer. Then tap Done.", illus: "Illustration for the question",
      done: "Done", doneArm: "Are you sure? Unanswered: {0}. Tap again",
      codeEy: "Code ", noSess: "No such session",
      noSessTxt: "The session with code {0} has not started yet or the code is wrong. If the lecturer is opening it right now, this page will refresh by itself.",
      otherCode: "Enter another code", endEy: "The end", thanks: "Thank you for taking part", endCount: "Number of your answers in this lecture: ",
      hide: "Hide", hideAria: "Hide the question from the room", fromRoom: "Question from the room",
      askNext: "You can send your next question in {0} s", ask: "Ask the lecturer a question",
      previewNick: "Student view", saidSaved: "Answer saved.", ansErr: "Answer not saved. Voting may have closed.",
      askTitle: "Question for the lecturer",
      askNote: "The lecturer will see your question with your nickname. If she shows it to others, it will be without your nickname. Do not include data about yourself or other people. Questions are deleted when the session ends.",
      askAria: "Your question", send: "Send", cancel: "Cancel", askShort: "The question is too short.", askSent: "Question sent to the lecturer.",
      askErr: "Could not send the question. Try again.", wait: "Wait a moment, your answer is still being sent.", doneSay: "Done. Answers saved.",
      unknownLec: "Unknown lecture “{0}”.",
      tooMany: "Too many people are signing in from the same network. Wait a minute and refresh the page or switch your phone to mobile data.",
      connErr: "Could not connect to the database. Check your connection and refresh the page.", connLost: "The connection to the database was lost.",
      failTitle: "Something went wrong", reload: "Refresh the page", errEy: "Error", lang: "Language",
      phLobby: "WAITING ROOM", phStart: "START", phOpen: "VOTING", phClosed: "CLOSED", phResults: "RESULTS", phPause: "PAUSE", phEnd: "END", gameN: "GAME {0}",
      liveCount: "{0} of {1} answered", nAnswers: "Answers: {0}", myProgress: "Your answers {0} of {1}", yourResult: "YOUR RESULT",
      sameShare: "{0} % of the group answered the same as you.", groupHow: "HOW THE GROUP ANSWERED · {0}", showSplit: "Show the group split", hideSplit: "Hide the group split",
      askShort: "Ask", pickFirst: "Choose an answer", stSaved: "Saved", matchedSol: "match the solution", yourAnsCount: "your answers",
      tapForAll: "Each question shows how the whole group answered. Tap a question to collapse it.", sameShort: "{0} % the same", qWord1: "question", qWord2: "questions", qWord5: "questions", aWord1: "answer", aWord2: "answers", aWord5: "answers",
      waitOthers: "We are waiting for the others.",
      yourAnsL: "Your answer", correctAnsL: "Correct answer", sameAns: "Your answer is the correct answer.", keyOk: "correct answer", keyMe: "your choice", keyOther: "other answers", keyBoth: "The pink background is your choice, and ✓ marks the correct answer.", keyOkOnly: "✓ marks the correct answer.", keyMeOnly: "The pink background is your choice.",
      matchHow: "Tap an event, then a country at the top of the screen. The pair takes the colour of the country. You can change the pairs until you tap Done.", matchPick: "No pair yet", matchNow: "Choose a country at the top", matchFor: "Event {0}. Choose a country.",
      matchDup: "One country is matched with two events. Each event belongs to a different country.",
      ukLive: "{0} of {1} people have sent the contract", ukYou: "You", ukDistT: "Your score compared with the group", ukDistCap: "Each bar is the number of people with that score. Your bar is pink, the group median is green.", ukDistAria: "Distribution of scores in the group. Your score {0} points, median {1} points, contracts sent {2}.", ukMissing: "The contract game did not load. Refresh the page.", ukW1: "contract sent", ukW2: "contracts sent", ukW5: "contracts sent", ukNav: "Go to a section of the contract", ukScore: "Score", ukSaid: "Contract sent.", histUk: "contract sent", histUkWait: "Your score and the group summary will appear here after the lecture ends. Below is the contract you sent.",
      histTitle: "My exercises", histNote: "Your answers and questions are saved only on this phone. Results of the whole group appear after the lecture ends.",
      histEmpty: "There are no saved exercises on this phone yet.", histAnswers: "number of answers ", histBack: "← Back to the list", histLoading: "Loading the summary…",
      histWait: "Results of the whole group will be available after the lecture ends.", histHidden: "Results of the whole group will appear here when the lecturer shares them.", histSum: "Group average {0} of {1} correct answers. Highest score {2} of {1}.", histNoRes: "The results of this question were not shown.", histAsked: "My questions to the lecturer",
      histShown: "Questions from the room shown to everyone", histNothing: "There are no saved answers in this exercise.", histErr: "Could not load the summary. Try again later.",
      histGone: "This lecture is no longer in the app.", histDel: "Delete the history from this phone", histDelArm: "Tap again to delete the history",
      histOpen: "See the summary", histLater: "You will also find the summary later in “My profile”, under “My exercises”.",
      fewer: "fewer than {0} people", tooFew: "Too few people to show the result", whole: "Whole group", correctTag: "(correct)", noSplitData: "No split data for this question.",
      person1: "person", person234: "people", person5: "people"
    }
  };
  function t(k) {
    var d = I18N[UL] || I18N.pl, s = d[k] !== undefined ? d[k] : I18N.pl[k];
    for (var i = 1; i < arguments.length; i++) s = String(s).split("{" + (i - 1) + "}").join(arguments[i]);
    return s;
  }
  function tx(o, f) { if (!o) return undefined; if (CL === "en" && o.en && o.en[f] !== undefined) return o.en[f]; return o[f]; }
  function langToggle() {
    return '<div class="langs" role="group" aria-label="' + t("lang") + '"><button data-lang="pl" lang="pl" aria-pressed="' + (UL === "pl") + '" class="' + (UL === "pl" ? "on" : "") + '">Polski</button>' +
      '<button data-lang="en" lang="en" aria-pressed="' + (UL === "en") + '" class="' + (UL === "en" ? "on" : "") + '">English</button></div>';
  }
  var ic = function (d) { return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg>"; };
  var ICON = {
    home: ic('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>'),
    games: ic('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    chat: ic('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>'),
    chart: ic('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    qr: ic('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>'),
    power: ic('<path d="M12 3v9"/><path d="M6.3 7.5a8 8 0 1 0 11.4 0"/>'),
    swap: ic('<path d="M4 7h13l-3-3M20 17H7l3 3"/>'),
    people: ic('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/>')
  };
  var AVATARS = []; for (var ai = 1; ai <= 12; ai++) AVATARS.push("av" + (ai < 10 ? "0" : "") + ai + ".webp");
  var AV_NAMES_EN = ["girl with a blonde ponytail", "girl with a fringe in a hoodie", "girl with red curls", "person with short red hair", "boy with curly hair in a yellow hoodie", "boy with blond hair", "cat", "fox", "capybara", "dog", "axolotl", "pigeon"];
  var AV_NAMES = ["dziewczyna z jasnym kucykiem", "dziewczyna z grzywką w bluzie", "dziewczyna z rudymi lokami", "osoba z krótkimi czerwonymi włosami", "chłopak z kręconymi włosami w żółtej bluzie", "chłopak z jasnymi włosami", "kot", "lis", "kapibara", "pies", "aksolotl", "gołąb"];
  function avName(a) { var i = AVATARS.indexOf(a); return i >= 0 ? (UL === "en" ? "Avatar " : "Awatar ") + (i + 1) + ", " + (UL === "en" ? AV_NAMES_EN : AV_NAMES)[i] : "Avatar"; }
  var GUIDE = window.PRZEWODNIK || {};
  GUIDE.poses = Object.assign({ stoi: "pose-stoi.webp", ok: "pose-ok.webp", niewiem: "pose-niewiem.webp", wskazuje: "pose-wskazuje.webp", siedzi: "pose-siedzi.webp" }, GUIDE.poses || {});
  var POSE = { reveal: "siedzi", lobby: "stoi", intro: "wskazuje", ready: "wskazuje", pause: "siedzi", closed: "niewiem", results: "siedzi", saved: "ok", end: "ok" };
  GUIDE.lines = Object.assign({
    lobby: "Jesteś w sesji. Zaraz otworzę pierwszą grę.",
    intro: "Nowa gra. Pytanie pojawi się za chwilę.",
    closed: "Głosowanie zamknięte. Zaraz pokażę, co myśli cała grupa.",
    ready: "Zaczynamy grę. Patrz na telefon, za chwilę pojawią się tu pytania.",
    pause: "Wracamy do prezentacji. Kolejne pytanie pojawi się tutaj.",
    saved: "Dziękuję, zapisane. Wyniki całej grupy pokażę za chwilę.",
    results: "Tak odpowiedziała cała grupa.",
    reveal: "Tak odpowiedziała cała grupa. Zielony pasek ze znaczkiem ✓ to poprawna odpowiedź.",
    end: "To wszystko na dziś. Swoje odpowiedzi i wyniki grupy zobaczysz w „Mój profil”, w „Moje ćwiczenia”."
  }, GUIDE.lines || {});
  GUIDE.linesEn = Object.assign({
    lobby: "You are in the session. I will open the first game in a moment.",
    intro: "A new game. The question will appear in a moment.",
    closed: "Voting is closed. In a moment I will show what the whole group thinks.",
    ready: "The game is starting. Keep an eye on your phone, the questions will appear here in a moment.",
    pause: "Back to the presentation. The next question will appear here.",
    saved: "Thank you, saved. I will show the results of the whole group in a moment.",
    results: "This is how the whole group answered.",
    reveal: "This is how the whole group answered. The green bar with ✓ is the correct answer.",
    end: "That is all for today. You can see your answers and the group results in “My profile”, under “My exercises”.",
    hi: I18N.en.hi, statsHi: I18N.en.statsHi
  }, GUIDE.linesEn || {});
  GUIDE.lines.hi = I18N.pl.hi; GUIDE.lines.statsHi = I18N.pl.statsHi;
  /* Sudan, koń prowadzącej, przejmuje co drugi ekran oczekiwania. Wyłączenie: window.PRZEWODNIK = { kon: false } */
  GUIDE.horse = Object.assign({ lobby: "sudan-czuwa.webp", saved: "sudan-zerka.webp", pause: "sudan-drzemie.webp", end: "sudan-lagodny.webp" }, GUIDE.horse || {});
  GUIDE.horseLines = Object.assign({
    lobby: ["Lubię tę chwilę, zanim się zacznie.", "Najlepsze w czekaniu jest to, że potem coś będzie.", "Ciekawe, od czego dziś zaczniemy."],
    saved: ["Teraz kolej na resztę.", "Kiedy już się odpowie, od razu robi się lżej.", "A najlepszy pomysł oczywiście przychodzi zaraz po wysłaniu."],
    pause: ["Ja na chwilę przymknę oczy.", "Na stojąco też się dobrze myśli.", "Teraz mogę pomyśleć o czymś, o co nikt nie pyta."],
    end: ["Do następnego.", "Resztę sobie przemyślę po drodze.", "Jutro też będzie dzień.", "Ja już wracam do stajni."]
  }, GUIDE.horseLines || {});
  GUIDE.horseLinesEn = Object.assign({
    lobby: ["I like this bit, just before it starts.", "The best thing about waiting is that something comes after.", "I wonder where we'll start today."],
    saved: ["Now it's everyone else's turn.", "Once you've answered, everything feels a little lighter.", "And of course the best idea always comes right after you hit send."],
    pause: ["I'll just close my eyes for a moment.", "Standing up is a good way to think, too.", "Now I can think about something nobody's asking about."],
    end: ["Until next time.", "I'll mull the rest over on the way home.", "There's always tomorrow.", "Back to the stable for me."]
  }, GUIDE.horseLinesEn || {});
  var WORDS = ("lis sowa kot pies wilk mewa foka lama bobr kos osa ryba dab buk lipa sosna klon jodla " +
    "most rzeka morze gora las pole wyspa zatoka miasto wioska rynek dworzec port zamek brama park " +
    "kawa herbata chleb ser gruszka malina zupa rogal bulka cytryna kakao banan arbuz " +
    "zegar lampa okno drzwi stol kubek talerz zeszyt plecak rower tramwaj statek balon " +
    "chmura deszcz wiatr burza gwiazda kometa planeta zima wiosna lato rano " +
    "zielony biały czarny szary").replace("biały", "bialy").replace(" bialy", "").split(" ").filter(function (w) { return /^[a-z]+$/.test(w); });
  function newPid() {
    var a = new Uint32Array(5); (window.crypto || window.msCrypto).getRandomValues(a);
    return [0, 1, 2, 3].map(function (i) { return WORDS[a[i] % WORDS.length]; }).join("-") + "-" + (a[4] % 90 + 10);
  }
  function avImg(p, cls, noPhoto) {
    if (noPhoto && p && p.ph) p = { av: p.av || AVATARS[0] };
    var src = p && typeof p.ph === "string" && p.ph.indexOf("data:image/jpeg;base64,") === 0 ? p.ph : p && AVATARS.indexOf(p.av) >= 0 ? p.av : AVATARS[0];
    return '<img class="' + (cls || "avi") + '" src="' + esc(src) + '" alt="">';
  }
  function photoToData(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var n = 128, c = document.createElement("canvas"); c.width = n; c.height = n;
        var m = Math.min(img.width, img.height), sx = (img.width - m) / 2, sy = (img.height - m) / 2;
        c.getContext("2d").drawImage(img, sx, sy, m, m, 0, 0, n, n);
        URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error("img")); };
      img.src = url;
    });
  }
  /* pytanie oznaczone plOnly (płeć) nie pojawia się w wykładach angielskich: grupy są tam za małe na podział */
  function profOf(lec) { return ((lec && lec.profile) || []).filter(function (d) { return !(d.plOnly && lec.lang === "en"); }); }
  function groupLabel(dim, g) { return (tx(dim, "groups") && tx(dim, "groups")[g]) || tx(dim, "options")[g]; }
  function breakdown(q, list, players, dim) {
    var out = {};
    tx(dim, "options").forEach(function (o, g) {
      out[g] = countAnswers(q, list.filter(function (a) { var pl = players[a.uid]; return pl && pl.prof && pl.prof[dim.id] === g; }), players);
    });
    return out;
  }
  var SERIES = ["#1b64be", "#f47230", "#6a4ce2", "#f2a600", "#ee7fac", "#b8860b", "#84b9f3", "#9c9c9c"];
  var SERIES_LIGHT = [false, true, false, true, true, true, true, true];
  function stackRow(label, x, q) {
    var n = x.n || 0;
    if (x.small || n < MIN_GROUP) return '<div class="srow"><p class="sl">' + label + ' <span class="muted">· ' + t("fewer", MIN_GROUP) + '</span></p><div class="sbar empty"><span>' + t("tooFew") + "</span></div></div>";
    var segs = tx(q, "options").map(function (o, i) {
      var c = (x.c && x.c[i]) || 0, pct = Math.round(100 * c / n);
      if (!c) return "";
      var many = tx(q, "options").length > 2, lab = (many ? LET[i] + " " : "") + pct + "%";
      return '<i style="flex:' + c + ";background:" + SERIES[i % SERIES.length] + (SERIES_LIGHT[i % SERIES.length] ? "" : ";color:#fff") + '" title="' + esc(o) + " " + pct + ' %">' + (pct >= 20 ? lab : pct >= 9 ? (many ? LET[i] : pct + "%") : "") + "</i>";
    }).join("");
    var nums = tx(q, "options").map(function (o, i) {
      var c = (x.c && x.c[i]) || 0, pct = Math.round(100 * c / n);
      return '<span class="' + (isCorrect(q, i) ? "ok" : "") + '"><i style="background:' + SERIES[i % SERIES.length] + '"></i>' + (tx(q, "options").length > 2 ? LET[i] + " " : esc(o) + " ") + pct + "%" + (isCorrect(q, i) ? " ✓" : "") + "</span>";
    }).join("");
    return '<div class="srow"><p class="sl">' + label + ' <span class="muted">· ' + n + " " + osob(n) + '</span></p><div class="sbar" aria-hidden="true">' + segs + '</div><p class="snums">' + nums + "</p></div>";
  }
  function stackHtml(q, r, dim) {
    var by = r && r.by && r.by[dim.id];
    if (!by) return '<p class="small muted">' + t("noSplitData") + "</p>";
    if (by.hidden) return '<p class="small muted">' + t("splitHidden") + "</p>";
    var legend = '<div class="legend">' + tx(q, "options").map(function (o, i) {
      var many = tx(q, "options").length > 2;
      return '<span><i style="background:' + SERIES[i % SERIES.length] + '"></i><span>' + (many ? "<b>" + LET[i] + "</b> " : "") + esc(o) + (isCorrect(q, i) ? ' <b class="okt">✓ ' + t("correctTag").replace(/[()]/g, "") + "</b>" : "") + "</span></span>";
    }).join("") + "</div>";
    return '<div class="stack">' + legend + stackRow("<b>" + t("whole") + "</b>", r, q) + tx(dim, "options").map(function (o, g) {
      return stackRow(esc(groupLabel(dim, g)), by[g] || by[String(g)] || { c: [], n: 0 }, q);
    }).join("") + "</div>";
  }
  function splitHtml(q, r, dim) {
    if (!q.multi) return stackHtml(q, r, dim);
    var by = r && r.by && r.by[dim.id];
    if (!by) return '<p class="small muted">' + t("noSplitData") + "</p>";
    if (by.hidden) return '<p class="small muted">' + t("splitHidden") + "</p>";
    return '<div class="split">' + tx(dim, "options").map(function (o, g) {
      var x = by[g] || by[String(g)] || { c: [], n: 0 };
      return '<div class="grp"><p class="gh">' + esc(groupLabel(dim, g)) + ' <span class="muted">· ' + (x.small || x.n < MIN_GROUP ? t("fewer", MIN_GROUP) : x.n + " " + osob(x.n)) + "</span></p>" +
        (x.small || x.n < MIN_GROUP ? '<p class="small muted">' + t("tooFew") + "</p>" : barsHtml(q, x.c, x.n, null)) + "</div>";
    }).join("") + "</div>";
  }
  /* prosty podział (16.12.2026): przy każdej grupie jeden pasek, procent poprawnych albo najczęstsza odpowiedź */
  function splitSimple(q, r, dim, withOk) {
    var by = r && r.by && r.by[dim.id]; if (!by) return "";
    if (by.hidden) return '<div class="ssimple"><p class="eyebrow">' + esc(tx(dim, "label") || tx(dim, "text")) + '</p><p class="small muted">' + t("splitHidden") + "</p></div>";
    var ok = withOk && q.correct && q.correct.length && !q.multi;
    var row = function (label, x) {
      var n = x.n || 0;
      if (!n && !x.small) return "";
      if (x.small || n < MIN_GROUP) return '<div class="ssr"><p><b>' + label + '</b> <span class="muted">· ' + t("fewer", MIN_GROUP) + "</span></p></div>";
      var p, txt;
      if (ok) { p = Math.round(100 * q.correct.reduce(function (a, i) { return a + ((x.c && x.c[i]) || 0); }, 0) / n); txt = t("pctOk", p); }
      else { var m = 0; (x.c || []).forEach(function (c, i) { if (c > (x.c[m] || 0)) m = i; }); p = Math.round(100 * ((x.c && x.c[m]) || 0) / n); txt = t("topAns", tx(q, "options")[m], p); }
      return '<div class="ssr"><p><b>' + label + '</b> <span class="muted">· ' + n + " " + osob(n) + '</span><span class="sst">' + esc(txt) + '</span></p><span class="ssb' + (ok ? " ok" : "") + '"><i style="width:' + p + '%"></i></span></div>';
    };
    return '<div class="ssimple"><p class="eyebrow">' + esc(tx(dim, "label") || tx(dim, "text")) + "</p>" + row(esc(t("whole")), r) + tx(dim, "options").map(function (o, g) { return row(esc(groupLabel(dim, g)), by[g] || by[String(g)] || { c: [], n: 0 }); }).join("") + "</div>";
  }
  function osob(n) { return n === 1 ? t("person1") : (UL === "pl" && n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? t("person234") : t("person5"); }
  var ADMIN = window.ADMIN_DANYCH || {};
  function dataInfoHtml() {
    if (UL === "en") return '<h2>Your data in this app</h2>' +
      "<p><b>Data controller.</b> Poznań University of Economics and Business (Uniwersytet Ekonomiczny w Poznaniu)" + (ADMIN.adres ? ", " + esc(ADMIN.adres) : "") + ".</p>" +
      (ADMIN.iod ? "<p><b>Data protection contact.</b> " + esc(ADMIN.iod) + ".</p>" : "") +
      (ADMIN.prowadzaca ? "<p><b>Contact about the app.</b> The lecturer, " + esc(ADMIN.prowadzaca) + ".</p>" : "") +
      "<p><b>What we store.</b> Nickname, avatar or photo, return code, a technical browser identifier, answers in games, questions for the lecturer and, if you choose, answers to statistical questions.</p>" +
      "<p><b>Purpose and legal basis.</b> Exercises during the lecture and showing aggregated results, based on your consent (Article 6(1)(a) GDPR). Withdrawing consent does not affect the lawfulness of earlier processing. Aggregated results, including splits by answers to the statistical questions, are shown on participants' phones until the next vote. No split is shown if any group has fewer than 5 people. Your phone remembers your answers to the statistical questions for up to 6 months, so you answer each question only once and your phone adds the answers when you join later lectures. To delete them, tap “Answer the statistical questions again” in “My profile”. They are also deleted when you delete the history from your phone or your whole profile.</p>" +
      "<p><b>Voluntary participation.</b> You may choose not to use the app and you may skip any question. Taking part and your answers do not affect your credit or grade.</p>" +
      "<p><b>Recipients.</b> Google (Firebase; database in Warsaw, sign-in handled in the USA) and GitHub (website hosting, logs visitors' IP addresses). Transfers to the USA take place under the mechanisms used by these providers, including the EU–US Data Privacy Framework.</p>" +
      "<p><b>How long.</b> Answers to statistical questions, answers in games and questions from the room are deleted when the session ends. The exception is a game that the lecturer interrupts and finishes with the same group at a later lecture. In that case answers in games and participants' nicknames are kept until the game is finished, at the latest until the end of the semester, and answers to statistical questions are deleted at once. Only aggregated results without personal data remain, and after the lecture you can see them in “My profile”, under “My exercises”. A copy of your answers and questions stays only on your phone, and you can delete it there. Nickname, avatar or photo and return code are kept until the end of the semester. You can delete your profile yourself in “My profile”.</p>" +
      "<p><b>Your rights.</b> Access, rectification, erasure, restriction of processing, data portability and withdrawal of consent. Write to the data protection contact or to the lecturer and give your nickname. You can also lodge a complaint with the President of the Personal Data Protection Office (UODO) in Poland.</p>";
    return '<h2>Twoje dane w aplikacji</h2>' +
      "<p><b>Administrator.</b> " + esc(ADMIN.nazwa || "Uniwersytet Ekonomiczny w Poznaniu") + (ADMIN.adres ? ", " + esc(ADMIN.adres) : "") + ".</p>" +
      (ADMIN.iod ? "<p><b>Kontakt w sprawach ochrony danych.</b> " + esc(ADMIN.iod) + ".</p>" : "") +
      (ADMIN.prowadzaca ? "<p><b>Kontakt w sprawie aplikacji.</b> Prowadząca wykład, " + esc(ADMIN.prowadzaca) + ".</p>" : "") +
      "<p><b>Co zapisujemy.</b> Nick, awatar albo zdjęcie, kod powrotu, techniczny identyfikator przeglądarki, odpowiedzi w grach, pytania do prowadzącej oraz, jeśli zechcesz, odpowiedzi na pytania statystyczne.</p>" +
      "<p><b>Cel i podstawa.</b> Ćwiczenia na wykładzie i pokazywanie wyników zbiorczych, na podstawie Twojej zgody (art. 6 ust. 1 lit. a RODO). Wycofanie zgody nie wpływa na zgodność z prawem wcześniejszego przetwarzania. Wyniki zbiorcze, także w podziale według odpowiedzi na pytania statystyczne, widać na telefonach uczestników do następnego głosowania. Podziału nie pokazujemy, gdy którakolwiek grupa liczy mniej niż 5 osób. Twój telefon zapamiętuje Twoje odpowiedzi na pytania statystyczne najdłużej przez 6 miesięcy, więc na każde pytanie odpowiadasz tylko raz, a przy dołączaniu do kolejnych wykładów telefon dodaje je sam. Zapis usuniesz w „Mój profil” przyciskiem „Odpowiedz ponownie na pytania statystyczne”. Znika też, gdy usuniesz historię z telefonu albo cały profil.</p>" +
      "<p><b>Dobrowolność.</b> Możesz nie korzystać z aplikacji i pominąć każde pytanie. Udział ani odpowiedzi nie wpływają na zaliczenie ani ocenę.</p>" +
      "<p><b>Odbiorcy.</b> Google (Firebase, baza danych w Warszawie, logowanie obsługiwane w USA) oraz GitHub (hosting strony, zapisuje adresy IP odwiedzających). Przekazanie do USA odbywa się na zasadach przewidzianych przez tych dostawców, w tym EU–US Data Privacy Framework.</p>" +
      "<p><b>Jak długo.</b> Odpowiedzi na pytania statystyczne, odpowiedzi w grach i pytania z sali usuwamy po zakończeniu sesji. Wyjątek dotyczy gry przerwanej, którą prowadząca dokończy z tą samą grupą na kolejnym wykładzie. Wtedy odpowiedzi w grach i nicki uczestników czekają do dokończenia gry, najdłużej do końca semestru, a odpowiedzi na pytania statystyczne usuwamy od razu. Zostają tylko wyniki zbiorcze bez danych osób, które po zakończeniu wykładu widać w „Mój profil”, w „Moje ćwiczenia”. Kopia Twoich odpowiedzi i pytań zostaje tylko na Twoim telefonie i możesz ją tam usunąć. Nick, awatar lub zdjęcie i kod powrotu przechowujemy do końca semestru. Profil możesz usunąć sam w „Mój profil”.</p>" +
      "<p><b>Twoje prawa.</b> Dostęp do danych, sprostowanie, usunięcie, ograniczenie przetwarzania, przeniesienie danych i wycofanie zgody. Napisz na adres w sprawach ochrony danych albo do prowadzącej i podaj swój nick. Możesz też złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych.</p>";
  }
  function openDataInfo() {
    if (document.getElementById("dsheet")) return;
    var d = document.createElement("div"); d.id = "dsheet"; d.className = "sheetbg";
    d.innerHTML = '<div class="sheet long" role="dialog" aria-modal="true" lang="' + UL + '">' + dataInfoHtml() + '<button class="btn" id="dclose">' + t("close") + "</button></div>";
    document.body.appendChild(d);
    d.querySelector("#dclose").onclick = function () { d.remove(); };
    d.onclick = function (e) { if (e.target === d) d.remove(); };
  }
  function demoBadge() { return DEMO ? '<div class="demo">tryb demo</div>' : ""; }
  function sessionUrl(code) { return location.origin + location.pathname + "?k=" + code; }
  function fail(msg) {
    $app.innerHTML = '<div class="setup">' + demoBadge() + '<p class="eyebrow">' + t("errEy") + "</p><h1>" + t("failTitle") + "</h1><p>" + esc(msg) + '</p><button class="btn" id="reload">' + t("reload") + "</button></div>";
    var r = document.getElementById("reload"); if (r) r.onclick = function () { location.reload(); };
  }

  /* ==========================================================
     EKRAN STUDENTA
     ========================================================== */
  function Student(be) {
    var code = (new URLSearchParams(location.search).get("k") || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    var S = { sess: null, lec: null, items: [], nick: null, my: {}, draft: {}, msg: "", loaded: false, run: null, askUntil: 0, askMsg: "", me: null, meReady: false, ob: null, obNick: "", obAv: null, obPh: null, joining: false, st: {}, hideShown: {}, endArmQ: null };
    var pidKey = function () { return "nz:pid:" + be.uid(); };
    var langChosen = store.get("nz:lang");
    function setLang(l) { UL = CL = l === "en" ? "en" : "pl"; langChosen = UL; store.set("nz:lang", UL); document.documentElement.lang = UL; }
    function bindLang(again) { $app.querySelectorAll("[data-lang]").forEach(function (b) { b.onclick = function () { setLang(b.getAttribute("data-lang")); again(); }; }); }
    if (langChosen) setLang(langChosen);
    var doneKey = function () { return "nz:done:" + code + ":" + S.run + ":" + be.uid(); };
    function isDone(k) { var v = S.done && S.done[k]; return !!v && v === ((S.sess && S.sess.openSeq) || 1); }
    function say(t) { var r = document.getElementById("sr"); if (r) { r.textContent = ""; setTimeout(function () { r.textContent = t; }, 50); } }
    function markDone(k) { S.done = S.done || {}; S.done[k] = (S.sess && S.sess.openSeq) || 1; store.set(doneKey(), S.done); render(); window.scrollTo(0, 0); }
    var myKey = function () { return "nz:my:" + code + ":" + S.run + ":" + be.uid(); };
    var joinedKey = function () { return "nz:joined:" + code + ":" + S.run + ":" + (S.me ? S.me.pid : ""); };
    function gLine(t) { var L = (UL === "en" ? GUIDE.linesEn : GUIDE.lines) || {}; return L[t] || t; }
    function gImg(t) {
      var pk = POSE[t] || "siedzi";
      if ((t === "results" || t === "reveal") && S.sess && S.sess.cur % 2 === 0) pk = "stoi";
      return GUIDE.poses[pk] || GUIDE.poses.siedzi;
    }
    /* przewodniczka mówi jedną rzecz w dymku; stan oczekiwania jest osobnym paskiem obok postaci */
    /* co drugi ekran oczekiwania należy do Sudana; kolejność zależy od numeru kroku, więc wszystkie telefony pokazują to samo */
    function horseTurn(t) {
      if (GUIDE.kon === false || !GUIDE.horse[t] || !S.sess) return false;
      var c = typeof S.sess.cur === "number" ? S.sess.cur : -1;
      return (c < 0 ? 1 : c) % 2 === 1;
    }
    function horseBox(k, status) {
      var L = (UL === "en" ? GUIDE.horseLinesEn : GUIDE.horseLines)[k] || [""], c = S.sess && S.sess.cur > 0 ? S.sess.cur : 0;
      var line = L[Math.floor(c / 2) % L.length];
      return '<div class="say kon"><p class="sname">' + esc(t("horseName")) + '</p><p class="sbub">' + esc(line) + '</p><div class="srow">' +
        (status ? '<p class="sstat' + (k === "end" ? " still" : "") + '" role="status"><i aria-hidden="true"></i><span>' + esc(status) + "</span></p>" : "") +
        '<img src="' + esc(GUIDE.horse[k]) + '" alt=""></div></div>';
    }
    function sayBox(t, text, status) {
      if (horseTurn(t)) return horseBox(t, [text, status].filter(Boolean).join(" "));
      return '<div class="say"><p class="sbub">' + esc(text) + '</p><div class="srow' + (status ? "" : " solo") + '">' +
        (status ? '<p class="sstat" role="status"><i aria-hidden="true"></i><span>' + esc(status) + "</span></p>" : "") +
        '<img src="' + esc(gImg(t)) + '" alt=""></div></div>';
    }
    function guide(t, big) {
      if (big) return sayBox(t, gLine(t), "");
      return '<div class="guide"><p>' + esc(gLine(t)) + '</p><img src="' + esc(gImg(t)) + '" alt=""></div>';
    }
    function holder(t, title, text, status) {
      return '<div class="holder">' + (title ? "<h2>" + esc(title) + "</h2>" : "") + sayBox(t, text || gLine(t), text ? gLine(t) : status || "") + "</div>";
    }

    function hero(img, eyebrow, title, tall) {
      return '<header class="hero' + (tall ? " tall" : "") + '">' + (img ? '<img src="' + esc(img) + '" alt="">' : "") +
        '<p class="eyebrow">' + esc(eyebrow) + "</p><h1>" + esc(title) + "</h1></header>";
    }

    function askCode() {
      $app.innerHTML = '<div class="st">' + demoBadge() + hero("cover.jpg", t("appName"), t("enterCode"), true) +
        '<div class="body">' + langToggle() + '<div class="field"><label for="kod">' + t("codeLbl") + '</label><input id="kod" maxlength="6" autocomplete="off" autocapitalize="characters"></div>' +
        '<button class="btn" id="go">' + t("next") + '</button><p class="muted small">' + t("codeHint") + "</p></div></div>";
      bindLang(askCode);
      document.getElementById("go").onclick = function () { var v = document.getElementById("kod").value.trim().toUpperCase(); if (v) location.search = "?k=" + encodeURIComponent(v); };
    }

    /* ---------- profil studenta: nick, awatar, kod powrotu ---------- */
    function avPicker(selAv, selPh) {
      return '<div class="avgrid">' + AVATARS.map(function (a) {
        var on = !selPh && selAv === a;
        return '<button class="avb' + (on ? " sel" : "") + '" data-av="' + esc(a) + '" aria-label="' + esc(avName(a)) + '" aria-pressed="' + on + '"><img src="' + esc(a) + '" alt=""></button>';
      }).join("") + (selPh ? '<button class="avb sel" data-av="__ph" aria-label="' + t("yourPhoto") + '"><img src="' + esc(selPh) + '" alt=""></button>' : "") + "</div>" +
        '<label class="btn ghost upl">' + t("addPhoto") + '<input type="file" accept="image/*" id="avfile" hidden></label>' +
        '<p class="small muted">' + t("photoNote") + "</p>";
    }
    function bindPicker(root, onPick) {
      root.querySelectorAll("[data-av]").forEach(function (b) { b.onclick = function () { var v = b.getAttribute("data-av"); if (v !== "__ph") onPick(v, null); }; });
      var f = root.querySelector("#avfile");
      if (f) f.onchange = function () { if (f.files && f.files[0]) photoToData(f.files[0]).then(function (d) { onPick(null, d); }).catch(function () { alert(t("photoErr")); }); };
    }
    function obShell(eyebrow, title, body) {
      $app.innerHTML = '<div class="st" id="ob">' + demoBadge() + hero(S.lec ? S.lec.image : "cover.jpg", eyebrow, title, false) + '<div class="body">' + body + "</div></div>";
      window.scrollTo(0, 0);
    }
    function obNickView(err) {
      var keep = document.getElementById("nick"); if (keep) S.obNick = keep.value;
      obShell(t("step1"), t("pickNick"),
        langToggle() + guide("hi") +
        '<div class="field"><label for="nick">' + t("nickLabel") + '</label><input id="nick" maxlength="20" autocomplete="off" autocapitalize="off" placeholder="' + t("nickPh") + '"></div>' +
        '<p class="small muted">' + t("nickHelp") + "</p>" +
        '<div class="note small">' + t("consent") + ' <button class="linkbtn inline" id="dinfo">' + t("moreData") + "</button></div>" +
        '<button class="btn" id="obgo">' + t("agree") + '</button><p class="small" id="err" role="alert">' + esc(err || "") + "</p>" +
        '<button class="linkbtn" id="obrec">' + t("haveCode") + "</button>");
      bindLang(function () { obNickView(); });
      document.getElementById("dinfo").onclick = openDataInfo;
      var inp = document.getElementById("nick"); inp.value = S.obNick || ""; inp.focus();
      var go = function () {
        var n = inp.value.trim();
        var er = document.getElementById("err");
        if (/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(n)) { er.textContent = t("errPl"); return; }
        if (/\s/.test(n)) { er.textContent = t("errSpace"); return; }
        if (n.length < 2 || n.length > 20) { er.textContent = t("errLen"); return; }
        if (!/^[A-Za-z0-9_-]+$/.test(n) || !/[A-Za-z0-9]/.test(n)) { er.textContent = t("errChars"); return; }
        document.getElementById("obgo").disabled = true;
        be.nickFree(n).then(function (free) {
          if (!free) { document.getElementById("obgo").disabled = false; document.getElementById("err").textContent = t("nickTaken"); return; }
          S.obNick = n; if (!S.obAv && !S.obPh) S.obAv = AVATARS[Math.floor(Math.random() * AVATARS.length)]; obAvatarView();
        }).catch(function (e) { console.error(e); document.getElementById("obgo").disabled = false; document.getElementById("err").textContent = t("noConn"); });
      };
      document.getElementById("obgo").onclick = go;
      inp.onkeydown = function (e) { if (e.key === "Enter") go(); };
      document.getElementById("obrec").onclick = function () { obRecoverView(); };
    }
    function obAvatarView(err) {
      obShell(t("step2"), t("pickAvatar"), avPicker(S.obAv, S.obPh) +
        '<button class="btn" id="obgo" style="margin-top:18px">' + t("next") + '</button><button class="btn ghost" id="obback" style="margin-top:10px">' + t("changeNick") + '</button><p class="small" id="err">' + esc(err || "") + "</p>");
      bindPicker($app, function (av, ph) { S.obAv = av; S.obPh = ph; obAvatarView(); });
      document.getElementById("obback").onclick = function () { obNickView(); };
      document.getElementById("obgo").onclick = function () {
        document.getElementById("obgo").disabled = true;
        var pid = newPid();
        be.createProfile(pid, { nick: S.obNick, av: S.obPh ? null : S.obAv, ph: S.obPh || null }).then(function () {
          store.set(pidKey(), pid); store.set(new URLSearchParams(location.search).get("u") ? "nz:pid:last:" + be.uid() : "nz:pid:last", pid);
          S.me = { pid: pid, nick: S.obNick, av: S.obPh ? null : S.obAv, ph: S.obPh || null };
          obCodeView();
        }).catch(function (e) { console.error(e); obNickView(t("nickRace")); });
      };
    }
    function obCodeView() {
      obShell(t("step3"), t("codeTitle"),
        '<div class="mecard">' + avImg(S.me, "avbig") + "<p><b>" + esc(S.me.nick) + "</b></p></div>" +
        '<p class="pid">' + esc(S.me.pid) + "</p>" + '<button class="btn ghost" id="cpy">' + t("copy") + "</button>" +
        '<div class="note yel">' + t("codeNote") + "</div>" +
        '<button class="btn" id="obgo">' + t("codeOk") + "</button>");
      bindCopy(document.getElementById("cpy"), S.me.pid);
      document.getElementById("obgo").onclick = function () { S.ob = null; $app.innerHTML = ""; render(); };
    }
    function bindCopy(btn, text) {
      if (!btn) return;
      btn.onclick = function () {
        var ok = function () { btn.textContent = t("copied"); say(t("copiedSay")); };
        var fb = function () { var ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (e) {} ta.remove(); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fb); else fb();
      };
    }
    function obRecoverView(err) {
      obShell(t("appName"), t("recoverTitle"),
        langToggle() + '<p class="small muted">' + t("recoverHint") + '</p><div class="field"><label for="rc">' + t("recoverLabel") + '</label><input id="rc" autocomplete="off" autocapitalize="off" placeholder="' + t("recoverPh") + '"></div>' +
        '<button class="btn" id="obgo">' + t("recoverGo") + '</button><button class="btn ghost" id="obback" style="margin-top:10px">' + t("newNick") + '</button><p class="small" id="err">' + esc(err || "") + "</p>");
      bindLang(function () { obRecoverView(); });
      document.getElementById("obback").onclick = function () { obNickView(); };
      document.getElementById("obgo").onclick = function () {
        var pid = document.getElementById("rc").value.trim().toLowerCase().replace(/\s+/g, "-");
        if (!/^[a-z]+(-[a-z]+){3}-[0-9]{2}$/.test(pid)) { document.getElementById("err").textContent = t("recoverFmt"); return; }
        document.getElementById("obgo").disabled = true;
        be.getProfile(pid).then(function (pr) {
          if (!pr) throw new Error("nf");
          return be.recover(pid).then(function () { store.set(pidKey(), pid); store.set(new URLSearchParams(location.search).get("u") ? "nz:pid:last:" + be.uid() : "nz:pid:last", pid); S.me = pr; S.ob = null; $app.innerHTML = ""; render(); });
        }).catch(function (e) { console.error(e); obRecoverView(t("recoverNf")); });
      };
    }
    function profileSheet() {
      if (document.getElementById("sheet")) return;
      var sel = { av: S.me.av, ph: S.me.ph }, delArm = false;
      var d = document.createElement("div"); d.id = "sheet"; d.className = "sheetbg";
      var draw = function () {
        d.innerHTML = '<div class="sheet long" role="dialog" aria-modal="true" aria-labelledby="pf-t"><h2 id="pf-t">' + t("myProfile") + "</h2>" + langToggle() + "<p>" + t("nickLabel") + ": <b>" + esc(S.me.nick) + "</b></p>" +
          '<p class="small muted">' + t("recoverLabel") + '</p><p class="pid">' + esc(S.me.pid) + '</p><button class="btn ghost" id="pfcpy">' + t("copy") + "</button>" + avPicker(sel.av, sel.ph) +
          '<button class="btn" id="pfsave" style="margin-top:14px">' + t("saveAv") + '</button><button class="btn ghost" id="pfclose" style="margin-top:10px">' + t("close") + "</button>" +
          '<button class="btn dark" id="pfhist" style="margin-top:18px">' + t("histTitle") + "</button>" +
          '<button class="btn ghost" id="pfstat" style="margin-top:10px">' + t("profReset") + '</button><p class="small" id="pfstatok" aria-live="polite"></p>' +
          '<p class="small" style="margin-top:18px"><button class="linkbtn inline" id="pfinfo">' + t("yourData") + "</button></p>" +
          '<button class="btn ghost danger" id="pfdel" style="margin-top:6px">' + (delArm ? t("delArm") : t("del")) + '</button><p class="small" id="pferr"></p></div>';
        d.querySelectorAll("[data-lang]").forEach(function (b) { b.onclick = function () { setLang(b.getAttribute("data-lang")); draw(); render(); }; });
        bindCopy(d.querySelector("#pfcpy"), S.me.pid);
        d.querySelector("#pfinfo").onclick = openDataInfo;
        d.querySelector("#pfhist").onclick = function () { openHist(); };
        d.querySelector("#pfstat").onclick = function () { try { localStorage.removeItem(profMemKey()); localStorage.removeItem("nz:lastprof"); } catch (e) {} store.set(profMemKey(), { a: {}, asked: [] }); S.prof = {}; S.profSaved = {}; S.profAuto = false; d.querySelector("#pfstatok").textContent = t("profResetDone"); };
        d.querySelector("#pfdel").onclick = function () {
          if (!delArm) { delArm = true; draw(); return; }
          be.deleteProfile(S.me.pid, S.me.nick).then(function () {
            try { localStorage.removeItem(pidKey()); localStorage.removeItem("nz:pid:last"); localStorage.removeItem(profMemKey()); localStorage.removeItem("nz:lastprof"); } catch (e) {}
            d.remove(); S.me = null; S.nick = null; $app.innerHTML = ""; render(); say(t("deleted"));
          }).catch(function (e) { console.error(e); d.querySelector("#pferr").textContent = t("delErr"); });
        };
        bindPicker(d, function (av, ph) { sel = { av: av, ph: ph }; draw(); });
        d.querySelector("#pfclose").onclick = function () { d.remove(); };
        d.querySelector("#pfsave").onclick = function () {
          be.updateProfile(S.me.pid, { av: sel.ph ? null : sel.av, ph: sel.ph || null }).then(function () {
            S.me.av = sel.ph ? null : sel.av; S.me.ph = sel.ph || null; d.remove(); render();
            if (S.nick && S.sess && S.sess.phase !== "end") be.join(code, { nick: S.me.nick, prof: S.profSaved || {}, av: S.me.av, ph: S.me.ph, pid: S.me.pid }).catch(function () {});
          }).catch(function (e) { console.error(e); d.querySelector("#pferr").textContent = t("saveErr"); });
        };
      };
      d.onclick = function (e) { if (e.target === d) d.remove(); };
      draw(); document.body.appendChild(d);
    }

    /* ---------- dołączenie do sesji ---------- */
    function finishJoin(prof) {
      if (S.joining) return; S.joining = true;
      var btn = document.getElementById("join"); if (btn) btn.disabled = true;
      S.profSaved = prof;
      be.join(code, { nick: S.me.nick, prof: prof, av: S.me.av, ph: S.me.ph, pid: S.me.pid }).then(function () {
        S.joining = false; S.nick = S.me.nick; store.set(joinedKey(), 1); $app.innerHTML = ""; render();
      }).catch(function (e) { console.error(e); S.joining = false; if (btn) btn.disabled = false; var er = document.getElementById("err"); if (er) er.textContent = t("joinErr"); });
    }
    /* pytania statystyczne zadajemy raz: telefon pamięta odpowiedzi i pominięcia (osobno dla każdego profilu); nowe pytanie pojawia się samo, jedno */
    function profMemKey() { return "nz:prof2:" + (S.me && S.me.pid || "x"); }
    function profMem() {
      var m = store.get(profMemKey());
      /* zapis na telefonie trwa najdłużej 6 miesięcy */
      if (m && typeof m === "object" && m.at && Date.now() - m.at > 183 * 864e5) { m = { a: {}, asked: [] }; store.set(profMemKey(), m); }
      /* stary zapis nz:lastprof powstał bez informacji o pamięci telefonu: nie przenosimy go, usuwamy; student odpowie raz, już po nowej informacji */
      if (!m || typeof m !== "object") { try { localStorage.removeItem("nz:lastprof"); } catch (e) {} m = { a: {}, asked: [] }; }
      m.a = m.a || {}; m.asked = m.asked || []; return m;
    }
    function profNeed() { var m = profMem(); return profOf(S.lec).filter(function (d) { return m.asked.indexOf(d.id) < 0; }); }
    function profClean() { var m = profMem(), o = {}; profOf(S.lec).forEach(function (d) { var v = m.a[d.id]; if (typeof v === "number" && v >= 0 && v <= 9) o[d.id] = v; }); return o; }
    function profileView() {
      S.prof = S.prof || {};
      var dims = profNeed(), P0 = S.prof;
      $app.innerHTML = '<div class="st" id="ob">' + demoBadge() + hero(S.lec.image, tx(S.lec, "title"), t("statsTitle"), false) +
        '<div class="body">' + langToggle() + guide("statsHi") +
        '<div class="note yel">' + t("statsNote", MIN_GROUP) + "</div>" +
        dims.map(function (d) {
          var opts = tx(d, "options").concat([t("preferNot")]);
          return '<div class="q"><p class="txt">' + esc(tx(d, "text")) + "</p>" + opts.map(function (o, i) {
            var val = i === tx(d, "options").length ? -1 : i, on = P0[d.id] === val;
            return '<button class="opt' + (on ? " sel" : "") + '" data-pd="' + esc(d.id) + '" data-pv="' + val + '"><span>' + esc(o) + "</span></button>";
          }).join("") + "</div>";
        }).join("") +
        '<button class="btn" id="join">' + t("joinBtn") + '</button><p class="muted small" id="err"></p></div></div>';
      bindLang(function () { profileView(); });
      $app.querySelectorAll("[data-pd]").forEach(function (b) { b.onclick = function () { S.prof[b.getAttribute("data-pd")] = +b.getAttribute("data-pv"); var y = window.scrollY; profileView(); window.scrollTo(0, y); }; });
      document.getElementById("join").onclick = function () {
        var m = profMem();
        dims.forEach(function (d) { if (m.asked.indexOf(d.id) < 0) m.asked.push(d.id); var v = S.prof[d.id]; if (typeof v === "number" && v >= 0) m.a[d.id] = v; else delete m.a[d.id]; });
        m.at = m.at || Date.now(); store.set(profMemKey(), m);
        finishJoin(profClean());
      };
    }

    function optionBtns(q, enabled) {
      var mine = S.my[q.id] || [], draft = S.draft[q.id];
      var sel = q.multi && draft && enabled ? draft : mine;
      var pair = tx(q, "options").length === 2;
      var html = tx(q, "options").map(function (o, i) {
        var on = sel.indexOf(i) >= 0;
        return '<button class="opt' + (on ? " sel" : "") + (q.multi ? " multi" : "") + '" data-q="' + esc(q.id) + '" data-i="' + i + '"' + (enabled ? "" : " disabled") +
          (q.multi ? ' role="checkbox" aria-checked="' + on + '"' : ' aria-pressed="' + on + '"') + ">" +
          (pair ? "" : '<span class="k">' + (q.multi ? (on ? "✓" : "") : LET[i]) + "</span>") + "<span>" + esc(o) + "</span></button>";
      }).join("");
      html = pair ? '<div class="pair" role="group">' + html + "</div>" : '<div role="group">' + html + "</div>";
      if (enabled) { var st = S.st[q.id]; html += '<p class="qst ' + (st || "") + '" aria-live="polite">' + (st === "sending" ? '<span class="spin" aria-hidden="true"></span>' + t("sending") : st === "ok" ? '<span class="okc" aria-hidden="true">' + CHK + "</span>" + t("stSaved") : st === "err" ? t("notSaved") : "") + "</p>"; }
      else { var m = S.my[q.id]; html += '<p class="small muted">' + (m && m.length ? t("yourAns") + m.map(function (i) { return (tx(q, "options").length > 2 ? LET[i] + ". " : "") + tx(q, "options")[i]; }).join(", ").replace(/[.]$/, "") + "." : t("noAns")) + "</p>"; }

      return html;
    }
    function plural(n, k) { var m = n % 10, h = n % 100; return n === 1 ? t(k + "1") : (UL === "pl" && m >= 2 && m <= 4 && (h < 12 || h > 14)) || (UL === "en" && n !== 1) ? t(k + "2") : t(k + "5"); }
    function gameNo(b) { return S.lec.blocks.indexOf(b) + 1; }
    function phWord(ph) { if (ph === "closed" && S.sess && focusQs(S.sess).length) ph = "results"; return t({ lobby: "phLobby", intro: "phStart", ready: "phStart", open: "phOpen", closed: "phClosed", results: "phResults", pause: "phPause", end: "phEnd" }[ph] || "phLobby"); }
    function strip(b, right) {
      return '<div class="gstrip"><div class="gsrow"><span class="gse">' + esc(t("gameN", gameNo(b)) + " · " + phWord(S.sess.phase)) + "</span>" + (right ? '<span class="gsr">' + right + "</span>" : "") + "</div>" +
        '<p class="gst">' + esc(tx(b, "title")) + "</p></div>";
    }
    function gmini(k) {
      var L = (UL === "en" ? GUIDE.linesEn : GUIDE.lines) || {}, img = GUIDE.poses[POSE[k] || "siedzi"] || GUIDE.poses.siedzi;
      return '<div class="gmini"><img src="' + esc(img) + '" alt=""><p>' + esc(L[k] || "") + "</p></div>";
    }
    function liveRight(key) {
      var lv = S.sess.live;
      return lv && lv.k === key && lv.N ? esc(t("liveCount", lv.n, lv.N)) : "";
    }
    function heroMine(q, r, mine) {
      var rv = q.reveal && q.correct, has = mine && mine.length, html = '<section class="hcard" aria-label="' + esc(t("yourResult")) + '"><span class="hce">' + t("yourResult") + "</span>";
      var cell = function (arr, kind, label) { return '<div class="hcc"><span class="hcl">' + arr.map(function (i) { return lbadge(i, kind, arr.length < 3); }).join("") + "</span>" + (label ? "<span>" + label + "</span>" : "") + "</div>"; };
      if (rv && has && same(mine, q.correct)) html += '<div class="hcg one">' + cell(mine, "okme", "") + '</div><p class="hcm">' + t("sameAns") + "</p>";
      else {
        html += '<div class="hcg' + (has && rv ? "" : " one") + '">';
        if (has) html += cell(mine, "me", t("yourAnsL"));
        if (rv) html += cell(q.correct, "ok", t("correctAnsL"));
        html += "</div>";
        if (!has) html += '<p class="hcm">' + t("noAns") + "</p>";
        else if (has && !rv) html += '<p class="hcm sr">' + esc(mine.map(function (i) { return LET[i] + ". " + tx(q, "options")[i]; }).join(", ")) + "</p>";
      }
      if (has && r && r.n && mine.length === 1 && r.c) html += '<p class="hcs">' + t("sameShare", Math.round(100 * (r.c[mine[0]] || 0) / r.n)) + "</p>";
      return html + "</section>";
    }
    function splitBlock(q, r) {
      var dim = profOf(S.lec).filter(function (d) { return d.id === S.sess.split; })[0];
      if (!dim || !S.showSplit || (q.noSplit && q.noSplit.indexOf(dim.id) >= 0)) return "";
      return '<section class="splitsec"><p class="eyebrow">' + t("splitBy") + esc(tx(dim, "label") || tx(dim, "text")) + "</p>" + splitHtml(q, r, dim) + "</section>";
    }
    function canSplit(qs) {
      var dim = profOf(S.lec).filter(function (d) { return d.id === S.sess.split; })[0];
      return !!dim && qs.some(function (q) { return S.sess.res && S.sess.res[q.id] && !(q.noSplit && q.noSplit.indexOf(dim.id) >= 0); });
    }
    function qText(q, b) {
      return (tx(q, "sub") ? '<p class="qsub">' + esc(tx(q, "sub")) + "</p>" : "") + '<p class="txt qbig">' + esc(tx(q, "text")) + "</p>" +
        (tx(q, "image") ? '<img class="qimg" src="' + esc(tx(q, "image")) + '" alt="' + esc(tx(q, "alt") || t("illus")) + '">' : "");
    }
    function singleResults(q) {
      var r = S.sess.res && S.sess.res[q.id], mine = S.my[q.id];
      if (!r) return gmini("results") + '<p class="muted">' + t("resSoon") + "</p>";
      return heroMine(q, r, mine) +
        '<section class="gsec"><span class="ge">' + t("groupHow", r.n + " " + osob(r.n)) + "</span>" + qText(q) + optRows(q, r.c, r.n, mine, true) + "</section>" +
        (q.reveal && tx(q, "explain") ? '<p class="solu"><b>' + t("solution") + "</b> " + esc(tx(q, "explain")) + "</p>" : "") + splitBlock(q, r);
    }
    function qCard(q, i, r, mine, open) {
      var rv = q.reveal && q.correct, has = mine && mine.length;
      var badges = (has ? '<span class="qcb"><span class="qcl">' + (UL === "en" ? "You" : "Ty") + "</span>" + mine.map(function (k) { return lbadge(k, rv && same(mine, q.correct) ? "okme" : "me"); }).join("") + "</span>" : '<span class="qcb muted small">' + t("noAns") + "</span>") +
        (rv && !(has && same(mine, q.correct)) ? '<span class="qcb"><span class="qcl">✓</span>' + q.correct.map(function (k) { return lbadge(k, "ok"); }).join("") + "</span>" : "") +
        (r && has && mine.length === 1 && r.n ? '<span class="qcs">' + t("sameShort", Math.round(100 * (r.c[mine[0]] || 0) / r.n)) + "</span>" : "");
      return '<div class="qc' + (open ? " open" : "") + '"><button class="qch" data-qc="' + esc(q.id) + '" aria-expanded="' + !!open + '"><span class="qcn">' + (i + 1) + '</span><span class="qct">' +
        (tx(q, "sub") ? "<b>" + esc(tx(q, "sub")) + "</b> " : "") + esc(tx(q, "text")) + '</span></button><div class="qcr">' + badges + "</div>" +
        (open ? (r ? optRows(q, r.c, r.n, mine, true) : "") + (q.reveal && tx(q, "explain") ? '<p class="solu"><b>' + t("solution") + "</b> " + esc(tx(q, "explain")) + "</p>" : "") + (r ? splitBlock(q, r) : "") : "") + "</div>";
    }
    function sumCard(qs, my) {
      var rv = qs.some(function (q) { return q.reveal && q.correct; });
      var answered = qs.filter(function (q) { return my[q.id] && my[q.id].length; }).length;
      var big = rv ? qs.filter(function (q) { return same(my[q.id], q.correct); }).length : answered;
      return '<section class="hcard"><span class="hce">' + t("yourResult") + '</span><p class="hcbig">' + big + "<small>" + t("of") + qs.length + "</small></p><p class=\"hcs\">" + (rv ? t("matchedSol") : t("yourAnsCount")) + "</p></section>";
    }
    function groupResults(b, qs) {
      qs = qs || b.questions; var res = S.sess.res || {};
      if (!qs.some(function (q) { return res[q.id]; })) return gmini("results") + '<p class="muted">' + t("resSoon") + "</p>";
      S.qcOpen = S.qcOpen || {};
      return sumCard(qs, S.my) + '<p class="small muted">' + t("tapForAll") + "</p>" + qs.map(function (q, i) { return qCard(q, i, res[q.id], S.my[q.id], S.qcOpen[q.id] !== false); }).join("");
    }

    function focusQs(s) {
      return (s.focus || []).map(function (id) { return qById(S.lec, id); }).filter(function (q) { return q && visOf(s, q.id).w && s.res && s.res[q.id]; });
    }
    function focusView(qs) {
      var s = S.sess, b = blockOfQ(S.lec, qs[0]), nmax = 0;
      var cards = qs.map(function (q) {
        var v = visOf(s, q.id), r = s.res[q.id], q2 = Object.assign({}, q, { reveal: v.c }), mine = S.my[q.id];
        if (r.n > nmax) nmax = r.n;
        var split = v.p ? '<section class="splitsec">' + profOf(S.lec).filter(function (d) { return !(q.noSplit && q.noSplit.indexOf(d.id) >= 0); }).map(function (d) { return splitSimple(q, r, d, v.c); }).join("") + "</section>" : "";
        return '<section class="gsec fq"><span class="ge">' + t("groupHow", r.n + " " + osob(r.n)) + "</span>" + qText(q) + optRows(q2, r.c, r.n, mine, true) +
          (v.c && tx(q, "explain") ? '<p class="solu"><b>' + t("solution") + "</b> " + esc(tx(q, "explain")) + "</p>" : "") + split + "</section>";
      }).join("");
      return strip(b, nmax ? esc(t("nAnswers", nmax)) : "") + '<div class="body">' + gmini("results") + cards + "</div>";
    }
    /* początek odliczania: z czasu zapisanego przez prowadzącą (cd.end), jeśli zegary się zgadzają; inaczej od chwili odebrania, zapamiętanej na wypadek odświeżenia */
    function cdStartOf(cd) {
      var now = Date.now(), k = "nz:cd:" + cd.id, st = null;
      if (cd.end) { var rem = cd.end - now; if (rem > -15000 && rem < cd.sec * 1000 + 2000) st = cd.end - cd.sec * 1000; }
      if (st == null) { try { st = +sessionStorage.getItem(k) || null; } catch (e) {} }
      if (st == null) st = now;
      try { sessionStorage.setItem(k, String(st)); } catch (e) {}
      return st;
    }
    function cdOver() { var s = S.sess; return !!(s && s.phase === "open" && s.cd && s.cd.id === S.cdId && Date.now() - S.cdStart >= s.cd.sec * 1000); }
    function cdText() {
      var s = S.sess; if (!s || !s.cd || s.cd.id !== S.cdId) return "";
      var left = Math.ceil(s.cd.sec - (Date.now() - S.cdStart) / 1000);
      return left > 0 ? String(left) : t("cdClose");
    }
    function cdBadge() {
      var s = S.sess; if (!s || s.phase !== "open" || !s.cd || s.cd.id !== S.cdId) return "";
      var x = cdText();
      return '<div class="cdx' + (/^\d+$/.test(x) ? "" : " end") + '" id="cdx" aria-hidden="true"><small>' + t("cdLabel") + "</small><b>" + esc(x) + "</b></div>";
    }
    setInterval(function () {
      var e = document.getElementById("cdx"); if (!e) return;
      var x = cdText(), b = e.querySelector("b"); if (b && b.textContent !== x) { b.textContent = x; e.classList.toggle("end", !/^\d+$/.test(x)); }
    }, 200);
    function live() {
      var s = S.sess; S.bar = ""; S.ukWant = null;
      if (!s) return noSession();
      var it = S.items[s.cur];
      if (s.phase === "end") return endView();
      /* seria: kilka kroków otwartych razem z panelu */
      if (s.phase === "open" && s.series && s.series.length && s.openQs && s.series.every(function (id) { return s.openQs[id]; }) && !(it && it.type === "umowa")) {
        var sq = s.series.map(function (id) { return qById(S.lec, id); }).filter(Boolean);
        if (sq.length) it = { type: "group", block: blockOfQ(S.lec, sq[0]), qs: sq, part: true, key: "series" };
      }
      /* wyniki pokazane z panelu zostają na telefonie, aż prowadząca otworzy kolejne głosowanie */
      var fqs = focusQs(s);
      if (fqs.length && ["closed", "results", "pause", "ready"].indexOf(s.phase) >= 0 && !(it && it.type === "umowa")) return focusView(fqs);
      if (!it || s.phase === "lobby") return hero(S.lec.image, tx(S.lec, "subtitle"), tx(S.lec, "title"), true) +
        '<div class="body">' + holder("lobby", "", "", t("keepOpen")) + (S.profAuto ? '<p class="small muted center">' + esc(t("profAutoNote")) + "</p>" : "") + "</div>";
      if (s.phase === "pause") return '<div class="body">' + holder("pause") + "</div>";
      var b = it.block;
      if (it.type === "intro") return strip(b) + '<div class="body">' + holder("intro", "", tx(b, "intro")) + "</div>";
      if (s.phase === "ready") return strip(b) + '<div class="body">' + holder("ready", "", b.mode === "dopasuj" ? tx(b, "lead") : tx(b, "lead")) + "</div>";
      if (it.type === "umowa") {
        var g = s.res && s.res[b.id];
        S.ukWant = { b: b, etap: { open: "otwarte", closed: "zamkniete", results: "wyniki" }[s.phase] || "zamkniete" };
        var lv = s.live && s.live.k === b.id && s.live.N ? s.live : null;
        return strip(b, s.phase === "open" && lv ? esc(t("ukLive", lv.n, lv.N)) : s.phase === "results" && g && g.n ? esc(g.n + " " + plural(g.n, "ukW")) : "");
      }
      if (it.type === "group") {
        var qs = qsOf(it), done = qs.filter(function (q) { return S.my[q.id]; }).length;
        if (s.phase === "open" && isDone(b.id)) return strip(b, liveRight(b.id)) + '<div class="body">' + guide("saved", true) + '<p class="center">' + t("myProgress", done, qs.length) + '</p><p class="center muted small">' + t("waitOthers") + "</p></div>";
        if (s.phase === "open") {
          S.bar = doneBtn(b.id, qs.length - done);
          var prog = '<div class="gprog" aria-hidden="true"><i style="width:' + Math.round(100 * done / qs.length) + '%"></i></div>';
          if (b.mode === "dopasuj") return strip(b, esc(t("myProgress", done, qs.length))) + prog + matchView(b, qs, done);
          return strip(b, esc(t("myProgress", done, qs.length))) + prog + '<div class="body">' + (tx(b, "lead") ? '<p class="lead2">' + esc(tx(b, "lead")) + "</p>" : "") +
            qs.map(function (q, i) { return '<div class="q"><p class="num">' + (it.part ? (b.questions.indexOf(q) + 1) + t("of") + b.questions.length : (i + 1) + t("of") + qs.length) + "</p>" + (tx(q, "sub") ? '<p class="qsub">' + esc(tx(q, "sub")) + "</p>" : "") + '<p class="txt">' + esc(tx(q, "text")) + "</p>" + optionBtns(q, true) + "</div>"; }).join("") +
            (S.msg ? '<div class="note mag">' + esc(S.msg) + "</div>" : "") + '<p class="muted small">' + t("eachSaves") + "</p>" + (liveRight(b.id) ? '<p class="livec">' + liveRight(b.id) + "</p>" : "") + "</div>";
        }
        if (s.phase === "closed") return strip(b) + '<div class="body">' + guide("closed", true) + '<p class="center">' + t("myProgress", done, qs.length) + "</p></div>";
        if (canSplit(qs)) S.bar = splitBtn();
        var nres = 0; qs.forEach(function (q) { var r = s.res && s.res[q.id]; if (r && r.n > nres) nres = r.n; });
        return strip(b, nres ? esc(t("nAnswers", nres)) : "") + '<div class="body">' + groupResults(b, qs) + "</div>";
      }
      var q = it.q;
      if (s.phase === "open" && isDone(q.id)) return strip(b, liveRight(q.id)) + '<div class="body">' + guide("saved", true) + '<p class="center muted small">' + t("waitOthers") + "</p></div>";
      if (s.phase === "open") {
        var has = (S.my[q.id] || []).length;
        S.bar = has ? doneBtn(q.id, 0) : '<button class="btn off" disabled>' + t("pickFirst") + "</button>";
        return strip(b, liveRight(q.id)) + '<div class="body">' + (tx(b, "lead") ? '<p class="lead2">' + esc(tx(b, "lead")) + "</p>" : "") + qText(q) + (q.multi ? '<p class="small muted">' + t("multiNote") + "</p>" : "") + optionBtns(q, true) +
          (S.msg ? '<div class="note mag">' + esc(S.msg) + "</div>" : "") + "</div>";
      }
      if (s.phase === "closed") return strip(b) + '<div class="body">' + gmini("closed") + qText(q) + optionBtns(q, false) + "</div>";
      if (canSplit([q])) S.bar = splitBtn();
      var rq = s.res && s.res[q.id];
      return strip(b, rq ? esc(t("nAnswers", rq.n)) : "") + '<div class="body">' + singleResults(q) + "</div>";
    }
    function splitBtn() { return '<button class="btn ghost2" id="splitbtn" aria-expanded="' + !!S.showSplit + '">' + (S.showSplit ? t("hideSplit") : t("showSplit")) + "</button>"; }
    var MCOL = [["#1b64be", "#fff"], ["#f47230", "#141414"], ["#6a4ce2", "#fff"], ["#f2a600", "#141414"], ["#ee7fac", "#141414"], ["#b8860b", "#141414"]];
    function mStyle(i) { var c = MCOL[i % MCOL.length]; return "--c:" + c[0] + ";--ct:" + c[1]; }
    function matchView(b, qs, done) {
      var opts = tx(qs[0], "options"), order = b.order || opts.map(function (o, i) { return i; });
      var free = qs.filter(function (q) { return !S.my[q.id]; })[0];
      if (!S.mSel || !qs.some(function (q) { return q.id === S.mSel; })) S.mSel = (free || qs[0]).id;
      var selI = qs.map(function (q) { return q.id; }).indexOf(S.mSel), used = {};
      qs.forEach(function (q, i) { var m = S.my[q.id]; if (m && m.length) (used[m[0]] = used[m[0]] || []).push(i + 1); });
      var dup = Object.keys(used).some(function (k) { return used[k].length > 1; });
      var chips = order.map(function (i) {
        var u = used[i] || [];
        return '<button class="mc' + (u.length ? " used" : "") + '" style="' + mStyle(i) + '" data-mc="' + i + '"><span class="sw" aria-hidden="true">' + (u.length ? "✓" : "") + "</span>" + esc(opts[i]) + "</button>";
      }).join("");
      var evs = qs.map(function (q, i) {
        var m = S.my[q.id], on = q.id === S.mSel, st = S.st[q.id];
        return '<button class="mev' + (on ? " on" : "") + (m ? " has" : "") + '"' + (m ? ' style="' + mStyle(m[0]) + '"' : "") + ' data-mev="' + esc(q.id) + '" aria-pressed="' + on + '">' +
          '<span class="mtop"><span class="mnum">' + (i + 1) + "</span>" + (tx(q, "sub") ? "<b>" + esc(tx(q, "sub")) + "</b>" : "") + "</span>" +
          '<span class="mtx">' + esc(tx(q, "text")) + "</span>" +
          '<span class="mto">' + (m ? '<span class="pill">' + esc(opts[m[0]]) + "</span>" : on ? '<span class="pick">' + t("matchNow") + "</span>" : '<span class="pick off">' + t("matchPick") + "</span>") + (st === "sending" ? " …" : st === "err" ? " !" : "") + "</span></button>";
      }).join("");
      return '<div class="sticky mbar"><p class="small"><b>' + t("matchFor", selI + 1) + '</b></p><div class="mchips" role="group">' + chips + "</div></div>" +
        '<div class="body"><p class="lead2">' + esc(tx(b, "lead") || "") + '</p><p class="small muted">' + t("matchHow") + "</p>" + evs +
        (dup ? '<div class="note yel">' + t("matchDup") + "</div>" : "") +
        (S.msg ? '<div class="note mag">' + esc(S.msg) + "</div>" : "") +
        '<p class="muted small">' + t("eachSaves") + "</p>" + (liveRight(b.id) ? '<p class="livec">' + liveRight(b.id) + "</p>" : "") + "</div>";
    }
    function matchPick(i) {
      var it = S.items[S.sess.cur], qs = it.block.questions, q = qs.filter(function (x) { return x.id === S.mSel; })[0];
      if (!q) return;
      var prev = S.my[q.id] && S.my[q.id][0], other = qs.filter(function (x) { return x !== q && S.my[x.id] && S.my[x.id][0] === i; })[0];
      if (prev === i) return;
      var jobs = [submit(q, [i])];
      if (other && prev !== undefined) jobs.push(submit(other, [prev]));
      var next = qs.filter(function (x) { return !S.my[x.id]; })[0];
      if (next) S.mSel = next.id;
      Promise.all(jobs).catch(function () {}); render();
    }

    /* ---------- historia ćwiczeń na telefonie ---------- */
    var HKEY = "nz:hist";
    function histAll() { return store.get(HKEY) || {}; }
    function histRec(extra) {
      if (PREVIEW || !S.sess || !S.nick || S.run === null) return;
      var h = histAll(), k = code + ":" + S.run, e = h[k] || { code: code, run: S.run, lec: S.sess.lecture, at: Date.now(), asked: [] };
      e.my = S.my; e.lec = S.sess.lecture;
      if (extra) e.asked = (e.asked || []).concat([extra]).slice(-10);
      h[k] = e;
      var keys = Object.keys(h).sort(function (a, b) { return h[b].at - h[a].at; });
      keys.slice(30).forEach(function (x) { delete h[x]; });
      store.set(HKEY, h);
    }
    function fmtDate(ms) { try { return new Date(ms).toLocaleDateString(UL === "en" ? "en-GB" : "pl-PL", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return ""; } }
    function openHist(key) {
      var old = document.getElementById("sheet"); if (old) old.remove();
      var d = document.createElement("div"); d.id = "sheet"; d.className = "sheetbg full";
      var delArm = false, arch = {};
      var close = function () { d.remove(); };
      var blocksOf = function (e) {
        var L = window.WYKLADY[e.lec]; if (!L) return [];
        return L.blocks.filter(function (b) { return b.mode === "umowa" ? !!(e.my && e.my[b.id + "_wybory"]) : b.questions.some(function (q) { return e.my && e.my[q.id] && e.my[q.id].length; }); });
      };
      var list = function () {
        var h = histAll(), keys = Object.keys(h).sort(function (a, b) { return h[b].at - h[a].at; });
        var body = keys.map(function (k) {
          var e = h[k], L = window.WYKLADY[e.lec], bl = blocksOf(e);
          if (!L || !bl.length) return "";
          return '<section class="hsec"><p class="hdate">' + esc(fmtDate(e.at)) + '</p><h3 class="hlec">' + esc(tx(L, "title")) + "</h3>" +
            bl.map(function (b) {
              var n = b.questions.length, a = b.questions.filter(function (q) { return e.my[q.id] && e.my[q.id].length; }).length;
              var sub = b.mode === "umowa" ? t("histUk") : n + " " + plural(n, "qWord") + " · " + a + " " + plural(a, "aWord");
              return '<button class="hrow" data-hk="' + esc(k) + '" data-hb="' + esc(b.id) + '"><span class="hrt">' + esc(tx(b, "title")) + '</span><span class="hrs">' + esc(sub) + '</span><span class="hra" aria-hidden="true">›</span></button>';
            }).join("") + "</section>";
        }).join("");
        d.innerHTML = '<div class="sheet long" role="dialog" aria-modal="true" aria-labelledby="hs-t"><div class="hhead"><h2 id="hs-t">' + t("histTitle") + '</h2><button class="btn ghost small" id="hsclose">' + t("close") + "</button></div>" +
          '<p class="small muted">' + t("histNote") + "</p>" + (body || '<p class="muted">' + t("histEmpty") + "</p>") +
          (body ? '<button class="linkbtn danger" id="hsdel">' + (delArm ? t("histDelArm") : t("histDel")) + "</button>" : "") + "</div>";
        d.querySelector("#hsclose").onclick = close;
        var del = d.querySelector("#hsdel"); if (del) del.onclick = function () { if (!delArm) { delArm = true; list(); return; } store.set(HKEY, {}); try { localStorage.removeItem(profMemKey()); localStorage.removeItem("nz:lastprof"); } catch (e) {} delArm = false; list(); };
        d.querySelectorAll("[data-hk]").forEach(function (x) { x.onclick = function () { game(x.getAttribute("data-hk"), x.getAttribute("data-hb")); }; });
      };
      var game = function (k, bid, openQ) {
        var e = histAll()[k], L = e && window.WYKLADY[e.lec], b = L && L.blocks.filter(function (x) { return x.id === bid; })[0];
        if (!b) { list(); return; }
        openQ = openQ || {};
        var draw = function (a) {
          var pub = !!(a && a.pub), res = (pub && a.res) || {}, has = !!(a && a.res && a.res[b.id]);
          if (b.mode === "umowa") {
            d.innerHTML = '<div class="sheet long ukhsheet" role="dialog" aria-modal="true" aria-labelledby="hs-t"><button class="linkbtn" id="hsback">' + t("histBack") + '</button><p class="hdate">' + esc(tx(L, "title")) + " · " + esc(fmtDate(e.at)) + '</p><h2 id="hs-t">' + esc(tx(b, "title")) + "</h2>" +
              (has ? (pub ? "" : '<div class="note yel">' + t("histHidden") + "</div>") : '<div class="note yel">' + t("histUkWait") + "</div>") + '<div id="hsuk"></div></div>';
            d.querySelector("#hsback").onclick = list;
            var hel = ukHost(); d.querySelector("#hsuk").appendChild(hel);
            ukMount(hel, { tryb: "aplikacja", etap: has ? "wyniki" : "zamkniete", jasny: true, jezyk: S.ukLang || UL, klucz: ukStoreKey(e.code, e.run), ziarno: be.uid(),
              wyslane: { wybory: e.my[b.id + "_wybory"], flagi: e.my[b.id + "_flagi"] || [] }, grupa: pub ? res[b.id] : undefined, kluczUrl: "umowa-klucz.js" });
            return;
          }
          d.innerHTML = '<div class="sheet long" role="dialog" aria-modal="true" aria-labelledby="hs-t"><button class="linkbtn" id="hsback">' + t("histBack") + '</button><p class="hdate">' + esc(tx(L, "title")) + " · " + esc(fmtDate(e.at)) + '</p><h2 id="hs-t">' + esc(tx(b, "title")) + "</h2>" +
            sumCard(b.questions, e.my || {}) + (pub && a.summary && a.summary.n ? '<div class="note">' + t("histSum", String(a.summary.avg).replace(".", UL === "en" ? "." : ","), a.summary.of, a.summary.max) + "</div>" : "") +
            (pub ? '<p class="small muted">' + t("tapForAll") + "</p>" : '<div class="note yel">' + t(a ? "histHidden" : "histWait") + "</div>") +
            b.questions.map(function (q, i) { return qCard(q, i, res[q.id], (e.my || {})[q.id], openQ[q.id] !== false); }).join("") + "</div>";
          d.querySelector("#hsback").onclick = list;
          d.querySelectorAll("[data-qc]").forEach(function (x) { x.onclick = function () { var id = x.getAttribute("data-qc"); openQ[id] = openQ[id] === false; draw(a); }; });
        };
        if (arch[k] !== undefined) return draw(arch[k]);
        d.innerHTML = '<div class="sheet long"><p class="muted">' + t("histLoading") + "</p></div>";
        be.getArchive(e.code + "_" + e.run).then(function (a) { arch[k] = a || null; draw(arch[k]); }).catch(function (er) { console.error(er); arch[k] = null; draw(null); });
      };
      d.onclick = function (ev) { if (ev.target === d) close(); };
      document.body.appendChild(d);
      if (key && histAll()[key]) { var bl = blocksOf(histAll()[key]); if (bl.length === 1) game(key, bl[0].id); else list(); } else list();
    }

    function doneBtn(k, missing) {
      var armed = S.endArmQ === k && missing > 0;
      return '<button class="btn' + (armed ? " arm" : "") + '" data-done="' + esc(k) + '" data-missing="' + missing + '">' + (armed ? t("doneArm", missing) : t("done")) + "</button>";
    }
    function noSession() {
      return hero("cover.jpg", t("codeEy") + code, t("noSess"), true) + '<div class="body"><p>' + t("noSessTxt", "<b>" + esc(code) + "</b>") + '</p><button class="btn ghost" id="othercode">' + t("otherCode") + "</button></div>";
    }

    function endView() {
      var n = Object.keys(S.my || {}).filter(function (k) { return !/_flagi$/.test(k); }).length;
      var hk = code + ":" + S.run, has = !PREVIEW && histAll()[hk];
      return hero(S.lec.image, t("endEy"), t("thanks"), true) + '<div class="body">' + guide("end", true) + (n ? '<p class="center">' + t("endCount") + "<b>" + n + "</b>.</p>" : "") +
        (has ? '<button class="btn" id="histopen" data-h="' + esc(hk) + '">' + t("histOpen") + "</button>" : "") + "</div>";
    }

    function render() {
      if (!S.loaded) return;
      if (!S.meReady) return;
      if (!S.sess) { $app.innerHTML = '<div class="st">' + demoBadge() + noSession() + "</div>"; var oc = document.getElementById("othercode"); if (oc) oc.onclick = function () { location.search = ""; }; return; }
      if (!S.me) { if (document.getElementById("ob")) return; return obNickView(); }
      if (!S.nick) {
        if (!S.sess || S.sess.phase === "end") { S.nick = null; }
        else if (profNeed().length) { if (document.getElementById("ob")) return; return profileView(); }
        else if (profOf(S.lec).length) { S.profAuto = true; finishJoin(profClean()); return; }
        else { finishJoin({}); return; }
      }
      var ae = document.activeElement, fq = ae && ae.getAttribute ? (ae.getAttribute("data-q") ? '[data-q="' + ae.getAttribute("data-q") + '"][data-i="' + ae.getAttribute("data-i") + '"]' : ae.id ? "#" + ae.id : ae.getAttribute("data-done") ? '[data-done="' + ae.getAttribute("data-done") + '"]' : null) : null;
      var y = window.scrollY, html = live(), s = S.sess || {};
      var shown = (s.shown || []).filter(function (q) { return !S.hideShown[q.id]; }).map(function (q) { return '<div class="shown"><button class="shx" data-hide="' + esc(q.id) + '" aria-label="' + t("hideAria") + '">' + t("hide") + '</button><p class="eyebrow">' + t("fromRoom") + "</p><p>" + esc(tx(q, "text")) + "</p></div>"; }).join("");
      var canAsk = !PREVIEW && S.sess && s.phase !== "end";
      var wait = Math.ceil((S.askUntil - Date.now()) / 1000);
      var prim = S.bar || "";
      var askB = canAsk ? '<button id="askbtn" class="' + (prim ? "askc" : "askw") + '"' + (wait > 0 ? " disabled" : "") + (prim ? ' aria-label="' + esc(wait > 0 ? t("askNext", wait) : t("ask")) + '"' : "") + ">" + ICON.chat + "<span>" + (wait > 0 ? (prim ? wait + " s" : t("askNext", wait)) : (prim ? t("askShort") : t("ask"))) + "</span></button>" : "";
      var bar = prim || askB ? '<div class="askbar">' + (S.askMsg ? '<p class="askmsg">' + esc(S.askMsg) + "</p>" : "") + '<div class="abrow">' + prim + askB + "</div></div>" : "";
      var ph = s.phase || "lobby";
      if (S.sess && ["closed", "pause", "ready"].indexOf(ph) >= 0 && focusQs(S.sess).length) ph = "results";
      var me = PREVIEW ? "" : '<div class="mebar">' + avImg(S.me) + "<b>" + esc(S.me.nick) + '</b><span class="phpill ' + ph + '" role="status">' + esc(phWord(ph)) + '</span><button id="mebtn">' + t("myProfile") + "</button></div>";
      var head = demoBadge() + cdBadge() + me + (shown ? '<div class="shownwrap">' + shown + "</div>" : "") + html, uk = S.ukWant, ukK = uk ? ukKey(uk) : null;
      var slot = uk && document.getElementById("ukslot");
      if (uk && slot && S.ukEl && S.ukK === ukK && S.ukEl.parentNode === slot) {
        /* ta sama umowa na ekranie: zmieniamy tylko paski wokół niej, żeby nie zamknąć listy wariantów ani pola notatki */
        var st0 = slot.parentNode;
        Array.prototype.slice.call(st0.children).forEach(function (c) { if (c !== slot) st0.removeChild(c); });
        var tmp = document.createElement("div"); tmp.innerHTML = head;
        while (tmp.firstChild) st0.insertBefore(tmp.firstChild, slot);
        var ob = $app.querySelector(".askbar"); if (ob) ob.parentNode.removeChild(ob);
        if (bar) $app.insertAdjacentHTML("beforeend", bar);
        sendAck(); bind(); return;
      }
      $app.innerHTML = '<div class="st' + (bar ? " hasbar" : "") + '">' + head + (uk ? '<div id="ukslot"></div>' : "") + "</div>" + bar;
      if (uk) attachUk(uk, ukK);
      sendAck();
      var rk = stepKey(S.sess); if (rk && rk === S.rStep) window.scrollTo(0, y); else window.scrollTo(0, 0); S.rStep = rk;
      bind();
      if (fq) { var fe = $app.querySelector(fq); if (fe) try { fe.focus({ preventScroll: true }); } catch (e) {} }
    }

    /* ---------- gra „umowa”: moduł UmowaReels z umowa.js ---------- */
    function ukSent(b) { var w = S.my[b.id + "_wybory"], f = S.my[b.id + "_flagi"]; return w && f ? { wybory: w, flagi: f } : undefined; }
    function ukKey(uk) {
      var s = S.sess || {}, g = s.res && s.res[uk.b.id];
      return [code, S.run, uk.b.id, uk.etap, s.openSeq || 0, uk.etap === "wyniki" && g ? [g.n, g.mediana, g.max, (g.ranking || []).length].join(",") : "", ukSent(uk.b) ? 1 : 0].join("|");
    }
    function ukStoreKey(c, run) { return PREVIEW ? "nz:umowa:podglad:" + c + ":" + run : "nz:umowa:" + c + ":" + run + ":" + be.uid(); }
    function ukHost() {
      var el = document.createElement("div"); el.className = "ukhost";
      el.addEventListener("click", function (e) {
        var lb = e.target.closest("[data-lang]"); if (lb) S.ukLang = lb.getAttribute("data-lang");
        var nb = e.target.closest("[data-ukh]"); if (nb) ukJump(el, nb.getAttribute("data-ukh"));
      });
      if (window.MutationObserver) new MutationObserver(function () { ukNav(el); ukDist(el); }).observe(el, { childList: true, subtree: true });
      return el;
    }
    function ukNav(el) {
      var bar = el.querySelector(".uk-bar"); if (!bar || bar.querySelector(".uknav")) return;
      var hs = el.querySelectorAll(".uk-sheet .uk-h3"), res = el.querySelector(".uk-res");
      var btns = (res ? '<button type="button" class="ukres" data-ukh="res">' + esc(t("ukScore")) + "</button>" : "") +
        Array.prototype.map.call(hs, function (h, i) { var a = h.firstChild ? h.firstChild.textContent : "§ " + (i + 1), sm = h.querySelector("small"); return '<button type="button" data-ukh="' + i + '" aria-label="' + esc(a + (sm ? ", " + sm.textContent : "")) + '">' + esc(a) + "</button>"; }).join("");
      bar.insertAdjacentHTML("beforeend", '<nav class="uknav" aria-label="' + esc(t("ukNav")) + '">' + btns + "</nav>");
    }
    /* wynik studenta na tle grupy: słupki rozkładu punktów z res.umowa, własny słupek wyróżniony */
    function ukDist(el) {
      var g = el._ukg, res = el.querySelector(".uk-res");
      if (!g || !g.n || !g.rozklad || !res || res.querySelector(".ukdist")) return;
      var bb = res.querySelector(".uk-bilans b"); if (!bb) return;
      var me = parseInt(bb.textContent.replace("\u2212", "-"), 10), lo = Math.min(g.minimum != null ? g.minimum : -3, g.min != null ? g.min : 0), hi = g.maksimum || 30, mx = 1;
      for (var v = lo; v <= hi; v++) mx = Math.max(mx, g.rozklad[v] || g.rozklad[String(v)] || 0);
      var med = g.mediana != null ? Math.floor(g.mediana) : null, cols = "";
      for (var x = lo; x <= hi; x++) {
        var c = g.rozklad[x] || g.rozklad[String(x)] || 0, isMe = x === me;
        cols += '<div class="udc' + (isMe ? " me" : "") + (x === med ? " med" : "") + '">' + (isMe ? '<em>' + esc(t("ukYou")) + "</em>" : "") + '<i style="height:' + (c ? Math.max(4, Math.round(80 * c / mx)) : 0) + 'px"></i><span>' + (x % 5 === 0 || isMe ? String(x).replace("-", "\u2212") : "") + "</span></div>";
      }
      var box = document.createElement("div"); box.className = "ukdist";
      box.innerHTML = '<p class="udt">' + esc(t("ukDistT")) + '</p><div class="udcols" role="img" aria-label="' + esc(t("ukDistAria", me, String(g.mediana).replace(".", ","), g.n)) + '">' + cols + '</div><p class="udcap">' + esc(t("ukDistCap")) + "</p>";
      var h3s = res.querySelectorAll("h3"); res.insertBefore(box, h3s[1] || null);
    }
    function ukJump(el, k) {
      var tg = k === "res" ? el.querySelector(".uk-res") : el.querySelectorAll(".uk-sheet .uk-h3")[+k], bar = el.querySelector(".uk-bar");
      if (!tg) return;
      var sc = el.closest(".sheet"), off = (bar ? bar.getBoundingClientRect().height : 0) + (sc ? 8 : 64);
      if (sc) sc.scrollTop += tg.getBoundingClientRect().top - sc.getBoundingClientRect().top - off;
      else window.scrollTo(0, window.scrollY + tg.getBoundingClientRect().top - off);
      tg.setAttribute("tabindex", "-1"); try { tg.focus({ preventScroll: true }); } catch (er) {}
    }
    function ukMount(el, o) {
      el._ukg = o.etap === "wyniki" ? o.grupa : null;
      if (!window.UmowaReels) { el.innerHTML = '<p class="body">' + esc(t("ukMissing")) + "</p>"; return; }
      window.UmowaReels.mount(el, o); ukNav(el);
    }
    function attachUk(uk, k) {
      var slot = document.getElementById("ukslot"), b = uk.b, fresh = !S.ukEl || S.ukK !== k;
      if (!S.ukEl) S.ukEl = ukHost();
      slot.appendChild(S.ukEl);
      if (!fresh) return;
      S.ukK = k;
      var g = S.sess.res && S.sess.res[b.id];
      ukMount(S.ukEl, {
        tryb: "aplikacja", etap: uk.etap, jasny: true, jezyk: S.ukLang || UL,
        klucz: ukStoreKey(code, S.run), ziarno: PREVIEW ? "podglad" : be.uid(),
        wyslane: ukSent(b), grupa: uk.etap === "wyniki" ? g : undefined, kluczUrl: "umowa-klucz.js",
        onWyslij: function (odp) {
          if (PREVIEW) { S.my[b.id + "_wybory"] = odp.wybory; S.my[b.id + "_flagi"] = odp.flagi; return Promise.resolve(); }
          return Promise.all([
            be.answer(code, { qid: b.id + "_wybory", blk: b.id, choice: odp.wybory }),
            be.answer(code, { qid: b.id + "_flagi", blk: b.id, choice: odp.flagi })
          ]).then(function () {
            S.my[b.id + "_wybory"] = odp.wybory; S.my[b.id + "_flagi"] = odp.flagi; store.set(myKey(), S.my);
            if (S.ukWant && S.ukWant.b === b) S.ukK = ukKey(S.ukWant);
            histRec(); say(t("ukSaid"));
          });
        }
      });
    }

    function stepKey(s) { return s ? [s.phase, s.cur, s.openSeq || 0].join(":") : ""; }
    function sendAck() {
      if (PREVIEW || !S.nick || !S.sess || !be.ack) return;
      var k = stepKey(S.sess); if (k === S.ackK) return;
      S.ackK = k; clearTimeout(S.ackT);
      S.ackT = setTimeout(function () { be.ack(code, k).catch(function (e) { console.error(e); S.ackK = null; }); }, 300);
    }
    function submit(q, choice) {
      if (cdOver()) { S.msg = t("cdClose"); render(); return Promise.resolve(); }
      var it = S.items[S.sess.cur];
      var prev = S.my[q.id];
      S.my[q.id] = choice; S.msg = "";
      /* podgląd w panelu: odpowiedź zostaje tylko w podglądzie, nie trafia do bazy */
      if (PREVIEW) { S.st[q.id] = "ok"; render(); return Promise.resolve(); }
      /* na telefonie zapisujemy odpowiedź dopiero po potwierdzeniu z bazy */
      S.st[q.id] = "sending"; render();
      return be.answer(code, { qid: q.id, blk: it.block.id, choice: choice }).then(function () {
        S.st[q.id] = "ok"; store.set(myKey(), S.my); histRec(); render(); say(t("saidSaved"));
      }, function (e) {
        console.error(e);
        if (prev) S.my[q.id] = prev; else delete S.my[q.id];
        store.set(myKey(), S.my); S.st[q.id] = "err";
        S.msg = t("ansErr");
        render(); say(S.msg); throw e;
      });
    }

    function openAsk() {
      if (document.getElementById("sheet")) return;
      var d = document.createElement("div"); d.id = "sheet"; d.className = "sheetbg";
      d.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t"><h2 id="sh-t">' + t("askTitle") + "</h2>" +
        '<p class="small muted">' + t("askNote") + "</p>" +
        '<textarea id="qtext" maxlength="300" rows="4" aria-label="' + t("askAria") + '"></textarea><p class="small muted" id="qcount">0 / 300</p>' +
        '<button class="btn" id="qsend">' + t("send") + '</button><button class="btn ghost" id="qcancel" style="margin-top:10px">' + t("cancel") + '</button><p class="small" id="qerr"></p></div>';
      document.body.appendChild(d);
      var ta = document.getElementById("qtext"); ta.focus();
      ta.oninput = function () { document.getElementById("qcount").textContent = ta.value.length + " / 300"; };
      var close = function () { d.remove(); };
      document.getElementById("qcancel").onclick = close;
      d.onclick = function (e) { if (e.target === d) close(); };
      document.getElementById("qsend").onclick = function () {
        var qt = ta.value.trim().replace(/\s+/g, " ");
        if (qt.length < 3) { document.getElementById("qerr").textContent = t("askShort"); return; }
        document.getElementById("qsend").disabled = true;
        be.ask(code, { text: qt, nick: (S.me && S.me.nick) || "", run: S.run }).then(function () {
          close(); histRec(qt); S.askUntil = Date.now() + 20000; S.askMsg = t("askSent");
          render();
          var tick = setInterval(function () {
            var w = Math.ceil((S.askUntil - Date.now()) / 1000), bt = document.getElementById("askbtn");
            if (w <= 0) { clearInterval(tick); S.askMsg = ""; render(); return; }
            if (bt) bt.textContent = t("askNext", w);
          }, 1000);
        }).catch(function (e) { console.error(e); document.getElementById("qsend").disabled = false; document.getElementById("qerr").textContent = t("askErr"); });
      };
    }

    function bind() {
      var ab = document.getElementById("askbtn"); if (ab && !PREVIEW) ab.onclick = openAsk;
      var oc = document.getElementById("othercode"); if (oc && !PREVIEW) oc.onclick = function () { location.search = ""; };
      $app.querySelectorAll("[data-hide]").forEach(function (b) { b.onclick = function () { S.hideShown[b.getAttribute("data-hide")] = 1; render(); }; });
      var mb = document.getElementById("mebtn"); if (mb && !PREVIEW) mb.onclick = profileSheet;
      var ho = document.getElementById("histopen"); if (ho && !PREVIEW) ho.onclick = function () { openHist(ho.getAttribute("data-h")); };
      var sb = document.getElementById("splitbtn"); if (sb) sb.onclick = function () { S.showSplit = !S.showSplit; render(); if (S.showSplit) setTimeout(function () { var e = $app.querySelector(".splitsec"); if (e) e.scrollIntoView({ behavior: "smooth", block: "start" }); }, 50); };
      $app.querySelectorAll("[data-qc]").forEach(function (x) { x.onclick = function () { var k = x.getAttribute("data-qc"); S.qcOpen = S.qcOpen || {}; S.qcOpen[k] = S.qcOpen[k] === false; render(); }; });
      $app.querySelectorAll("[data-mev]").forEach(function (x) { x.onclick = function () { S.mSel = x.getAttribute("data-mev"); render(); }; });
      $app.querySelectorAll("[data-mc]").forEach(function (x) { x.onclick = function () { matchPick(+x.getAttribute("data-mc")); }; });
      $app.querySelectorAll(".opt[data-q]").forEach(function (b) {
        b.onclick = function () {
          var qid = b.getAttribute("data-q"), i = +b.getAttribute("data-i");
          var q = allQuestions(S.lec).filter(function (x) { return x.id === qid; })[0];
          if (!q) return;
          if (q.multi) {
            var d = (S.draft[qid] || (S.my[qid] || []).slice());
            var k = d.indexOf(i); if (k >= 0) d.splice(k, 1); else d.push(i);
            S.draft[qid] = d;
            if (d.length) submit(q, d.slice().sort(function (x, y) { return x - y; })).catch(function () {}); else render();
          } else submit(q, [i]);
        };
      });
      $app.querySelectorAll("[data-done]").forEach(function (b) {
        b.onclick = function () {
          var k = b.getAttribute("data-done"), missing = +b.getAttribute("data-missing") || 0;
          if (missing > 0 && S.endArmQ !== k) { S.endArmQ = k; render(); setTimeout(function () { if (S.endArmQ === k) { S.endArmQ = null; render(); } }, 6000); return; }
          if (Object.keys(S.st).some(function (x) { return S.st[x] === "sending"; })) { S.msg = t("wait"); render(); return; }
          S.endArmQ = null; markDone(k); say(t("doneSay"));
        };
      });
    }

    if (!code) return askCode();
    be.init().then(function () {
      var LASTK = new URLSearchParams(location.search).get("u") ? "nz:pid:last:" + be.uid() : "nz:pid:last";
      var pid = PREVIEW ? null : store.get(pidKey()), last = PREVIEW ? null : store.get(LASTK);
      /* telefon dostał od Firebase nowy identyfikator, ale pamięta profil: dopisujemy nowy identyfikator do profilu zamiast prosić o nick */
      var relink = !pid && last;
      if (pid && !last) store.set(LASTK, pid);
      if (PREVIEW) { S.me = { pid: "", nick: t("previewNick"), av: AVATARS[0] }; S.meReady = true; }
      else (pid || last ? be.getProfile(pid || last).then(function (pr) {
        if (!pr || !relink) return pr;
        return be.recover(last).then(function () { store.set(pidKey(), last); return pr; }, function (e) { console.error(e); return null; });
      }) : Promise.resolve(null)).then(function (pr) {
        S.me = pr; S.meReady = true;
        if (pr && S.run !== null && store.get(joinedKey())) S.nick = pr.nick;
        render();
      }).catch(function () { S.meReady = true; render(); });
      be.watchSession(code, function (s) {
        S.sess = s;
        var cdNew = s && s.cd && s.phase === "open" && s.cd.id !== S.cdId;
        if (cdNew) { S.cdId = s.cd.id; S.cdStart = cdStartOf(s.cd); }
        var run = s ? (s.run || "") : null;
        if (s && run !== S.run) {
          S.run = run; S.nick = S.me && (PREVIEW || store.get(joinedKey())) ? S.me.nick : null; S.my = PREVIEW ? {} : store.get(myKey()) || {}; S.draft = {}; S.prof = {}; S.done = PREVIEW ? {} : store.get(doneKey()) || {};
          if (!PREVIEW) be.mine(code).then(function (m) { Object.keys(m).forEach(function (k) { S.my[k] = m[k]; }); store.set(myKey(), S.my); if (Object.keys(m).length) histRec(); render(); }).catch(function () {});
        }
        if (s && !langChosen && !PREVIEW) { UL = CL = s.lang === "en" ? "en" : "pl"; document.documentElement.lang = UL; }
        if (PREVIEW && s) { UL = CL = s.lang === "en" ? "en" : "pl"; document.documentElement.lang = UL; }
        if (cdNew) say(t("cdSay", Math.max(1, Math.ceil(s.cd.sec - (Date.now() - S.cdStart) / 1000))));
        if (s && (!S.lec || S.lec !== window.WYKLADY[s.lecture])) { S.lec = window.WYKLADY[s.lecture]; S.items = S.lec ? itemsOf(S.lec) : []; }
        if (s && !S.lec) return fail(t("unknownLec", s.lecture));
        if (!S.lec) S.lec = { title: "Wykład na żywo", subtitle: "Sesja " + code, image: "cover.jpg", blocks: [] };
        if (s && stepKey(s) !== S.lastStep) { S.lastStep = stepKey(s); S.showSplit = false; S.qcOpen = {}; }
        S.loaded = true; S.msg = ""; render();
      });
    }).catch(function (e) {
      console.error(e);
      if (e && e.code === "auth/too-many-requests") fail(t("tooMany"));
      else fail(t("connErr"));
    });
  }

  /* ==========================================================
     PANEL PROWADZĄCEJ
     ========================================================== */
  function Panel(be) {
    var P = { code: null, sess: null, lec: null, items: [], players: {}, answers: [], live: true, showNicks: false, qr: false, unA: null, unS: null, unP: null, unQ: null, aKey: null, qs: [], qOpen: false, qHidden: false, gOpen: false, gSel: null };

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
      var keys = Object.keys(window.WYKLADY || {});
      var defCode = function (k) { var l = window.WYKLADY[k]; if (l && l.code) return l.code; var A = "ABCDEFGHJKLMNPRSTUWXYZ23456789", c = ""; for (var i = 0; i < 4; i++) c += A[Math.floor(Math.random() * A.length)]; return c; };
      $app.innerHTML = '<div class="setup">' + demoBadge() + '<p class="eyebrow">Panel prowadzącej</p><h1>Sesja wykładu</h1>' +
        '<div class="field"><label for="lec">Wykład</label><select id="lec">' + keys.map(function (k) { return '<option value="' + esc(k) + '">' + esc(window.WYKLADY[k].title) + "</option>"; }).join("") + "</select></div>" +
        '<div class="field"><label for="kod">Kod sesji</label><input id="kod" maxlength="6" autocomplete="off" autocapitalize="characters"></div>' +
        '<div class="field"><label for="grp">Nazwa grupy (nieobowiązkowa)</label><input id="grp" maxlength="40" autocomplete="off" list="grnames" placeholder="wybierz z listy albo wpisz"><datalist id="grnames"><option value="Prawo"><option value="FOL"><option value="LEB"></datalist></div>' +
        '<div class="field"><label for="slang">Język sesji na telefonach</label><select id="slang"><option value="pl">Polski</option><option value="en">English</option></select></div>' +
        '<p class="small muted">Student może sam przełączyć język na swoim telefonie. Pytania pokazują się w wybranym języku, jeśli wykład ma tłumaczenie.</p>' +
        '<p class="small muted">Kod jest stały dla wykładu, więc kod QR na slajdzie zawsze prowadzi do tej sesji.</p>' +
        '<button class="btn" id="go">Dalej</button><div id="choice"></div><p class="muted small" id="err"></p>' +
        '<h2 style="margin-top:40px">Koniec semestru</h2><p class="small muted">Usuwa wszystkie profile studentów: nicki, awatary, zdjęcia i kody powrotu. Wyniki zbiorcze sesji zostają.</p><button class="btn ghost" id="purge">Usuń profile studentów</button><p class="small" id="purgemsg"></p></div>';
      var sel = document.getElementById("lec"), kod = document.getElementById("kod"), box = document.getElementById("choice"), err = document.getElementById("err");
      var pg = document.getElementById("purge"), pgArm = false;
      pg.onclick = function () {
        if (!pgArm) { pgArm = true; pg.textContent = "Kliknij jeszcze raz, aby usunąć wszystkie profile"; pg.classList.add("danger"); return; }
        pg.disabled = true;
        be.purgeProfiles().then(function (n) { document.getElementById("purgemsg").textContent = "Usunięto profile: " + n + "."; pg.textContent = "Usuń profile studentów"; pg.classList.remove("danger"); pgArm = false; pg.disabled = false; })
          .catch(function (e) { console.error(e); document.getElementById("purgemsg").textContent = "Nie udało się usunąć profili. Sprawdź reguły bazy."; pg.disabled = false; });
      };
      var slang = document.getElementById("slang");
      var defLang = function (k) { var l = window.WYKLADY[k]; return l && l.lang === "en" ? "en" : "pl"; };
      var preW = new URLSearchParams(location.search).get("wyklad"); if (preW && window.WYKLADY[preW]) sel.value = preW;
      kod.value = defCode(sel.value); slang.value = defLang(sel.value);
      sel.onchange = function () { kod.value = defCode(sel.value); slang.value = defLang(sel.value); box.innerHTML = ""; };
      var create = function (code, lec, existed) {
        err.textContent = "Przygotowuję sesję…";
        (existed ? parkSession(code, existed).catch(function (e) { console.error(e); }) : Promise.resolve()).then(function () { return existed ? be.updateSession(code, { phase: "end", open: null, openQs: {}, openMulti: [] }) : null; }).then(function () { return be.resetSession(code); }).then(function () {
          return be.createSession(code, { lecture: lec, cur: -1, phase: "lobby", open: null, openQs: {}, openMulti: [], res: {}, shown: [], run: Date.now().toString(36), lang: slang.value, group: document.getElementById("grp").value.trim().slice(0, 40) });
        }).then(function () { start(code); })
          .catch(function (e) { console.error(e); err.textContent = "Nie udało się utworzyć sesji. Sprawdź reguły bazy i adres e-mail."; });
      };
      document.getElementById("go").onclick = function () {
        var code = kod.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, ""), lec = sel.value;
        if (code.length < 3) { err.textContent = "Kod musi mieć od 3 do 6 znaków, tylko litery i cyfry."; return; }
        err.textContent = "";
        be.getSession(code).then(function (s) {
          if (!s) return create(code, lec);
          box.innerHTML = '<div class="note yel" style="margin-top:18px">Sesja ' + esc(code) + " już istnieje" + (s.phase === "end" ? " i jest zakończona" : "") + "." + (s.group ? " Ostatnia grupa to „" + esc(s.group) + "”." : "") + " Możesz do niej wrócić albo zacząć od zera z nową grupą. Start od zera odkłada obecną grupę razem z uczestnikami i odpowiedziami. Wrócisz do niej przyciskiem „Wznów tę grupę” w „Wyniki grup”.</div>" +
            '<button class="btn dark" id="cont">Wróć do tej sesji</button><button class="btn ghost" id="fresh" style="margin-top:10px">Zacznij od zera z nową grupą</button><button class="btn ghost" id="grlist" style="margin-top:10px">Wyniki grup</button>';
          document.getElementById("grlist").onclick = function () { openGroups(code); };
          document.getElementById("grlist").textContent = "Wyniki grup i wznawianie";
          document.getElementById("cont").onclick = function () { start(code); };
          var fr = document.getElementById("fresh"), armed = false;
          fr.onclick = function () {
            if (!armed) { armed = true; fr.textContent = "Kliknij jeszcze raz: odłóż tę grupę i zacznij od zera"; fr.classList.add("danger"); setTimeout(function () { armed = false; fr.textContent = "Zacznij od zera z nową grupą"; fr.classList.remove("danger"); }, 5000); return; }
            create(code, lec, s);
          };
        }).catch(function (e) { console.error(e); err.textContent = "Nie udało się sprawdzić sesji. Sprawdź połączenie."; });
      };
    }

    function preview(code) {
      var pv = document.getElementById("pv");
      if (!code) { if (pv) pv.remove(); document.body.classList.remove("haspv", "pvoff"); return; }
      var src = location.pathname + "?k=" + encodeURIComponent(code) + "&podglad=1";
      if (!pv) {
        pv = document.createElement("aside"); pv.id = "pv";
        pv.innerHTML = '<div class="pvh"><span>Podgląd telefonu</span><button id="pvwin">Otwórz osobno</button><button id="pvtog" aria-label="Schowaj podgląd">Schowaj</button></div>' +
          '<p class="pvnote">Możesz klikać jak student. Odpowiedzi z podglądu nie trafiają do bazy.</p><div class="pvphone"><iframe title="Podgląd ekranu studenta"></iframe></div>';
        document.body.appendChild(pv);
        pv.querySelector("#pvwin").onclick = function () { window.open(pv.querySelector("iframe").getAttribute("src"), "nzpodglad", "width=400,height=860"); };
        /* ramka ma szerokość prawdziwego telefonu (390 px) i jest pomniejszana do miejsca w panelu */
        var fit = function () {
          var box = pv.querySelector(".pvphone"), f = pv.querySelector("iframe"); if (!box.clientWidth) return;
          var sc = Math.min(1, box.clientWidth / 390);
          f.style.width = "390px"; f.style.height = Math.round(box.clientHeight / sc) + "px"; f.style.transform = "scale(" + sc + ")";
        };
        window.addEventListener("resize", fit); setTimeout(fit, 0); pv._fit = fit;
        pv.querySelector("#pvtog").onclick = function () { document.body.classList.toggle("pvoff"); pv.querySelector("#pvtog").textContent = document.body.classList.contains("pvoff") ? "Pokaż" : "Schowaj"; setTimeout(fit, 0); };
        if (window.innerWidth < 1100) { document.body.classList.add("pvoff"); pv.querySelector("#pvtog").textContent = "Pokaż"; }
      }
      var fr = pv.querySelector("iframe"); if (fr.getAttribute("src") !== src) fr.setAttribute("src", src);
      document.body.classList.add("haspv");
    }
    function start(code) {
      ukLoadKey();
      P.code = code; preview(PILOT || /[?&]nopv=1/.test(location.search) ? null : code); try { sessionStorage.setItem("nz:hostcode", code); } catch (e) {}
      if (!PILOT) { if (be.setActive) be.setActive(code).catch(function (e) { console.error(e); }); }
      else if (be.watchActive && !P.unActive) {
        var firstA = true;
        P.unActive = be.watchActive(function (a) {
          if (firstA) { firstA = false; return; }
          if (a && a.code && a.code !== P.code) { try { sessionStorage.setItem("nz:hostcode", a.code); } catch (e) {} location.replace(location.pathname + "#panel"); location.reload(); }
        });
      }
      [P.unS, P.unP, P.unA, P.unK].forEach(function (u) { if (u) u(); });
      P.acks = {}; if (be.watchAcks) P.unK = be.watchAcks(code, function (a) { P.acks = a || {}; render(); });
      P.unS = be.watchSession(code, function (s) {
        if (!s) { $app.innerHTML = '<div class="setup"><h1>Nie ma sesji ' + esc(code) + '</h1><button class="btn ghost" id="b">Wróć</button></div>'; document.getElementById("b").onclick = setup; return; }
        P.sess = s; P.lec = window.WYKLADY[s.lecture]; P.items = itemsOf(P.lec); CL = s.lang === "en" ? "en" : "pl";
        if (s.cd && s.phase === "open" && s.cd.id !== P.cdSeen) {
          var cid = s.cd.id, rem = s.cd.end ? s.cd.end - Date.now() : s.cd.sec * 1000;
          if (!(rem < s.cd.sec * 1000 + 2000)) rem = s.cd.sec * 1000;
          P.cdSeen = cid; P.cdStart = Date.now() - (s.cd.sec * 1000 - rem); P.cdSec = s.cd.sec;
          clearInterval(P.cdTick); P.cdTick = setInterval(function () {
            if (!P.sess || P.sess.phase !== "open" || !P.sess.cd || P.sess.cd.id !== cid) { clearInterval(P.cdTick); render(); return; }
            var l = cdLeft(); document.querySelectorAll(".cdnow").forEach(function (e) { e.innerHTML = l > 0 ? "Zamknięcie za <b>" + l + "</b> s" : "Zamykam…"; });
          }, 500);
          setTimeout(function () { var s2 = P.sess; if (s2 && s2.phase === "open" && s2.cd && s2.cd.id === cid) closeSteps(); }, Math.max(0, rem) + (P.cdMine === cid ? 700 : 3500));
        }
        if (P.firstS !== code) { P.firstS = code; P.view = s.cur < 0 ? "pulpit" : "gra"; P.sel = null; }
        else if (P.lastCur !== s.cur && s.cur >= 0) P.sel = s.cur; /* panel i pilot idą za krokiem, który ktoś otworzył */
        P.lastCur = s.cur;
        if (s.phase === "end" && P.lastPhase !== "end" && P.lastPhase) P.view = "pulpit";
        P.lastPhase = s.phase;
        watchAnswersFor(P.items[selIdx()]); render();
      });
      P.pReady = false;
      P.unP = be.watchPlayers(code, function (p) { P.players = p || {}; P.pReady = true; pushLive(); render(); });
      if (P.unQ) P.unQ();
      P.unQ = be.watchQuestions(code, function (list) { P.qs = (list || []).sort(function (a, b) { return a.at - b.at; }); render(); });
    }

    function watchAnswersFor(it) {
      /* w czasie głosowania panel i pilot słuchają odpowiedzi z otwartej gry, nawet gdy prowadząca ogląda inną */
      if (P.sess && P.sess.phase === "open" && P.items && P.items[P.sess.cur]) it = P.items[P.sess.cur];
      var key = it ? "blk:" + it.block.id : null;
      if (key === P.aKey) return;
      if (P.unA) { P.unA(); P.unA = null; }
      P.aKey = key; P.answers = [];
      if (!key) return;
      var f = key.split(":");
      P.aReady = false;
      P.unA = be.watchAnswers(P.code, f[0], f[1], function (list) { P.answers = list || []; P.aReady = true; pushLive(); render(); });
    }

    function upd(patch) { return be.updateSession(P.code, patch).catch(function (e) { console.error(e); alertBox("Nie udało się zapisać zmiany w bazie."); }); }
    function alertBox(t) { var d = document.createElement("div"); d.className = "demo"; d.style.background = "#F7C9DD"; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 4000); }

    function goTo(i) {
      if (P.sess && P.sess.phase === "end") { alertBox("Sesja jest zakończona. Aby zacząć ponownie, kliknij Zmień sesję."); return; }
      if (i < -1 || i >= P.items.length) return;
      var it = P.items[i], pre = openIdxs().length ? closePatch() : {};
      upd(Object.assign(pre, { cur: i, phase: i < 0 ? "lobby" : it.type === "intro" ? "intro" : "ready", open: null, openQs: {}, openMulti: [], split: null, series: null, seriesItems: null, cd: null }));
    }
    /* wyniki grupy trafiają do archives/{kod_przebieg}; nicki zostają tylko w panelu, archiwum ich nie zapisuje */
    function archiveSession(code, s, sm, np) {
      if (!s || (!(s.res && Object.keys(s.res).length) && !np)) return Promise.resolve();
      sm = sm || s.summary || null;
      var safe = sm ? { of: sm.of, n: sm.n, avg: sm.avg, max: sm.max, topN: sm.topN != null ? sm.topN : (sm.top || []).length } : null;
      return be.saveArchive(code + "_" + (s.run || "x"), { code: code, group: s.group || "", lecture: s.lecture, lang: s.lang || "pl", run: s.run || "", res: s.res,
        shown: (s.shown || []).map(function (x) { return { text: x.text || "" }; }), summary: safe, players: np != null ? np : s.nPlayers || 0, from: s.from || "", pub: !!s.pub, savedAt: Date.now() });
    }
    function nPlayers() { var o = {}; Object.keys(P.players).forEach(function (k) { o[P.players[k].pid || k] = 1; }); return Object.keys(o).length; }
    function openPatch(it) {
      var qs = qsOf(it), m = {};
      if (it.type === "umowa") {
        var all = [], W = window.UmowaReels, nmax = W ? Math.max(W.FIX_IDS.length, 4) : 22, kw = it.block.id + "_wybory", kf = it.block.id + "_flagi";
        for (var j = 0; j < nmax; j++) all.push(j);
        m[kw] = all; m[kf] = all;
        P.livePushed = { k: it.block.id, n: 0, N: nPlayers() }; P.liveAt = Date.now();
        return { phase: "open", openSeq: Date.now(), live: P.livePushed, open: it.block.id, openBlk: it.block.id, openQs: m, openMulti: [], openFree: [kw, kf] };
      }
      qs.forEach(function (q) { m[q.id] = tx(q, "options").map(function (o, i) { return i; }); });
      var oid = it.type === "group" ? it.block.id : it.q.id;
      P.livePushed = { k: oid, n: 0, N: nPlayers() }; P.liveAt = Date.now();
      return { phase: "open", openSeq: Date.now(), live: P.livePushed, open: oid, openBlk: it.block.id, openQs: m, openMulti: qs.filter(function (q) { return q.multi; }).map(function (q) { return q.id; }) };
    }
    function openVote() {
      var pre = openIdxs().length ? closePatch() : {};
      delete pre.phase; delete pre.focus; delete pre.open; delete pre.openQs; delete pre.openMulti;
      upd(Object.assign(pre, { series: null, seriesItems: null, cd: null }, openPatch(P.items[P.sess.cur])));
    }
    function closeVote() { upd({ phase: "closed", open: null, openQs: {}, openMulti: [] }); }
    function showResults() {
      if (!P.aReady || !P.pReady) { alertBox("Dane jeszcze się wczytują. Spróbuj za chwilę."); return; }
      var it = P.items[P.sess.cur], qs = qsOf(it), patch = { phase: "results", open: null, openQs: {}, openMulti: [] };
      if (it.type === "umowa") {
        var st = ukStats(it.block);
        if (!st) { alertBox("Wczytuję klucz umowy. Spróbuj za chwilę."); ukLoadKey(); return; }
        patch["res." + it.block.id] = st; upd(patch); return;
      }
      qs.forEach(function (q) { patch["res." + q.id] = resFor(q); });
      upd(patch);
    }

    /* ---------- gra „umowa” w panelu ---------- */
    function ukLoadKey() { if (window.UmowaReels && !P.ukKeyAsked) { P.ukKeyAsked = true; window.UmowaReels.wczytajKlucz("umowa-klucz.js", function (k) { P.ukKeyAsked = !!k; render(); }); } }
    function ukMin() {
      var K = window.UmowaReelsKlucz, W = window.UmowaReels; if (!K || !W) return -3;
      var neg = W.PICK_IDS.map(function (id) { return Math.min.apply(null, K.PT[id]); }).filter(function (x) { return x < 0; }).sort(function (a, b) { return a - b; }).slice(0, W.limitZmian);
      return neg.reduce(function (a, b) { return a + b; }, 0);
    }
    function ukPairs(b) {
      var by = {};
      P.answers.forEach(function (a) {
        if (a.blk !== b.id) return;
        var u = by[a.uid] = by[a.uid] || { uid: a.uid };
        if (a.qid === b.id + "_wybory") u.wybory = a.choice; else if (a.qid === b.id + "_flagi") u.flagi = a.choice;
      });
      return Object.keys(by).map(function (k) { return by[k]; });
    }
    function ukStats(b) {
      var W = window.UmowaReels; if (!W) return null;
      var pairs = ukPairs(b), st = W.statystyki(pairs); if (!st) return null;
      st.minimum = ukMin(); st.zmienione = 0; st.oflagowane = 0;
      Object.keys(st.zmiany).forEach(function (k) { st.zmienione += st.zmiany[k]; });
      Object.keys(st.flagi).forEach(function (k) { st.oflagowane += st.flagi[k]; });
      if (P.ukRank) {
        st.ranking = pairs.map(function (x) { var w = W.wynik(x.wybory, x.flagi), pl = P.players[x.uid]; return w && pl ? { nick: pl.nick, punkty: w.punkty } : null; })
          .filter(Boolean).sort(function (a, c) { return c.punkty - a.punkty || (a.nick < c.nick ? -1 : 1); }).slice(0, 10);
      }
      return st;
    }
    function ukTexts() {
      if (P.ukTx) return P.ukTx;
      var o = {}, W = window.UmowaReels; if (!W) return o;
      var d = document.createElement("div"); d.style.display = "none"; d.setAttribute("aria-hidden", "true"); document.body.appendChild(d);
      try { W.mount(d, { tryb: "aplikacja", etap: "zamkniete", klucz: "nz:umowa:panel-teksty", ziarno: "panel", jezyk: "pl" }); } catch (e) { console.error(e); }
      d.querySelectorAll(".uk-cl[data-f]").forEach(function (c) { var pp = c.querySelector("p"); o[c.getAttribute("data-f")] = pp ? pp.textContent.replace(/^\d+\.\s*/, "") : ""; });
      document.body.removeChild(d);
      return (P.ukTx = o);
    }
    function num(x) { return x == null ? "–" : String(x).replace(".", ",").replace(/^-/, "\u2212"); }
    function ukHist(st) {
      var lo = Math.min(st.minimum, st.min == null ? 0 : st.min), hi = st.maksimum || 30, mx = 0, cols = "";
      for (var v = lo; v <= hi; v++) mx = Math.max(mx, st.rozklad[v] || st.rozklad[String(v)] || 0);
      for (var x = lo; x <= hi; x++) {
        var c = st.rozklad[x] || st.rozklad[String(x)] || 0, isMed = st.mediana != null && Math.floor(st.mediana) === x;
        cols += '<div class="ukc' + (isMed ? " med" : "") + '">' + (c ? "<em>" + c + "</em>" : "") + '<i style="height:' + (mx ? Math.max(c ? 4 : 0, Math.round(130 * c / mx)) : 0) + 'px"></i><span>' + (x % 3 === 0 ? num(x) : "") + "</span></div>";
      }
      return '<figure class="ukhist" role="img" aria-label="Rozkład punktów od ' + num(lo) + " do " + num(hi) + ", mediana " + num(st.mediana) + ' pkt"><div class="ukcols">' + cols + "</div>" +
        '<figcaption class="small muted">Słupek to liczba osób z danym wynikiem. Ciemniejszy słupek to mediana.</figcaption></figure>';
    }
    function ukStatsHtml(st, N) {
      var W = window.UmowaReels, K = window.UmowaReelsKlucz, tx0 = ukTexts(), n = st.n || 0;
      var p = function (c) { return n ? Math.round(100 * c / n) + " %" : "–"; };
      var short = function (tt) { var w = (tt || "").split(/\s+/); return w.slice(0, 9).join(" ") + (w.length > 9 ? "…" : ""); };
      var rowsZ = W.PICK_IDS.map(function (id) { return "<tr><td>" + esc(W.ref(id)) + "</td><td>" + esc(W.P[id].t) + '</td><td class="num">' + p(st.zmiany[id] || 0) + "</td></tr>"; }).join("");
      var fl = W.FIX_IDS.slice().sort(function (a, b) { return (st.flagi[b] || 0) - (st.flagi[a] || 0); });
      var rowsF = fl.map(function (id) { return "<tr><td>" + esc(W.ref(id)) + "</td><td>" + esc(short(tx0[id])) + '</td><td class="num">' + (K && K.FW[id] ? K.FW[id] + " pkt" : "0 pkt") + '</td><td class="num">' + p(st.flagi[id] || 0) + "</td></tr>"; }).join("");
      return ukHist(st) +
        '<div class="uktabs"><section><h2 class="uktt">Pola do negocjacji</h2><table class="uktab"><thead><tr><th>Paragraf</th><th>Pole</th><th class="num">Zmieniło</th></tr></thead><tbody>' + rowsZ + "</tbody></table></section>" +
        '<section><h2 class="uktt">Zapisy stałe z flagą</h2><table class="uktab"><thead><tr><th>Paragraf</th><th>Zapis</th><th class="num">Waga</th><th class="num">Flaga</th></tr></thead><tbody>' + rowsF + "</tbody></table></section></div>" +
        (st.ranking && st.ranking.length ? '<section class="ukrank"><h2 class="uktt">Ranking dziesiątki na telefonach</h2><ol>' + st.ranking.map(function (r) { return "<li><span>" + esc(r.nick) + "</span><b>" + num(r.punkty) + " pkt</b></li>"; }).join("") + "</ol></section>" : "");
    }
    function ukView(b, ph, N) {
      var W = window.UmowaReels, who = answered(P.items[P.sess.cur]);
      if (!W) return pcard("UMOWA", "Brak pliku umowa.js", "Wgraj umowa.js, umowa.css i umowa-klucz.js do repozytorium.");
      if (ph === "ready") return pcard("START", "Umowa jeszcze zamknięta", "Telefony pokazują: Zaczynamy grę. Patrz na telefon.") + '<p class="lead">' + esc(tx(b, "lead") || "") + "</p>";
      if (ph === "pause") return pcard("PAUZA", "Telefony czekają", "Gdy dojdziesz do slajdu z umową, otwórz głosowanie.");
      var st = ph === "results" && P.sess.res && P.sess.res[b.id] ? P.sess.res[b.id] : (P.live || ph === "results") ? ukStats(b) : null;
      if (!window.UmowaReelsKlucz) ukLoadKey();
      var head = ph === "open" ? pcard("GŁOSOWANIE", who + " z " + N + " osób wysłało umowę", "Każdy wysyła umowę raz. Najwyżej " + W.limitZmian + " zmian i " + W.limitFlag + " flagi.")
        : ph === "closed" ? pcard("ZAMKNIĘTE", who + " " + (who === 1 ? "wysłana umowa" : who % 10 >= 2 && who % 10 <= 4 && (who % 100 < 12 || who % 100 > 14) ? "wysłane umowy" : "wysłanych umów"), "Bilans nie jest jeszcze pokazany na telefonach.")
        : st ? pcard("WYNIKI · " + st.n + " z " + N + " osób wysłało umowę", "Mediana " + num(st.mediana) + " pkt", "Skala od " + num(st.minimum) + " do " + num(st.maksimum) + " pkt. Najniższy wynik " + num(st.min) + " pkt, najwyższy " + num(st.max) + " pkt." + (st.n ? " Średnia liczba zmian " + num(Math.round(10 * st.zmienione / st.n) / 10) + " z " + W.limitZmian + ", średnia liczba flag " + num(Math.round(10 * st.oflagowane / st.n) / 10) + " z " + W.limitFlag + "." : "") + (st.odrzucone ? " Pominięte niepełne odpowiedzi " + st.odrzucone + "." : ""))
        : pcard("WYNIKI", "Wczytuję klucz umowy…", "");
      return head + (st && st.n ? ukStatsHtml(st, N) : st ? '<p class="muted">Nikt jeszcze nie wysłał umowy.</p>' : "");
    }

    /* ---------- koniec sesji: średnia poprawnych odpowiedzi i wykresy kołowe ---------- */
    function scoreQs(res, lec) { return allQuestions(lec || P.lec).filter(function (q) { return q.reveal && q.correct && q.correct.length && (!res || res[q.id]); }); }
    function scoreSummary(list, res, lec, players) {
      if (arguments.length < 2) { res = P.sess.res || {}; lec = P.lec; players = P.players; }
      if (!lec) return null;
      var qs = scoreQs(res || {}, lec); if (!qs.length) return null;
      var by = {};
      list.forEach(function (a) {
        var q = qs.filter(function (x) { return x.id === a.qid; })[0], pl = players ? players[a.uid] : null; if (!q || (players && !pl)) return;
        var who = pl ? pl.pid || a.uid : a.uid, r = by[who] = by[who] || { nick: pl ? pl.nick : "", ok: 0, seen: {} };
        if (r.seen[q.id]) return; r.seen[q.id] = 1;
        if (same(Array.isArray(a.choice) ? a.choice : [], q.correct)) r.ok++;
      });
      var rows = Object.keys(by).map(function (k) { return by[k]; }); if (!rows.length) return null;
      var max = Math.max.apply(null, rows.map(function (r) { return r.ok; }));
      var sum = rows.reduce(function (a, r) { return a + r.ok; }, 0);
      var best = max > 0 ? rows.filter(function (r) { return r.ok === max; }) : [];
      return { of: qs.length, n: rows.length, avg: Math.round(10 * sum / rows.length) / 10, max: max, topN: best.length,
        top: best.map(function (r) { return r.nick; }).filter(Boolean).sort().slice(0, 8) };
    }
    var PIE = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#6a4ce2"];
    function donut(counts, n) {
      var R = 60, r = 40, cx = 70, cy = 70, a0 = -Math.PI / 2, out = "";
      var pt = function (rad, a) { return (cx + rad * Math.cos(a)).toFixed(2) + " " + (cy + rad * Math.sin(a)).toFixed(2); };
      var nz = counts.filter(function (c) { return c > 0; }).length;
      if (!n) out = '<circle cx="70" cy="70" r="50" fill="none" stroke="#E3E1D8" stroke-width="20"/>';
      else counts.forEach(function (c, i) {
        if (!c) return;
        var col = PIE[i % PIE.length];
        if (nz === 1) { out += '<circle cx="70" cy="70" r="50" fill="none" stroke="' + col + '" stroke-width="20"/>'; return; }
        var a1 = a0 + 2 * Math.PI * c / n, big = a1 - a0 > Math.PI ? 1 : 0;
        out += '<path d="M' + pt(R, a0) + " A" + R + " " + R + " 0 " + big + " 1 " + pt(R, a1) + " L" + pt(r, a1) + " A" + r + " " + r + " 0 " + big + " 0 " + pt(r, a0) + 'Z" fill="' + col + '" stroke="#fff" stroke-width="2"/>';
        a0 = a1;
      });
      return '<svg class="donut" viewBox="0 0 140 140" aria-hidden="true">' + out + '<text x="70" y="74" text-anchor="middle" class="dn">' + n + '</text><text x="70" y="90" text-anchor="middle" class="dl">' + (n === 1 ? "osoba" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "osoby" : "osób") + "</text></svg>";
    }
    function pieCard(q, r, k) {
      var opts = tx(q, "options"), n = r.n || 0, rv = q.reveal && q.correct && q.correct.length;
      var okPct = rv && n ? Math.round(100 * q.correct.reduce(function (a, i) { return a + (r.c[i] || 0); }, 0) / n) : null;
      if (rv && q.multi) okPct = null;
      var full = (tx(q, "sub") ? tx(q, "sub") + " · " : "") + tx(q, "text");
      var leg = opts.map(function (o, i) {
        var c = r.c[i] || 0, p = n ? Math.round(100 * c / n) : 0, ok = !!(q.correct && q.correct.indexOf(i) >= 0); /* widok prowadzącej: właściwa także w grach bez reveal */
        return '<li class="' + (ok ? "ok" : "") + '"><i class="sw" style="background:' + PIE[i % PIE.length] + '"></i><b class="pl">' + LET[i] + (ok ? '<span class="pk" aria-label="poprawna">' + CHK + "</span>" : "") + '</b><span class="pt" title="' + esc(o) + '">' + esc(o) + '</span><span class="pp">' + p + " %<small> · " + c + "</small></span></li>";
      }).join("");
      return '<article class="piec"><p class="pey">Pytanie ' + k + (okPct !== null ? ' · <span class="okp">' + okPct + " % poprawnych</span>" : "") + '</p><h3 class="pqt" title="' + esc(full) + '">' + esc(full) + "</h3>" +
        '<div class="pbody">' + donut(opts.map(function (o, i) { return r.c[i] || 0; }), n) + '<ul class="pleg">' + leg + "</ul></div></article>";
    }
    function endPanel(s) {
      return pcard("KONIEC", "Sesja zakończona", "Studenci widzą podsumowanie w Mój profil, w Moje ćwiczenia. Wyniki tej grupy są zapisane razem z wynikami innych grup tego kodu.") + pubBtn(s.pub) + '<button class="btn ghost grbtn2" id="grbtn">Wyniki wszystkich grup ' + esc(P.code) + "</button>" + resultsBody(P.lec, s.res || {}, s.summary, true);
    }
    function resultsBody(lec, res, sm, nicks) {
      var qs = allQuestions(lec).filter(function (q) { return res[q.id]; });
      var tiles = "";
      if (sm && sm.n && !nicks) {
        tiles = '<div class="etiles"><div class="etile"><p class="eye">Średnio poprawnych odpowiedzi</p><p class="ebig">' + num(sm.avg) + ' <small>z ' + sm.of + "</small></p><p class=\"esub\">Liczone dla " + sm.n + " " + osob(sm.n) + " w pytaniach z poprawną odpowiedzią.</p></div>" +
          '<div class="etile"><p class="eye">Najwięcej poprawnych odpowiedzi</p><p class="ebig">' + sm.max + ' <small>z ' + sm.of + '</small></p><p class="esub">' + (sm.topN || 0) + " " + osob(sm.topN || 0) + " z takim wynikiem. Nicki nie są zapisywane w archiwum.</p></div></div>";
      } else if (sm && sm.n) {
        tiles = '<div class="etiles"><div class="etile"><p class="eye">Średnio poprawnych odpowiedzi</p><p class="ebig">' + num(sm.avg) + ' <small>z ' + sm.of + "</small></p><p class=\"esub\">Liczone dla " + sm.n + " " + osob(sm.n) + " w pytaniach z poprawną odpowiedzią.</p></div>" +
          '<div class="etile"><p class="eye">Najwięcej poprawnych odpowiedzi</p>' + (sm.top && sm.top.length ? (P.showTop ? '<p class="ebig">' + sm.top.map(esc).join(", ") + '</p><p class="esub">' + sm.max + " z " + sm.of + ' poprawnych. <button class="linkbtn" id="toptog">Ukryj nicki</button></p>' :
            '<p class="ebig">' + sm.max + ' <small>z ' + sm.of + '</small></p><p class="esub">' + sm.top.length + " " + osob(sm.top.length) + ' z takim wynikiem. <button class="linkbtn" id="toptog">Pokaż nicki</button></p>') : '<p class="ebig">0</p><p class="esub">Nikt nie wybrał poprawnej odpowiedzi.</p>') + "</div></div>";
      }
      var ukc = lec.blocks.filter(function (b) { return b.mode === "umowa" && res[b.id]; }).map(function (b) {
        var r = res[b.id];
        return '<article class="piec"><p class="pey">Umowa</p><h3 class="pqt">' + esc(tx(b, "title")) + '</h3><p class="ebig">Mediana ' + num(r.mediana) + ' pkt</p><p class="esub">Wysłane umowy ' + r.n + ". Najwyższy wynik " + num(r.max) + " pkt.</p></article>";
      }).join("");
      return tiles + '<div class="pies">' + ukc + qs.map(function (q, i) { return pieCard(q, res[q.id], i + 1); }).join("") + "</div>";
    }
    /* ---------- odkładanie grupy: wyniki do archives, pełny stan (uczestnicy i odpowiedzi) do parked, widoczne tylko dla prowadzącej ---------- */
    /* do odłożenia grupy wystarczy nick, profil i awatar; odpowiedzi na pytania statystyczne i zdjęcia nie są zapisywane */
    function slimPlayers(pl) {
      var o = {};
      Object.keys(pl).forEach(function (k) { var x = pl[k] || {}; o[k] = { nick: x.nick || "", pid: x.pid || null, av: x.av || null, at: x.at || null, prof: {} }; if (!o[k].av) delete o[k].av; });
      return o;
    }
    function parkSession(code, s, snap) {
      if (!s) return Promise.resolve();
      return (snap ? Promise.resolve(snap) : be.snapshot(code)).then(function (sn) {
        var np = Object.keys(sn.players || {}).length, na = Object.keys(sn.answers || {}).length;
        var sm = s.summary || scoreSummary(Object.keys(sn.answers || {}).map(function (k) { return sn.answers[k]; }), s.res || {}, window.WYKLADY[s.lecture], sn.players || {});
        var jobs = [archiveSession(code, s, sm, np || s.nPlayers || 0)];
        if (np || na) {
          var data = { code: code, run: s.run || "", group: s.group || "", lecture: s.lecture, lang: s.lang || "pl", res: s.res || {}, shown: s.shown || [], cur: s.cur == null ? -1 : s.cur, from: s.from || "", pub: !!s.pub, vis: s.vis || {}, done: s.done || {}, focus: s.focus || [], savedAt: Date.now() };
          /* uczestnicy i odpowiedzi jako tekst JSON: przy 200 osobach mapa przekroczyłaby limit 40 000 wpisów indeksu na dokument */
          data.playersJ = JSON.stringify(slimPlayers(sn.players || {})); data.answersJ = JSON.stringify(sn.answers || {});
          if (data.answersJ.length + data.playersJ.length > 900000) { data.answersJ = "{}"; data.big = true; }
          jobs.push(be.saveParked(code + "_" + (s.run || "x"), data));
        }
        return Promise.all(jobs);
      });
    }
    /* podsumowanie grupy w „Moje ćwiczenia” jest ukryte, dopóki prowadząca go nie udostępni */
    function setPub(code, run, on) {
      var jobs = [be.updateArchive(code + "_" + (run || "x"), { pub: !!on }).catch(function (e) { console.error(e); return "nf"; })];
      if (P.code === code && P.sess && P.sess.run === run) jobs.push(be.updateSession(code, { pub: !!on }));
      return Promise.all(jobs);
    }
    function pubBtn(on) {
      return '<button class="pubbtn' + (on ? " on" : "") + '" id="pubtog" aria-pressed="' + !!on + '">' + (on ? "✓ Podsumowanie udostępnione studentom tej grupy. Kliknij, aby ukryć." : "Podsumowanie jest ukryte przed studentami. Kliknij, aby udostępnić je tej grupie w Moje ćwiczenia.") + "</button>";
    }
    function resumeGroup(code, a, done) {
      var same = false;
      return be.getSession(code).then(function (cur) {
        same = !!(cur && cur.run && cur.run === a.run && cur.phase !== "end");
        if (same || !cur) return null;
        return parkSession(code, cur).then(function () { return be.updateSession(code, { phase: "end", open: null, openQs: {}, openMulti: [] }); }).then(function () { return be.resetSession(code); });
      }).then(function () { return same ? null : be.getParked(a.id); }).then(function (pk) {
        if (same) return null;
        var src = pk || a, run = pk && !pk.big ? pk.run : Date.now().toString(36), cur = pk && pk.cur != null ? pk.cur : -1;
        return be.createSession(code, { lecture: src.lecture, lang: src.lang || "pl", group: src.group || "", run: run, from: pk && !pk.big ? (pk.from || "") : a.id,
          res: src.res || {}, shown: pk ? pk.shown || [] : [], cur: cur, vis: pk && pk.vis || {}, done: pk && pk.done || {}, focus: pk && pk.focus || [], pub: !!(a.pub || (pk && pk.pub)), phase: cur >= 0 ? "pause" : "lobby", open: null, openQs: {}, openMulti: [], openSeq: Date.now() })
          .then(function () {
            if (!pk || pk.big) return null;
            var sn = { players: pk.playersJ ? JSON.parse(pk.playersJ) : pk.players || {}, answers: pk.answersJ ? JSON.parse(pk.answersJ) : pk.answers || {} };
            return be.restoreSnap(code, sn);
          })
          .then(function () { if (pk && be.deleteParked) return be.deleteParked(a.id).catch(function (e) { console.error(e); }); });
      }).then(function () { P.aKey = null; if (done) done(); start(code); });
    }

    /* ---------- wyniki zapisanych grup tego samego kodu ---------- */
    function runDate(a) {
      var ms = parseInt(a.run, 36); if (!ms || ms < 1.6e12) return "";
      try { return new Date(ms).toLocaleString("pl-PL", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; }
    }
    function openGroups(code) {
      var old = document.getElementById("grov"); if (old) old.parentNode.removeChild(old);
      var d = document.createElement("div"); d.className = "goverlay"; d.id = "grov"; document.body.appendChild(d);
      var list = null, sel = null, fail = false, parked = {}, curRun = P.code === code && P.sess ? P.sess.run : null, busy = false, armId = null;
      var close = function () { if (d.parentNode) d.parentNode.removeChild(d); };
      var draw = function () {
        var head = '<div class="gh2"><h2>Wyniki grup · ' + esc(code) + '</h2><button id="grclose">Zamknij</button></div>';
        if (fail) { d.innerHTML = '<div class="games groups">' + head + "<p>Nie udało się wczytać zapisanych grup. Sprawdź połączenie.</p></div>"; }
        else if (!list) { d.innerHTML = '<div class="games groups">' + head + "<p>Wczytuję zapisane grupy…</p></div>"; }
        else if (sel) {
          var a = list.filter(function (x) { return x.id === sel; })[0], lec = a && window.WYKLADY[a.lecture], keep = CL;
          CL = a && a.lang === "en" ? "en" : "pl";
          var body = lec ? resultsBody(lec, a.res || {}, a.summary, false) : "<p>Tego wykładu nie ma już w wyklady.js.</p>";
          CL = keep;
          d.innerHTML = '<div class="games groups wide">' + head + '<button class="linkbtn" id="grback">← Wszystkie grupy</button>' +
            '<p class="eyebrow">' + esc(lec ? lec.title : a.lecture) + "</p><h2>" + esc(a.group || "Grupa bez nazwy") + '</h2><p class="small muted">' + esc(runDate(a)) + (a.players ? " · " + a.players + " " + osob(a.players) : "") + "</p>" + pubBtn(a.pub) + body + "</div>";
        } else {
          var rows = list.map(function (a) {
            var lec = window.WYKLADY[a.lecture], nq = Object.keys(a.res || {}).length, sm = a.summary;
            var now = curRun && a.run === curRun, later = list.some(function (x) { return x.from === a.id; });
            return '<div class="grwrap"><button class="grow" data-gr="' + esc(a.id) + '"><span class="grn">' + esc(a.group || "Grupa bez nazwy") + (now ? ' <em class="grnow">teraz w sesji</em>' : "") + '</span><span class="grd">' + esc(runDate(a)) + " · " + esc(lec ? lec.title : a.lecture) + "</span>" +
              '<span class="grs">' + (a.players ? a.players + " " + osob(a.players) + " · " : "") + "pytania z wynikami " + nq + (sm && sm.n ? " · średnio " + num(sm.avg) + " z " + sm.of + " poprawnych" : "") + (later ? " · kontynuowana później" : "") + '</span><span class="hra" aria-hidden="true">›</span></button>' +
              (now ? "" : '<button class="grres' + (armId === a.id ? " arm" : "") + '" data-res="' + esc(a.id) + '">' + (armId === a.id ? "Kliknij jeszcze raz, aby wznowić" : "Wznów tę grupę") + "</button>") +
              (now ? "" : '<p class="grhow">' + (parked[a.id] ? "Wraca z uczestnikami i odpowiedziami. Telefony studentów od razu są w grze." : "Wracają same wyniki. Studenci dołączają jeszcze raz jednym kliknięciem.") + "</p>") + "</div>";
          }).join("");
          d.innerHTML = '<div class="games groups">' + head + '<p class="small muted">Każda grupa zapisuje się przy Zakończ i przy Zacznij od zera, razem z uczestnikami i odpowiedziami. Wznowienie odkłada grupę, która jest teraz w sesji, i przywraca wybraną od miejsca, w którym skończyła. Najnowsza grupa jest na górze.</p>' + (busy ? '<p class="note yel">Przywracam grupę…</p>' : "") +
            (list.length ? rows : "<p>Nie ma jeszcze zapisanych grup dla tego kodu.</p>") + "</div>";
        }
        var c = d.querySelector("#grclose"); if (c) c.onclick = close;
        var bk = d.querySelector("#grback"); if (bk) bk.onclick = function () { sel = null; draw(); };
        var pt = d.querySelector("#pubtog"); if (pt && sel) pt.onclick = function () {
          var a = list.filter(function (x) { return x.id === sel; })[0]; if (!a) return;
          var nv = !a.pub; setPub(code, a.run, nv).then(function () { a.pub = nv; draw(); }).catch(function (e) { console.error(e); alertBox("Nie udało się zmienić widoczności. Sprawdź połączenie."); });
        };
        d.querySelectorAll("[data-gr]").forEach(function (x) { x.onclick = function () { sel = x.getAttribute("data-gr"); draw(); d.scrollTop = 0; }; });
        d.querySelectorAll("[data-res]").forEach(function (x) {
          x.onclick = function () {
            var id = x.getAttribute("data-res");
            if (busy) return;
            if (armId !== id) { armId = id; draw(); setTimeout(function () { if (armId === id) { armId = null; draw(); } }, 6000); return; }
            busy = true; armId = null; draw();
            var a = list.filter(function (y) { return y.id === id; })[0];
            resumeGroup(code, a, close).catch(function (e) { console.error(e); busy = false; fail = false; draw(); alertBox("Nie udało się wznowić grupy. Sprawdź połączenie i reguły bazy."); });
          };
        });
      };
      d.onclick = function (e) { if (e.target === d) close(); };
      draw();
      Promise.all([be.listArchives(code), be.listParked ? be.listParked(code).catch(function () { return []; }) : Promise.resolve([])]).then(function (r) {
        var l = r[0]; r[1].forEach(function (id) { parked[id] = true; });
        list = l.sort(function (a, b) { return (parseInt(b.run, 36) || 0) - (parseInt(a.run, 36) || 0); }); draw();
      }).catch(function (e) { console.error(e); fail = true; draw(); });
    }

    function pilotUrl(code) { return location.origin + location.pathname + "?p=" + encodeURIComponent(code) + "#pilot"; }
    function pilotView() {
      var s = P.sess, ph = s.phase, it = P.items[s.cur], N = nPlayers();
      var PH = { lobby: "POCZEKALNIA", intro: "WSTĘP", ready: "START", open: "GŁOSOWANIE", closed: "ZAMKNIĘTE", results: "WYNIKI", reveal: "WYNIKI", pause: "PAUZA", end: "KONIEC" };
      var ttl = !it ? tx(P.lec, "title") : it.type === "intro" ? "Wstęp · " + tx(it.block, "title") : tx(it.block, "title") + (it.type === "q" || it.part ? " · " + partLabel(it) : "");
      var who = it && it.type !== "intro" ? answered(it) : 0;
      var big = s.cur < 0 || ph === "lobby" ? N + " " + osob(N) + " w sesji" : ph === "open" ? who + " z " + N + (it && it.type === "umowa" ? " wysłało umowę" : " odpowiedziało") :
        ph === "closed" ? who + " " + (it && it.type === "umowa" ? (who === 1 ? "wysłana umowa" : who % 10 >= 2 && who % 10 <= 4 && (who % 100 < 12 || who % 100 > 14) ? "wysłane umowy" : "wysłanych umów") : "odpowiedzi") : ph === "results" || ph === "reveal" ? "Wyniki na telefonach" : ph === "pause" ? "Telefony czekają" : ph === "ready" ? "Gra czeka na otwarcie" : ph === "end" ? "Sesja zakończona" : "";
      var gno = it ? P.lec.blocks.indexOf(it.block) + 1 : 0;
      var qsP = !it || ph === "end" ? [] : it.type === "q" ? [it.q] : it.type === "group" ? qsOf(it) : [];
      var qhtml = qsP.map(function (q) {
        var no = it.block.questions.indexOf(q) + 1;
        return '<div class="pq1"><p class="pqx">' + (it.block.questions.length > 1 ? "<b>" + no + ".</b> " : "") + esc(tx(q, "text")) + "</p>" + plainRows(q) + "</div>";
      }).join("");
      return '<p class="pph">' + (gno ? "GRA " + gno + " · " : "") + (PH[ph] || ph) + '</p><h1 class="pti">' + esc(ttl) + '</h1><p class="pbig">' + esc(big) + "</p>" + qhtml;
    }

    function qrHtml() { return '<div class="qrbox"><div id="qr"></div><p class="url">' + esc(sessionUrl(P.code).replace(/^https?:\/\//, "")) + '</p><p class="small muted">albo kod <b>' + esc(P.code) + "</b></p>" +
      (PILOT ? "" : '<details class="pilotqr"><summary>Pilot na Twój telefon (tylko dla prowadzącej)</summary><div id="qrp"></div><p class="small muted">Zeskanuj telefonem i zaloguj się tym samym kontem Google. Możesz też otworzyć na telefonie zwykły adres panelu, bo na telefonie panel sam pokazuje pilota. Pilot steruje tą samą sesją co panel.</p><button class="btn ghost" data-topilot="1">Ten ekran jako pilot</button></details>') + "</div>"; }
    function drawQr(size) {
      var el = document.getElementById("qr"); if (!el) return;
      if (window.QRCode) new window.QRCode(el, { text: sessionUrl(P.code), width: size, height: size, colorDark: "#141414", colorLight: "#ffffff" });
      var ep = document.getElementById("qrp"); if (ep && window.QRCode) new window.QRCode(ep, { text: pilotUrl(P.code), width: 180, height: 180, colorDark: "#141414", colorLight: "#ffffff" });
      else el.textContent = "Kod QR niedostępny";
    }

    function splitDims() {
      var it = P.items[P.sess.cur]; if (!it) return [];
      var qs = qsOf(it);
      return profOf(P.lec).filter(function (d) { return !qs.every(function (q) { return q.noSplit && q.noSplit.indexOf(d.id) >= 0; }); });
    }
    function panelSplit(q, r) {
      var s = P.sess, dim = profOf(P.lec).filter(function (d) { return d.id === s.split; })[0];
      if (s.phase !== "results" || !dim || (q.noSplit && q.noSplit.indexOf(dim.id) >= 0)) return "";
      return '<p class="eyebrow" style="margin-top:14px">Podział: ' + esc(tx(dim, "label") || tx(dim, "text")) + "</p>" + splitHtml(q, r, dim);
    }
    function stepKeyP(s) { return s ? [s.phase, s.cur, s.openSeq || 0].join(":") : ""; }
    function answered(it) {
      var o = {}, ids = it && (it.part || it.type === "q") ? qsOf(it).map(function (q) { return q.id; }) : null;
      P.answers.forEach(function (a) { if (ids && ids.indexOf(a.qid) < 0) return; var p = P.players[a.uid]; if (p) o[p.pid || a.uid] = 1; });
      return Object.keys(o).length;
    }
    function syncInfo() {
      var k = stepKeyP(P.sess), uids = Object.keys(P.players), seen = uids.filter(function (u) { return P.acks && P.acks[u] && P.acks[u].step === k; }).length;
      return { seen: seen, n: uids.length };
    }
    function pushLive() {
      var s = P.sess; if (!s || s.phase !== "open" || !s.open || !P.aReady) return;
      var v = { k: s.open, n: s.series && s.series.length ? answeredAll(s.series) : answered(P.items[s.cur]), N: nPlayers() }, last = P.livePushed;
      if (last && last.k === v.k && last.n === v.n && last.N === v.N) return;
      var wait = 15000 - (Date.now() - (P.liveAt || 0));
      if (last && last.k === v.k && wait > 0) { clearTimeout(P.liveT); P.liveT = setTimeout(pushLive, wait + 50); return; }
      P.livePushed = v; P.liveAt = Date.now(); upd({ live: v });
    }
    function axis(ph) {
      var steps = [["lobby", "Poczekalnia"], ["ready", "Start"], ["open", "Głosowanie"], ["results", "Wyniki"], ["pause", "Pauza"], ["end", "Koniec"]];
      var cur = ph === "intro" ? "ready" : ph === "closed" ? "open" : ph;
      return '<ol class="axis" aria-label="Fazy sesji">' + steps.map(function (x) { return '<li class="' + (x[0] === cur ? "now" : "") + '"' + (x[0] === cur ? ' aria-current="step"' : "") + ">" + x[1] + (x[0] === cur ? "<small>teraz</small>" : "") + "</li>"; }).join("") + "</ol>";
    }
    function pcard(eye, big, sub) { return '<section class="pcard"><span class="hce">' + eye + '</span><p class="pbig">' + big + "</p>" + (sub ? '<p class="hcs">' + sub + "</p>" : "") + "</section>"; }
    function qSum(q, r) {
      if (!r || !r.n) return { big: "Brak odpowiedzi", short: "brak odpowiedzi" };
      var opts = tx(q, "options");
      if (q.reveal && q.correct && q.correct.length === 1) {
        var ci = q.correct[0], p = pct(r.c[ci] || 0, r.n);
        return { big: p + " % wybrało poprawną odpowiedź " + LET[ci], short: "poprawna " + LET[ci] + " · " + p + " %" };
      }
      var m = 0; opts.forEach(function (o, i) { if ((r.c[i] || 0) > (r.c[m] || 0)) m = i; });
      return { big: "Najczęstsza odpowiedź " + LET[m] + " · " + pct(r.c[m] || 0, r.n) + " %", short: "najczęściej " + LET[m] + " · " + pct(r.c[m] || 0, r.n) + " %" };
    }
    /* przed wynikami: prowadząca widzi właściwą odpowiedź (zielona litera ze znaczkiem i dopisek), telefony studentów jej nie widzą */
    function plainRows(q) {
      var ok = function (i) { return !!(q.correct && q.correct.length && q.correct.indexOf(i) >= 0); };
      return '<ul class="orows">' + tx(q, "options").map(function (o, i) {
        return '<li class="orow n' + (ok(i) ? " hok" : "") + '">' + lbadge(i, ok(i) ? "ok" : "n") + '<span class="ot">' + esc(o) + (ok(i) ? ' <span class="hokt">właściwa</span>' : "") + "</span></li>";
      }).join("") + "</ul>";
    }
    function qTitle(q) {
      var tl = tx(q, "text").length;
      return (tx(q, "sub") ? '<p class="sub">' + esc(tx(q, "sub")) + "</p>" : "") + "<h1" + (tl > 220 ? ' class="xlong"' : tl > 120 ? ' class="long"' : "") + ">" + esc(tx(q, "text")) + "</h1>";
    }
    function mainView() {
      var s = P.sess, it = P.items[s.cur], N = nPlayers(), ph = s.phase;
      if (ph === "end") return axis(ph) + endPanel(s);
      if (!it) {
        var pls = Object.keys(P.players).map(function (k) { return P.players[k]; });
        return axis("lobby") + '<div class="lobby"><div>' + pcard("POCZEKALNIA", N + " " + osob(N) + " w sesji", "Zeskanuj kod, wpisz nick i czekaj na pierwszą grę.") + '<p class="eyebrow">' + esc(tx(P.lec, "subtitle")) + "</p><h1>" + esc(tx(P.lec, "title")) + "</h1>" +
          (P.showNicks ? '<div class="nicks">' + pls.map(function (x) { return "<span>" + avImg(x, "avs", true) + esc(x.nick) + "</span>"; }).join("") + "</div>" : "") + "</div>" + qrHtml() + "</div>" + gamesHtml(true);
      }
      var b = it.block;
      if (it.type === "intro") return axis(ph) + pcard("WSTĘP DO GRY", esc(tx(b, "title")), "Telefony pokazują wstęp. Dalej od razu otworzy głosowanie.") + '<p class="lead">' + esc(tx(b, "intro") || tx(b, "lead") || "") + '</p><img class="big-img" src="' + esc(b.image) + '" alt="">';
      if (it.type === "umowa") return axis(ph) + '<p class="eyebrow">' + esc(tx(P.lec, "title")) + "</p><h1>" + esc(tx(b, "title")) + "</h1>" + ukView(b, ph, N);
      var show = ph === "results" || P.live;
      var card = function (n) {
        if (ph === "ready") return pcard("START", "Głosowanie jeszcze zamknięte", "Telefony pokazują: Zaczynamy grę. Patrz na telefon.");
        if (ph === "pause") return pcard("PAUZA", "Telefony czekają", "Gdy dojdziesz do slajdu z pytaniem, otwórz głosowanie.");
        if (ph === "open") return pcard("GŁOSOWANIE", n + " z " + N + " osób odpowiedziało", "");
        if (ph === "closed") return pcard("ZAMKNIĘTE", n + " odpowiedzi", "Wyniki nie są jeszcze pokazane na telefonach.");
        return null;
      };
      if (it.type === "group") {
        var qs2 = qsOf(it), who = answered(it), res2 = s.res || {};
        if (P.expKey !== it.key) { P.expKey = it.key; P.expQ = 0; }
        var c0 = card(who);
        if (!c0) {
          var rv = qs2.filter(function (q) { return q.reveal && q.correct && q.correct.length === 1 && res2[q.id] && res2[q.id].n; });
          if (rv.length) { var avg = Math.round(rv.reduce(function (a, q) { return a + pct(res2[q.id].c[q.correct[0]] || 0, res2[q.id].n); }, 0) / rv.length); c0 = pcard("WYNIKI", "Średnio " + avg + " % poprawnych odpowiedzi", who + " z " + N + " osób odpowiedziało w tej grze"); }
          else c0 = pcard("WYNIKI", who + " z " + N + " osób odpowiedziało", "Kliknij pytanie, żeby zobaczyć jego wyniki.");
        }
        return axis(ph) + '<p class="eyebrow">' + esc(it.part ? tx(b, "title") + " · " + partLabel(it) + " z " + b.questions.length + " naraz" : tx(P.lec, "title")) + "</p><h1>" + esc(tx(b, "title")) + "</h1>" + c0 + '<div class="pov">' +
          qs2.map(function (q, i) {
            var r = ph === "results" && res2[q.id] ? res2[q.id] : countAnswers(q, P.answers, P.players), open = i === P.expQ;
            var line = show ? qSum(q, r).short : "odpowiedzi " + r.n;
            return '<div class="pq' + (open ? " open" : "") + '"><button class="pqh" data-pq="' + i + '" aria-expanded="' + open + '"><span class="qcn">' + (it.part ? b.questions.indexOf(q) + 1 : i + 1) + '</span><span class="pqt">' + esc(tx(q, "sub") ? tx(q, "sub") : tx(q, "text")) + '</span><span class="pqs">' + esc(line) + "</span></button>" +
              (open ? '<div class="pqb"><p class="pqx">' + esc(tx(q, "text")) + "</p>" + (show ? optRows(q, r.c, r.n, null, ph === "results", true) + panelSplit(q, r) : plainRows(q)) +
                (ph === "results" && tx(q, "explain") ? '<p class="solu">' + "<b>Rozwiązanie.</b> " + esc(tx(q, "explain")) + "</p>" : "") + "</div>" : "") + "</div>";
          }).join("") + "</div>";
      }
      var q = it.q, r2 = ph === "results" && s.res && s.res[q.id] ? s.res[q.id] : countAnswers(q, P.answers, P.players);
      var c1 = card(r2.n) || pcard("WYNIKI", qSum(q, r2).big, r2.n + " odpowiedzi");
      var img = tx(q, "image") ? '<img class="big-img side" src="' + esc(tx(q, "image")) + '" alt="">' : "";
      return axis(ph) + '<p class="eyebrow">' + esc(tx(b, "title")) + (b.questions.length > 1 ? " · pytanie " + (b.questions.indexOf(q) + 1) + " z " + b.questions.length : "") + "</p>" + c1 +
        '<div class="pqgrid' + (img ? " img" : "") + '"><div>' + qTitle(q) + (show ? optRows(q, r2.c, r2.n, null, ph === "results", true) : plainRows(q)) +
        (ph === "results" && tx(q, "explain") ? '<p class="solu"><b>Rozwiązanie.</b> ' + esc(tx(q, "explain")) + "</p>" : "") + (show ? panelSplit(q, r2) : "") + "</div>" + img + "</div>";
    }

    function ctrl() {
      var s = P.sess, it = P.items[s.cur], ph = s.phase;
      var canVote = it && it.type !== "intro" && ph !== "end";
      if (ph === "end") return '<div class="ctrl"><div class="row"><b>Sesja zakończona.</b><span class="sp"></span><span class="small muted">Aby zacząć ponownie, kliknij Zmień sesję.</span></div></div>';
      if (s.cur < 0) return '<div class="ctrl"><div class="row"><button id="next" class="prim"' + (P.items.length ? "" : " disabled") + '>Pierwsza gra →</button><span class="sp"></span><label><input type="checkbox" id="nicks"' + (P.showNicks ? " checked" : "") + "> pokaż nicki</label></div></div>";
      var rec = it.type === "intro" ? "next" : !canVote ? "" : ph === "ready" || ph === "pause" ? "open" : ph === "open" || ph === "closed" ? "res" : ph === "results" ? "next" : "";
      var nx = P.items[s.cur + 1], nextLabel = "Dalej →";
      if (it.type === "intro") nextLabel = "Dalej, otwórz głosowanie →";
      else if (nx && nx.block === it.block && (nx.type === "q" || nx.part)) nextLabel = "Dalej, " + partLabel(nx) + " →";
      else if (nx) nextLabel = "Dalej, " + tx(nx.block, "title") + " →";
      else nextLabel = "To ostatnia gra";
      var acts = {
        open: { label: "Otwórz głosowanie", dis: !canVote || ph === "open" },
        res: { label: !(P.aReady && P.pReady) ? "Wczytuję dane…" : ph === "open" ? "Zamknij i pokaż wyniki" : "Pokaż wyniki", dis: !canVote || ph === "results" || ph === "ready" || ph === "pause" || !P.aReady || !P.pReady },
        next: { label: nextLabel, dis: s.cur >= P.items.length - 1 },
        pause: { label: "Pauza", dis: !canVote || ph === "pause" || ph === "open" },
        prev: { label: "← Wstecz", dis: s.cur < 0 },
        close: { label: "Zamknij bez wyników", dis: !canVote || ph !== "open" }
      };
      var btn = function (id, cls) { var a = acts[id]; return '<button id="' + id + '" class="' + cls + '"' + (a.dis ? " disabled" : "") + ">" + esc(a.label) + "</button>"; };
      var order = ["open", "res", "next", "pause", "close", "prev"].filter(function (k) { return k !== rec; });
      var sy = syncInfo(), warn = sy.n && sy.seen < Math.ceil(0.9 * sy.n);
      var sync = '<div class="sync' + (warn ? " warn" : "") + '" role="status"><span><b>' + sy.seen + "</b> z " + sy.n + " telefonów " + (warn ? "dochodzi do tego kroku" : "widzi ten krok") + "</span>" + (canVote && (ph === "open" || ph === "closed" || ph === "results") ? "<span><b>" + answered(it) + "</b> " + (it.type === "umowa" ? "wysłanych umów" : "odpowiedzi") + "</span>" : "") + "</div>";
      return '<div class="ctrl"><div class="row">' + (rec ? btn(rec, "prim") : "") + order.map(function (k) { return btn(k, "sec"); }).join("") + "</div>" +
        '<div class="row sub">' + sync + '<p class="hint">' + esc(stepHint(it, ph)) + "</p>" + (ph === "results" && splitDims().length ? '<div class="splitbar"><span>Podział</span>' +
          ['<button data-split="" class="' + (!s.split ? "on" : "") + '">Bez podziału</button>'].concat(splitDims().map(function (d) {
            return '<button data-split="' + esc(d.id) + '" class="' + (s.split === d.id ? "on" : "") + '">' + esc(tx(d, "label") || tx(d, "text")) + "</button>";
          })).join("") + "</div>" : "") +
        (it.type === "umowa" ? '<label><input type="checkbox" id="ukrank"' + (P.ukRank ? " checked" : "") + "> ranking dziesiątki na telefonach</label>" : "") + "</div></div>";
    }

    function stepHint(it, ph) {
      if (!it) return "";
      var b = it.block, qs = b.questions;
      if (it.type === "intro") return "Wstęp do gry „" + tx(b, "title") + "”. Studenci czytają go na telefonach. Gdy skończysz go omawiać, kliknij Dalej. Głosowanie otworzy się od razu.";
      if (it.type === "umowa") {
        var stU = ph === "ready" || ph === "pause" ? "Teraz kliknij Otwórz głosowanie." : ph === "open" ? "Gdy większość wyśle umowę, kliknij Zamknij i pokaż wyniki." : ph === "closed" ? "Teraz kliknij Pokaż wyniki." : ph === "results" ? "Telefony pokazują bilans i podsumowanie. Ranking włączasz polem obok. Kliknij Dalej albo Pauza, gdy skończysz." : "";
        return "W tej grze każdy wysyła całą umowę raz, więc wyniki pokazujesz raz, po całej grze. " + stU;
      }
      if (it.part) {
        var pl = partLabel(it), lastQ = qsOf(it)[qsOf(it).length - 1] === qs[qs.length - 1], nxp = P.items[P.items.indexOf(it) + 1];
        var kindP = "Pytania " + pl.replace("pytania ", "") + " z " + qs.length + " otwierają się naraz, bo w prezentacji są na jednym slajdzie albo na slajdach jeden po drugim. Wyniki pokazujesz raz, po nich wszystkich.";
        var stepP = ph === "ready" || ph === "pause" ? "Gdy dojdziesz do pierwszego z tych slajdów, kliknij Otwórz głosowanie." : ph === "open" ? "Gdy większość odpowie na wszystkie, kliknij Zamknij i pokaż wyniki." : ph === "closed" ? "Teraz kliknij Pokaż wyniki."
          : ph === "results" ? (lastQ ? "To koniec tej gry. Kliknij Dalej albo Pauza." : "Po omówieniu wyników kliknij Dalej. Panel zapyta, czy od razu otworzyć " + (nxp ? partLabel(nxp) : "kolejne pytanie") + ", czy dać pauzę i wrócić do slajdów.") : "";
        return kindP + " " + stepP;
      }
      var grp = it.type === "group", idx = grp ? 0 : qs.indexOf(it.q) + 1, last = grp || idx === qs.length;
      var kind = grp ? (b.mode === "dopasuj" ? "W tej grze studenci łączą wszystkie pary naraz, więc wyniki pokazujesz raz, po całej grze." : "W tej grze wszystkie pytania (" + qs.length + ") są otwarte naraz, więc wyniki pokazujesz raz, po całej grze.")
        : qs.length === 1 ? "W tej grze jest jedno pytanie." : "Pytanie " + idx + " z " + qs.length + ". W tej grze pytania idą po kolei, więc wyniki pokazujesz po każdym pytaniu.";
      var step = ph === "pause" && !grp ? "Telefony czekają. Gdy dojdziesz do slajdu z tym pytaniem, kliknij Otwórz głosowanie." : ph === "ready" || ph === "pause" ? "Teraz kliknij Otwórz głosowanie."
        : ph === "open" ? "Gdy większość odpowie, kliknij Zamknij i pokaż wyniki."
        : ph === "closed" ? "Teraz kliknij Pokaż wyniki."
        : ph === "results" ? (last ? "To koniec tej gry. Kliknij Dalej, żeby przejść do następnej gry, albo Pauza, żeby wrócić do prezentacji." : "Po omówieniu wyników kliknij Dalej. Panel zapyta, czy od razu otworzyć " + (P.items[P.items.indexOf(it) + 1] ? partLabel(P.items[P.items.indexOf(it) + 1]) : "pytanie " + (idx + 1)) + ", czy dać pauzę i wrócić do slajdów.") : "";
      return kind + " " + step;
    }
    function blockStats(b) {
      var res = (P.sess && P.sess.res) || {};
      if (b.mode === "umowa") return { n: 1, shown: res[b.id] ? 1 : 0 };
      var n = b.questions.length, shown = b.questions.filter(function (q) { return res[q.id]; }).length;
      return { n: n, shown: shown };
    }
    function firstIndexOf(b) {
      var res = P.sess.res || {}, first = -1, unshown = -1;
      P.items.forEach(function (it, i) {
        if (it.block !== b) return;
        if (first < 0) first = i;
        var qs = qsOf(it);
        if (unshown < 0 && !qs.every(function (q) { return res[q.id]; })) unshown = i;
      });
      var any = b.questions.some(function (q) { return res[q.id]; });
      return !any ? first : unshown >= 0 ? unshown : first;
    }
    function gamesHtml(inline) {
      var curB = P.items[P.sess.cur] ? P.items[P.sess.cur].block : null;
      var tiles = P.lec.blocks.map(function (b, k) {
        var st = blockStats(b), done = st.shown === st.n;
        var sel = P.gSel === b.id;
        return '<div role="button" tabindex="0" class="tile' + (sel ? " sel" : "") + (curB === b ? " cur" : "") + (done ? " done" : "") + '" data-tile="' + esc(b.id) + '">' +
          '<img src="' + esc(b.image) + '" alt=""><span class="tn">Gra ' + (k + 1) + "</span><b>" + esc(tx(b, "title")) + "</b>" +
          '<span class="ts">' + (b.mode === "umowa" ? "Umowa do negocjacji" + (st.shown ? " · wyniki pokazane" : "") : st.n + (st.n === 1 ? " pytanie" : st.n < 5 ? " pytania" : " pytań") + (b.mode === "razem" ? " naraz" : b.mode === "dopasuj" ? " do dopasowania" : " po kolei") +
          (st.shown ? " · pokazane " + st.shown + " z " + st.n : "")) + (curB === b ? " · teraz" : "") + "</span>" +
          (sel ? '<button class="gstart" data-gstart="1">Zacznij tę grę</button>' : "") + "</div>";
      }).join("");
      return '<div class="games' + (inline ? " inline" : "") + '">' + (inline ? "" : '<div class="gh2"><h2>Gry na tym wykładzie</h2><button id="gclose">Zamknij</button></div>') +
        '<p class="small muted">Możesz iść po kolei przyciskiem „Dalej” albo wybrać grę z kafelków i ją zatwierdzić. Pominięte gry zostają na liście.</p>' +
        '<div class="tiles">' + tiles + "</div></div>";
    }
    function nextStep() {
      if (P.sess.phase === "end") return goTo(0);
      var cur = P.sess.cur, nx = cur + 1;
      if (P.items[cur] && P.items[cur].type === "intro" && P.items[nx] && P.items[nx].block === P.items[cur].block && P.items[nx].type !== "intro") {
        upd(Object.assign({ cur: nx, split: null }, openPatch(P.items[nx]))); return;
      }
      if (cur >= 0 && P.items[nx] && P.items[cur] && P.items[nx].block !== P.items[cur].block) { P.confirmNext = nx; P.confirmKind = "game"; render(); return; }
      if (P.items[cur] && (P.items[cur].type === "q" || P.items[cur].part) && P.items[nx] && P.items[nx].block === P.items[cur].block && P.sess.phase === "results") { P.confirmNext = nx; P.confirmKind = "q"; render(); return; }
      goTo(nx);
    }
    function confirmHtml() {
      var cur = P.items[P.sess.cur], nx = P.items[P.confirmNext];
      if (P.confirmKind === "q") {
        var qs = cur.block.questions, cq = qsOf(cur), done = qs.indexOf(cq[cq.length - 1]) + 1, k = partLabel(nx);
        return '<div class="goverlay" id="cov"><div class="games confirm"><p class="eyebrow">' + esc(tx(cur.block, "title")) + " · " + done + " z " + qs.length + " pytań za Tobą</p>" +
          "<h2>Otworzyć od razu " + k + "?</h2>" +
          '<p class="small muted">Jeśli teraz wracasz do slajdów, wybierz pauzę. Telefony pokażą ekran oczekiwania, a ' + k + " otworzysz przyciskiem Otwórz głosowanie, gdy dojdziesz do slajdu.</p>" +
          '<div class="cbtns"><button class="cgo" id="cyes">Tak, otwórz ' + k + '</button><button class="cno" id="cno">Nie, pauza i wracam do slajdów</button><button class="cno" id="ccancel">Anuluj</button></div></div></div>';
      }
      return '<div class="goverlay" id="cov"><div class="games confirm"><p class="eyebrow">Koniec gry „' + esc(tx(cur.block, "title")) + '”</p>' +
        "<h2>Czy chcesz zacząć nową grę „" + esc(tx(nx.block, "title")) + "”?</h2>" +
        '<p class="small muted">Jeśli nie, telefony przejdą w pauzę, a Ty wrócisz do prezentacji. Następną grę wybierzesz później przyciskiem „Gry” albo „Dalej”.</p>' +
        '<div class="cbtns"><button class="cgo" id="cyes">Tak, zacznij nową grę</button><button class="cno" id="cno">Nie, pauza na telefonach</button><button class="cno" id="ccancel">Anuluj</button></div></div></div>';
    }

    /* ---------- podsumowanie statystyk ---------- */
    function pct(x, n) { return n ? Math.round(100 * x / n) : 0; }
    function qLabel(q) { var t = tx(q, "sub") ? tx(q, "sub") : tx(q, "text").length > 90 ? tx(q, "text").slice(0, 88) + "…" : tx(q, "text"); return t.replace(/\.$/, ""); }
    function insights() {
      var res = P.sess.res || {}, dims = profOf(P.lec), cands = [], divided = [];
      allQuestions(P.lec).forEach(function (q) {
        var r = res[q.id]; if (!r || !r.n) return;
        if (!q.multi && r.n >= MIN_GROUP) {
          var ord = r.c.map(function (c, i) { return { i: i, c: c }; }).sort(function (a, b) { return b.c - a.c; });
          if (ord.length > 1) divided.push({ q: q, gap: pct(ord[0].c - ord[1].c, r.n), a: ord[0], b: ord[1], n: r.n });
        }
        if (!r.by) return;
        dims.forEach(function (d) {
          var by = r.by[d.id]; if (!by) return;
          var gs = tx(d, "options").map(function (o, g) { return { g: g, x: by[g] || by[String(g)] }; }).filter(function (o) { return o.x && o.x.n >= MIN_GROUP; });
          var best = null;
          for (var a = 0; a < gs.length; a++) for (var b = a + 1; b < gs.length; b++) tx(q, "options").forEach(function (o, i) {
            var pa = pct(gs[a].x.c[i] || 0, gs[a].x.n), pb = pct(gs[b].x.c[i] || 0, gs[b].x.n), df = Math.abs(pa - pb);
            if (!best || df > best.df) best = pa >= pb ? { df: df, hi: gs[a], lo: gs[b], phi: pa, plo: pb, i: i } : { df: df, hi: gs[b], lo: gs[a], phi: pb, plo: pa, i: i };
          });
          if (best) cands.push({ q: q, d: d, b: best });
        });
      });
      cands.sort(function (x, y) { return y.b.df - x.b.df; });
      var out = [], usedQ = {};
      cands.forEach(function (c) {
        if (out.length >= 3 || usedQ[c.q.id] || c.b.df < 10) return; usedQ[c.q.id] = 1;
        out.push("W pytaniu „" + qLabel(c.q) + "” najmocniej różnią się grupy w podziale „" + (c.d.label || c.d.text) + "”. Odpowiedź „" + tx(c.q, "options")[c.b.i] + "” wybrało " + c.b.phi + "% w grupie „" + groupLabel(c.d, c.b.hi.g) + "” (" + c.b.hi.x.n + " " + osob(c.b.hi.x.n) + ") i " + c.b.plo + "% w grupie „" + groupLabel(c.d, c.b.lo.g) + "” (" + c.b.lo.x.n + " " + osob(c.b.lo.x.n) + "). Różnica wynosi " + c.b.df + " punktów procentowych.");
      });
      divided.sort(function (x, y) { return x.gap - y.gap; });
      if (divided[0]) { var v = divided[0]; out.push("Najbardziej podzieliło całą grupę pytanie „" + qLabel(v.q) + "”. Odpowiedź „" + tx(v.q, "options")[v.a.i] + "” wybrało " + pct(v.a.c, v.n) + "%, a odpowiedź „" + tx(v.q, "options")[v.b.i] + "” " + pct(v.b.c, v.n) + "% z " + v.n + " " + osob(v.n) + "."); }
      return out;
    }
    function dataForClaude() {
      var res = P.sess.res || {}, dims = profOf(P.lec), L = [];
      L.push("Poniżej są zbiorcze wyniki głosowań z wykładu „" + tx(P.lec, "title") + "”, także w podziale na grupy. Wskaż 4 najważniejsze wnioski: gdzie grupy różniły się najbardziej i które pytanie najbardziej podzieliło salę. Pomiń grupy mniejsze niż " + MIN_GROUP + " osób. Nie wyciągaj wniosków o przyczynach, opisz tylko różnice w danych.", "");
      allQuestions(P.lec).forEach(function (q) {
        var r = res[q.id]; if (!r || !r.n) return;
        L.push("Pytanie: " + (tx(q, "sub") ? tx(q, "sub") + ". " : "") + tx(q, "text") + (q.multi ? " (wielokrotny wybór)" : ""));
        L.push("  Cała grupa (" + r.n + "): " + tx(q, "options").map(function (o, i) { return o + " " + pct(r.c[i] || 0, r.n) + "%"; }).join(", "));
        dims.forEach(function (d) {
          var by = r.by && r.by[d.id]; if (!by) return;
          tx(d, "options").forEach(function (o, g) {
            var x = by[g] || by[String(g)]; if (!x || x.n < MIN_GROUP) return;
            L.push("  " + (tx(d, "label") || tx(d, "text")) + ", " + groupLabel(d, g) + " (" + x.n + "): " + tx(q, "options").map(function (o2, i) { return o2 + " " + pct(x.c[i] || 0, x.n) + "%"; }).join(", "));
          });
        });
        L.push("");
      });
      return L.join("\n");
    }
    function summaryHtml() {
      var ins = insights();
      return '<div class="goverlay" id="sov"><div class="games summary"><div class="gh2"><h2>Podsumowanie głosowań</h2><button id="grbtn">Wyniki grup</button><button id="sclose">Zamknij</button></div>' +
        (ins.length ? "<ol>" + ins.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol>" :
          '<p>Na razie za mało danych. Wnioski pojawią się po pokazaniu wyników pytań, na które odpowiedziało co najmniej ' + MIN_GROUP + " osób w grupie.</p>") +
        '<p class="small muted">Wnioski liczy aplikacja z wyników zbiorczych pokazanych pytań. Pomija grupy mniejsze niż ' + MIN_GROUP + " osób. Różnica w odpowiedziach nie mówi nic o jej przyczynie.</p>" +
        '<button class="cgo" id="scopy">Kopiuj dane do Claude</button><p class="small muted" id="smsg">Skopiowane dane wklejasz do rozmowy z Claude, razem z gotową prośbą o 4 wnioski.</p></div></div>';
    }

    function side() {
      var s = P.sess, res = s.res || {}, curIt = P.items[s.cur], curB = curIt ? curIt.block : null, N = nPlayers();
      var html = '<aside class="side"><p class="sidecap">Program wykładu</p>' +
        '<button class="sx' + (s.cur < 0 ? " cur" : "") + '" data-go="-1">' + ICON.home + "<span>Poczekalnia</span><em>" + N + "</em></button>";
      P.lec.blocks.forEach(function (b, k) {
        var st = blockStats(b), open = b === curB, done = st.shown === st.n;
        html += '<div class="sg' + (open ? " open" : "") + (done ? " done" : "") + '">' +
          '<button class="sgh" data-blk="' + esc(b.id) + '"><img src="' + esc(b.image) + '" alt=""><span class="sgt"><span class="sgn">Gra ' + (k + 1) + (done ? " · gotowe" : open ? " · teraz" : "") + "</span><b>" + esc(tx(b, "title")) + '</b></span><span class="sgp">' + st.shown + "/" + st.n + "</span></button>" +
          '<div class="sgbar"><i style="width:' + Math.round(100 * st.shown / st.n) + '%"></i></div>';
        if (open) {
          html += '<div class="sgl">' + P.items.map(function (it, i) {
            if (it.block !== b) return "";
            var qs = qsOf(it), shown = it.type === "intro" ? i < s.cur : it.type === "umowa" ? !!res[b.id] : qs.every(function (q) { return res[q.id]; });
            var label = it.type === "intro" ? "Wstęp do gry" : it.type === "umowa" ? "Umowa, wysyłana raz" : it.part ? "Pytania " + partLabel(it).replace("pytania ", "") + " naraz" : it.type === "group" ? (it.block.mode === "dopasuj" ? "Dopasowanie, " + qs.length + " pary naraz" : "Wszystkie " + qs.length + (qs.length >= 2 && qs.length <= 4 ? " pytania" : " pytań") + " naraz") : (tx(it.q, "sub") || tx(it.q, "text"));
            return '<button class="sq' + (i === s.cur ? " cur" : "") + (shown ? " shown" : "") + '" data-go="' + i + '"><span class="dot"></span><span>' + esc(label.length > 56 ? label.slice(0, 54) + "…" : label) + "</span></button>";
          }).join("") + "</div>";
        }
        html += "</div>";
      });
      return html + "</aside>";
    }

    function qDrawer() {
      var shownIds = (P.sess.shown || []).map(function (x) { return x.id; });
      var vis = P.qs.filter(function (q) { return q.status !== "hidden"; }), hid = P.qs.length - vis.length;
      var list = (P.qHidden ? P.qs.filter(function (q) { return q.status === "hidden"; }) : vis).slice().sort(function (a, b) {
        var r = function (q) { return shownIds.indexOf(q.id) >= 0 ? 0 : q.status === "new" ? 1 : 2; };
        return r(a) - r(b) || a.at - b.at;
      });
      var t = function (ms) { var d = new Date(ms); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); };
      return '<aside class="qd" id="qd"><div class="qdh"><h2>Pytania z sali</h2><button id="qclose" aria-label="Zamknij listę pytań">Zamknij</button></div>' +
        '<p class="small muted">Studenci nie widzą tej listy. Na telefony trafia tylko pytanie, które pokażesz, bez nicka.</p>' +
        (list.length ? list.map(function (q) {
          var on = shownIds.indexOf(q.id) >= 0;
          return '<div class="qi ' + (on ? "on" : q.status) + '"><p class="meta">' + esc(q.nick || "bez nicka") + " · " + t(q.at) + (on ? " · <b>na telefonach</b>" : q.status === "answered" ? " · odpowiedziane" : "") + "</p><p class=\"qt\">" + esc(tx(q, "text")) + "</p><div class=\"qa\">" +
            (on ? '<button data-unshow="' + esc(q.id) + '">Zdejmij z telefonów</button>' : '<button class="pri" data-show="' + esc(q.id) + '">Pokaż studentom</button>') +
            (q.status === "answered" ? '<button data-st="new" data-id="' + esc(q.id) + '">Cofnij oznaczenie</button>' : '<button data-st="answered" data-id="' + esc(q.id) + '">Odpowiedziane</button>') +
            (q.status === "hidden" ? '<button data-st="new" data-id="' + esc(q.id) + '">Przywróć</button>' : '<button data-st="hidden" data-id="' + esc(q.id) + '">Ukryj</button>') + "</div></div>";
        }).join("") : '<p class="muted">' + (P.qHidden ? "Brak ukrytych pytań." : "Na razie nie ma pytań.") + "</p>") +
        (hid || P.qHidden ? '<button class="qtoggle" id="qhid">' + (P.qHidden ? "Wróć do listy" : "Ukryte pytania (" + hid + ")") + "</button>" : "") + "</aside>";
    }

    /* ==========================================================
       PANEL v2 (16.12.2026): stałe menu, pulpit, kroki z przełącznikami Wyniki, Podziały, Poprawne,
       seria kilku kroków otwierana razem, widok grup przez wszystkie wykłady
       ========================================================== */
    P.view = "gra"; P.chk = {}; P.sel = null;
    function autoOn() { return !(P.sess && P.sess.auto === false); }
    /* hasła dla prowadzącej są w osobnym pliku, którego nie pobierają telefony studentów */
    function haslaOf(q) { var h = window.HASLA && window.HASLA[q.id]; if (!h) return []; return (CL === "en" && h.en) ? h.en : h.pl || []; }
    if (!window.HASLA) { var hs = document.createElement("script"); hs.src = "hasla.js"; hs.onload = function () { if (P.sess) render(); }; document.head.appendChild(hs); }
    var ICPLAY = ic('<path d="M8 5l11 7-11 7z"/>');
    function firstVotable() { for (var i = 0; i < P.items.length; i++) if (P.items[i].type !== "intro") return i; return 0; }
    function selIdx() { if (P.sel == null || !P.items[P.sel]) P.sel = P.sess && P.sess.cur >= 0 ? P.sess.cur : firstVotable(); return P.sel; }
    function curBlock() { var it = P.items[selIdx()]; return it ? it.block : P.lec.blocks[0]; }
    function stepsOf(b) { var o = []; P.items.forEach(function (it, i) { if (it.block === b) o.push(i); }); return o; }
    function openIdxs() { var s = P.sess; if (!s || s.phase !== "open") return []; return s.seriesItems && s.seriesItems.length ? s.seriesItems : [s.cur]; }
    function votable(it) { return it && it.type !== "intro" && it.type !== "umowa"; }
    function stStatus(i) {
      var it = P.items[i], s = P.sess, res = s.res || {};
      if (openIdxs().indexOf(i) >= 0) return "open";
      if (it.type === "intro") return i < s.cur ? "done" : "todo";
      if (it.type === "umowa") return res[it.block.id] ? "done" : "todo";
      if ((s.done && s.done[fkey(it.key)]) || qsOf(it).some(function (q) { return res[q.id]; })) return "done";
      return "todo";
    }
    function stWord(st) { return st === "open" ? "Głosowanie" : st === "done" ? "Zrobione" : "Jeszcze nie"; }
    function stepName(it) {
      if (it.type === "intro") return "Wstęp do gry";
      if (it.type === "umowa") return tx(it.block, "title");
      if (it.type === "q") return tx(it.q, "sub") || tx(it.q, "text");
      var qs = qsOf(it); return (it.part ? tx(qs[0], "sub") : "") || tx(it.block, "title");
    }
    function stepNo(i) { return stepsOf(P.items[i].block).filter(function (k) { return P.items[k].type !== "intro"; }).indexOf(i) + 1; }
    function slideOf(it) { var q = qsOf(it)[0]; return q && q.slajd ? "Slajd " + q.slajd + " · " : ""; }
    function nq(n) { return n === 1 ? "1 pytanie" : n + (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? " pytania" : " pytań"); }
    function resFor(q) {
      var r = countAnswers(q, P.answers, P.players), dims = profOf(P.lec);
      if (dims.length) {
        r.by = {};
        dims.forEach(function (d) {
          if (q.noSplit && q.noSplit.indexOf(d.id) >= 0) return;
          var by = breakdown(q, P.answers, P.players, d), inG = 0, tiny = false;
          Object.keys(by).forEach(function (g) { inG += by[g].n; if (by[g].n > 0 && by[g].n < MIN_GROUP) tiny = true; });
          var rest = r.n - inG; if (rest > 0 && rest < MIN_GROUP) tiny = true;
          /* odejmowanie od całej grupy nie może ujawnić odpowiedzi kilku osób: gdy którakolwiek grupa (także osoby, które pominęły pytanie) ma mniej niż 5 osób, cały podział jest ukryty */
          r.by[d.id] = tiny ? { hidden: true } : by;
        });
      }
      return r;
    }
    function visPatch(qs, key, val, focus) {
      var patch = {};
      qs.forEach(function (q) {
        if (key === "c" && !(q.correct && q.correct.length)) return;
        var v = visOf(P.sess, q.id); v[key] = val;
        if (key === "w" && !val) { v.p = false; v.c = false; }
        if (key !== "w" && val) v.w = true;
        if (!(q.correct && q.correct.length)) v.c = false;
        patch["vis." + q.id] = v;
        if (v.w && !(P.sess.res && P.sess.res[q.id])) patch["res." + q.id] = resFor(q);
      });
      if (focus) patch.focus = focus.map(function (q) { return q.id; });
      return patch;
    }
    function dataReady(b) { return P.aKey === "blk:" + b.id && P.aReady && P.pReady; }
    function toggleVis(qs, key, stepQs) {
      if (!qs.length) return;
      if (!dataReady(blockOfQ(P.lec, qs[0]))) { alertBox("Dane jeszcze się wczytują. Spróbuj za chwilę."); return; }
      var allOn = qs.every(function (q) { return visOf(P.sess, q.id)[key]; });
      upd(visPatch(qs, key, !allOn, stepQs));
    }
    function answeredAll(ids) {
      if (!ids || ids.length < 2) return answeredIds(ids);
      var o = {}; P.answers.forEach(function (a) { if (ids.indexOf(a.qid) < 0) return; var p = P.players[a.uid]; if (!p) return; var k = p.pid || a.uid; (o[k] = o[k] || {})[a.qid] = 1; });
      return Object.keys(o).filter(function (k) { return Object.keys(o[k]).length >= ids.length; }).length;
    }
    function liveHtml(ids) {
      var a = answeredAll(ids), b = answeredIds(ids), N = nPlayers();
      return '<p class="live2"><b>' + a + "</b> z " + N + (ids.length > 1 ? " odpowiedziało na wszystkie" + (b > a ? " · " + (b - a) + " na część" : "") : " odpowiedziało") + "</p>";
    }
    function liveIds(qs) { var s = P.sess; return s && s.series && s.series.length ? s.series : qs.map(function (q) { return q.id; }); }
    function answeredIds(ids) {
      var o = {}; P.answers.forEach(function (a) { if (ids && ids.indexOf(a.qid) < 0) return; var p = P.players[a.uid]; if (p) o[p.pid || a.uid] = 1; });
      return Object.keys(o).length;
    }
    function openSteps(idxs) {
      idxs = idxs.filter(function (i) { return votable(P.items[i]); }).sort(function (a, b) { return a - b; });
      if (!idxs.length) return;
      if (P.sess.phase === "end") { alertBox("Sesja jest zakończona. Aby zacząć ponownie, wybierz Zmień sesję na pulpicie."); return; }
      var seen = idxs.filter(function (i) { return stStatus(i) === "done" || qsOf(P.items[i]).some(function (q) { return visOf(P.sess, q.id).w; }); });
      if (seen.length) {
        var rk = idxs.join(",");
        if (P.reArm !== rk || Date.now() - P.reArmAt > 10000) { P.reArm = rk; P.reArmAt = Date.now(); alertBox("Ten krok był już zamknięty i studenci mogli widzieć wyniki. Kliknij Otwórz jeszcze raz, jeśli chcesz głosować ponownie."); render(); return; }
      }
      P.reArm = null;
      P.chk = {}; P.sel = idxs[0];
      /* inny krok jest jeszcze otwarty: najpierw go zamykamy (zapisuje się jako zrobiony), potem otwieramy wybrany */
      var pre = openIdxs().length ? closePatch() : {};
      delete pre.phase; delete pre.focus; delete pre.series; delete pre.seriesItems; delete pre.open; delete pre.openQs; delete pre.openMulti;
      /* przy ponownym otwarciu wyniki, podziały i poprawna odpowiedź znikają z telefonów do kolejnego zamknięcia */
      seen.forEach(function (i) { qsOf(P.items[i]).forEach(function (q) { pre["vis." + q.id] = null; pre["res." + q.id] = null; }); });
      if (idxs.length === 1) {
        var it = P.items[idxs[0]];
        upd(Object.assign(pre, { cd: null, cur: idxs[0], split: P.sess.split || null, series: null, seriesItems: null, focus: qsOf(it).map(function (q) { return q.id; }) }, openPatch(it)));
        return;
      }
      var its = idxs.map(function (i) { return P.items[i]; }), b = its[0].block, m = {}, qs = [];
      its.forEach(function (x) { qsOf(x).forEach(function (q) { qs.push(q); m[q.id] = tx(q, "options").map(function (o, i) { return i; }); }); });
      P.livePushed = { k: b.id, n: 0, N: nPlayers() }; P.liveAt = Date.now();
      upd(Object.assign(pre, { cd: null, cur: idxs[0], phase: "open", openSeq: Date.now(), live: P.livePushed, open: b.id, openBlk: b.id, openQs: m,
        openMulti: qs.filter(function (q) { return q.multi; }).map(function (q) { return q.id; }),
        series: qs.map(function (q) { return q.id; }), seriesItems: idxs, focus: qs.map(function (q) { return q.id; }) }));
    }
    function closePatch() {
      var idxs = openIdxs(), patch = { phase: "closed", open: null, openQs: {}, openMulti: [], series: null, seriesItems: null, cd: null }, qs = [];
      idxs.forEach(function (i) { var it = P.items[i]; if (!it) return; patch["done." + fkey(it.key)] = true; qsOf(it).forEach(function (q) { qs.push(q); }); });
      if (autoOn() && qs.length && dataReady(blockOfQ(P.lec, qs[0]))) {
        Object.assign(patch, visPatch(qs, "w", true, qs));
        qs.forEach(function (q) { patch["res." + q.id] = resFor(q); });
        /* gry z rozwiązaniem (reveal) pokazują od razu także poprawną odpowiedź, jak dotąd */
        qs.forEach(function (q) { if (q.reveal && q.correct && q.correct.length) patch["vis." + q.id].c = true; });
      }
      else patch.focus = qs.map(function (q) { return q.id; });
      return patch;
    }
    function closeSteps() { if (openIdxs().length) upd(closePatch()); }
    function cdLeft() { var s = P.sess; if (!s || s.phase !== "open" || !s.cd || s.cd.id !== P.cdSeen) return null; return Math.max(0, Math.ceil(s.cd.sec - (Date.now() - P.cdStart) / 1000)); }
    function cdHtml() {
      var l = cdLeft();
      if (l != null) return '<div class="cdrow"><span class="cdnow">' + (l > 0 ? "Zamknięcie za <b>" + l + "</b> s" : "Zamykam…") + "</span></div>";
      return '<div class="cdrow"><span>Odliczanie na telefonach</span><button class="cdb" data-cd="5">5 s</button><button class="cdb" data-cd="10">10 s</button></div>';
    }
    function phonesNow() {
      var s = P.sess, oi = openIdxs();
      if (s.phase === "end") return "Sesja zakończona";
      if (s.phase === "lobby") return "Telefony: poczekalnia";
      if (oi.length) return "Telefony: głosowanie, " + (oi.length > 1 ? "kroki " + stepNo(oi[0]) + "–" + stepNo(oi[oi.length - 1]) : "krok " + stepNo(oi[0]));
      if (s.phase === "intro") return "Telefony: wstęp do gry";
      var fq = (s.focus || []).filter(function (id) { return visOf(s, id).w && s.res && s.res[id]; });
      if (fq.length && ["closed", "results", "pause", "ready"].indexOf(s.phase) >= 0) {
        var q = qById(P.lec, fq[0]), k = -1; P.items.forEach(function (it, i) { if (k < 0 && qsOf(it).indexOf(q) >= 0) k = i; });
        return "Telefony: wyniki" + (k >= 0 ? ", krok " + stepNo(k) : "");
      }
      return "Telefony: czekają";
    }
    function shortSummary() {
      var s = P.sess, res = s.res || {}, isStep = function (it) { return it.type !== "intro"; }, its = P.items.filter(isStep), done = P.items.filter(function (it, i) { return isStep(it) && stStatus(i) === "done"; }).length, L = [];
      L.push(done + " z " + its.length + (its.length === 1 ? " kroku" : " kroków") + " zrobione.");
      var rs = allQuestions(P.lec).map(function (q) { return { q: q, r: res[q.id] }; }).filter(function (x) { return x.r && x.r.n; });
      if (!rs.length) return L.concat(["Wyniki pojawią się po pierwszym zamknięciu głosowania."]);
      var avgN = Math.round(rs.reduce(function (a, x) { return a + x.r.n; }, 0) / rs.length);
      L.push("Średnio " + avgN + " " + (avgN === 1 ? "osoba" : avgN % 10 >= 2 && avgN % 10 <= 4 && (avgN % 100 < 10 || avgN % 100 >= 20) ? "osoby" : "osób") + " w pytaniu.");
      rs = rs.filter(function (x) { return x.r.n >= MIN_GROUP; });
      if (!rs.length) return L.concat(["Za mało odpowiedzi, żeby porównywać pytania."]);
      var top = function (x) { var m = 0; x.r.c.forEach(function (c, i) { if (c > x.r.c[m]) m = i; }); return { i: m, p: pct(x.r.c[m] || 0, x.r.n) }; };
      var short = function (q) { var t0 = qLabel(q); return t0.length > 40 ? t0.slice(0, 38) + "…" : t0; };
      var agree = rs.slice().sort(function (a, b) { return top(b).p - top(a).p; })[0], ta = top(agree);
      L.push("Najwięcej zgody: " + short(agree.q) + ", " + ta.p + " % " + tx(agree.q, "options")[ta.i] + ".");
      var split = rs.filter(function (x) { return x.r.c.length > 1 && x !== agree; }).sort(function (a, b) {
        var g = function (x) { var o = x.r.c.slice().sort(function (u, v) { return v - u; }); return o[0] - o[1]; };
        return pct(g(a), a.r.n) - pct(g(b), b.r.n);
      })[0];
      if (split) { var o2 = split.r.c.map(function (c, i) { return { c: c, i: i }; }).sort(function (u, v) { return v.c - u.c; }); L.push("Najbardziej podzielone: " + short(split.q) + ", " + pct(o2[0].c, split.r.n) + " % i " + pct(o2[1].c, split.r.n) + " %."); }
      return L.slice(0, 4);
    }
var ICPAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
    var ICRESUME = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
    function pauseBtn(cls) { var on = P.sess && P.sess.phase === "pause"; return '<button id="v2pause" class="' + cls + (on ? " on" : "") + '" aria-pressed="' + on + '">' + (on ? ICRESUME : ICPAUSE) + "<span>" + (on ? "Pokaż znowu" : "Pauza") + "</span></button>"; }
    /* Pauza: zamyka otwarte głosowanie, telefony pokazują ekran oczekiwania bez wyników. Pokaż znowu przywraca wyniki sprzed pauzy. */
    function pauseToggle() {
      var s = P.sess; if (!s) return;
      if (s.phase === "pause") { upd({ phase: "closed", focus: s.pausedFocus || [], pausedFocus: null }); return; }
      var pre = openIdxs().length ? closePatch() : {}, f = pre.focus || s.focus || [];
      upd(Object.assign(pre, { phase: "pause", focus: [], pausedFocus: f, open: null, openQs: {}, openMulti: [], split: null, series: null, seriesItems: null, cd: null }));
    }
    function railHtml(newQ) {
      var b = function (v, icon, label, badge) {
        return '<button class="rb' + (P.view === v || (v === "pytania" && P.qOpen) ? " on" : "") + '" data-view="' + v + '"' + (P.view === v ? ' aria-current="page"' : "") + ">" + icon + "<span>" + label + "</span>" + (badge ? '<em class="rbadge">' + badge + "</em>" : "") + "</button>";
      };
      return '<nav class="rail" aria-label="Menu prowadzącej"><p class="rcode">' + esc(P.code) + "</p>" + b("pulpit", ICON.home, "Pulpit") + b("gra", ICPLAY, "Gra") + b("grupy", ICON.people, "Grupy") + b("pytania", ICON.chat, "Pytania", newQ) +
        '<span class="rsp"></span>' + pauseBtn("rb pz") + '<button id="end" class="rb end' + (P.endArm ? " arm" : "") + '">' + ICON.power + "<span>" + (P.endArm ? "Kliknij jeszcze raz" : "Zakończ") + "</span></button></nav>";
    }
    function stripHtml(b) {
      return '<div class="st2">' + stepsOf(b).filter(function (i) { return P.items[i].type !== "intro"; }).map(function (i) {
        var st = stStatus(i);
        return '<button class="sd ' + st + (i === selIdx() ? " sel" : "") + '" data-sel="' + i + '" aria-label="Krok ' + stepNo(i) + ", " + stWord(st) + '">' + (st === "done" ? "✓ " : st === "open" ? "● " : "") + stepNo(i) + "</button>";
      }).join("") + "</div>";
    }
    function visBtn(label, on, attrs, dis) { return '<button class="vb' + (on ? " on" : "") + '" aria-pressed="' + !!on + '" ' + attrs + (dis ? " disabled" : "") + ">" + (on ? "✓ " : "") + label + "</button>"; }
    function stepBadges(it) {
      var qs = qsOf(it), any = function (k) { return qs.some(function (q) { return visOf(P.sess, q.id)[k]; }); };
      return ["w", "p", "c"].map(function (k) { return '<span class="vbad' + (any(k) ? " on" : "") + '">' + (any(k) ? "✓ " : "") + { w: "Wyniki", p: "Podziały", c: "Poprawne" }[k] + "</span>"; }).join("");
    }
    function graView() {
      var s = P.sess, b = curBlock(), si = selIdx(), it = P.items[si], sy = syncInfo(), oi = openIdxs();
      if (s.phase === "end") return '<div class="pul2"><h1>Sesja zakończona</h1><p>Podsumowanie, udostępnianie wyników i wyniki grup są na pulpicie.</p><button class="bigb" data-view="pulpit">Przejdź na pulpit</button></div>';
      var games = P.lec.blocks.length > 1 ? '<label class="gsel">Gra <select id="v2game">' + P.lec.blocks.map(function (x, k) { return '<option value="' + esc(x.id) + '"' + (x === b ? " selected" : "") + ">" + (k + 1) + ". " + esc(tx(x, "title")) + "</option>"; }).join("") + "</select></label>" : '<p class="gname">' + esc(tx(b, "title")) + "</p>";
      var head = '<header class="h2">' + games + '<span class="grp">' + esc(s.group || "") + '</span><span class="sp"></span><span class="ph2">' + esc(phonesNow()) + '</span><span class="sync2"><b>' + sy.seen + "</b> z " + sy.n + " widzi ten krok</span></header>";
      var steps = stepsOf(b), chk = steps.filter(function (i) { return P.chk[i]; });
      var list = '<nav class="steps" aria-label="Kroki gry"><p class="cap">Kroki · ' + steps.filter(function (i) { return P.items[i].type !== "intro" && stStatus(i) === "done"; }).length + " z " + steps.filter(function (i) { return P.items[i].type !== "intro"; }).length + " zrobione</p>" +
        (chk.length > 1 ? '<div class="serbar"><p>Zaznaczone: kroki ' + chk.map(stepNo).join(", ") + " · " + nq(chk.reduce(function (a, i) { return a + qsOf(P.items[i]).length; }, 0)) + '</p><div><button id="v2opensel">Otwórz razem</button><button id="v2clear">Wyczyść</button></div></div>' : "") +
        steps.map(function (i) {
          var x = P.items[i], st = stStatus(i), cur = i === si, n = qsOf(x).length;
          var ck = votable(x) ? '<label class="ck"><input type="checkbox" data-chk="' + i + '"' + (P.chk[i] ? " checked" : "") + (oi.length ? " disabled" : "") + ' aria-label="Zaznacz krok ' + stepNo(i) + ' do serii"></label>' : '<span class="ck"></span>';
          return '<div class="srow2">' + ck + '<button class="sbtn' + (cur ? " cur" : "") + '" data-sel="' + i + '"' + (cur ? ' aria-current="step"' : "") + '><span class="mk ' + st + '">' + (st === "done" ? "✓" : x.type === "intro" ? "i" : stepNo(i)) + "</span><span class=\"sx2\"><span class=\"sm\">" + esc(slideOf(x)) + (x.type === "intro" ? "wstęp" : x.type === "umowa" ? "umowa" : nq(n) + (n > 1 ? " razem" : "")) + '</span><span class="stt">' + esc(stepName(x)) + '</span><span class="chips"><span class="chip ' + st + '">' + stWord(st) + "</span>" + (votable(x) ? stepBadges(x) : "") + "</span></span></button></div>";
        }).join("") + "</nav>";
      var center;
      if (!it) center = "<p>Brak kroków.</p>";
      else if (!votable(it)) {
        center = s.cur === si ? '<div class="legacy">' + mainView() + ctrl() + "</div>" : '<div class="cen"><p class="eyebrow">' + esc(tx(b, "title")) + "</p><h1>" + esc(stepName(it)) + '</h1><button class="bigb" data-go="' + si + '">Przejdź do tego kroku</button></div>';
      } else {
        var qs = qsOf(it), isOpen = oi.indexOf(si) >= 0, all = function (k) { return qs.every(function (q) { return visOf(s, q.id)[k]; }); };
        var dims = profOf(P.lec), dsel = "";
        center = '<div class="cen"><div class="chead"><div><p class="eyebrow">Krok ' + stepNo(si) + (slideOf(it) ? " · " + esc(slideOf(it).replace(" · ", "")) : "") + "</p><h1>" + esc(stepName(it)) + "</h1></div>" +
          '<button id="v2open" class="bigb"' + (isOpen ? " disabled" : "") + ">" + (oi.length && !isOpen ? "Otwórz ten krok" : "Otwórz") + "</button>" + '<button id="v2close" class="bigb mag"' + (oi.length ? "" : " disabled") + ">" + (oi.length && !isOpen ? "Zamknij krok " + oi.map(stepNo).join(", ") : "Zamknij") + "</button></div>" +
          (oi.length && !isOpen ? '<p class="note2">Teraz trwa głosowanie w kroku ' + oi.map(stepNo).join(", ") + ". Otwórz ten krok zamknie tamto głosowanie i otworzy ten krok.</p>" : "") +
          (isOpen ? liveHtml(liveIds(qs)) + cdHtml() : "") +
          '<div class="allrow"><b>Cały krok</b>' + visBtn("Wyniki", all("w"), 'data-vis="w" data-scope="step"') + visBtn("Podziały", all("p"), 'data-vis="p" data-scope="step"', !dims.length) + visBtn("Poprawne", all("c"), 'data-vis="c" data-scope="step"', !qs.some(function (q) { return q.correct && q.correct.length; })) + dsel +
          '<label class="auto"><input type="checkbox" id="v2auto"' + (autoOn() ? " checked" : "") + "> Po zamknięciu od razu Wyniki</label></div>" +
          qs.map(function (q) {
            var v = visOf(s, q.id), r = countAnswers(q, P.answers, P.players), no = qs.indexOf(q) + 1, h = haslaOf(q);
            return '<section class="qc2"><div class="qh2"><span class="qn2">' + no + '</span><p class="qt2">' + esc(tx(q, "text")) + '</p><span class="qa2">' + r.n + " odp.</span></div>" +
              '<div class="qb2"><div class="ql2"><div class="vrow">' + visBtn("Wyniki", v.w, 'data-vis="w" data-q="' + esc(q.id) + '"') + visBtn("Podziały", v.p, 'data-vis="p" data-q="' + esc(q.id) + '"', !dims.length) + visBtn("Poprawne", v.c, 'data-vis="c" data-q="' + esc(q.id) + '"', !(q.correct && q.correct.length)) + "</div>" +
              optRows(q, r.c, r.n, null, false, true) + (v.p ? '<div class="psplit">' + profOf(P.lec).filter(function (d) { return !(q.noSplit && q.noSplit.indexOf(d.id) >= 0); }).map(function (d) { return splitSimple(q, resFor(q), d, true); }).join("") + "</div>" : "") + "</div>" + (h.length ? '<div class="has2"><p class="cap">Hasła</p>' + h.slice(0, 4).map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + "</div>" : "") + "</div></section>";
          }).join("") + "</div>";
      }
      return '<div class="gra2">' + head + '<div class="gbody">' + list + '<main class="main gmain">' + center + "</main></div></div>";
    }
    function pulpitView() {
      var s = P.sess, N = nPlayers();
      var games = P.lec.blocks.map(function (b, k) {
        var st = stepsOf(b).filter(function (i) { return P.items[i].type !== "intro"; }), dn = st.filter(function (i) { return stStatus(i) === "done"; }).length, cur = st.some(function (i) { return stStatus(i) === "open"; });
        return '<div class="grow2"><div class="gl"><p class="gt">' + (k + 1) + ". " + esc(tx(b, "title")) + '</p><p class="gs">' + dn + " z " + st.length + " kroków zrobione" + (cur ? " · trwa głosowanie" : "") + "</p></div>" + stripHtml(b) + '<button class="gob" data-gogame="' + esc(b.id) + '">' + (dn || cur ? "Wróć do gry" : "Zacznij") + "</button></div>";
      }).join("");
      return '<div class="pul2"><div class="ph"><div><p class="eyebrow">Pulpit sesji · kod ' + esc(P.code) + "</p><h1>" + esc(tx(P.lec, "title")) + '</h1></div><p class="pp"><b>' + N + "</b> " + osob(N) + " w sesji" + (s.group ? " · grupa " + esc(s.group) : "") + "</p></div>" +
        (s.phase === "end" ? '<section class="box endbox">' + endPanel(s) + "</section>" : "") +
        '<div class="pgrid"><section class="qrc"><div id="qr"></div><p class="url">' + esc(sessionUrl(P.code).replace(/^https?:\/\//, "")) + '</p><p class="bigcode">' + esc(P.code) + '</p><button class="bigb" id="qrbtn">QR na cały ekran</button></section>' +
        '<div class="pcol"><section class="box"><h2>Gry i kroki</h2>' + games + '</section><section class="box"><h2>Podsumowanie</h2><ul class="sum4">' + shortSummary().map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></section>" +
        '<div class="prow"><button class="bigb ghost" id="grbtn">Wyniki grup i wznawianie</button><button class="bigb ghost" id="back">Zmień sesję</button></div></div></div></div>';
    }
    function loadGroups() {
      if (P.grLoading) return; P.grLoading = true;
      var codes = {}; Object.keys(window.WYKLADY || {}).forEach(function (k) { var l = window.WYKLADY[k]; if (l && l.code) codes[l.code] = 1; });
      codes[P.code] = 1;
      Promise.all(Object.keys(codes).map(function (c) { return be.listArchives(c).catch(function () { return []; }); })).then(function (rs) {
        var all = []; rs.forEach(function (l) { all = all.concat(l); }); P.grData = all; P.grLoading = false; render();
      }).catch(function (e) { console.error(e); P.grData = []; P.grLoading = false; render(); });
    }
    function grupyView() {
      if (!P.grData) { loadGroups(); return '<div class="pul2"><h1>Grupy</h1><p>Wczytuję zapisane grupy…</p></div>'; }
      var gname = function (g) { return (g || "").trim() || "Grupa bez nazwy"; }, by = {};
      P.grData.forEach(function (a) { var k = gname(a.group).toLowerCase(); (by[k] = by[k] || { name: gname(a.group), rows: [] }).rows.push(a); });
      var curK = gname(P.sess.group).toLowerCase();
      if (!by[curK]) by[curK] = { name: gname(P.sess.group), rows: [] };
      var keys = Object.keys(by).sort(function (a, b) { return a === curK ? -1 : b === curK ? 1 : a.localeCompare(b); });
      if (!P.grSel || !by[P.grSel]) P.grSel = keys[0];
      var g = by[P.grSel];
      var rows = g.rows.slice().sort(function (a, b) { return (parseInt(b.run, 36) || 0) - (parseInt(a.run, 36) || 0); }).map(function (a) {
        var lec = window.WYKLADY[a.lecture], tot = lec ? allQuestions(lec).length : 0, dn = Object.keys(a.res || {}).filter(function (k) { return lec && qById(lec, k); }).length;
        var st = tot && dn >= tot ? "Zrobione" : dn ? "W trakcie" : "Jeszcze nie";
        var acode = a.code || String(a.id || "").split("_")[0];
        return '<div class="grr"><span><b>' + esc(lec ? tx(lec, "title") : a.lecture) + "</b><br><small>kod " + esc(acode) + " · " + esc(runDate(a)) + '</small></span><span><span class="chip ' + (st === "Zrobione" ? "done" : st === "W trakcie" ? "open" : "todo") + '">' + st + '</span><span class="pbar"><i style="width:' + (tot ? Math.round(100 * dn / tot) : 0) + '%"></i></span><small>' + dn + " z " + tot + " pytań z wynikami</small></span>" +
          '<button class="gob" data-grcode="' + esc(acode) + '">Wyniki i wznowienie</button></div>';
      }).join("");
      var live = P.grSel === curK ? '<div class="grr now"><span><b>' + esc(tx(P.lec, "title")) + "</b><br><small>kod " + esc(P.code) + ' · teraz w sesji</small></span><span><span class="chip open">Trwa</span><small>' + P.items.filter(function (it, i) { return votable(it) && stStatus(i) === "done"; }).length + " z " + P.items.filter(votable).length + ' kroków zrobione</small></span><button class="gob" data-view="gra">Wróć do gry</button></div>' : "";
      return '<div class="pul2"><p class="eyebrow">Grupy · wszystkie wykłady</p><h1>Postęp grupy</h1><p class="grintro">Tu widzisz, które wykłady i gry dana grupa już przeszła, także na wcześniejszych zajęciach. Wybierz grupę po lewej. Wiersz na żółtym tle to bieżąca sesja.</p><div class="grg"><div class="grl" role="tablist" aria-label="Grupy">' + keys.map(function (k) {
        return '<button role="tab" class="grb' + (k === P.grSel ? " on" : "") + '" aria-selected="' + (k === P.grSel) + '" data-grsel="' + esc(k) + '"><b>' + esc(by[k].name) + "</b><small>" + (k === curK ? "teraz w sesji" + (by[k].rows.length ? " · zapisane wcześniej: " + by[k].rows.length : "") : "zapisane sesje: " + by[k].rows.length) + "</small></button>";
      }).join("") + '</div><section class="box"><h2>' + esc(g.name) + "</h2>" + live + (rows || (live ? "" : "<p>Ta grupa nie ma jeszcze zapisanych sesji.</p>")) +
        '<p class="small muted">Widok czyta zapisane sesje wszystkich wykładów. Grupy łączą się po nazwie. Wcześniejsze sesje zostają bez zmian.</p></section></div></div>';
    }
    function pilotV2() {
      var s = P.sess, b = curBlock(), si = selIdx(), it = P.items[si], oi = openIdxs(), body;
      if (P.view === "pulpit") body = '<section class="qrc"><div id="qr"></div><p class="bigcode">' + esc(P.code) + '</p><p class="url">' + esc(sessionUrl(P.code).replace(/^https?:\/\//, "")) + '</p></section><ul class="sum4">' + shortSummary().map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
      else if (P.view === "pytania") body = qDrawer();
      else if (!it || !votable(it)) body = stripHtml(b) + (it && s.cur === si ? pilotView() + ctrl() : '<p class="eyebrow">' + esc(tx(b, "title")) + "</p><h1>" + esc(it ? stepName(it) : "") + '</h1><button class="bigb" data-go="' + si + '">Przejdź do tego kroku</button>');
      else {
        var qs = qsOf(it), isOpen = oi.indexOf(si) >= 0, all = function (k) { return qs.every(function (q) { return visOf(s, q.id)[k]; }); };
        body = stripHtml(b) + '<p class="eyebrow">Krok ' + stepNo(si) + " · " + stWord(stStatus(si)) + "</p><h1>" + esc(stepName(it)) + "</h1>" +
          (isOpen ? '<button id="v2close" class="bigb mag wide">Zamknij</button>' + liveHtml(liveIds(qs)) + cdHtml() :
            (oi.length ? '<p class="note2">Trwa głosowanie w kroku ' + oi.map(stepNo).join(", ") + '.</p><button id="v2close" class="bigb mag wide">Zamknij krok ' + oi.map(stepNo).join(", ") + "</button>" : "") + '<button id="v2open" class="bigb wide">' + (oi.length ? "Otwórz ten krok" : "Otwórz") + "</button>") +
          '<div class="vrow3">' + visBtn("Wyniki", all("w"), 'data-vis="w" data-scope="step"') + visBtn("Podziały", all("p"), 'data-vis="p" data-scope="step"', !profOf(P.lec).length) + visBtn("Poprawne", all("c"), 'data-vis="c" data-scope="step"', !qs.some(function (q) { return q.correct && q.correct.length; })) + "</div>" +
          qs.map(function (q) {
            var v = visOf(s, q.id), h = haslaOf(q);
            return '<section class="qc2 pq2"><p class="qt2">' + (qs.indexOf(q) + 1) + ". " + esc(tx(q, "sub") && qs.length > 1 ? tx(q, "text") : tx(q, "text")) + "</p>" + (h.length ? '<p class="hl2">' + esc(h.slice(0, 4).join(" · ")) + "</p>" : "") +
              '<div class="vrow3">' + visBtn("Wyniki", v.w, 'data-vis="w" data-q="' + esc(q.id) + '"') + visBtn("Podziały", v.p, 'data-vis="p" data-q="' + esc(q.id) + '"', !profOf(P.lec).length) + visBtn("Poprawne", v.c, 'data-vis="c" data-q="' + esc(q.id) + '"', !(q.correct && q.correct.length)) + "</div></section>";
          }).join("") +
          '<div class="pnav"><button data-sel="' + Math.max(0, si - 1) + '">‹ Poprzedni</button><button data-sel="' + Math.min(P.items.length - 1, si + 1) + '" class="dark">Następny ›</button></div>';
      }
      var tab = function (v, icon, label, badge) { return '<button class="tb' + (P.view === v ? " on" : "") + '" data-view="' + v + '">' + icon + "<span>" + label + "</span>" + (badge ? '<em class="rbadge">' + badge + "</em>" : "") + "</button>"; };
      return '<div class="pil2">' + demoBadge() + '<header class="ph2"><span class="code">' + esc(P.code) + (s.group ? " · " + esc(s.group) : "") + '</span><span class="sp"></span><span>' + esc(phonesNow()) + "</span></header><main class=\"pb2\">" + body + "</main>" +
        '<nav class="tabs2" aria-label="Menu prowadzącej">' + tab("pulpit", ICON.home, "Pulpit") + tab("gra", ICPLAY, "Gra") + tab("pytania", ICON.chat, "Pytania") + pauseBtn("tb pz") + "</nav></div>";
    }
    function bindV2() {
      var on = function (id, f) { var e = document.getElementById(id); if (e) e.onclick = f; };
      var pzb = $app.querySelector("#v2pause"); if (pzb) pzb.onclick = pauseToggle;
      $app.querySelectorAll("[data-view]").forEach(function (x) { x.onclick = function () {
        var v = x.getAttribute("data-view");
        if (v === "pytania" && !PILOT) { P.qOpen = !P.qOpen; render(); return; }
        P.view = v; if (v === "grupy") P.grData = null; render();
      }; });
      $app.querySelectorAll("[data-sel]").forEach(function (x) { x.onclick = function () { P.sel = +x.getAttribute("data-sel"); P.view = "gra"; watchAnswersFor(P.items[P.sel]); render(); }; });
      $app.querySelectorAll("[data-chk]").forEach(function (x) { x.onchange = function () { var i = +x.getAttribute("data-chk"); if (x.checked) P.chk[i] = true; else delete P.chk[i]; render(); }; });
      on("v2opensel", function () { openSteps(Object.keys(P.chk).map(Number)); });
      on("v2clear", function () { P.chk = {}; render(); });
      on("v2open", function () { var ch = Object.keys(P.chk).map(Number); openSteps(ch.length > 1 ? ch : [selIdx()]); });
      on("v2close", closeSteps);
      $app.querySelectorAll("[data-cd]").forEach(function (x) { x.onclick = function () { var id = Date.now(); P.cdMine = id; var sec = +x.getAttribute("data-cd"); upd({ cd: { id: id, sec: sec, end: Date.now() + sec * 1000 } }); }; });
      var au = document.getElementById("v2auto"); if (au) au.onchange = function () { upd({ auto: au.checked }); };
      var gs = document.getElementById("v2game"); if (gs) gs.onchange = function () { var b = P.lec.blocks.filter(function (y) { return y.id === gs.value; })[0]; if (!b) return; var st = stepsOf(b); P.sel = st.filter(function (i) { return P.items[i].type !== "intro"; })[0] || st[0]; P.chk = {}; watchAnswersFor(P.items[P.sel]); render(); };
      var dm = document.getElementById("v2dim"); if (dm) dm.onchange = function () { upd({ split: dm.value }); };
      $app.querySelectorAll("[data-gogame]").forEach(function (x) { x.onclick = function () {
        var b = P.lec.blocks.filter(function (y) { return y.id === x.getAttribute("data-gogame"); })[0]; if (!b) return;
        var st = stepsOf(b), nx = st.filter(function (i) { return stStatus(i) !== "done" && P.items[i].type !== "intro"; })[0];
        P.sel = nx != null ? nx : st[0]; P.view = "gra"; P.chk = {}; watchAnswersFor(P.items[P.sel]); render();
      }; });
      $app.querySelectorAll("[data-vis]").forEach(function (x) { x.onclick = function () {
        var it = P.items[selIdx()], qs = qsOf(it), key = x.getAttribute("data-vis"), qid = x.getAttribute("data-q");
        toggleVis(qid ? qs.filter(function (q) { return q.id === qid; }) : qs, key, qs);
      }; });
      $app.querySelectorAll("[data-grsel]").forEach(function (x) { x.onclick = function () { P.grSel = x.getAttribute("data-grsel"); render(); }; });
      $app.querySelectorAll("[data-grcode]").forEach(function (x) { x.onclick = function () { var c = x.getAttribute("data-grcode"); if (c) openGroups(c); }; });
    }

    var rq = null, rPend = false, ptrDown = false;
    document.addEventListener("pointerdown", function () { ptrDown = true; }, true);
    document.addEventListener("pointerup", function () { ptrDown = false; if (rPend) { rPend = false; render(); } }, true);
    function render() {
      if (ptrDown) { rPend = true; return; }
      if (rq) return;
      rq = setTimeout(function () { rq = null; if (ptrDown) { rPend = true; return; } renderNow(); }, 150);
    }
    function renderNow() {
      if (!P.sess || !P.lec) return;
      var fe = document.activeElement;
      if (fe && (fe.tagName === "SELECT" || (fe.tagName === "INPUT" && fe.type !== "checkbox") || fe.tagName === "TEXTAREA") && $app.contains(fe)) { clearTimeout(P.fRt); P.fRt = setTimeout(renderNow, 1500); return; }
      var qdEl = document.getElementById("qd"), qdTop = qdEl ? qdEl.scrollTop : 0;
      var mainEl = document.querySelector(".main"), mainTop = mainEl ? mainEl.scrollTop : 0;
      var shownIds0 = (P.sess.shown || []).map(function (x) { return x.id; });
      var newQ = P.qs.filter(function (q) { return q.status === "new" && shownIds0.indexOf(q.id) < 0; }).length;
      var N = nPlayers();
      if (PILOT) {
        $app.innerHTML = pilotV2() + (P.confirmNext != null ? confirmHtml() : "") + (P.qr ? '<div class="overlay" id="ov">' + qrHtml() + "</div>" : "");
      } else {
        var body2 = P.view === "pulpit" ? pulpitView() : P.view === "grupy" ? grupyView() : graView();
        $app.innerHTML = '<div class="pn2">' + demoBadge() + railHtml(newQ) + '<div class="v2main">' + body2 + "</div></div>" +
          (P.qOpen ? qDrawer() : "") + (P.sOpen ? summaryHtml() : "") + (P.confirmNext != null ? confirmHtml() : "") + (P.qr ? '<div class="overlay" id="ov">' + qrHtml() + "</div>" : "");
      }
      var q2 = document.getElementById("qd"), tb = document.querySelector(".top");
      if (q2) { if (tb) q2.style.top = tb.offsetHeight + "px"; q2.scrollTop = qdTop; }
      var m2 = document.querySelector(".main"); if (m2) m2.scrollTop = mainTop;
      if (P.qr) drawQr(300);
      var qp2 = document.querySelector(".qrc #qr"); if (qp2 && !P.qr && window.QRCode) new window.QRCode(qp2, { text: sessionUrl(P.code), width: PILOT ? 220 : 240, height: PILOT ? 220 : 240, colorDark: "#141414", colorLight: "#ffffff" });
      var on = function (id, f) { var e = document.getElementById(id); if (e) e.onclick = f; };
      on("prev", function () { goTo(P.sess.cur - 1); });
      on("next", nextStep);
      on("open", openVote); on("close", closeVote); on("res", showResults);
      on("pause", function () { upd({ phase: "pause", open: null, openQs: {}, openMulti: [], split: null }); });
      on("qrbtn", function () { P.qr = true; render(); });
      on("qbtn", function () { P.qOpen = !P.qOpen; render(); });
      on("sbtn", function () { P.sOpen = true; render(); });
      on("grbtn", function () { P.sOpen = false; render(); openGroups(P.code); });
      on("pubtog", function () { var nv = !P.sess.pub; setPub(P.code, P.sess.run, nv).then(function (r) { if (r[0] === "nf") alertBox("Wyniki tej grupy nie są jeszcze zapisane. Kliknij Zakończ, a potem udostępnij podsumowanie."); }); });
      on("sclose", function () { P.sOpen = false; render(); });
      on("scopy", function () {
        var t = dataForClaude(), msg = document.getElementById("smsg");
        var ok = function () { msg.textContent = "Skopiowane. Wklej do rozmowy z Claude."; };
        var fb = function () { var ta = document.createElement("textarea"); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (e) { msg.textContent = "Nie udało się skopiować."; } ta.remove(); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fb); else fb();
      });
      on("cyes", function () { var nx = P.confirmNext; P.confirmNext = null; if (P.confirmKind === "q") upd(Object.assign({ cur: nx, split: null }, openPatch(P.items[nx]))); else goTo(nx); });
      on("cno", function () { var nx = P.confirmNext; P.confirmNext = null; if (P.confirmKind === "q") upd({ cur: nx, phase: "pause", open: null, openQs: {}, openMulti: [], split: null }); else upd({ phase: "pause", open: null, openQs: {}, openMulti: [], split: null }); render(); });
      on("ccancel", function () { P.confirmNext = null; render(); });
      on("gbtn", function () { P.gOpen = !P.gOpen; P.gSel = null; render(); });
      var switchMode = function (pilot) {
        try { localStorage.setItem("nz:pilot", pilot ? "1" : "0"); sessionStorage.setItem("nz:hostcode", P.code); } catch (e) {}
        location.replace(location.pathname + "#panel"); location.reload();
      };
      on("tofull", function () { switchMode(false); });
      document.querySelectorAll("[data-topilot]").forEach(function (x) { x.onclick = function () { switchMode(true); }; });
      on("gclose", function () { P.gOpen = false; P.gSel = null; render(); });
      var gov = document.getElementById("gov"); if (gov) gov.onclick = function (e) { if (e.target === gov) { P.gOpen = false; P.gSel = null; render(); } };
      $app.querySelectorAll("[data-tile]").forEach(function (x) {
        x.onclick = function (e) { if (e.target.hasAttribute("data-gstart")) return; P.gSel = x.getAttribute("data-tile"); render(); };
        x.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); P.gSel = x.getAttribute("data-tile"); render(); } };
      });
      $app.querySelectorAll("[data-gstart]").forEach(function (x) { x.onclick = function () {
        var b = P.lec.blocks.filter(function (y) { return y.id === P.gSel; })[0]; if (!b) return;
        P.gOpen = false; P.gSel = null; goTo(firstIndexOf(b));
      }; });
      on("qclose", function () { P.qOpen = false; render(); });
      on("qhid", function () { P.qHidden = !P.qHidden; render(); });
      $app.querySelectorAll("[data-show]").forEach(function (x) { x.onclick = function () {
        var q = P.qs.filter(function (y) { return y.id === x.getAttribute("data-show"); })[0]; if (!q) return;
        upd({ shown: (P.sess.shown || []).filter(function (y) { return y.id !== q.id; }).concat([{ id: q.id, text: tx(q, "text") }]) });
      }; });
      $app.querySelectorAll("[data-unshow]").forEach(function (x) { x.onclick = function () {
        upd({ shown: (P.sess.shown || []).filter(function (y) { return y.id !== x.getAttribute("data-unshow"); }) });
      }; });
      $app.querySelectorAll("[data-st]").forEach(function (x) { x.onclick = function () {
        var id = x.getAttribute("data-id"), st = x.getAttribute("data-st");
        be.updateQuestion(P.code, id, { status: st }).catch(function (e) { console.error(e); alertBox("Nie udało się zapisać zmiany."); });
        if (st === "hidden" && (P.sess.shown || []).some(function (y) { return y.id === id; })) upd({ shown: (P.sess.shown || []).filter(function (y) { return y.id !== id; }) });
      }; });
      var ovq = document.getElementById("ov"); if (ovq) ovq.onclick = function (e) { if (e.target.closest && e.target.closest(".pilotqr")) return; P.qr = false; render(); };
      on("toptog", function () { P.showTop = !P.showTop; render(); });
      on("end", function () {
        if (!P.endArm) { P.endArm = true; render(); setTimeout(function () { P.endArm = false; render(); }, 5000); return; }
        P.endArm = false;
        var sm = null, extra = {}, oi = openIdxs();
        if (oi.length && dataReady(P.items[oi[0]].block)) oi.forEach(function (i) { qsOf(P.items[i]).forEach(function (q) { extra[q.id] = resFor(q); }); });
        be.snapshot(P.code).then(function (sn) { sm = scoreSummary(Object.keys(sn.answers).map(function (k) { return sn.answers[k]; })); return parkSession(P.code, Object.assign({}, P.sess, { summary: sm, res: Object.assign({}, P.sess.res || {}, extra) }), sn); })
          .catch(function (e) { console.error(e); alertBox("Nie udało się zapisać podsumowania dla studentów. Sesja i tak się zakończy."); })
          .then(function () { var pt = { phase: "end", open: null, openQs: {}, openMulti: [], split: null, series: null, seriesItems: null, cd: null, nPlayers: nPlayers() }; if (sm) pt.summary = sm; Object.keys(extra).forEach(function (k) { pt["res." + k] = extra[k]; }); return upd(pt); })
          .then(function () { return be.resetSession(P.code); }).catch(function (e) { console.error(e); });
      });
      $app.querySelectorAll("[data-split]").forEach(function (x) { x.onclick = function () { var v = x.getAttribute("data-split"); upd({ split: v || null }); }; });
      on("back", function () { preview(null); try { sessionStorage.removeItem("nz:hostcode"); } catch (e) {} [P.unS, P.unP, P.unA, P.unQ, P.unK].forEach(function (u) { if (u) u(); }); P.aKey = null; P.sess = null; setup(); });
      var ur = document.getElementById("ukrank"); if (ur) ur.onchange = function () {
        P.ukRank = ur.checked;
        var it = P.items[P.sess.cur];
        if (it && it.type === "umowa" && P.sess.phase === "results") { var st = ukStats(it.block); if (st) { var pt = {}; pt["res." + it.block.id] = st; upd(pt); } }
        render();
      };
      var nk = document.getElementById("nicks"); if (nk) nk.onchange = function () { P.showNicks = nk.checked; render(); };
      $app.querySelectorAll("[data-blk]").forEach(function (x) { x.onclick = function () {
        var b = P.lec.blocks.filter(function (y) { return y.id === x.getAttribute("data-blk"); })[0];
        var curIt = P.items[P.sess.cur];
        if (b && (!curIt || curIt.block !== b)) goTo(firstIndexOf(b));
      }; });
      $app.querySelectorAll("[data-go]").forEach(function (x) { x.onclick = function () { goTo(+x.getAttribute("data-go")); }; });
      $app.querySelectorAll("[data-pq]").forEach(function (x) { x.onclick = function () { var i = +x.getAttribute("data-pq"); P.expQ = P.expQ === i ? -1 : i; render(); }; });
      bindV2();
    }

    function handleKey(key) {
      if (!P.sess || P.view !== "gra") return;
      var st = stepsOf(curBlock()), k = st.indexOf(selIdx());
      if ((key === "ArrowDown" || key === "PageDown") && k < st.length - 1) { P.sel = st[k + 1]; render(); }
      if ((key === "ArrowUp" || key === "PageUp") && k > 0) { P.sel = st[k - 1]; render(); }
    }
    document.addEventListener("keydown", function (e) { if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return; handleKey(e.key); });
    window.addEventListener("message", function (e) { if (e.origin === location.origin && e.data && e.data.nzKey) handleKey(e.data.nzKey); });
    window.addEventListener("resize", function () { if (document.getElementById("pv") && window.innerWidth < 1100 && !document.body.classList.contains("pvoff")) { document.body.classList.add("pvoff"); var t = document.getElementById("pvtog"); if (t) t.textContent = "Pokaż"; } });

    var u = be.hostUser();
    var resume = function () {
      var c = null; try { c = sessionStorage.getItem("nz:hostcode"); } catch (e) {}
      var go = function (c) {
        if (!c) return setup();
        be.getSession(c).then(function (s) { if (s) start(c); else setup(); }).catch(function () { setup(); });
      };
      if (PILOT) {
        var pq = new URLSearchParams(location.search).get("p");
        if (pq) return go(pq.toUpperCase().replace(/[^A-Z0-9]/g, ""));
        if (be.getActive) return be.getActive().then(function (a) { go(a && a.code ? a.code : c); }).catch(function () { go(c); });
      }
      go(c);
    };
    if (be.demo) resume(); else if (u) { if (!window.HOST_EMAIL || u.email === window.HOST_EMAIL) resume(); else checkHost(u); } else login();
  }

  /* ---------- start ---------- */
  (DEMO ? Promise.resolve(DemoBackend()) : FirebaseBackend(window.FIREBASE_CONFIG))
    .then(function (be) { if (IS_PANEL) Panel(be); else Student(be); })
    .catch(function (e) { console.error(e); fail("Nie udało się załadować aplikacji. Sprawdź połączenie z internetem."); });
})();
