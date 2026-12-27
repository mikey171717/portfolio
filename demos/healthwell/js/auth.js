/* Sign in and registration for patients, doctors and the admin. */
(function () {
  "use strict";
  var HW = window.HW, D = HW.D;
  var $ = function (s) { return document.querySelector(s); };
  var params = new URLSearchParams(location.search);

  // Already signed in? Go straight to the right dashboard.
  var s = HW.session();
  if (s && s.role === "patient" && HW.patient(s.id)) return location.replace("patient.html");
  if (s && s.role === "doctor" && HW.doctor(s.id)) return location.replace("doctor.html");
  if (s && s.role === "admin") return location.replace("admin.html");

  /* ---------- who is checking in ---------- */
  var radios = Array.prototype.slice.call(document.querySelectorAll('input[name="role"]'));
  function select(role) {
    radios.forEach(function (r) { r.checked = r.value === role; });
    document.querySelectorAll("[data-for]").forEach(function (s) { s.hidden = s.getAttribute("data-for") !== role; });
  }
  radios.forEach(function (r) { r.addEventListener("change", function () { select(r.value); }); });
  var as = params.get("as");
  if (as === "doctor" || as === "admin") select(as);

  /* Switch between sign-in, sign-up and done inside a section. */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-show]");
    if (!b) return;
    var target = document.getElementById(b.getAttribute("data-show")), sheet = target.closest(".sheet");
    Array.prototype.forEach.call(sheet.children, function (c) { c.hidden = c !== target; });
    var i = target.querySelector("input"); if (i) i.focus();
  });

  $("[data-depts]").innerHTML = D.departments.map(function (d) { return '<li class="dot" style="--tone:' + d.color + '">' + HW.esc(d.name) + "</li>"; }).join("");
  D.departments.forEach(function (d) { $("#da-dept").insertAdjacentHTML("beforeend", '<option value="' + d.id + '">' + HW.esc(d.name) + "</option>"); });

  function msg(form, text, ok) {
    var m = form.querySelector(".form-msg");
    m.textContent = text || "";
    m.className = "form-msg" + (text ? (ok ? " form-msg--ok" : " form-msg--error") : "");
  }
  function mark(input, bad) { input.setAttribute("aria-invalid", bad ? "true" : "false"); }
  function reset(form) { form.querySelectorAll("input, select").forEach(function (i) { mark(i, false); }); }
  var weakPins = /^(\d)\1{5}$|^123456$|^654321$|^000000$/;

  /* ---------- patient sign in ---------- */
  $("#patient-login").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.currentTarget, id = $("#pl-id"), pin = $("#pl-pin");
    reset(f);
    var pid = id.value.trim().toUpperCase();
    if (!pid) { mark(id, true); return msg(f, "Enter your patient ID."); }
    if (!/^\d{6}$/.test(pin.value)) { mark(pin, true); return msg(f, "Your PIN is 6 digits."); }
    var p = HW.patient(pid);
    if (!p || !p.pinHash) { mark(id, true); return msg(f, "We couldn't find that patient ID."); }
    HW.patientPinHash(pid, pin.value).then(function (h) {
      if (h !== p.pinHash) { mark(pin, true); return msg(f, "That PIN is not correct."); }
      HW.setSession({ role: "patient", id: pid });
      HW.log("auth", p.name + " signed in");
      location.href = "patient.html";
    });
  });

  /* ---------- patient registration ---------- */
  $("#patient-register").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.currentTarget, name = $("#pr-name"), bday = $("#pr-bday"), sex = $("#pr-sex"), phone = $("#pr-phone"), email = $("#pr-email"), pin = $("#pr-pin"), pin2 = $("#pr-pin2");
    reset(f);
    var miss = [];
    if (name.value.trim().split(/\s+/).length < 2) { mark(name, true); miss.push("your first and last name"); }
    if (!bday.value || bday.value > HW.today()) { mark(bday, true); miss.push("your birthday"); }
    if (!sex.value) { mark(sex, true); miss.push("your sex"); }
    if (!/^09\d{9}$/.test(phone.value.trim())) { mark(phone, true); miss.push("an 11-digit mobile number starting with 09"); }
    if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { mark(email, true); miss.push("a valid email, or leave it blank"); }
    if (!/^\d{6}$/.test(pin.value)) { mark(pin, true); miss.push("a 6-digit PIN"); }
    if (miss.length) return msg(f, "Please add " + miss.join(", ") + ".");
    if (weakPins.test(pin.value)) { mark(pin, true); return msg(f, "Choose a PIN that is harder to guess."); }
    if (pin.value !== pin2.value) { mark(pin2, true); return msg(f, "The two PINs don't match."); }
    var list = HW.patients(), cleanName = name.value.trim().replace(/\s+/g, " ");
    if (list.some(function (p) { return p.name.toLowerCase() === cleanName.toLowerCase() && p.birthday === bday.value; })) {
      return msg(f, "A patient with this name and birthday already has an account. Sign in instead.");
    }
    var id = HW.nextPatientId();
    HW.patientPinHash(id, pin.value).then(function (h) {
      list.push({ id: id, name: cleanName, birthday: bday.value, sex: sex.value, phone: phone.value.trim(), email: email.value.trim(), pinHash: h, createdAt: Date.now() });
      HW.savePatients(list);
      HW.log("register", cleanName + " registered as patient " + id);
      HW.setSession({ role: "patient", id: id });
      $("#patient-home").hidden = true; f.hidden = true;
      $("[data-new-id]").textContent = id;
      $("#patient-done").hidden = false;
      $("#patient-done").focus();
    });
  });

  /* ---------- doctor sign in ---------- */
  $("#doctor-login").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.currentTarget, id = $("#dl-id"), pass = $("#dl-pass");
    reset(f);
    var did = id.value.trim().toUpperCase();
    var d = HW.doctor(did);
    if (!d) { mark(id, true); return msg(f, "We couldn't find that doctor ID."); }
    HW.doctorPassHash(did, pass.value).then(function (h) {
      if (h !== d.passHash) { mark(pass, true); HW.log("security", "Failed sign-in for doctor " + did); return msg(f, "That password is not correct."); }
      if (d.status === "pending") return msg(f, "Your application is still waiting for the admin's approval.");
      if (d.status !== "active") return msg(f, "This account is not active. Contact the admin.");
      HW.setSession({ role: "doctor", id: did });
      HW.log("auth", d.name + " signed in");
      location.href = "doctor.html";
    });
  });

  /* ---------- doctor application ---------- */
  $("#doctor-apply").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.currentTarget, name = $("#da-name"), dept = $("#da-dept"), lic = $("#da-license"), phone = $("#da-phone"), pass = $("#da-pass"), pass2 = $("#da-pass2");
    reset(f);
    var miss = [];
    if (name.value.trim().replace(/^Dr\.?\s*/i, "").split(/\s+/).length < 2) { mark(name, true); miss.push("your full name"); }
    if (!dept.value) { mark(dept, true); miss.push("a department"); }
    if (!/^\d{7}$/.test(lic.value.trim())) { mark(lic, true); miss.push("a 7-digit PRC license number"); }
    if (!/^09\d{9}$/.test(phone.value.trim())) { mark(phone, true); miss.push("an 11-digit mobile number"); }
    if (pass.value.length < 8) { mark(pass, true); miss.push("a password of at least 8 characters"); }
    if (miss.length) return msg(f, "Please add " + miss.join(", ") + ".");
    if (pass.value !== pass2.value) { mark(pass2, true); return msg(f, "The two passwords don't match."); }
    var list = HW.doctors();
    if (list.some(function (d) { return d.license === lic.value.trim(); })) { mark(lic, true); return msg(f, "This license number has already applied."); }
    var id = HW.nextDoctorId(), clean = name.value.trim().replace(/^Dr\.?\s*/i, "");
    HW.doctorPassHash(id, pass.value).then(function (h) {
      list.push({ id: id, name: "Dr. " + clean, dept: dept.value, days: [1, 2, 3, 4, 5], bio: "New doctor.", license: lic.value.trim(), phone: phone.value.trim(), passHash: h, status: "pending", appliedAt: Date.now() });
      HW.saveDoctors(list);
      HW.log("register", "Dr. " + clean + " applied to join " + HW.dept(dept.value).name);
      $("#doctor-home").hidden = true; f.hidden = true;
      $("[data-new-doc]").textContent = id;
      $("#doctor-done").hidden = false;
      $("#doctor-done").focus();
    });
  });

  /* ---------- admin ---------- */
  var tries = 0;
  $("#admin-login").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.currentTarget, u = $("#al-user"), p = $("#al-pass");
    reset(f);
    if (tries >= 5) return msg(f, "Too many tries. Reload the page to try again.");
    HW.adminLogin(u.value, p.value).then(function (ok) {
      if (!ok) { tries++; mark(p, true); HW.log("security", "Failed admin sign-in"); return msg(f, "Wrong username or password."); }
      HW.setSession({ role: "admin" });
      HW.log("auth", "Admin signed in");
      location.href = "admin.html";
    });
  });
})();
