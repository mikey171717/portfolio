/* eBoto: shared storage, sign-in, election state and page chrome.
   Everything is saved in this browser only (localStorage), so it works without a server. */
(function () {
  "use strict";

  var D = window.EBOTO_DATA;
  var K = { voters: "eboto.voters", ballots: "eboto.ballots", election: "eboto.election", log: "eboto.log", session: "eboto.session" };

  // Demo admin account. Only a hash of the password is stored here.
  var ADMIN_USER = "admin";
  var ADMIN_PASS_HASH = "93b5474424ade643c661575ce2e246eff7a3d561c9dd056c46bb9a13bb715a10"; // SHA-256 of the demo password

  function read(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function write(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

  /* ---------- hashing (SHA-256 where available) ---------- */
  function fallbackHash(text) {
    var h1 = 0x811c9dc5, h2 = 0x01000193;
    for (var i = 0; i < text.length; i++) {
      h1 ^= text.charCodeAt(i); h1 = Math.imul(h1, 16777619);
      h2 = Math.imul(h2 ^ text.charCodeAt(i), 2654435761);
    }
    return "fb" + (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16);
  }
  function hash(text) {
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
      }).catch(function () { return fallbackHash(text); });
    }
    return Promise.resolve(fallbackHash(text));
  }
  function pinHash(voterId, pin) { return hash("eboto|" + voterId + "|" + pin); }

  /* ---------- data ---------- */
  function voters() { return read(K.voters, []); }
  function saveVoters(v) { write(K.voters, v); }
  function ballots() { return read(K.ballots, []); }
  function saveBallots(b) { write(K.ballots, b); }

  function election() {
    var e = read(K.election, null);
    if (!e) { e = { status: "open", endsAt: Date.now() + 3 * 864e5 }; write(K.election, e); }
    if (e.status === "open" && e.endsAt && Date.now() >= e.endsAt) { e.status = "closed"; write(K.election, e); }
    return e;
  }
  function saveElection(e) { write(K.election, e); }
  function isOpen() { return election().status === "open"; }

  function log(type, text) {
    var l = read(K.log, []);
    l.unshift({ at: Date.now(), type: type, text: text });
    write(K.log, l.slice(0, 300));
  }
  function logs() { return read(K.log, []); }

  function voterId(name, precinct) {
    return (name.trim().toLowerCase().replace(/\s+/g, " ") + "|" + precinct.trim().toUpperCase());
  }

  /* ---------- tallies ---------- */
  function tally() {
    var t = {};
    D.candidates.forEach(function (c) { t[c.id] = 0; });
    ballots().forEach(function (b) {
      if (b.president && t[b.president] != null) t[b.president]++;
      if (b.vice && t[b.vice] != null) t[b.vice]++;
      (b.senators || []).forEach(function (s) { if (t[s] != null) t[s]++; });
    });
    return t;
  }
  function ranked(position) {
    var t = tally();
    return D.candidates.filter(function (c) { return c.position === position; })
      .map(function (c) { return { c: c, votes: t[c.id] }; })
      .sort(function (a, b) { return b.votes - a.votes || a.c.name.localeCompare(b.c.name); });
  }

  /* ---------- session ---------- */
  function session() { try { return JSON.parse(sessionStorage.getItem(K.session)); } catch (e) { return null; } }
  function setSession(s) { if (s) sessionStorage.setItem(K.session, JSON.stringify(s)); else sessionStorage.removeItem(K.session); }
  function currentVoter() {
    var s = session();
    if (!s || s.role !== "voter") return null;
    return voters().filter(function (v) { return v.id === s.id; })[0] || null;
  }
  function requireVoter() {
    var v = currentVoter();
    if (!v) { location.replace("index.html?next=" + encodeURIComponent(location.pathname.split("/").pop())); }
    return v;
  }
  function requireAdmin() {
    var s = session();
    if (!s || s.role !== "admin") { location.replace("index.html?admin=1"); return false; }
    return true;
  }
  function adminLogin(user, pass) {
    return hash("eboto-admin|" + pass).then(function (h) {
      return user.trim().toLowerCase() === ADMIN_USER && h === ADMIN_PASS_HASH;
    });
  }

  function logout() {
    var s = session();
    if (s) log("auth", (s.role === "admin" ? "Admin" : "A voter") + " logged out");
    setSession(null);
    location.href = "index.html";
  }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function initials(name) { return name.split(" ").map(function (p) { return p[0]; }).slice(0, 2).join(""); }
  function avatar(c, size) {
    var p = D.parties[c.party];
    return '<span class="avatar" style="--party:' + p.color + (size ? ";--size:" + size + "px" : "") + '" aria-hidden="true">' + esc(initials(c.name)) + "</span>";
  }
  function fmt(n) { return Number(n).toLocaleString("en-PH"); }
  function countdown(ms) {
    if (ms <= 0) return "00:00:00";
    var s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    var p = function (n) { return ("0" + n).slice(-2); };
    return (d ? d + "d " : "") + p(h) + ":" + p(m) + ":" + p(x);
  }
  function dateTime(ms) {
    return new Date(ms).toLocaleString("en-PH", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
  }
  function receiptCode() {
    var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", out = "";
    var arr = new Uint32Array(8);
    (window.crypto && crypto.getRandomValues) ? crypto.getRandomValues(arr) : arr.forEach(function (_, i) { arr[i] = Math.random() * 1e9; });
    for (var i = 0; i < 8; i++) { out += chars[arr[i] % chars.length]; if (i === 3) out += "-"; }
    return out;
  }

  var LOGO = '<img src="assets/logo.svg" alt="" width="36" height="36">';

  /* Header with navigation for voter pages. */
  function header(active) {
    var v = currentVoter();
    var links = [["home.html", "Home"], ["vote.html", "Vote"], ["results.html", "Results"]];
    var el = document.querySelector("[data-header]");
    if (!el) return;
    el.innerHTML =
      '<div class="wrap header__inner">' +
        '<a class="brand" href="home.html">' + LOGO + '<span>e<b>Boto</b></span></a>' +
        '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav"><span class="visually-hidden">Menu</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>' +
        '<nav id="site-nav" class="nav" aria-label="Main">' +
          links.map(function (l) {
            return '<a href="' + l[0] + '"' + (l[0] === active ? ' aria-current="page"' : "") + ">" + l[1] + "</a>";
          }).join("") +
          (v ? '<span class="nav__user">' + esc(v.name.split(" ")[0]) + "</span>" : "") +
          '<button type="button" class="nav__logout" data-logout>Log out</button>' +
        "</nav>" +
      "</div>";
    var btn = el.querySelector(".menu-btn"), nav = el.querySelector(".nav");
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    el.querySelector("[data-logout]").addEventListener("click", logout);
  }

  function footer() {
    var el = document.querySelector("[data-footer]");
    if (el) el.innerHTML = '<div class="wrap footer__inner"><p><b>eBoto</b> is a student project by Mike John Y. Migore. It is not an official election system, and every candidate is made up.</p><p>Data is saved in this browser only.</p></div>';
  }

  /* Small toast message. */
  function toast(text, kind) {
    var t = document.createElement("div");
    t.className = "toast" + (kind ? " toast--" + kind : "");
    t.setAttribute("role", "status");
    t.textContent = text;
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add("is-in"); });
    setTimeout(function () { t.classList.remove("is-in"); setTimeout(function () { t.remove(); }, 300); }, 3200);
  }

  /* Accessible confirm dialog using <dialog>. Resolves true/false. */
  function confirmDialog(opts) {
    return new Promise(function (resolve) {
      var d = document.createElement("dialog");
      d.className = "dialog";
      d.innerHTML = '<h2 class="dialog__title">' + esc(opts.title) + "</h2>" +
        '<div class="dialog__body">' + (opts.html || "<p>" + esc(opts.text || "") + "</p>") + "</div>" +
        '<div class="dialog__actions"><button type="button" class="btn btn--ghost" data-no>' + esc(opts.cancel || "Cancel") + '</button>' +
        '<button type="button" class="btn ' + (opts.danger ? "btn--danger" : "btn--primary") + '" data-yes>' + esc(opts.ok || "Confirm") + "</button></div>";
      document.body.appendChild(d);
      var done = function (v) { d.close(); d.remove(); resolve(v); };
      d.querySelector("[data-no]").addEventListener("click", function () { done(false); });
      d.querySelector("[data-yes]").addEventListener("click", function () { done(true); });
      d.addEventListener("cancel", function (e) { e.preventDefault(); done(false); });
      d.showModal();
      d.querySelector("[data-yes]").focus();
    });
  }

  /* Fills the store with sample voters and ballots, for demos. */
  function loadSample(count) {
    var first = ["Juan", "Maria", "Jose", "Ana", "Mark", "Kristine", "Paolo", "Bea", "Carlo", "Jenny", "Noel", "Rica", "Dennis", "Lara", "Jun", "Ivy", "Rey", "Mae", "Allan", "Joan"];
    var last = ["Santos", "Garcia", "Lim", "Pascual", "Aguilar", "Rivera", "Valdez", "Castro", "Flores", "Gonzales", "Morales", "Ramirez", "Dela Rosa", "Panganiban", "Tolentino"];
    var vs = voters(), bs = ballots();
    var weight = { p1: 5, p2: 4, p3: 3, p4: 2, p5: 1, v1: 3, v2: 5, v3: 2, v4: 3, v5: 1 };
    function pickWeighted(ids) {
      var total = ids.reduce(function (s, id) { return s + (weight[id] || 1); }, 0), r = Math.random() * total;
      for (var i = 0; i < ids.length; i++) { r -= weight[ids[i]] || 1; if (r <= 0) return ids[i]; }
      return ids[0];
    }
    var pres = ["p1", "p2", "p3", "p4", "p5"], vice = ["v1", "v2", "v3", "v4", "v5"];
    var sens = D.candidates.filter(function (c) { return c.position === "senator"; }).map(function (c) { return c.id; });
    for (var i = 0; i < count; i++) {
      var name = first[Math.floor(Math.random() * first.length)] + " " + last[Math.floor(Math.random() * last.length)];
      var precinct = ("000" + Math.floor(Math.random() * 1500)).slice(-4) + "ABC"[Math.floor(Math.random() * 3)];
      var id = voterId(name, precinct);
      if (vs.some(function (v) { return v.id === id; })) continue;
      var voted = Math.random() < 0.82;
      vs.push({ id: id, name: name, birthday: "", sex: Math.random() < 0.5 ? "Female" : "Male", precinct: precinct, phone: "", pinHash: "", hasVoted: voted, sample: true, registeredAt: Date.now() - Math.floor(Math.random() * 3 * 864e5) });
      if (voted) {
        var pool = sens.slice().sort(function (a, b) { return (Math.random() + (parseInt(a.slice(1), 10) % 4) * 0.12) - (Math.random() + (parseInt(b.slice(1), 10) % 4) * 0.12); });
        bs.push({ president: pickWeighted(pres), vice: pickWeighted(vice), senators: pool.slice(0, 6 + Math.floor(Math.random() * 7)), at: Date.now() - Math.floor(Math.random() * 2 * 864e5), receipt: receiptCode(), sample: true });
      }
    }
    saveVoters(vs); saveBallots(bs);
    log("admin", "Loaded " + count + " sample voters");
  }

  window.EB = {
    D: D, voters: voters, saveVoters: saveVoters, ballots: ballots, saveBallots: saveBallots,
    election: election, saveElection: saveElection, isOpen: isOpen, log: log, logs: logs,
    voterId: voterId, pinHash: pinHash, tally: tally, ranked: ranked,
    session: session, setSession: setSession, currentVoter: currentVoter, requireVoter: requireVoter, requireAdmin: requireAdmin,
    adminLogin: adminLogin, logout: logout, esc: esc, avatar: avatar, fmt: fmt, countdown: countdown, dateTime: dateTime,
    receiptCode: receiptCode, header: header, footer: footer, toast: toast, confirmDialog: confirmDialog, loadSample: loadSample,
    party: function (c) { return D.parties[c.party]; }
  };
})();
