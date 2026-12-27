/* HealthWell: shared storage, sign-in, appointments and page chrome.
   Everything is saved in this browser only (localStorage), so it works without a server. */
(function () {
  "use strict";

  var D = window.HW_DATA;
  var K = { patients: "hw.patients", doctors: "hw.doctors", appts: "hw.appointments", log: "hw.log", session: "hw.session" };
  var ADMIN_USER = "admin";
  var ADMIN_PASS_HASH = "4844b452c57c742285ad000776cbc7b74fdb64f4e03ad9c409e3589af891a145"; // SHA-256 of the demo password

  function read(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function write(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

  /* ---------- hashing ---------- */
  function fallbackHash(text) {
    var h1 = 0x811c9dc5, h2 = 0x01000193;
    for (var i = 0; i < text.length; i++) { h1 ^= text.charCodeAt(i); h1 = Math.imul(h1, 16777619); h2 = Math.imul(h2 ^ text.charCodeAt(i), 2654435761); }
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
  function patientPinHash(id, pin) { return hash("hw-pat|" + id + "|" + pin); }
  function doctorPassHash(id, pass) { return hash("hw-doc|" + id + "|" + pass); }

  /* ---------- data ---------- */
  function patients() { return read(K.patients, []); }
  function savePatients(v) { write(K.patients, v); }
  function doctors() {
    var d = read(K.doctors, null);
    if (!d) { d = D.doctors.map(function (x) { return Object.assign({ status: "active" }, x); }); write(K.doctors, d); }
    return d;
  }
  function saveDoctors(v) { write(K.doctors, v); }
  function activeDoctors() { return doctors().filter(function (d) { return d.status === "active"; }); }
  function appts() { return read(K.appts, []); }
  function saveAppts(v) { write(K.appts, v); }
  function dept(id) { return D.departments.filter(function (d) { return d.id === id; })[0]; }
  function doctor(id) { return doctors().filter(function (d) { return d.id === id; })[0]; }
  function patient(id) { return patients().filter(function (p) { return p.id === id; })[0]; }

  function log(type, text) {
    var l = read(K.log, []);
    l.unshift({ at: Date.now(), type: type, text: text });
    write(K.log, l.slice(0, 300));
  }
  function logs() { return read(K.log, []); }

  /* Next patient ID, e.g. HW-26-0007 */
  function nextPatientId() {
    var yy = String(new Date().getFullYear()).slice(-2), n = 0;
    patients().forEach(function (p) { var m = /^HW-\d\d-(\d+)$/.exec(p.id); if (m) n = Math.max(n, +m[1]); });
    return "HW-" + yy + "-" + ("000" + (n + 1)).slice(-4);
  }
  function nextDoctorId() {
    var n = 1000;
    doctors().forEach(function (d) { var m = /^D-(\d+)$/.exec(d.id); if (m) n = Math.max(n, +m[1]); });
    return "D-" + (n + 1);
  }
  function newApptId() {
    var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", out = "A-", arr = new Uint32Array(6);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(arr); else for (var i = 0; i < 6; i++) arr[i] = Math.random() * 1e9;
    for (var j = 0; j < 6; j++) out += chars[arr[j] % chars.length];
    return out;
  }

  /* ---------- dates ---------- */
  function pad(n) { return ("0" + n).slice(-2); }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function today() { return iso(new Date()); }
  function parse(isoDate) { var p = isoDate.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(isoDate, n) { var d = parse(isoDate); d.setDate(d.getDate() + n); return iso(d); }
  function niceDate(isoDate, opts) { return parse(isoDate).toLocaleDateString("en-PH", opts || { weekday: "short", month: "short", day: "numeric", year: "numeric" }); }
  function niceTime(t) { var h = +t.slice(0, 2), m = t.slice(3); return ((h + 11) % 12 + 1) + ":" + m + (h < 12 ? " AM" : " PM"); }
  function dateTime(ms) { return new Date(ms).toLocaleString("en-PH", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }); }
  function isPast(a) { var now = new Date(); return a.date < today() || (a.date === today() && +a.time.slice(0, 2) <= now.getHours()); }
  function sortAppts(list, desc) { return list.slice().sort(function (a, b) { var x = (a.date + a.time).localeCompare(b.date + b.time); return desc ? -x : x; }); }

  /* Which slots are free for a doctor on a date. */
  function freeSlots(doctorId, isoDate) {
    var doc = doctor(doctorId);
    if (!doc || doc.days.indexOf(parse(isoDate).getDay()) < 0) return [];
    var taken = appts().filter(function (a) { return a.doctorId === doctorId && a.date === isoDate && a.status !== "cancelled"; }).map(function (a) { return a.time; });
    var nowH = new Date().getHours();
    return D.slots.filter(function (s) { return taken.indexOf(s) < 0 && !(isoDate === today() && +s.slice(0, 2) <= nowH); });
  }

  /* ---------- session ---------- */
  function session() { try { return JSON.parse(sessionStorage.getItem(K.session)); } catch (e) { return null; } }
  function setSession(s) { if (s) sessionStorage.setItem(K.session, JSON.stringify(s)); else sessionStorage.removeItem(K.session); }
  function requireRole(role) {
    var s = session();
    var ok = s && s.role === role && (role === "admin" || (role === "patient" ? patient(s.id) : doctor(s.id)));
    if (!ok) { location.replace("index.html?as=" + role); return null; }
    return role === "patient" ? patient(s.id) : role === "doctor" ? doctor(s.id) : { id: "admin", name: "Admin" };
  }
  function adminLogin(user, pass) {
    return hash("hw-admin|" + pass).then(function (h) { return user.trim().toLowerCase() === ADMIN_USER && h === ADMIN_PASS_HASH; });
  }
  function logout() {
    var s = session();
    if (s) log("auth", (s.role === "admin" ? "Admin" : s.role === "doctor" ? (doctor(s.id) || {}).name : "Patient " + s.id) + " signed out");
    setSession(null);
    location.href = "index.html";
  }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function peso(n) { return "₱" + Number(n).toLocaleString("en-PH"); }
  function initials(name) { return name.replace(/^Dr\.\s*/, "").split(" ").map(function (p) { return p[0]; }).slice(0, 2).join(""); }
  function avatar(name, color, size) {
    return '<span class="avatar" style="--tone:' + (color || "#1468B3") + (size ? ";--size:" + size + "px" : "") + '" aria-hidden="true">' + esc(initials(name)) + "</span>";
  }
  function statusTag(a) {
    var s = a.status === "booked" && isPast(a) ? "missed" : a.status;
    var label = { booked: "Booked", completed: "Completed", cancelled: "Cancelled", missed: "Missed" }[s];
    return '<span class="tag tag--' + s + '">' + label + "</span>";
  }

  var ICON = {
    logout: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/></svg>'
  };

  /* Top bar plus a tab bar. opts: { home, ctx, who, whoSub, links: [[href,label]], tabs: [[key,label,iconSvg]], active } */
  function header(opts) {
    var el = document.querySelector("[data-header]");
    if (!el) return;
    var items = opts.links
      ? opts.links.map(function (l) { return '<a href="' + l[0] + '"' + (l[0] === opts.active ? ' aria-current="page"' : "") + ">" + (l[2] || "") + l[1] + "</a>"; })
      : opts.tabs.map(function (t) { return '<button type="button" data-tab="' + t[0] + '" aria-current="' + (t[0] === opts.active ? "true" : "false") + '">' + (t[2] || "") + t[1] + "</button>"; });
    el.innerHTML =
      '<div class="topbar"><div class="wrap topbar__in">' +
        '<a class="brand" href="' + opts.home + '"><img src="assets/logo.png" alt="" width="40" height="40"><span>HealthWell<small>Medical Center</small></span></a>' +
        (opts.ctx ? '<span class="topbar__ctx">' + esc(opts.ctx) + "</span>" : "") +
        '<div class="topbar__user">' +
          (opts.who ? '<span class="who"><span><b>' + esc(opts.who) + "</b>" + (opts.whoSub ? "<span>" + esc(opts.whoSub) + "</span>" : "") + "</span></span>" : "") +
          '<button type="button" class="signout" data-logout>' + ICON.logout + "Sign out</button>" +
        "</div>" +
      "</div></div>" +
      '<nav class="tabbar" aria-label="Main"><div class="wrap tabbar__in">' + items.join("") + "</div></nav>";
    // the tab bar is sticky, so move it out of the header to stick to the page
    var bar = el.querySelector(".tabbar");
    el.parentNode.insertBefore(bar, el.nextSibling);
    el.querySelector("[data-logout]").addEventListener("click", logout);
  }
  function footer() {
    var el = document.querySelector("[data-footer]");
    if (el) el.innerHTML = '<div class="wrap footer__in"><p><b>HealthWell</b> is a student project by Mike John Y. Migore. It is not a real hospital, and every doctor is made up.</p><p>Data is saved in this browser only.</p></div>';
  }

  function toast(text, kind) {
    var t = document.createElement("div");
    t.className = "toast" + (kind ? " toast--" + kind : "");
    t.setAttribute("role", "status");
    t.textContent = text;
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add("is-in"); });
    setTimeout(function () { t.classList.remove("is-in"); setTimeout(function () { t.remove(); }, 300); }, 3200);
  }

  /* Dialog. opts.form: true makes the body a form; resolves with FormData values or false. */
  function dialog(opts) {
    return new Promise(function (resolve) {
      var d = document.createElement("dialog");
      d.className = "dialog";
      d.innerHTML = '<form method="dialog" novalidate><h2 class="dialog__title">' + esc(opts.title) + "</h2>" +
        '<div class="dialog__body">' + (opts.html || "<p>" + esc(opts.text || "") + "</p>") + "</div>" +
        '<p class="form-msg" role="alert"></p>' +
        '<div class="dialog__actions"><button type="button" class="btn btn--ghost" data-no>' + esc(opts.cancel || "Cancel") + "</button>" +
        '<button type="submit" class="btn ' + (opts.danger ? "btn--danger" : "btn--primary") + '">' + esc(opts.ok || "Confirm") + "</button></div></form>";
      document.body.appendChild(d);
      var form = d.querySelector("form");
      var done = function (v) { d.close(); d.remove(); resolve(v); };
      d.querySelector("[data-no]").addEventListener("click", function () { done(false); });
      d.addEventListener("cancel", function (e) { e.preventDefault(); done(false); });
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var values = {};
        new FormData(form).forEach(function (v, k) { values[k] = String(v).trim(); });
        if (opts.validate) {
          var err = opts.validate(values);
          if (err) { var m = form.querySelector(".form-msg"); m.textContent = err; m.className = "form-msg form-msg--error"; return; }
        }
        done(opts.form ? values : true);
      });
      d.showModal();
      var first = form.querySelector(".dialog__body input, .dialog__body textarea, .dialog__body select");
      (first || form.querySelector('[type="submit"]')).focus();
    });
  }

  /* Demo data: made-up patients with past and upcoming appointments. */
  function loadSample() {
    var first = ["Juan", "Maria", "Jose", "Ana", "Mark", "Kristine", "Paolo", "Bea", "Carlo", "Jenny", "Noel", "Rica", "Dennis", "Lara", "Ivy", "Allan"];
    var last = ["Santos", "Garcia", "Pascual", "Aguilar", "Rivera", "Valdez", "Castro", "Flores", "Gonzales", "Morales", "Ramirez", "Tolentino"];
    var cases = [
      { reason: "Fever and cough", diagnosis: "Upper respiratory infection", prescription: "Paracetamol 500 mg every 6 hours as needed", advice: "Rest, drink water, come back if the fever lasts 3 days." },
      { reason: "Blood pressure check", diagnosis: "Mild hypertension", prescription: "Amlodipine 5 mg once a day", advice: "Less salt, walk 30 minutes a day, recheck in 1 month." },
      { reason: "Back pain", diagnosis: "Lower back muscle strain", prescription: "Ibuprofen 400 mg after meals for 5 days", advice: "Cold compress, avoid heavy lifting for 2 weeks." },
      { reason: "Knee pain", diagnosis: "Mild knee sprain", prescription: "Naproxen 250 mg twice a day for 5 days", advice: "Rest the knee, use a brace, follow up in 2 weeks." },
      { reason: "Skin rash", diagnosis: "Contact dermatitis", prescription: "Hydrocortisone cream twice a day", advice: "Stop using the new soap; follow up if it spreads." },
      { reason: "Headache", diagnosis: "Tension headache", prescription: "Paracetamol 500 mg as needed", advice: "Sleep 7 to 8 hours, take screen breaks, drink water." },
      { reason: "Check-up", diagnosis: "Healthy, no problems found", prescription: "", advice: "Come back for your yearly check-up." },
      { reason: "Vaccination", diagnosis: "Flu vaccine given", prescription: "", advice: "Mild arm pain is normal for 1 to 2 days." },
      { reason: "Follow-up visit", diagnosis: "Improving, continue treatment", prescription: "Continue current medicine", advice: "Follow up in 1 month." },
      { reason: "Chest discomfort", diagnosis: "Acid reflux", prescription: "Omeprazole 20 mg before breakfast for 14 days", advice: "Avoid late, heavy meals and coffee." }
    ];
    var byDept = { cardio: [1, 9, 8, 6], neuro: [5, 8, 6], peds: [0, 7, 6, 4], ortho: [2, 3, 8], derma: [4, 8], gen: [0, 1, 6, 7, 5, 8] };
    var ps = patients(), as = appts(), docs = activeDoctors();
    var rnd = function (a) { return a[Math.floor(Math.random() * a.length)]; };
    var yy = String(new Date().getFullYear()).slice(-2);
    var start = ps.length;
    for (var i = 0; i < 40; i++) {
      var id = "HW-" + yy + "-" + ("000" + (start + i + 1)).slice(-4);
      while (ps.some(function (p) { return p.id === id; })) id = "HW-" + yy + "-" + ("000" + Math.floor(Math.random() * 9000 + 1000)).slice(-4);
      ps.push({ id: id, name: rnd(first) + " " + rnd(last), birthday: (1950 + Math.floor(Math.random() * 60)) + "-0" + (1 + Math.floor(Math.random() * 9)) + "-1" + Math.floor(Math.random() * 9), sex: Math.random() < 0.5 ? "Female" : "Male", phone: "", email: "", pinHash: "", createdAt: Date.now() - Math.floor(Math.random() * 60) * 864e5, sample: true });
    }
    savePatients(ps);
    var sampleIds = ps.filter(function (p) { return p.sample; }).map(function (p) { return p.id; });
    for (var day = -21; day <= 14; day++) {
      var date = addDays(today(), day), dow = parse(date).getDay();
      docs.forEach(function (doc) {
        if (doc.days.indexOf(dow) < 0) return;
        D.slots.forEach(function (slot) {
          if (Math.random() > (day < 0 ? 0.45 : 0.3)) return;
          if (as.some(function (a) { return a.doctorId === doc.id && a.date === date && a.time === slot && a.status !== "cancelled"; })) return;
          var past = date < today() || (date === today() && +slot.slice(0, 2) < new Date().getHours());
          var status = past ? (Math.random() < 0.85 ? "completed" : "cancelled") : (Math.random() < 0.92 ? "booked" : "cancelled");
          var c = cases[rnd(byDept[doc.dept])];
          var a = { id: newApptId(), patientId: rnd(sampleIds), doctorId: doc.id, dept: doc.dept, date: date, time: slot, reason: c.reason, payment: rnd(D.payments).id, fee: dept(doc.dept).fee, status: status, createdAt: parse(addDays(date, -3)).getTime(), sample: true };
          if (status === "completed") { a.notes = { diagnosis: c.diagnosis, prescription: c.prescription, advice: c.advice }; a.completedAt = Math.min(Date.now(), parse(date).getTime() + 3600e3 * (+slot.slice(0, 2) + 1)); }
          as.push(a);
        });
      });
    }
    saveAppts(as);
    log("admin", "Added sample patients and appointments");
  }

  window.HW = {
    D: D, patients: patients, savePatients: savePatients, doctors: doctors, saveDoctors: saveDoctors, activeDoctors: activeDoctors,
    appts: appts, saveAppts: saveAppts, dept: dept, doctor: doctor, patient: patient, log: log, logs: logs,
    nextPatientId: nextPatientId, nextDoctorId: nextDoctorId, newApptId: newApptId, patientPinHash: patientPinHash, doctorPassHash: doctorPassHash,
    iso: iso, today: today, parse: parse, addDays: addDays, niceDate: niceDate, niceTime: niceTime, dateTime: dateTime, isPast: isPast, sortAppts: sortAppts, freeSlots: freeSlots,
    session: session, setSession: setSession, requireRole: requireRole, adminLogin: adminLogin, logout: logout,
    esc: esc, peso: peso, avatar: avatar, statusTag: statusTag, header: header, footer: footer, toast: toast, dialog: dialog, loadSample: loadSample
  };
})();
