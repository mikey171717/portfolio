/* Home: greeting, election status and countdown. */
(function () {
  "use strict";
  var EB = window.EB, v = EB.requireVoter();
  if (!v) return;
  EB.header("home.html"); EB.footer();

  document.querySelector("[data-greet]").textContent = "Hi, " + v.name.split(" ")[0] + ". " + (v.hasVoted ? "Thanks for voting." : "Ready to vote?");
  document.querySelector("[data-cta]").innerHTML = v.hasVoted
    ? '<a class="btn btn--primary" href="results.html">See the results</a><a class="btn btn--ghost" href="vote.html">View my ballot status</a>'
    : '<a class="btn btn--primary" href="vote.html">Go to my ballot</a><a class="btn btn--ghost" href="results.html">See the results</a>';

  var box = document.querySelector("[data-status]");
  function render() {
    var e = EB.election(), open = e.status === "open";
    var total = EB.voters().length, voted = EB.voters().filter(function (x) { return x.hasVoted; }).length;
    var pct = total ? Math.round(voted / total * 100) : 0;
    box.innerHTML =
      '<span class="pill ' + (open ? "pill--open" : "pill--closed") + '">' + (open ? "Voting is open" : "Voting is closed") + "</span>" +
      (open && e.endsAt
        ? '<h2>Time left to vote</h2><p class="status-card__time">' + EB.countdown(e.endsAt - Date.now()) + '</p><p class="status-card__meta">Closes ' + EB.dateTime(e.endsAt) + "</p>"
        : '<h2>' + (open ? "No closing time set" : "The admin has closed voting") + "</h2>") +
      '<p class="status-card__meta"><b>' + EB.fmt(voted) + "</b> of " + EB.fmt(total) + " registered voters have voted (" + pct + "%)</p>" +
      '<div class="status-card__bar" role="img" aria-label="' + pct + ' percent turnout"><span style="width:' + pct + '%"></span></div>';
  }
  render();
  setInterval(render, 1000);
})();
