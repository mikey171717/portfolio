/* Ballot: one President, one Vice President, up to 12 Senators. One ballot per voter. */
(function () {
  "use strict";
  var EB = window.EB, D = EB.D, v = EB.requireVoter();
  if (!v) return;
  EB.header("vote.html"); EB.footer();
  var root = document.querySelector("[data-ballot]");
  var TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';

  if (v.hasVoted) {
    root.innerHTML = '<div class="notice notice--ok">You have already voted. Thank you!' +
      (v.receipt ? '<br>Your receipt code: <span class="receipt">' + EB.esc(v.receipt) + "</span>" : "") +
      '</div><p style="margin-top:18px"><a class="btn btn--primary" href="results.html">See the results</a></p>';
    return;
  }
  if (!EB.isOpen()) {
    root.innerHTML = '<div class="notice notice--warn">Voting is closed right now, so ballots can&#39;t be submitted. Check back when the admin opens voting.</div>';
    return;
  }

  function race(pos) {
    var multi = pos.pick > 1;
    var list = D.candidates.filter(function (c) { return c.position === pos.id; });
    return '<section class="race card" aria-labelledby="h-' + pos.id + '">' +
      '<div class="race__head"><h2 id="h-' + pos.id + '">' + pos.title + '</h2><span class="race__count" data-count="' + pos.id + '" aria-live="polite"></span></div>' +
      '<fieldset class="choices"><legend class="visually-hidden">' + pos.title + (multi ? ", choose up to " + pos.pick : ", choose one") + "</legend>" +
      list.map(function (c) {
        var p = EB.party(c);
        return '<label class="choice"><input type="' + (multi ? "checkbox" : "radio") + '" name="' + pos.id + '" value="' + c.id + '">' +
          EB.avatar(c) +
          '<span class="choice__text"><span class="choice__name">' + EB.esc(c.name) + '</span><span class="party" style="--party:' + p.color + '">' + EB.esc(p.name) + '</span><span class="choice__plat">' + EB.esc(c.platform) + "</span></span>" +
          '<span class="choice__tick">' + TICK + "</span></label>";
      }).join("") + "</fieldset></section>";
  }

  root.innerHTML = '<form class="ballot" novalidate><div>' + D.positions.map(race).join("") + "</div>" +
    '<aside class="summary card" aria-labelledby="sum-title"><h2 id="sum-title">Your picks</h2><dl data-summary></dl>' +
    '<button class="btn btn--primary" type="submit">Review and submit</button><button class="btn btn--ghost" type="reset">Clear ballot</button></aside></form>';

  var form = root.querySelector("form");
  function picked(id) { return Array.prototype.map.call(form.querySelectorAll('input[name="' + id + '"]:checked'), function (i) { return i.value; }); }
  function byId(id) { return D.candidates.filter(function (c) { return c.id === id; })[0]; }

  function update() {
    D.positions.forEach(function (pos) {
      var n = picked(pos.id).length, el = form.querySelector('[data-count="' + pos.id + '"]');
      el.textContent = n + " of " + pos.pick + " picked";
      el.classList.toggle("is-full", n === pos.pick);
      if (pos.pick > 1) {
        form.querySelectorAll('input[name="' + pos.id + '"]').forEach(function (i) { i.disabled = !i.checked && n >= pos.pick; });
      }
    });
    form.querySelector("[data-summary]").innerHTML = D.positions.map(function (pos) {
      var names = picked(pos.id).map(function (id) { return EB.esc(byId(id).name); });
      return "<dt>" + pos.title + "</dt><dd" + (names.length ? "" : ' class="is-empty"') + ">" + (names.length ? names.join(", ") : "None yet") + "</dd>";
    }).join("");
  }
  form.addEventListener("change", update);
  form.addEventListener("reset", function () { setTimeout(update, 0); });
  update();

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var pres = picked("president"), vice = picked("vice"), sens = picked("senator");
    var blanks = [];
    if (!pres.length) blanks.push("President");
    if (!vice.length) blanks.push("Vice President");
    if (sens.length < 12) blanks.push(sens.length ? (12 - sens.length) + " Senator seat" + (12 - sens.length > 1 ? "s" : "") : "Senators");
    var list = function (ids) { return ids.length ? "<ul>" + ids.map(function (id) { return "<li><strong>" + EB.esc(byId(id).name) + "</strong></li>"; }).join("") + "</ul>" : "<p>None</p>"; };
    EB.confirmDialog({
      title: "Submit your ballot?",
      html: '<div class="review-list"><div><h3>President</h3>' + list(pres) + "</div><div><h3>Vice President</h3>" + list(vice) + "</div><div><h3>Senators (" + sens.length + ")</h3>" + list(sens) + "</div></div>" +
        (blanks.length ? '<p class="notice notice--warn" style="margin-top:14px">You left blank: ' + blanks.join(", ") + ". Blank picks are allowed.</p>" : "") +
        '<p style="margin-top:14px">You can&#39;t change your vote after you submit.</p>',
      ok: "Submit ballot", cancel: "Go back"
    }).then(function (yes) {
      if (!yes) return;
      if (!EB.isOpen()) { EB.toast("Voting closed before you submitted.", "error"); return; }
      var all = EB.voters(), me = all.filter(function (x) { return x.id === v.id; })[0];
      if (!me || me.hasVoted) { location.reload(); return; }
      var code = EB.receiptCode();
      var b = EB.ballots();
      b.push({ president: pres[0] || null, vice: vice[0] || null, senators: sens, at: Date.now(), receipt: code });
      EB.saveBallots(b);
      me.hasVoted = true; me.receipt = code; me.votedAt = Date.now();
      EB.saveVoters(all);
      EB.log("vote", "A ballot was recorded (receipt " + code + ")");
      root.innerHTML = '<div class="notice notice--ok" tabindex="-1">Your ballot was recorded. Thank you for voting!<br>Your receipt code: <span class="receipt">' + code + '</span></div><p style="margin-top:18px"><a class="btn btn--primary" href="results.html">See the results</a></p>';
      root.querySelector(".notice").focus();
      window.scrollTo(0, 0);
    });
  });
})();
