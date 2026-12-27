/* Sign in, registration and admin sign in. */
(function () {
  "use strict";
  var EB = window.EB;
  var $ = function (s) { return document.querySelector(s); };
  var params = new URLSearchParams(location.search);

  /* ---------- tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function select(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    var first = document.getElementById(tab.getAttribute("aria-controls")).querySelector("input");
    if (first) first.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { select(t); });
    t.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { e.preventDefault(); var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); select(n); }
    });
  });
  if (params.get("admin")) select($("#tab-admin"));
  if (params.get("register")) select($("#tab-register"));

  function msg(form, text, ok) {
    var m = form.querySelector(".form-msg");
    m.textContent = text || "";
    m.className = "form-msg" + (text ? (ok ? " form-msg--ok" : " form-msg--error") : "");
  }
  function mark(input, bad) { input.setAttribute("aria-invalid", bad ? "true" : "false"); }
  var PRECINCT = /^\d{4}[A-Z]$/;
  function cleanPrecinct(v) { return v.trim().toUpperCase().replace(/\s+/g, ""); }

  // Already signed in? Go straight in.
  var s = EB.session();
  if (s && s.role === "voter" && EB.currentVoter()) location.replace(params.get("next") || "home.html");
  if (s && s.role === "admin") location.replace("admin.html");

  /* ---------- voter sign in ---------- */
  $("#login").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.currentTarget, name = $("#l-name"), pre = $("#l-precinct"), pin = $("#l-pin");
    [name, pre, pin].forEach(function (i) { mark(i, false); });
    if (!name.value.trim() || !pre.value.trim() || !/^\d{4}$/.test(pin.value)) {
      if (!name.value.trim()) mark(name, true);
      if (!pre.value.trim()) mark(pre, true);
      if (!/^\d{4}$/.test(pin.value)) mark(pin, true);
      return msg(f, "Fill in your name, precinct number and 4-digit MPIN.");
    }
    var id = EB.voterId(name.value, cleanPrecinct(pre.value));
    var v = EB.voters().filter(function (x) { return x.id === id; })[0];
    if (!v || !v.pinHash) return msg(f, "We couldn't find that voter. Check your details or register first.");
    EB.pinHash(id, pin.value).then(function (h) {
      if (h !== v.pinHash) { mark(pin, true); return msg(f, "That MPIN is not correct."); }
      EB.setSession({ role: "voter", id: id });
      EB.log("auth", v.name + " signed in");
      location.href = params.get("next") || "home.html";
    });
  });

  /* ---------- registration ---------- */
  $("#register").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.currentTarget;
    var name = $("#r-name"), bday = $("#r-birthday"), sex = $("#r-sex"), pre = $("#r-precinct"), phone = $("#r-phone"), pin = $("#r-pin"), pin2 = $("#r-pin2");
    var all = [name, bday, sex, pre, phone, pin, pin2];
    all.forEach(function (i) { mark(i, false); });
    var precinct = cleanPrecinct(pre.value), problems = [];

    if (name.value.trim().split(/\s+/).length < 2) { mark(name, true); problems.push("your first and last name"); }
    var age = 0;
    if (bday.value) {
      var b = new Date(bday.value), now = new Date();
      age = now.getFullYear() - b.getFullYear() - (now < new Date(now.getFullYear(), b.getMonth(), b.getDate()) ? 1 : 0);
    }
    if (!bday.value) { mark(bday, true); problems.push("your birthday"); }
    if (!sex.value) { mark(sex, true); problems.push("your sex"); }
    if (!PRECINCT.test(precinct)) { mark(pre, true); problems.push("a precinct number like 0123A"); }
    if (!/^09\d{9}$/.test(phone.value.trim())) { mark(phone, true); problems.push("an 11-digit mobile number starting with 09"); }
    if (!/^\d{4}$/.test(pin.value)) { mark(pin, true); problems.push("a 4-digit MPIN"); }
    if (problems.length) return msg(f, "Please add " + problems.join(", ") + ".");
    if (bday.value && age < 18) { mark(bday, true); return msg(f, "You must be at least 18 years old to register."); }
    if (pin.value !== pin2.value) { mark(pin2, true); return msg(f, "The two MPINs don't match."); }
    if (/^(\d)\1{3}$|^1234$|^0000$/.test(pin.value)) { mark(pin, true); return msg(f, "Choose an MPIN that is harder to guess than " + pin.value + "."); }

    var id = EB.voterId(name.value, precinct);
    var list = EB.voters();
    if (list.some(function (v) { return v.id === id; })) return msg(f, "A voter with this name is already registered in precinct " + precinct + ".");

    EB.pinHash(id, pin.value).then(function (h) {
      list.push({ id: id, name: name.value.trim().replace(/\s+/g, " "), birthday: bday.value, sex: sex.value, precinct: precinct, phone: phone.value.trim(), pinHash: h, hasVoted: false, registeredAt: Date.now() });
      EB.saveVoters(list);
      EB.log("register", name.value.trim() + " registered in precinct " + precinct);
      msg(f, "You're registered. Signing you in…", true);
      EB.setSession({ role: "voter", id: id });
      setTimeout(function () { location.href = "home.html"; }, 700);
    });
  });

  /* ---------- admin sign in ---------- */
  var tries = 0;
  $("#admin").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.currentTarget, u = $("#a-user"), p = $("#a-pass"), btn = f.querySelector("button[type=submit]");
    if (tries >= 5) return msg(f, "Too many tries. Reload the page to try again.");
    btn.disabled = true;
    EB.adminLogin(u.value, p.value).then(function (ok) {
      btn.disabled = false;
      if (!ok) { tries++; mark(p, true); EB.log("security", "Failed admin sign-in"); return msg(f, "Wrong username or password."); }
      EB.setSession({ role: "admin" });
      EB.log("auth", "Admin signed in");
      location.href = "admin.html";
    });
  });
})();
