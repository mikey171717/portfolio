/* Doctor: week strip, a day planner, and the open patient's visit chart with inline notes. */
(function () {
  "use strict";
  var HW = window.HW, D = HW.D, me = HW.requireRole("doctor");
  if (!me) return;
  var $ = function (s) { return document.querySelector(s); };
  var dep = HW.dept(me.dept);
  var ICO = {
    cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    users: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-6 6.5-6s5.9 2.4 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .7 3.2 2.8 3.5 6"/></svg>',
    clip: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6v3H9zM7 5H5v16h14V5h-2M9 12h6M9 16h4"/></svg>'
  };
  HW.header({ home: "doctor.html", ctx: dep.name, who: me.name, whoSub: me.id, tabs: [["today", "Schedule", ICO.cal], ["patients", "My patients", ICO.users]], active: "today" });
  HW.footer();
  var day = HW.today(), picked = null;
  var dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  document.querySelectorAll("[data-tab]").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("[data-tab]").forEach(function (x) { x.setAttribute("aria-current", x === b ? "true" : "false"); });
      document.querySelectorAll("[data-panel]").forEach(function (p) { p.hidden = p.getAttribute("data-panel") !== b.getAttribute("data-tab"); });
      if (b.getAttribute("data-tab") === "patients") renderPatients();
    });
  });

  function mine() { return HW.appts().filter(function (a) { return a.doctorId === me.id; }); }
  function find(id) { return HW.appts().filter(function (a) { return a.id === id; })[0]; }
  function update(id, fn) { var all = HW.appts(); all.forEach(function (a) { if (a.id === id) fn(a); }); HW.saveAppts(all); }
  function age(b) { if (!b) return "—"; var d = HW.parse(b), n = new Date(), a = n.getFullYear() - d.getFullYear(); if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) a--; return a; }
  function weekStart(iso) { var d = HW.parse(iso), off = (d.getDay() + 6) % 7; return HW.addDays(iso, -off); }

  /* ---------- week strip ---------- */
  function renderWeek() {
    var all = mine(), start = weekStart(day), html = "";
    for (var i = 0; i < 7; i++) {
      var d = HW.addDays(start, i), dt = HW.parse(d), works = me.days.indexOf(dt.getDay()) > -1;
      var n = all.filter(function (a) { return a.date === d && a.status !== "cancelled"; }).length;
      html += '<button type="button" class="wday' + (works ? "" : " is-off") + (d === HW.today() ? " is-today" : "") + '" data-day="' + d + '" aria-pressed="' + (d === day) + '">' +
        "<small>" + dayNames[dt.getDay()] + "</small><b>" + dt.getDate() + "</b><span>" + (works ? n + " patient" + (n === 1 ? "" : "s") : "Day off") + "</span></button>";
    }
    $("[data-week]").innerHTML = html;
    var s = HW.parse(start), e = HW.parse(HW.addDays(start, 6));
    $("[data-title]").textContent = start <= HW.today() && HW.today() <= HW.addDays(start, 6) ? "This week" : s.toLocaleDateString("en-PH", { month: "short", day: "numeric" }) + " to " + e.toLocaleDateString("en-PH", { month: "short", day: "numeric" });
    $("[data-sub]").textContent = "Clinic days: " + me.days.map(function (x) { return dayNames[x]; }).join(", ");
  }

  /* ---------- planner ---------- */
  function renderDay() {
    var list = mine().filter(function (a) { return a.date === day; });
    var works = me.days.indexOf(HW.parse(day).getDay()) > -1;
    var live = list.filter(function (a) { return a.status !== "cancelled"; });
    var needNotes = live.filter(function (a) { return a.status === "booked" && HW.isPast(a); }).length;
    $("[data-dayname]").textContent = (day === HW.today() ? "Today, " : "") + HW.niceDate(day, { weekday: "long", month: "long", day: "numeric" });
    $("[data-daysum]").textContent = works || live.length
      ? live.length + " patient" + (live.length === 1 ? "" : "s") + " · " + (D.slots.length - live.length) + " open" + (needNotes ? " · " + needNotes + " still need notes" : "")
      : "No clinic on " + HW.niceDate(day, { weekday: "long" }) + "s";

    var nowH = new Date().getHours(), isToday = day === HW.today();
    var nowSlot = isToday ? D.slots.filter(function (s) { return +s.slice(0, 2) > nowH; })[0] : null;
    if (!picked || !list.some(function (a) { return a.id === picked; })) {
      var sorted = HW.sortAppts(live);
      var first = sorted.filter(function (a) { return a.status === "booked" && !HW.isPast(a); })[0] || sorted.filter(function (a) { return a.status === "booked"; })[0] || sorted[0];
      picked = first ? first.id : null;
    }
    $("[data-planner]").innerHTML = !works && !live.length
      ? '<li class="empty">You have no clinic on this day. Pick another day above.</li>'
      : D.slots.map(function (slot) {
        var a = list.filter(function (x) { return x.time === slot && x.status !== "cancelled"; })[0]
          || list.filter(function (x) { return x.time === slot; })[0];
        var cls = "prow" + (isToday && +slot.slice(0, 2) <= nowH ? " is-past" : "") + (slot === nowSlot ? " is-now" : "");
        var inner;
        if (!a) inner = '<span class="block block--open">Open slot</span>';
        else {
          var p = HW.patient(a.patientId) || { name: "Unknown patient", id: a.patientId };
          inner = '<button type="button" class="block' + (a.status === "cancelled" ? " block--cancelled" : "") + '" style="--tone:' + (a.status === "completed" ? "var(--leaf)" : dep.color) + '" data-pick="' + a.id + '" aria-pressed="' + (a.id === picked) + '">' +
            HW.avatar(p.name, dep.color, 36) + "<span><b>" + HW.esc(p.name) + "</b><small>" + HW.esc(a.reason || "Consultation") + "</small></span>" + HW.statusTag(a) + "</button>";
        }
        return '<li class="' + cls + '"><span class="prow__time">' + HW.niceTime(slot) + "</span>" + inner + "</li>";
      }).join("");
    renderChart();
  }

  /* ---------- visit chart ---------- */
  function renderChart() {
    var el = $("[data-chart]"), a = picked && find(picked);
    if (!a) { el.innerHTML = '<div class="chart__empty">' + ICO.clip + "<p>Choose a patient in the planner to open their visit.</p></div>"; return; }
    var p = HW.patient(a.patientId) || { name: "Unknown", id: a.patientId };
    var past = HW.sortAppts(HW.appts().filter(function (x) { return x.patientId === p.id && x.status === "completed" && x.notes && x.id !== a.id; }), true).slice(0, 3);
    var html = '<div class="chart__head">' + HW.avatar(p.name, dep.color, 48) + "<div><h2>" + HW.esc(p.name) + "</h2><p>" + HW.esc(p.id) + " · " + age(p.birthday) + " yrs · " + HW.esc(p.sex || "—") + "</p></div></div>" +
      '<div class="chart__body"><dl class="chart__facts">' +
        "<div><dt>Visit</dt><dd>" + HW.niceDate(a.date, { month: "short", day: "numeric" }) + ", " + HW.niceTime(a.time) + "</dd></div><div><dt>Status</dt><dd>" + HW.statusTag(a) + "</dd></div>" +
        '<div class="wide"><dt>Reason</dt><dd>' + HW.esc(a.reason || "Consultation") + "</dd></div>" +
        (a.patientNotes ? '<div class="wide"><dt>From the patient</dt><dd>' + HW.esc(a.patientNotes) + "</dd></div>" : "") +
      "</dl>";
    if (a.status === "booked") {
      html += '<form data-notes novalidate><h3>Visit notes</h3>' +
        '<div class="field"><label for="n-dx">Diagnosis</label><input id="n-dx" name="diagnosis" maxlength="120"></div>' +
        '<div class="field"><label for="n-rx">Prescription</label><textarea id="n-rx" name="prescription" maxlength="300" placeholder="Medicine, dose and how often"></textarea></div>' +
        '<div class="field"><label for="n-adv">Advice for the patient</label><textarea id="n-adv" name="advice" maxlength="300"></textarea></div>' +
        '<p class="field__hint">The patient sees these notes in their visit history.</p><p class="form-msg" role="alert"></p>' +
        '<div class="chart__actions"><button class="btn btn--leaf" type="submit">Finish visit</button><button class="btn btn--text" type="button" data-noshow="' + a.id + '">Mark as no-show</button></div></form>';
    } else if (a.status === "completed" && a.notes) {
      html += '<div><h3>Visit notes</h3><dl class="notes" style="margin-top:8px"><dt>Diagnosis</dt><dd>' + HW.esc(a.notes.diagnosis) + "</dd><dt>Prescription</dt><dd>" + HW.esc(a.notes.prescription || "None") + "</dd><dt>Advice</dt><dd>" + HW.esc(a.notes.advice || "None") + "</dd></dl></div>";
    } else if (a.status === "cancelled") {
      html += '<p class="field__hint">' + (a.cancelledBy === "no-show" ? "Marked as a no-show." : "Cancelled by the " + (a.cancelledBy || "patient") + ".") + "</p>";
    }
    html += "<div><h3>Earlier visits</h3>" + (past.length ? '<ul class="past" style="margin-top:8px">' + past.map(function (x) {
      return "<li><b>" + HW.esc(x.notes.diagnosis) + "</b><br><span>" + HW.niceDate(x.date, { month: "short", day: "numeric", year: "numeric" }) + " · " + HW.esc(HW.doctor(x.doctorId).name) + "</span></li>";
    }).join("") + "</ul>" : '<p class="field__hint" style="margin-top:4px">First visit at HealthWell.</p>') + "</div></div>";
    el.innerHTML = html;
  }

  function renderAll() { renderWeek(); renderDay(); }

  document.addEventListener("click", function (e) {
    var b;
    if ((b = e.target.closest("[data-day]"))) { day = b.getAttribute("data-day"); picked = null; renderAll(); return; }
    if ((b = e.target.closest("[data-shift]"))) { day = HW.addDays(day, +b.getAttribute("data-shift")); picked = null; renderAll(); return; }
    if (e.target.closest("[data-today]")) { day = HW.today(); picked = null; renderAll(); return; }
    if ((b = e.target.closest("[data-pick]"))) {
      picked = b.getAttribute("data-pick");
      document.querySelectorAll("[data-pick]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      renderChart();
      if (window.innerWidth <= 1000) $("[data-chart]").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if ((b = e.target.closest("[data-noshow]"))) {
      var n = find(b.getAttribute("data-noshow")), np = HW.patient(n.patientId);
      HW.dialog({ title: "Mark as no-show?", html: "<p><strong>" + HW.esc(np.name) + "</strong> didn't come to the " + HW.niceTime(n.time) + " visit. This cancels the appointment.</p>", ok: "Mark no-show", danger: true }).then(function (yes) {
        if (!yes) return;
        update(n.id, function (x) { x.status = "cancelled"; x.cancelledBy = "no-show"; x.cancelledAt = Date.now(); });
        HW.log("visit", me.name + " marked " + n.id + " as no-show");
        HW.toast("Marked as no-show.");
        renderAll();
      });
    }
    if ((b = e.target.closest("[data-history]"))) {
      var pid = b.getAttribute("data-history"), hp = HW.patient(pid);
      var visits = HW.sortAppts(HW.appts().filter(function (a) { return a.patientId === pid && a.status === "completed" && a.notes; }), true);
      HW.dialog({ title: hp.name, ok: "Close", cancel: "Back",
        html: visits.length ? visits.map(function (a) { return "<p><strong>" + HW.niceDate(a.date) + " · " + HW.esc(HW.doctor(a.doctorId).name) + "</strong><br>" + HW.esc(a.notes.diagnosis) + (a.notes.prescription ? "<br>Rx: " + HW.esc(a.notes.prescription) : "") + "</p>"; }).join("") : "<p>No completed visits yet.</p>" });
    }
  });

  document.addEventListener("submit", function (e) {
    var f = e.target.closest("[data-notes]");
    if (!f) return;
    e.preventDefault();
    var a = find(picked), p = HW.patient(a.patientId), dx = f.querySelector("#n-dx"), m = f.querySelector(".form-msg");
    if (dx.value.trim().length < 3) { dx.setAttribute("aria-invalid", "true"); m.textContent = "Write a diagnosis before finishing the visit."; m.className = "form-msg form-msg--error"; dx.focus(); return; }
    var notes = { diagnosis: dx.value.trim(), prescription: f.querySelector("#n-rx").value.trim(), advice: f.querySelector("#n-adv").value.trim() };
    update(a.id, function (x) { x.status = "completed"; x.completedAt = Date.now(); x.notes = notes; });
    HW.log("visit", me.name + " finished visit " + a.id);
    HW.toast("Visit saved. " + p.name.split(" ")[0] + " can now read your notes.", "ok");
    renderAll();
  });

  /* ---------- patients ---------- */
  function renderPatients() {
    var q = $("#pt-search").value.trim().toLowerCase(), all = mine(), ids = [];
    all.forEach(function (a) { if (ids.indexOf(a.patientId) < 0) ids.push(a.patientId); });
    var rows = ids.map(function (id) {
      var p = HW.patient(id); if (!p) return null;
      var visits = all.filter(function (a) { return a.patientId === id; });
      var done = HW.sortAppts(visits.filter(function (a) { return a.status === "completed"; }), true);
      var next = HW.sortAppts(visits.filter(function (a) { return a.status === "booked" && !HW.isPast(a); }))[0];
      return { p: p, done: done, next: next };
    }).filter(function (r) { return r && (!q || r.p.name.toLowerCase().indexOf(q) > -1 || r.p.id.toLowerCase().indexOf(q) > -1); });
    rows.sort(function (a, b) { return (b.done[0] ? b.done[0].date : "").localeCompare(a.done[0] ? a.done[0].date : ""); });
    $("[data-patients]").innerHTML = rows.length ? rows.map(function (r) {
      return '<tr><td><span class="cell-person">' + HW.avatar(r.p.name, dep.color, 34) + "<span>" + HW.esc(r.p.name) + "<small>" + HW.esc(r.p.id) + "</small></span></span></td>" +
        "<td>" + age(r.p.birthday) + "</td><td>" + r.done.length + "</td><td>" + (r.done[0] ? HW.niceDate(r.done[0].date) : "—") + "</td><td>" + (r.next ? HW.niceDate(r.next.date) + ", " + HW.niceTime(r.next.time) : "—") + "</td>" +
        '<td><button class="btn btn--text btn--sm" type="button" data-history="' + r.p.id + '">History</button></td></tr>';
    }).join("") : '<tr><td colspan="6" class="empty">' + (q ? "No patient matches your search." : "No patients yet.") + "</td></tr>";
  }
  $("#pt-search").addEventListener("input", renderPatients);

  renderAll();
})();
