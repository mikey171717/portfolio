/* Results: live tallies from the ballots saved in this browser. */
(function () {
  "use strict";
  var EB = window.EB, D = EB.D;
  if (!EB.currentVoter() && !(EB.session() && EB.session().role === "admin")) { EB.requireVoter(); return; }
  EB.header("results.html"); EB.footer();

  var statsEl = document.querySelector("[data-stats]"), boardsEl = document.querySelector("[data-boards]");
  function stat(label, value, sub) { return '<div class="stat card"><p class="stat__label">' + label + '</p><p class="stat__value">' + value + '</p><p class="stat__sub">' + sub + "</p></div>"; }

  function render() {
    var e = EB.election(), vs = EB.voters(), bs = EB.ballots();
    var turnout = vs.length ? Math.round(bs.length / vs.length * 1000) / 10 : 0;
    statsEl.innerHTML =
      stat("Ballots cast", EB.fmt(bs.length), "of " + EB.fmt(vs.length) + " registered") +
      stat("Turnout", turnout + "%", "registered voters who voted") +
      stat("Status", e.status === "open" ? "Open" : "Closed", e.status === "open" && e.endsAt ? "closes " + EB.dateTime(e.endsAt) : "no ballots accepted") +
      stat("Time left", e.status === "open" && e.endsAt ? EB.countdown(e.endsAt - Date.now()) : "—", "until voting closes");

    boardsEl.innerHTML = D.positions.map(function (pos) {
      var rows = EB.ranked(pos.id), top = rows.length ? rows[0].votes : 0;
      var total = rows.reduce(function (s, r) { return s + r.votes; }, 0);
      var body = !bs.length ? '<p class="empty">No votes yet. Results appear here as soon as the first ballot is in.</p>' :
        '<ol class="rows">' + rows.map(function (r, i) {
          var win = r.votes > 0 && i < pos.pick && (pos.pick > 1 || r.votes === top);
          var pctOfBallots = Math.round(r.votes / bs.length * 1000) / 10;
          return '<li class="row' + (win ? " is-lead" : "") + '" style="--party:' + EB.party(r.c).color + '">' +
            '<span class="row__rank">' + (i + 1) + "</span>" + EB.avatar(r.c) +
            '<div class="row__main"><span class="row__name">' + EB.esc(r.c.name) + (win ? '<span class="badge">' + (pos.pick > 1 ? "Winning" : "Leading") + "</span>" : "") + '</span><br><span class="party" style="--party:' + EB.party(r.c).color + '">' + EB.esc(EB.party(r.c).name) + '</span>' +
            '<div class="row__bar"><span style="width:' + (top ? r.votes / top * 100 : 0) + '%"></span></div></div>' +
            '<div class="row__votes"><b>' + EB.fmt(r.votes) + '</b><small>' + pctOfBallots + "% of ballots</small></div></li>";
        }).join("") + "</ol>";
      return '<section class="board card" aria-labelledby="b-' + pos.id + '"><div class="board__head"><h2 id="b-' + pos.id + '">' + pos.title + "</h2><p>" + EB.fmt(total) + " votes" + (pos.pick > 1 ? " · top " + pos.pick + " win" : "") + "</p></div>" + body + "</section>";
    }).join("");
  }
  render();
  // Refresh when another tab records a vote, and keep the clock ticking.
  window.addEventListener("storage", render);
  setInterval(function () {
    var e = EB.election(), cells = statsEl.querySelectorAll(".stat__value");
    if (cells[3]) cells[3].textContent = e.status === "open" && e.endsAt ? EB.countdown(e.endsAt - Date.now()) : "—";
  }, 1000);
})();
