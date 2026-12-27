/* Shared by the live demos: a notice bar, sample data, and one-click sign-in.
   The project's own code is untouched; this file only adds the demo helpers. */
(function () {
  "use strict";
  var name = document.currentScript.getAttribute("data-demo");
  var NAMES = { valentique: "VALENTIQUE", eboto: "eBoto", healthwell: "HealthWell" };
  var DAY = 864e5;

  /* ---------- sample data, added once per browser ---------- */
  function prepare() {
    if (name === "eboto" && window.EB) {
      var EB = window.EB, e = EB.election();
      if (!EB.voters().length) { EB.loadSample(60); e.endsAt = Date.now() + 30 * DAY; EB.saveElection(e); }
      // the demo election reopens by itself, so it is never found closed because time ran out
      else if (e.status === "closed" && e.endsAt && e.endsAt <= Date.now()) { e.status = "open"; e.endsAt = Date.now() + 30 * DAY; EB.saveElection(e); }
    }
    if (name === "healthwell" && window.HW) {
      var up = window.HW.appts().some(function (a) { return a.date >= window.HW.today(); });
      if (!up) window.HW.loadSample();
    }
  }

  /* ---------- one-click sign-in ---------- */
  function enter(session, url, api) { api.setSession(session); location.href = url; }
  var ROLES = {
    eboto: [
      ["Try as a voter", function () {
        var EB = window.EB, list = EB.voters(), id = EB.voterId("Demo Voter", "0123A");
        if (!list.some(function (v) { return v.id === id; })) {
          list.push({ id: id, name: "Demo Voter", birthday: "2000-01-01", sex: "Prefer not to say", precinct: "0123A", phone: "", pinHash: "", hasVoted: false, registeredAt: Date.now() });
          EB.saveVoters(list);
        }
        enter({ role: "voter", id: id }, "home.html", EB);
      }],
      ["Try as the admin", function () { enter({ role: "admin" }, "admin.html", window.EB); }]
    ],
    healthwell: [
      ["Try as a patient", function () {
        var HW = window.HW, list = HW.patients(), p = list.filter(function (x) { return x.demo; })[0];
        if (!p) {
          p = { id: HW.nextPatientId(), name: "Demo Patient", birthday: "2000-01-01", sex: "Prefer not to say", phone: "", email: "", pinHash: "", createdAt: Date.now(), demo: true };
          list.push(p); HW.savePatients(list);
          // give the demo patient a history: two finished visits on different days, and one booked
          // about a week ahead, so it never clashes with the first open times a visitor would pick
          var appts = HW.appts(), sorted = HW.sortAppts(appts);
          var before = function (from, to) { return sorted.filter(function (a) { return a.status === "completed" && a.date >= HW.addDays(HW.today(), from) && a.date < HW.addDays(HW.today(), to); })[0]; };
          var next = sorted.filter(function (a) { return a.status === "booked" && a.date >= HW.addDays(HW.today(), 6); })[0];
          [before(-20, -10), before(-8, -1), next].forEach(function (a) { if (a) a.patientId = p.id; });
          HW.saveAppts(appts);
        }
        enter({ role: "patient", id: p.id }, "patient.html", HW);
      }],
      ["Try as a doctor", function () { enter({ role: "doctor", id: "D-1006" }, "doctor.html", window.HW); }],
      ["Try as clinic staff", function () { enter({ role: "admin" }, "admin.html", window.HW); }]
    ]
  };

  /* ---------- notice bar ---------- */
  var css = document.createElement("style");
  css.textContent =
    ".demo-bar{position:relative;z-index:5;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 14px;padding:9px 16px;background:#101012;color:#FAFAFA;font:500 14px/1.4 system-ui,sans-serif;text-align:center}" +
    ".demo-bar p{margin:0;color:#D4D4D8;font:inherit}.demo-bar b{color:#FAFAFA}" +
    ".demo-bar a,.demo-bar button{font:600 13px/1 system-ui,sans-serif;color:#FAFAFA;background:transparent;border:1px solid #52525B;border-radius:999px;padding:8px 14px;cursor:pointer;text-decoration:none;white-space:nowrap}" +
    ".demo-bar button{background:#DC2626;border-color:#DC2626}" +
    ".demo-bar a:hover,.demo-bar button:hover{border-color:#FAFAFA}.demo-bar :focus-visible{outline:2px solid #FAFAFA;outline-offset:2px}" +
    ".demo-bar--fixed{position:fixed;left:0;right:0;bottom:0;z-index:900}" +
    "@media print{.demo-bar{display:none}}";
  document.head.appendChild(css);

  var bar = document.createElement("aside");
  bar.className = "demo-bar" + (name === "valentique" ? " demo-bar--fixed" : "");
  bar.setAttribute("aria-label", "About this demo");
  bar.innerHTML = "<p><b>" + NAMES[name] + " demo.</b> " +
    (name === "valentique" ? "Not a real shop: no orders are sent. Please don't enter real details." : "Everything here is made up and stays in your browser. Please don't enter real details.") + "</p>";
  if (document.getElementById("login") || document.getElementById("patient-login")) {
    (ROLES[name] || []).forEach(function (r) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = r[0];
      b.addEventListener("click", r[1]); bar.appendChild(b);
    });
  }
  var back = document.createElement("a"); back.href = "../../index.html#portfolio"; back.textContent = "Back to portfolio"; bar.appendChild(back);

  prepare();
  if (name === "valentique") {
    document.body.appendChild(bar);
    var pad = function () { document.body.style.paddingBottom = bar.offsetHeight + "px"; };
    pad(); window.addEventListener("resize", pad);
  } else document.body.insertBefore(bar, document.body.firstChild);
})();
