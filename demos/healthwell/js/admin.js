/* Clinic staff: today's board, appointments, doctors, patients, data and log. */
(function () {
  "use strict";
  var HW = window.HW, D = HW.D, me = HW.requireRole("admin");
  if (!me) return;
  var $ = function (s) { return document.querySelector(s); };
  var charts = {};
  var ICO = {
    board: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="11" rx="1.5"/><rect x="17" y="4" width="4" height="7" rx="1.5"/></svg>',
    list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
    steth: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3v6a4 4 0 0 0 8 0V3M10 13v2a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/></svg>',
    users: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-6 6.5-6s5.9 2.4 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .7 3.2 2.8 3.5 6"/></svg>',
    log: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v4l3 2"/><circle cx="12" cy="12" r="9"/></svg>'
  };
  HW.header({ home: "admin.html", ctx: "Clinic staff", who: "Admin", tabs: [["overview", "Today", ICO.board], ["appointments", "Appointments", ICO.list], ["doctors", 'Doctors <span class="count" data-pending hidden></span>', ICO.steth], ["patients", "Patients", ICO.users], ["settings", "Data and log", ICO.log]], active: "overview" });
  HW.footer();

  var tabs = document.querySelectorAll("[data-tab]");
  function show(name) {
    tabs.forEach(function (x) { x.setAttribute("aria-current", x.getAttribute("data-tab") === name ? "true" : "false"); });
    document.querySelectorAll("[data-panel]").forEach(function (p) { p.hidden = p.getAttribute("data-panel") !== name; });
    RENDER[name]();
  }
  tabs.forEach(function (b) { b.addEventListener("click", function () { show(b.getAttribute("data-tab")); }); });
  D.departments.forEach(function (d) { $("#ap-dept").insertAdjacentHTML("beforeend", '<option value="' + d.id + '">' + HW.esc(d.name) + "</option>"); });

  function age(b) { if (!b) return "—"; var d = HW.parse(b), n = new Date(), a = n.getFullYear() - d.getFullYear(); if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) a--; return a; }
  function effStatus(a) { return a.status === "booked" && HW.isPast(a) ? "missed" : a.status; }
  function first(name) { return name.replace(/^Dr\.\s*/, "Dr. ").split(" ").slice(0, 2).join(" "); }
  function pendingBadge() {
    var n = HW.doctors().filter(function (d) { return d.status === "pending"; }).length, el = $("[data-pending]");
    el.hidden = !n; el.textContent = n;
  }

  /* ---------- today ---------- */
  function overview() {
    var all = HW.appts(), t = HW.today(), monthAgo = HW.addDays(t, -29);
    $("[data-today]").textContent = HW.niceDate(t, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
    var todays = HW.sortAppts(all.filter(function (a) { return a.date === t && a.status !== "cancelled"; }));
    var upcoming = all.filter(function (a) { return a.status === "booked" && !HW.isPast(a); });
    var done30 = all.filter(function (a) { return a.status === "completed" && a.date >= monthAgo; });
    var revenue = done30.reduce(function (s, a) { return s + (a.fee || 0); }, 0);
    var closed = all.filter(function (a) { return a.date >= monthAgo && a.date <= t && (a.status === "completed" || a.status === "cancelled"); });
    var cancelRate = closed.length ? Math.round(closed.filter(function (a) { return a.status === "cancelled"; }).length / closed.length * 100) : 0;
    $("[data-figures]").innerHTML = [
      ["Visits today", todays.length, todays.filter(function (a) { return a.status === "completed"; }).length + " finished so far"],
      ["Booked ahead", upcoming.length, "from today onward"],
      ["Seen in 30 days", done30.length, HW.peso(revenue) + " in fees"],
      ["Cancelled", cancelRate + "%", "of visits in 30 days"]
    ].map(function (f) { return "<div><dt>" + f[0] + "</dt><dd>" + f[1] + "<small>" + f[2] + "</small></dd></div>"; }).join("");

    $("[data-board-sub]").textContent = todays.length ? "Earliest first in each column." : "";
    $("[data-board]").innerHTML = D.departments.map(function (dp) {
      var list = todays.filter(function (a) { return a.dept === dp.id; });
      return '<section class="lane" aria-label="' + HW.esc(dp.name) + '"><div class="lane__head"><span class="dot" style="--tone:' + dp.color + '">' + HW.esc(dp.name) + "</span><span>" + list.length + "</span></div>" +
        (list.length ? list.map(function (a) {
          var p = HW.patient(a.patientId) || { name: "—" };
          return '<div class="chip" style="--tone:' + dp.color + '"><b>' + HW.niceTime(a.time) + " · " + HW.esc(p.name) + "</b><small>" + HW.esc(first(HW.doctor(a.doctorId).name)) + "</small><br>" + HW.statusTag(a) + "</div>";
        }).join("") : '<p class="empty">No visits today.</p>') + "</section>";
    }).join("");

    if (!window.Chart) return;
    Chart.defaults.font.family = '"Figtree", "Segoe UI", sans-serif';
    Chart.defaults.color = "#5B6F73";
    var labels = [], counts = [];
    for (var i = 0; i < 14; i++) {
      var d = HW.addDays(t, i);
      labels.push(HW.parse(d).toLocaleDateString("en-PH", { weekday: "short", day: "numeric" }));
      counts.push(all.filter(function (a) { return a.date === d && a.status === "booked"; }).length);
    }
    var byDept = D.departments.map(function (dp) { return done30.filter(function (a) { return a.dept === dp.id; }).length; });
    Object.keys(charts).forEach(function (k) { charts[k].destroy(); });
    charts.days = new Chart($("#c-days"), {
      type: "bar",
      data: { labels: labels, datasets: [{ label: "Booked", data: counts, backgroundColor: counts.map(function (c, i) { return i === 0 ? "#1A6CAE" : "#8DB6D8"; }), borderRadius: 5, maxBarThickness: 24 }] },
      options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: "#E6ECE4" }, border: { display: false } }, x: { grid: { display: false } } } }
    });
    charts.dept = new Chart($("#c-dept"), {
      type: "bar",
      data: { labels: D.departments.map(function (d) { return d.name; }), datasets: [{ label: "Visits", data: byDept, backgroundColor: D.departments.map(function (d) { return d.color; }), borderRadius: 5, maxBarThickness: 20 }] },
      options: { indexAxis: "y", maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: "#E6ECE4" }, border: { display: false } }, y: { grid: { display: false } } } }
    });
  }

  /* ---------- appointments ---------- */
  function appointments() {
    var q = $("#ap-search").value.trim().toLowerCase(), st = $("#ap-status").value, dp = $("#ap-dept").value;
    var rows = HW.sortAppts(HW.appts(), true).filter(function (a) {
      if (st && effStatus(a) !== st) return false;
      if (dp && a.dept !== dp) return false;
      if (!q) return true;
      var p = HW.patient(a.patientId) || { name: "" }, doc = HW.doctor(a.doctorId) || { name: "" };
      return (a.id + " " + p.name + " " + doc.name + " " + a.patientId).toLowerCase().indexOf(q) > -1;
    });
    $("[data-ap-count]").textContent = rows.length + " appointment" + (rows.length === 1 ? "" : "s");
    var shown = rows.slice(0, 300);
    $("[data-appts]").innerHTML = shown.length ? shown.map(function (a) {
      var p = HW.patient(a.patientId) || { name: "—", id: a.patientId }, doc = HW.doctor(a.doctorId), dep = HW.dept(a.dept);
      return '<tr><td style="font-family:var(--mono)">' + a.id + "</td><td>" + HW.niceDate(a.date, { month: "short", day: "numeric", year: "numeric" }) + "<small>" + HW.niceTime(a.time) + "</small></td>" +
        "<td>" + HW.esc(p.name) + "<small>" + HW.esc(p.id) + "</small></td>" +
        "<td>" + HW.esc(doc.name) + '<small class="dot" style="--tone:' + dep.color + '">' + HW.esc(dep.name) + "</small></td>" +
        "<td>" + HW.peso(a.fee || 0) + "</td><td>" + HW.statusTag(a) + "</td>" +
        "<td>" + (a.status === "booked" && !HW.isPast(a) ? '<button class="btn btn--text btn--sm" type="button" data-cancel="' + a.id + '">Cancel</button>' : "") + "</td></tr>";
    }).join("") + (rows.length > shown.length ? '<tr><td colspan="7" class="empty">Showing the latest 300. Search or filter to find older ones.</td></tr>' : "")
      : '<tr><td colspan="7" class="empty">No appointments match.</td></tr>';
  }
  ["#ap-search", "#ap-status", "#ap-dept"].forEach(function (s) { $(s).addEventListener("input", appointments); });

  /* ---------- doctors ---------- */
  function doctors() {
    var all = HW.doctors(), appts = HW.appts(), letters = ["S", "M", "T", "W", "T", "F", "S"], order = [1, 2, 3, 4, 5, 6, 0];
    var pending = all.filter(function (d) { return d.status === "pending"; });
    $("[data-pending-list]").innerHTML = pending.map(function (d) {
      return '<div class="notice" role="status"><span><b>' + HW.esc(d.name) + "</b> wants to join " + HW.esc(HW.dept(d.dept).name) + ". PRC license " + HW.esc(d.license) + ", applied " + HW.dateTime(d.appliedAt) + ".</span>" +
        '<span class="notice__actions"><button class="btn btn--leaf btn--sm" type="button" data-approve="' + d.id + '">Approve</button><button class="btn btn--ghost btn--sm" type="button" data-reject="' + d.id + '">Reject</button></span></div>';
    }).join("");
    $("[data-doctors]").innerHTML = all.filter(function (d) { return d.status !== "pending"; }).map(function (d) {
      var dep = HW.dept(d.dept), mine = appts.filter(function (a) { return a.doctorId === d.id; });
      var up = mine.filter(function (a) { return a.status === "booked" && !HW.isPast(a); }).length, seen = mine.filter(function (a) { return a.status === "completed"; }).length;
      return '<tr><td><span class="cell-person">' + HW.avatar(d.name, dep.color, 36) + "<span>" + HW.esc(d.name) + "<small>" + d.id + "</small></span></span></td>" +
        '<td><span class="dot" style="--tone:' + dep.color + '">' + HW.esc(dep.name) + "</span></td>" +
        '<td><span class="days7" aria-label="' + d.days.map(function (x) { return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][x]; }).join(", ") + '">' + order.map(function (x) { return '<i class="' + (d.days.indexOf(x) > -1 ? "on" : "") + '" aria-hidden="true">' + letters[x] + "</i>"; }).join("") + "</span></td>" +
        "<td>" + up + "</td><td>" + seen + "</td>" +
        "<td>" + (d.status === "active" ? '<span class="tag tag--active">Taking patients</span>' : '<span class="tag tag--cancelled">Paused</span>') + "</td>" +
        '<td><button class="btn btn--text btn--sm" type="button" data-toggle="' + d.id + '">' + (d.status === "active" ? "Pause" : "Resume") + "</button></td></tr>";
    }).join("");
    pendingBadge();
  }

  /* ---------- patients ---------- */
  function patients() {
    var q = $("#ad-pt-search").value.trim().toLowerCase(), all = HW.patients(), appts = HW.appts();
    $("[data-pt-sub]").textContent = all.length + " registered patient" + (all.length === 1 ? "" : "s") + ". PINs are stored only as hashes.";
    var rows = all.filter(function (p) { return !q || p.name.toLowerCase().indexOf(q) > -1 || p.id.toLowerCase().indexOf(q) > -1; }).sort(function (a, b) { return b.createdAt - a.createdAt; });
    $("[data-patients]").innerHTML = rows.length ? rows.map(function (p) {
      var visits = appts.filter(function (a) { return a.patientId === p.id && a.status === "completed"; }).length;
      return '<tr><td><span class="cell-person">' + HW.avatar(p.name, "#1A6CAE", 34) + "<span>" + HW.esc(p.name) + "<small>" + HW.esc(p.id) + (p.sample ? " · sample" : "") + "</small></span></span></td>" +
        "<td>" + HW.esc(p.sex || "—") + "</td><td>" + age(p.birthday) + "</td><td>" + HW.esc(p.phone || "—") + "</td><td>" + visits + "</td><td>" + HW.dateTime(p.createdAt) + "</td></tr>";
    }).join("") : '<tr><td colspan="6" class="empty">' + (q ? "No patient matches your search." : "No patients yet. Add sample data from Data and log.") + "</td></tr>";
  }
  $("#ad-pt-search").addEventListener("input", patients);

  /* ---------- log ---------- */
  function settings() {
    var l = HW.logs().slice(0, 80);
    $("[data-log]").innerHTML = l.length ? l.map(function (e) { return "<li><time>" + HW.dateTime(e.at) + '</time><span class="log__type">' + HW.esc(e.type) + "</span><span>" + HW.esc(e.text) + "</span></li>"; }).join("") : '<li class="empty" style="display:block">Nothing yet.</li>';
  }

  var RENDER = { overview: overview, appointments: appointments, doctors: doctors, patients: patients, settings: settings };
  function current() { var c = document.querySelector('[data-tab][aria-current="true"]'); return c ? c.getAttribute("data-tab") : "overview"; }
  function setDoctor(id, fn) { var all = HW.doctors(); all.forEach(function (d) { if (d.id === id) fn(d); }); HW.saveDoctors(all); }

  document.addEventListener("click", function (e) {
    var b;
    if ((b = e.target.closest("[data-cancel]"))) {
      var id = b.getAttribute("data-cancel");
      HW.dialog({ title: "Cancel " + id + "?", text: "The patient will see it as cancelled by the clinic, and the time opens up again.", ok: "Cancel appointment", cancel: "Keep it", danger: true }).then(function (yes) {
        if (!yes) return;
        var all = HW.appts(); all.forEach(function (a) { if (a.id === id) { a.status = "cancelled"; a.cancelledBy = "clinic"; a.cancelledAt = Date.now(); } }); HW.saveAppts(all);
        HW.log("admin", "Cancelled appointment " + id); HW.toast("Appointment cancelled."); appointments();
      });
    }
    if ((b = e.target.closest("[data-approve]"))) {
      var aid = b.getAttribute("data-approve");
      setDoctor(aid, function (d) { d.status = "active"; d.approvedAt = Date.now(); });
      HW.log("admin", "Approved " + HW.doctor(aid).name); HW.toast(HW.doctor(aid).name + " can now take patients.", "ok"); doctors();
    }
    if ((b = e.target.closest("[data-reject]"))) {
      var rid = b.getAttribute("data-reject"), rd = HW.doctor(rid);
      HW.dialog({ title: "Reject " + rd.name + "?", text: "Their application will be deleted.", ok: "Reject", danger: true }).then(function (yes) {
        if (!yes) return;
        HW.saveDoctors(HW.doctors().filter(function (d) { return d.id !== rid; }));
        HW.log("admin", "Rejected application from " + rd.name); HW.toast("Application rejected."); doctors();
      });
    }
    if ((b = e.target.closest("[data-toggle]"))) {
      var tid = b.getAttribute("data-toggle"), td = HW.doctor(tid), pause = td.status === "active";
      HW.dialog({ title: (pause ? "Pause " : "Resume ") + td.name + "?", text: pause ? "Patients won't be able to book this doctor. Existing bookings stay." : "Patients can book this doctor again.", ok: pause ? "Pause" : "Resume" }).then(function (yes) {
        if (!yes) return;
        setDoctor(tid, function (d) { d.status = pause ? "paused" : "active"; });
        HW.log("admin", (pause ? "Paused " : "Resumed ") + td.name); doctors();
      });
    }
    if (e.target.closest("[data-sample]")) {
      HW.loadSample(); HW.toast("Sample data added.", "ok"); settings();
    }
    if (e.target.closest("[data-reset]")) {
      HW.dialog({ title: "Delete all data?", html: "<p>This deletes <strong>every patient and appointment</strong> saved in this browser and can't be undone. Doctors go back to the original seven.</p>", ok: "Delete everything", danger: true }).then(function (yes) {
        if (!yes) return;
        ["hw.patients", "hw.appointments", "hw.doctors"].forEach(function (k) { localStorage.removeItem(k); });
        HW.log("admin", "Deleted all patients and appointments"); HW.toast("All data deleted."); RENDER[current()](); pendingBadge();
      });
    }
  });

  pendingBadge();
  overview();
})();
