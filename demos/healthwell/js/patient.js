/* Patient home: the wristband card and a timeline of visits. */
(function () {
  "use strict";
  var HW = window.HW, me = HW.requireRole("patient");
  if (!me) return;
  var ICO = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/></svg>'
  };
  HW.header({ home: "patient.html", ctx: "Patient portal", who: me.name, whoSub: me.id, links: [["patient.html", "My health", ICO.home], ["book.html", "Book a visit", ICO.book]], active: "patient.html" });
  HW.footer();
  var $ = function (s) { return document.querySelector(s); };

  function age(b) {
    if (!b) return "—";
    var d = HW.parse(b), n = new Date(), a = n.getFullYear() - d.getFullYear();
    if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) a--;
    return a;
  }
  function daysAway(iso) {
    var n = Math.round((HW.parse(iso) - HW.parse(HW.today())) / 864e5);
    return n === 0 ? "today" : n === 1 ? "tomorrow" : "in " + n + " days";
  }
  function dateCell(a) {
    var d = HW.parse(a.date);
    return '<time class="tl__date" datetime="' + a.date + '"><b>' + d.getDate() + "</b><span>" + d.toLocaleDateString("en-PH", { month: "short" }) + "</span><span>" + d.toLocaleDateString("en-PH", { weekday: "short" }) + "</span></time>";
  }

  function render() {
    var mine = HW.appts().filter(function (a) { return a.patientId === me.id; });
    var upcoming = HW.sortAppts(mine.filter(function (a) { return a.status === "booked" && !HW.isPast(a); }));
    var history = HW.sortAppts(mine.filter(function (a) { return a.status !== "booked" || HW.isPast(a); }), true);
    var done = mine.filter(function (a) { return a.status === "completed"; }).length;

    $("[data-hello]").textContent = "Hello, " + me.name.split(" ")[0];

    $("[data-card]").innerHTML =
      '<div class="band__top"><span>HealthWell patient</span><img src="assets/logo.png" alt="" width="28" height="28"></div>' +
      '<div class="band__body">' +
        '<div><p class="band__name">' + HW.esc(me.name) + '</p><p class="band__id">' + HW.esc(me.id) + "</p></div>" +
        "<dl><div><dt>Age</dt><dd>" + age(me.birthday) + "</dd></div><div><dt>Sex</dt><dd>" + HW.esc((me.sex || "—").replace("Prefer not to say", "—")) + "</dd></div><div><dt>Mobile</dt><dd>" + HW.esc(me.phone ? me.phone.slice(0, 4) + "…" + me.phone.slice(-3) : "—") + "</dd></div></dl>" +
        '<div class="band__stats"><span><b>' + upcoming.length + "</b>coming up</span><span><b>" + done + "</b>visits done</span></div>" +
        '<div class="band__code" aria-hidden="true"></div>' +
        '<a class="btn btn--primary" href="book.html">' + ICO.book + "Book a visit</a>" +
      "</div>";

    $("[data-upcoming]").innerHTML = upcoming.length ? upcoming.map(function (a, i) {
      var doc = HW.doctor(a.doctorId), dep = HW.dept(a.dept);
      return '<li class="tl__item tl__item--booked' + (i === 0 ? " tl__item--next" : "") + '">' + dateCell(a) +
        '<div class="tl__body"><p class="tl__when">' + HW.niceTime(a.time) + " · " + daysAway(a.date) + "</p><h3>" + HW.esc(doc.name) + "</h3>" +
        '<p class="tl__meta"><span class="dot" style="--tone:' + dep.color + '">' + HW.esc(dep.name) + "</span> · " + HW.esc(a.reason || "Consultation") + " · Ref " + a.id + "</p>" +
        (i === 0 ? '<p class="tl__meta">Please arrive 15 minutes early and bring a valid ID.</p>' : "") + "</div>" +
        '<div class="tl__side"><button class="btn btn--text btn--sm" type="button" data-cancel="' + a.id + '">Cancel</button></div></li>';
    }).join("") : '<li class="empty">Nothing booked. <a href="book.html">Book a visit</a> with any of our doctors.</li>';

    $("[data-history]").innerHTML = history.length ? history.map(function (a) {
      var doc = HW.doctor(a.doctorId), dep = HW.dept(a.dept);
      var head = '<p class="tl__when" style="color:var(--muted)">' + HW.niceTime(a.time) + "</p><h3>" + HW.esc(doc.name) + "</h3>" +
        '<p class="tl__meta"><span class="dot" style="--tone:' + dep.color + '">' + HW.esc(dep.name) + "</span> · " + HW.esc(a.reason || "Consultation") + "</p>";
      var body = a.status === "completed" && a.notes
        ? '<details class="tl__body"><summary>' + head + '<span class="more"></span></summary><dl class="notes">' +
          "<dt>Diagnosis</dt><dd>" + HW.esc(a.notes.diagnosis) + "</dd>" +
          "<dt>Prescription</dt><dd>" + HW.esc(a.notes.prescription || "None") + "</dd>" +
          "<dt>Advice</dt><dd>" + HW.esc(a.notes.advice || "None") + "</dd></dl></details>"
        : '<div class="tl__body">' + head + "</div>";
      var st = a.status === "booked" ? "missed" : a.status;
      return '<li class="tl__item tl__item--' + st + '">' + dateCell(a) + body + '<div class="tl__side">' + HW.statusTag(a) + "</div></li>";
    }).join("") : '<li class="empty">Your past visits and your doctor\'s notes will show here.</li>';
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-cancel]");
    if (!b) return;
    var id = b.getAttribute("data-cancel"), a = HW.appts().filter(function (x) { return x.id === id; })[0];
    HW.dialog({
      title: "Cancel this visit?",
      html: "<p><strong>" + HW.esc(HW.doctor(a.doctorId).name) + "</strong>, " + HW.niceDate(a.date) + " at " + HW.niceTime(a.time) + ".</p><p>The time opens up for other patients.</p>",
      ok: "Cancel visit", cancel: "Keep it", danger: true
    }).then(function (yes) {
      if (!yes) return;
      var all = HW.appts();
      all.forEach(function (x) { if (x.id === id) { x.status = "cancelled"; x.cancelledBy = "patient"; x.cancelledAt = Date.now(); } });
      HW.saveAppts(all);
      HW.log("appointment", me.name + " cancelled " + id);
      HW.toast("Visit cancelled.");
      render();
    });
  });

  render();
})();
