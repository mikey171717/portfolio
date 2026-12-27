/* Booking: one column. Finished steps fold into a summary line you can reopen. */
(function () {
  "use strict";
  var HW = window.HW, D = HW.D, me = HW.requireRole("patient");
  if (!me) return;
  var ICO = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/></svg>'
  };
  HW.header({ home: "patient.html", ctx: "Patient portal", who: me.name, whoSub: me.id, links: [["patient.html", "My health", ICO.home], ["book.html", "Book a visit", ICO.book]], active: "book.html" });
  HW.footer();
  var flow = document.querySelector("[data-flow]");

  var DEPT_ICONS = {
    cardio: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M5 12h3l2-3 3 6 2-3h4"/>',
    neuro: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 5 2V5a3 3 0 0 0-2-1zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-5 2V5a3 3 0 0 1 2-1z"/>',
    peds: '<circle cx="12" cy="8" r="4"/><path d="M10.5 7.5h.01M13.5 7.5h.01M10.5 9.5c.8.6 2.2.6 3 0M6 21c0-3.5 2.7-6 6-6s6 2.5 6 6"/>',
    ortho: '<path d="M7.5 4.5a2.5 2.5 0 1 0-3 3l9 9a2.5 2.5 0 1 0 3 3 2.5 2.5 0 1 0 3-3 2.5 2.5 0 1 0-3-3l-9-9a2.5 2.5 0 1 0 0 0z"/>',
    derma: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
    gen: '<path d="M6 3v6a4 4 0 0 0 8 0V3M6 3H4M14 3h2M10 13v2a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/>'
  };
  var dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var LABELS = ["Department", "Doctor", "Date and time", "Your visit", "Check and confirm"];

  var state = { step: 1, dept: null, doctor: null, date: null, time: null, reason: "", notes: "", payment: "cashier" };
  var pre = new URLSearchParams(location.search);
  if (pre.get("dept") && HW.dept(pre.get("dept"))) { state.dept = pre.get("dept"); state.step = 2; }

  function pay() { return D.payments.filter(function (p) { return p.id === state.payment; })[0]; }
  function nextOpenDay(docId) {
    for (var i = 0; i <= D.bookAheadDays; i++) { var d = HW.addDays(HW.today(), i); if (HW.freeSlots(docId, d).length) return d; }
    return null;
  }
  function summaryOf(n) {
    if (n === 1) return HW.dept(state.dept).name + " · " + HW.peso(HW.dept(state.dept).fee);
    if (n === 2) return HW.doctor(state.doctor).name;
    if (n === 3) return HW.niceDate(state.date, { weekday: "short", month: "short", day: "numeric" }) + ", " + HW.niceTime(state.time);
    if (n === 4) return state.reason + " · " + pay().name;
    return "";
  }

  /* ---------- step bodies ---------- */
  function body1() {
    return "<h2>Which department do you need?</h2><p>Not sure? Choose General Medicine and the doctor will refer you if needed.</p>" +
      '<fieldset class="opts"><legend class="visually-hidden">Department</legend>' +
      D.departments.map(function (d) {
        var count = HW.activeDoctors().filter(function (x) { return x.dept === d.id; }).length;
        return '<label class="opt"><input type="radio" name="dept" value="' + d.id + '"' + (state.dept === d.id ? " checked" : "") + ">" +
          '<span class="dept-ico" style="--tone:' + d.color + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + DEPT_ICONS[d.id] + "</svg></span>" +
          '<span><span class="opt__title">' + HW.esc(d.name) + '</span><span class="opt__sub">' + HW.esc(d.about) + "</span></span>" +
          '<span class="opt__end">' + HW.peso(d.fee) + "<small>" + count + " doctor" + (count === 1 ? "" : "s") + "</small></span></label>";
      }).join("") + "</fieldset>" + actions("Continue", !!state.dept);
  }
  function body2() {
    var dep = HW.dept(state.dept), list = HW.activeDoctors().filter(function (d) { return d.dept === state.dept; });
    return "<h2>Choose your " + HW.esc(dep.name) + " doctor</h2><p>Each doctor's clinic days and next open date are shown.</p>" +
      '<fieldset class="opts"><legend class="visually-hidden">Doctor</legend>' +
      (list.length ? list.map(function (d) {
        var next = nextOpenDay(d.id);
        return '<label class="opt"><input type="radio" name="doctor" value="' + d.id + '"' + (state.doctor === d.id ? " checked" : "") + (next ? "" : " disabled") + ">" +
          HW.avatar(d.name, dep.color) +
          '<span><span class="opt__title">' + HW.esc(d.name) + '</span><span class="opt__sub">' + HW.esc(d.bio) + " " + d.days.map(function (x) { return dayNames[x]; }).join(", ") + "</span></span>" +
          '<span class="opt__end">' + (next ? HW.niceDate(next, { weekday: "short", month: "short", day: "numeric" }) + "<small>next open</small>" : "Fully booked") + "</span></label>";
      }).join("") : '<p class="empty">No doctors are taking patients in this department right now.</p>') +
      "</fieldset>" + actions("Continue", !!state.doctor);
  }
  function body3() {
    var doc = HW.doctor(state.doctor), days = [];
    for (var i = 0; i < 21; i++) days.push(HW.addDays(HW.today(), i));
    if (!state.date) state.date = nextOpenDay(doc.id);
    var free = state.date ? HW.freeSlots(doc.id, state.date) : [];
    if (state.time && free.indexOf(state.time) < 0) state.time = null;
    return "<h2>Pick a date and time</h2><p>" + HW.esc(doc.name) + " sees patients on the days that aren't dashed. Scroll for more dates.</p>" +
      '<fieldset class="strip"><legend class="visually-hidden">Date</legend>' +
      days.map(function (d) {
        var n = HW.freeSlots(doc.id, d).length, dt = HW.parse(d);
        return '<label class="day"><input type="radio" name="date" value="' + d + '"' + (state.date === d ? " checked" : "") + (n ? "" : " disabled") + ">" +
          "<small>" + dt.toLocaleDateString("en-PH", { weekday: "short" }) + "</small><b>" + dt.getDate() + "</b><small>" + dt.toLocaleDateString("en-PH", { month: "short" }) + "</small>" +
          "<em>" + (n ? n + " open" : "—") + '</em><span class="visually-hidden">' + (n ? n + " open times" : "no open times") + "</span></label>";
      }).join("") + "</fieldset>" +
      (state.date ? '<h3 class="sub-title">' + HW.niceDate(state.date, { weekday: "long", month: "long", day: "numeric" }) + '</h3><fieldset class="times"><legend class="visually-hidden">Time</legend>' +
        D.slots.map(function (s) {
          var open = free.indexOf(s) > -1;
          return '<label class="time"><input type="radio" name="time" value="' + s + '"' + (state.time === s ? " checked" : "") + (open ? "" : " disabled") + ">" + HW.niceTime(s) + (open ? "" : '<span class="visually-hidden"> (taken)</span>') + "</label>";
        }).join("") + "</fieldset>" : "") +
      actions("Continue", !!(state.date && state.time));
  }
  function body4() {
    return "<h2>Tell us about your visit</h2><p>This helps the doctor prepare. Keep it short.</p>" +
      '<div class="step__form">' +
      '<div class="field"><label for="b-reason">Reason for visit</label><input id="b-reason" maxlength="80" placeholder="For example: check-up, cough for 3 days" value="' + HW.esc(state.reason) + '"></div>' +
      '<div class="field"><label for="b-notes">Anything the doctor should know? <span class="field__hint">(optional)</span></label><textarea id="b-notes" maxlength="300" placeholder="Allergies, current medicines…">' + HW.esc(state.notes) + "</textarea></div>" +
      '<fieldset class="opts" style="margin-top:4px"><legend class="field__label" style="padding-bottom:8px">How will you pay?</legend>' +
      D.payments.map(function (p) {
        return '<label class="opt"><input type="radio" name="payment" value="' + p.id + '"' + (state.payment === p.id ? " checked" : "") + '><span></span><span><span class="opt__title">' + HW.esc(p.name) + '</span><span class="opt__sub">' + HW.esc(p.note) + "</span></span></label>";
      }).join("") + "</fieldset></div>" +
      '<p class="form-msg" role="alert" data-msg style="margin-top:14px"></p>' + actions("Continue", true);
  }
  function body5() {
    var dep = HW.dept(state.dept), doc = HW.doctor(state.doctor);
    return "<h2>Check and confirm</h2><p>You can cancel later from My health.</p>" +
      '<div class="ticket"><dl class="ticket__main">' +
        "<div><dt>Patient</dt><dd>" + HW.esc(me.name) + "</dd></div><div><dt>Patient ID</dt><dd>" + HW.esc(me.id) + "</dd></div>" +
        "<div><dt>Doctor</dt><dd>" + HW.esc(doc.name) + "</dd></div><div><dt>Department</dt><dd>" + HW.esc(dep.name) + "</dd></div>" +
        "<div><dt>Date</dt><dd>" + HW.niceDate(state.date, { weekday: "long", month: "long", day: "numeric" }) + "</dd></div><div><dt>Time</dt><dd>" + HW.niceTime(state.time) + "</dd></div>" +
        '<div class="ticket__wide"><dt>Reason</dt><dd>' + HW.esc(state.reason) + (state.notes ? '<span class="opt__sub">' + HW.esc(state.notes) + "</span>" : "") + "</dd></div>" +
      '</dl><div class="ticket__foot"><span>' + HW.esc(pay().name) + "</span><b>" + HW.peso(dep.fee) + "</b></div></div>" +
      '<p class="form-msg" role="alert" data-msg style="margin-top:14px"></p>' + actions("Confirm booking", true);
  }
  function actions(label, can) {
    return '<div class="step__actions"><button class="btn btn--primary" type="button" data-next' + (can ? "" : " disabled") + ">" + label + "</button>" +
      (state.step === 1 ? '<a class="btn btn--text" href="patient.html">Cancel</a>' : '<button class="btn btn--text" type="button" data-go="' + (state.step - 1) + '">Back</button>') + "</div>";
  }
  var BODIES = [null, body1, body2, body3, body4, body5];

  function render(focus) {
    flow.innerHTML = LABELS.map(function (label, i) {
      var n = i + 1;
      if (n < state.step) return '<li class="step step--done"><div class="step__row"><span class="step__label">' + label + '</span><span class="step__value">' + HW.esc(summaryOf(n)) + '</span><button class="btn btn--text btn--sm" type="button" data-go="' + n + '">Change<span class="visually-hidden"> ' + label.toLowerCase() + "</span></button></div></li>";
      if (n === state.step) return '<li class="step step--now" aria-current="step"><div class="step__row"><span class="step__label">Step ' + n + " of 5</span></div><div class=\"step__body\">" + BODIES[n]() + "</div></li>";
      return '<li class="step step--todo"><div class="step__row"><span class="step__label">' + label + "</span></div></li>";
    }).join("");
    if (focus) {
      var now = flow.querySelector(".step--now");
      var h = now.querySelector("h2"); h.tabIndex = -1; h.focus({ preventScroll: true });
      now.scrollIntoView({ block: "start", behavior: "smooth" });
    }
  }

  flow.addEventListener("change", function (e) {
    var t = e.target;
    if (t.name === "dept") { if (state.dept !== t.value) { state.doctor = null; state.date = null; state.time = null; } state.dept = t.value; }
    if (t.name === "doctor") { if (state.doctor !== t.value) { state.date = null; state.time = null; } state.doctor = t.value; }
    if (t.name === "date") { state.date = t.value; state.time = null; }
    if (t.name === "time") state.time = t.value;
    if (t.name === "payment") state.payment = t.value;
    if (["dept", "doctor", "date", "time"].indexOf(t.name) > -1) {
      var y = window.scrollY, strip = flow.querySelector(".strip"), sx = strip ? strip.scrollLeft : 0;
      render(); window.scrollTo(0, y);
      var s2 = flow.querySelector(".strip"); if (s2) s2.scrollLeft = sx;
      var again = flow.querySelector('input[name="' + t.name + '"][value="' + t.value + '"]'); if (again) again.focus({ preventScroll: true });
    }
  });
  flow.addEventListener("input", function (e) {
    if (e.target.id === "b-reason") state.reason = e.target.value;
    if (e.target.id === "b-notes") state.notes = e.target.value;
  });
  flow.addEventListener("click", function (e) {
    var go = e.target.closest("[data-go]");
    if (go) { state.step = +go.getAttribute("data-go"); render(true); return; }
    if (!e.target.closest("[data-next]")) return;
    var m = flow.querySelector("[data-msg]");
    if (state.step === 4) {
      state.reason = state.reason.trim();
      if (state.reason.length < 3) { m.textContent = "Write a short reason for your visit."; m.className = "form-msg form-msg--error"; var r = document.getElementById("b-reason"); r.setAttribute("aria-invalid", "true"); r.focus(); return; }
    }
    if (state.step === 5) return book(m);
    state.step++;
    render(true);
  });

  function book(m) {
    if (HW.freeSlots(state.doctor, state.date).indexOf(state.time) < 0) {
      m.textContent = "That time was just taken. Pick another."; m.className = "form-msg form-msg--error";
      state.time = null; setTimeout(function () { state.step = 3; render(true); }, 1400); return;
    }
    var all = HW.appts();
    var clash = all.filter(function (a) { return a.patientId === me.id && a.status === "booked" && a.date === state.date && a.time === state.time; })[0];
    if (clash) { m.textContent = "You already have a visit at this time (" + clash.id + ")."; m.className = "form-msg form-msg--error"; return; }
    var a = { id: HW.newApptId(), patientId: me.id, doctorId: state.doctor, dept: state.dept, date: state.date, time: state.time, reason: state.reason, patientNotes: state.notes.trim(), payment: state.payment, fee: HW.dept(state.dept).fee, status: "booked", createdAt: Date.now() };
    all.push(a);
    HW.saveAppts(all);
    HW.log("appointment", me.name + " booked " + a.id + " with " + HW.doctor(a.doctorId).name);
    done(a);
  }
  function done(a) {
    var doc = HW.doctor(a.doctorId), dep = HW.dept(a.dept);
    flow.outerHTML = '<div class="done"><span class="done__icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg></span>' +
      '<h2 tabindex="-1">You\'re booked</h2><p>' + HW.esc(doc.name) + " will see you on " + HW.niceDate(a.date, { weekday: "long", month: "long", day: "numeric" }) + " at " + HW.niceTime(a.time) + ". Please arrive 15 minutes early.</p>" +
      '<div class="ticket"><dl class="ticket__main"><div><dt>Doctor</dt><dd>' + HW.esc(doc.name) + "</dd></div><div><dt>Department</dt><dd>" + HW.esc(dep.name) + "</dd></div>" +
      "<div><dt>Date</dt><dd>" + HW.niceDate(a.date, { weekday: "short", month: "short", day: "numeric", year: "numeric" }) + "</dd></div><div><dt>Time</dt><dd>" + HW.niceTime(a.time) + "</dd></div></dl>" +
      '<div class="ticket__foot"><span>Reference number</span><span class="ticket__ref">' + a.id + "</span></div></div>" +
      '<div class="step__actions"><a class="btn btn--primary" href="patient.html">Go to My health</a><a class="btn btn--text" href="book.html">Book another visit</a></div></div>';
    var h = document.querySelector(".done h2"); h.focus();
  }

  render();
})();
