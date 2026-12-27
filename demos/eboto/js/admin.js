/* Admin dashboard: overview charts, election control, voters, candidates, activity log. */
(function () {
  "use strict";
  var EB = window.EB, D = EB.D;
  if (!EB.requireAdmin()) return;
  var $ = function (s) { return document.querySelector(s); };
  var charts = {};

  /* ---------- tabs ---------- */
  var titles = { overview: "Overview", control: "Election", voters: "Voters", candidates: "Candidates", log: "Activity log" };
  var current = "overview";
  document.querySelectorAll("[data-tab]").forEach(function (b) {
    b.addEventListener("click", function () { show(b.getAttribute("data-tab")); });
  });
  function show(id) {
    current = id;
    document.querySelectorAll("[data-tab]").forEach(function (b) { b.setAttribute("aria-current", b.getAttribute("data-tab") === id ? "true" : "false"); });
    document.querySelectorAll(".panel").forEach(function (p) { p.hidden = p.id !== id; });
    $("[data-title]").textContent = titles[id];
    render();
  }
  document.querySelector("[data-logout]").addEventListener("click", EB.logout);

  function stat(label, value, sub) { return '<div class="stat card"><p class="stat__label">' + label + '</p><p class="stat__value">' + value + '</p><p class="stat__sub">' + sub + "</p></div>"; }

  /* ---------- overview ---------- */
  function drawChart(pos) {
    var rows = EB.ranked(pos.id);
    var data = {
      labels: rows.map(function (r) { return r.c.name; }),
      datasets: [{ label: "Votes", data: rows.map(function (r) { return r.votes; }), backgroundColor: rows.map(function (r) { return EB.party(r.c).color; }), borderRadius: 6, maxBarThickness: 38 }]
    };
    if (charts[pos.id]) { charts[pos.id].data = data; charts[pos.id].update(); return; }
    if (!window.Chart) return;
    charts[pos.id] = new Chart(document.getElementById("c-" + pos.id), {
      type: "bar", data: data,
      options: {
        indexAxis: pos.pick > 1 ? "x" : "y", responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { return EB.fmt(c.parsed[pos.pick > 1 ? "y" : "x"]) + " votes"; } } } },
        scales: { x: { grid: { display: pos.pick > 1 ? false : true }, ticks: { precision: 0, font: { family: "Manrope", weight: 600 } } },
                  y: { grid: { display: pos.pick > 1 }, ticks: { precision: 0, font: { family: "Manrope", weight: 600 } } } }
      }
    });
  }
  function renderOverview() {
    var vs = EB.voters(), bs = EB.ballots(), e = EB.election();
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var newToday = vs.filter(function (v) { return v.registeredAt >= today.getTime(); }).length;
    var lead = EB.ranked("president")[0];
    $("[data-stats]").innerHTML =
      stat("Registered voters", EB.fmt(vs.length), EB.fmt(newToday) + " registered today") +
      stat("Ballots cast", EB.fmt(bs.length), "turnout " + (vs.length ? Math.round(bs.length / vs.length * 1000) / 10 : 0) + "%") +
      stat("Not yet voted", EB.fmt(Math.max(vs.length - bs.length, 0)), "registered voters") +
      stat("Leading for President", bs.length ? EB.esc(lead.c.name) : "—", bs.length ? EB.fmt(lead.votes) + " votes" : "no votes yet");
    D.positions.forEach(drawChart);
  }

  /* ---------- election control ---------- */
  function renderControl() {
    var e = EB.election(), open = e.status === "open";
    $("[data-state]").innerHTML = '<span class="pill ' + (open ? "pill--open" : "pill--closed") + '">' + (open ? "Open" : "Closed") + "</span>" +
      "<span>" + (open ? (e.endsAt ? "Closes " + EB.dateTime(e.endsAt) + " (" + EB.countdown(e.endsAt - Date.now()) + " left)" : "Open with no closing time") : "Voters can't submit ballots.") + "</span>";
    $("[data-close]").disabled = !open;
  }
  $("[data-open]").addEventListener("click", function () {
    var h = Number($("#hours").value);
    EB.saveElection({ status: "open", endsAt: h ? Date.now() + h * 3600e3 : null });
    EB.log("admin", "Opened voting" + (h ? " for " + $("#hours").selectedOptions[0].textContent : " with no closing time"));
    EB.toast("Voting is open.", "ok"); render();
  });
  $("[data-close]").addEventListener("click", function () {
    EB.confirmDialog({ title: "Close voting now?", text: "Voters won't be able to submit ballots until you open voting again.", ok: "Close voting", danger: true }).then(function (y) {
      if (!y) return;
      EB.saveElection({ status: "closed", endsAt: null });
      EB.log("admin", "Closed voting"); EB.toast("Voting is closed."); render();
    });
  });
  $("[data-sample]").addEventListener("click", function () {
    EB.loadSample(150); EB.toast("Added sample voters and ballots.", "ok"); render();
  });
  $("[data-reset-votes]").addEventListener("click", function () {
    var n = EB.ballots().length;
    EB.confirmDialog({ title: "Delete all " + EB.fmt(n) + " ballots?", text: "The count goes back to zero and every voter can vote again. This can't be undone.", ok: "Delete ballots", danger: true }).then(function (y) {
      if (!y) return;
      EB.saveBallots([]);
      var vs = EB.voters(); vs.forEach(function (v) { v.hasVoted = false; delete v.receipt; delete v.votedAt; }); EB.saveVoters(vs);
      EB.log("admin", "Deleted all ballots"); EB.toast("All ballots deleted."); render();
    });
  });
  $("[data-reset-all]").addEventListener("click", function () {
    EB.confirmDialog({ title: "Delete everything?", text: "This removes every voter, ballot and log entry saved in this browser. This can't be undone.", ok: "Delete everything", danger: true }).then(function (y) {
      if (!y) return;
      EB.saveBallots([]); EB.saveVoters([]); localStorage.removeItem("eboto.log");
      EB.log("admin", "Deleted all data"); EB.toast("Everything was deleted."); render();
    });
  });

  /* ---------- voters ---------- */
  function renderVoters() {
    var q = $("[data-search]").value.trim().toLowerCase(), f = $("[data-filter]").value;
    var list = EB.voters().filter(function (v) {
      return (!q || v.name.toLowerCase().indexOf(q) > -1 || v.precinct.toLowerCase().indexOf(q) > -1) &&
        (f === "all" || (f === "yes") === !!v.hasVoted);
    }).sort(function (a, b) { return b.registeredAt - a.registeredAt; });
    $("[data-rows]").innerHTML = list.length ? list.slice(0, 300).map(function (v) {
      return "<tr><td><strong>" + EB.esc(v.name) + "</strong>" + (v.sample ? ' <span class="tag tag--no">sample</span>' : "") + "</td><td>" + EB.esc(v.precinct) + "</td><td>" + EB.dateTime(v.registeredAt) + "</td>" +
        '<td><span class="tag ' + (v.hasVoted ? "tag--yes" : "tag--no") + '">' + (v.hasVoted ? "Voted" : "Not voted") + "</span></td>" +
        '<td><button class="btn btn--sm btn--ghost" type="button" data-remove="' + EB.esc(v.id) + '"' + (v.hasVoted ? ' disabled title="Voters who already voted can\'t be removed"' : "") + ">Remove</button></td></tr>";
    }).join("") : '<tr><td colspan="5" class="empty">No voters match.</td></tr>';
  }
  $("[data-search]").addEventListener("input", renderVoters);
  $("[data-filter]").addEventListener("change", renderVoters);
  $("[data-rows]").addEventListener("click", function (e) {
    var b = e.target.closest("[data-remove]");
    if (!b) return;
    var id = b.getAttribute("data-remove"), v = EB.voters().filter(function (x) { return x.id === id; })[0];
    EB.confirmDialog({ title: "Remove " + v.name + "?", text: "They will need to register again before they can vote.", ok: "Remove voter", danger: true }).then(function (y) {
      if (!y) return;
      EB.saveVoters(EB.voters().filter(function (x) { return x.id !== id; }));
      EB.log("admin", "Removed voter " + v.name + " (" + v.precinct + ")");
      EB.toast(v.name + " was removed."); renderVoters();
    });
  });

  /* ---------- candidates ---------- */
  function renderCandidates() {
    var t = EB.tally();
    $("[data-cands]").innerHTML = D.positions.map(function (pos) {
      return '<h2 class="section__title" style="margin-top:8px">' + pos.title + '</h2><div class="cand-grid">' +
        D.candidates.filter(function (c) { return c.position === pos.id; }).map(function (c) {
          var p = EB.party(c);
          return '<div class="cand card">' + EB.avatar(c) + '<div><h3>' + EB.esc(c.name) + '</h3><span class="party" style="--party:' + p.color + '">' + EB.esc(p.name) + "</span><p>" + EB.esc(c.platform) + '</p><p class="cand__votes">' + EB.fmt(t[c.id]) + " votes</p></div></div>";
        }).join("") + "</div>";
    }).join("");
  }

  /* ---------- log ---------- */
  function renderLog() {
    var l = EB.logs();
    $("[data-log]").innerHTML = l.length ? l.slice(0, 150).map(function (x) {
      return '<li><time>' + EB.dateTime(x.at) + '</time><span class="log__type">' + EB.esc(x.type) + "</span><span>" + EB.esc(x.text) + "</span></li>";
    }).join("") : '<li class="empty">Nothing has happened yet.</li>';
  }

  function render() {
    var e = EB.election();
    $("[data-pill]").innerHTML = '<span class="pill ' + (e.status === "open" ? "pill--open" : "pill--closed") + '">Voting ' + (e.status === "open" ? "open" : "closed") + "</span>";
    if (current === "overview") renderOverview();
    if (current === "control") renderControl();
    if (current === "voters") renderVoters();
    if (current === "candidates") renderCandidates();
    if (current === "log") renderLog();
  }
  function clock() { $("[data-clock]").textContent = new Date().toLocaleString("en-PH", { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit" }); }
  clock(); setInterval(function () { clock(); if (current === "control") renderControl(); }, 1000);
  window.addEventListener("storage", render);
  render();
})();
