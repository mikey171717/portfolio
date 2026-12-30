/* =====================================================================
   Renders the page from window.PORTFOLIO (js/data.js) and runs the
   interactive bits: hero entrance, typing role, portrait orb, ambient
   glow, spotlight cards, scroll-filled timeline, dialogs, contact form.
   You shouldn't need to edit this file to add content.
   ===================================================================== */
(function () {
  "use strict";

  var DATA = window.PORTFOLIO;
  if (!DATA) { console.error("js/data.js did not load, so there is no content to show."); return; }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var root = document.documentElement;

  /* ---------- helpers ---------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function esc(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function pad(n) { return n < 10 ? "0" + n : String(n); }
  function isPdf(p) { return /\.pdf(\?|#|$)/i.test(p || ""); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  function linkButton(label, url, cls) {
    cls = "btn btn--small " + (cls || "btn--ghost");
    if (!url) {
      return '<span class="' + cls + '" aria-disabled="true" title="' + esc(label) + ' link not added yet">' + esc(label) +
        '<span class="visually-hidden"> (not available yet)</span></span>';
    }
    return '<a class="' + cls + '" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) +
      '<span class="visually-hidden"> (opens in a new tab)</span></a>';
  }
  // Outlined lettering. The font builds some letters from overlapping pieces, so a plain CSS
  // stroke shows lines inside them. Here the letter shapes hide everything but the outer edge.
  var outlineCount = 0;
  function outlined(text) {
    var id = "outline-" + (++outlineCount), box = 'x="-.3em" y="-1.3em" width="' + (text.length * 1.2 + .6) + 'em" height="1.9em"';
    return '<span class="outlined"><svg class="outlined__art" width="1" height="1" aria-hidden="true" focusable="false">' +
      '<mask id="' + id + '" maskUnits="userSpaceOnUse" ' + box + '><text x="0" y="1">' + esc(text) + "</text></mask>" +
      "<rect " + box + ' mask="url(#' + id + ')"/></svg><span class="outlined__text">' + esc(text) + "</span></span>";
  }
  function tagList(items, label) {
    return '<ul class="tags" aria-label="' + esc(label || "Tech stack") + '">' +
      (items || []).map(function (t) { return '<li class="tag">' + esc(t) + "</li>"; }).join("") + "</ul>";
  }

  var ICONS = {
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="9.5" r="2.6" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    cap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9.5 12 5l10 4.5-10 4.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M6 11.3V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.7M22 9.5V15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    resume: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M14 3v5h5M9 13h6M9 17h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    email: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/></g><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>'
  };

  /* ---------- hero ---------- */
  function renderHero() {
    var p = DATA.profile;
    var roles = p.roles && p.roles.length ? p.roles : [p.title];
    // Split the name so the surname gets the gradient: "Mike John" / "Ygaña Migore"
    var parts = p.name.split(" ");
    var first = parts.slice(0, Math.max(1, parts.length - 2)).join(" ");
    var last = parts.slice(Math.max(1, parts.length - 2)).join(" ");

    $("[data-hero-text]").innerHTML =
      '<p class="hero__hello" data-step style="--d:1">Hello, I\'m</p>' +
      '<h1 id="hero-name" class="hero__name" data-step style="--d:2"><span class="hero__name-solid">' + esc(parts[0]) + '</span> <span class="hero__name-outline">' + outlined(parts.slice(1, Math.max(2, parts.length - 2)).join(" ")) + '</span><span class="visually-hidden"> ' + esc(last) + "</span></h1>" +
      '<p class="hero__role" data-step style="--d:3"><span class="visually-hidden">' + esc(p.title) + ". " + esc(roles.join(", ")) + ", based in " + esc(p.location || "") + ".</span>" +
        '<span aria-hidden="true"><strong data-typed>' + esc(roles[0]) + '</strong><span class="hero__caret"></span>' +
        "</span></p>" +
      '<p class="hero__meta" data-step style="--d:3"><span>' + ICONS.pin + esc(p.location || "") + "</span>" +
        (p.badgeLine ? "<span>" + ICONS.cap + esc(p.badgeLine) + "</span>" : "") + "</p>" +
      '<p class="hero__intro" data-step style="--d:4">' + esc(p.intro) + "</p>" +
      '<div class="hero__actions" data-step style="--d:5">' +
        '<a class="btn btn--primary" href="#projects">View projects<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>' +
        '<a class="btn btn--ghost" href="#contact">Contact me<span aria-hidden="true"> \u2192</span></a>' +
      "</div>" +
      '<ul class="hero__icons" data-step style="--d:6" aria-label="Quick links">' +
        DATA.contact.socials.filter(function (s) { return s.url; }).map(function (s) {
          var ext = !/^mailto:/i.test(s.url);
          return '<li><a href="' + esc(s.url) + '" aria-label="' + esc(s.label) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + (ICONS[s.icon] || "") + "</a></li>";
        }).join("") +
        '<li><a href="' + esc(p.resume) + '" target="_blank" rel="noopener" aria-label="Resume (PDF)">' + ICONS.resume + "</a></li>" +
      "</ul>";

    renderOrb(p);
    renderLanyard(p);
    typeRoles(roles, (p.roleHold || 15) * 1000);
    function ready() { root.classList.add("is-ready"); }
    runLoader(function () {
      setTimeout(function () { lanyardStart(); }, 250);
      requestAnimationFrame(function () { requestAnimationFrame(ready); });
      setTimeout(ready, 120); // in case animation frames are paused (background tab)
    });
  }

  function renderOrb(p) {
    var orbit = Array.isArray(p.orbit) ? p.orbit : [];
    function ring(items, cls, radius, offset) {
      var n = items.length || 1;
      return '<div class="orb__ring ' + cls + '">' + items.map(function (t, i) {
        var a = offset + (360 / n) * i;
        return '<div class="orb__chip" style="--a:' + a.toFixed(1) + "deg;--r:" + radius + '"><span>' + esc(t) + "</span></div>";
      }).join("") + "</div>";
    }
    var el = $("[data-orb]");
    if (!el) return;
    el.setAttribute("aria-hidden", "true");
    el.innerHTML =
      '<div class="orb__stage">' +
        '<div class="orb__glow"></div>' +
        ring(orbit, "orb__ring--outer", "0px", 0) +
        ring([], "orb__ring--inner", "0px", 0) +
        '<span class="orb__corner orb__corner--tl"></span><span class="orb__corner orb__corner--br"></span>' +
        '<div class="orb__core"><img src="' + esc(p.photo) + '" alt="" width="500" height="500" fetchpriority="high"></div>' +
      "</div>";
    // Chip distance = half of each ring's own size, measured after layout
    function placeChips() {
      $all(".orb__ring", el).forEach(function (r) {
        $all(".orb__chip", r).forEach(function (c) { c.style.setProperty("--r", (r.offsetWidth / 2) + "px"); });
      });
    }
    placeChips();
    window.addEventListener("resize", placeChips);

    if (!finePointer || reduceMotion) return;
    var stage = $(".orb__stage", el);
    window.addEventListener("pointermove", function (e) {
      var x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
      stage.style.setProperty("--ry", (x * 16).toFixed(2) + "deg");
      stage.style.setProperty("--rx", (-y * 16).toFixed(2) + "deg");
    });
  }

  /* ---------- hero lanyard: an ID card hanging from a strap ----------
     The strap is a chain of points (Verlet physics) pulled down by gravity.
     The card hangs from the last point, turns with the strap, and tilts in
     3D with its sideways speed. Grab it, drag, and let go to swing it. */
  var lanyardStart = function () {};
  function renderLanyard(p) {
    var host = $("[data-lanyard]");
    if (!host) return;
    var parts = p.name.split(" ");
    var first = parts.slice(0, Math.max(1, parts.length - 2)).join(" ");
    var last = parts.slice(Math.max(1, parts.length - 2)).join(" ");
    var edu = (DATA.about.education || [])[0] || {};
    var school = String(edu.school || "").split(",")[0];

    var cardRole = p.cardRole || (p.roles || [p.title])[0] || "";
    var role = String(cardRole).toUpperCase().split(" ");
    var roleA = role.slice(0, Math.max(1, role.length - 1)).join(" "), roleB = role.length > 1 ? role[role.length - 1] : "";
    var tools = (p.cardStack || p.orbit || []).slice(0, 5);
    var bar = '<div class="idcard__bar"><span>&lt;/&gt;</span><span class="idcard__ticks">///</span></div>';
    var code = "const me = {\n  name: \"" + first + "\",\n  role: \"" + cardRole + "\",\n  stack: [" +
      tools.slice(0, 3).map(function (t) { return '"' + t + '"'; }).join(",\n          ") + "],\n};";
    var year = new Date().getFullYear();
    var classYear = ((p.badgeId || "").match(/\d{4}/) || [String(year)])[0];
    var spark = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10C5.2 9.4 9.4 5.2 10 0z" fill="currentColor"/></svg>';
    var nameParts = String(first).toUpperCase().split(" ");
    function logo(mod) {
      return '<div class="idcard__logo-name' + (mod ? " idcard__logo-name--" + mod : "") + '">' +
        '<svg class="idcard__orbit" viewBox="0 0 200 80" aria-hidden="true"><ellipse cx="100" cy="40" rx="96" ry="26"/></svg>' +
        '<i class="idcard__spark idcard__spark--a">' + spark + '</i><i class="idcard__spark idcard__spark--b">' + spark + "</i>" +
        nameParts.map(function (w) { return "<b>" + esc(w) + "</b>"; }).join("") + "</div>";
    }
    var arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    host.innerHTML =
      '<canvas class="lanyard__strap"></canvas>' +
      '<div class="idcard" data-idcard><div class="idcard__inner">' +
        '<div class="idcard__face idcard__front">' +
          '<span class="idcard__slot"></span><span class="idcard__frame"></span>' + bar +
          logo("") +
          '<span class="idcard__vdots"></span>' +
          '<pre class="idcard__code"><span class="idcard__dots"></span>' + esc(code) + "</pre>" +
          '<ul class="idcard__tools">' + tools.map(function (t) {
            // Official logos (Simple Icons, CC0) in assets/icons; text badge if a tool has none
            var logo = { "HTML": "html", "CSS": "css", "JavaScript": "javascript", "Flutter": "flutter", "Python": "python", "TensorFlow Lite": "tensorflow", "TensorFlow": "tensorflow", "OpenCV": "opencv", "Firestore": "firebase", "Firebase": "firebase" }[t];
            return '<li title="' + esc(t) + '">' + (logo ? '<i class="idcard__logo" style="-webkit-mask-image:url(assets/icons/' + logo + '.svg);mask-image:url(assets/icons/' + logo + '.svg)"></i>' : esc(t.slice(0, 2))) + "</li>";
          }).join("") + "</ul>" +
          '<p class="idcard__role"><span>' + esc(roleA) + "</span><span>" + outlined(roleB) + "</span></p>" +
          '<span class="idcard__mini idcard__mini--a">///</span><span class="idcard__mini idcard__mini--b">///</span>' +
          '<img class="idcard__photo" src="assets/id-photo.png" alt="" width="720" height="720" draggable="false">' +
          '<p class="idcard__pill"><span>Portfolio</span><span>' + esc(p.badgeId || "") + arrow + "</span></p>" +
          '<span class="idcard__sheen"></span>' +
        "</div>" +
        '<div class="idcard__face idcard__back">' +
          '<span class="idcard__slot"></span><span class="idcard__frame"></span>' + bar +
          '<i class="idcard__crest">' + spark + "</i>" +
          logo("center") +
          '<p class="idcard__role idcard__role--center"><span>' + esc(roleA) + "</span><span>" + outlined(roleB) + "</span></p>" +
          '<span class="idcard__ticks idcard__ticks--rule">///</span>' +
          '<p class="idcard__pill idcard__pill--big"><span>BSIT, Class of ' + esc(classYear) + "</span><span>" + esc(p.location || "") + "</span></p>" +
          '<p class="idcard__year">Portfolio / ' + year + "</p>" +
          '<span class="idcard__ticks idcard__ticks--foot">///</span>' +
          '<span class="idcard__sheen"></span>' +
        "</div>" +
      "</div></div>";

    var canvas = $("canvas", host), ctx = canvas.getContext("2d"), card = $("[data-idcard]", host);
    var N = 16, pts = [], seg = 10, segRest = 10, STRETCH = 1.5, W = 0, H = 0, ax = 0, ay = -24, dpr = 1, PX = 0, PT = 40, PB = 0;
    var dragging = false, target = { x: 0, y: 0 }, grab = { x: 0, y: 0 };
    var rot = 0, rotY = 0, flip = 0, flipTarget = 0, lastFlip = performance.now(), down = null, t0 = performance.now(), running = false, visible = true, started = false;
    var colors = {};
    var TEXT = (p.shortName || p.name).toUpperCase() + "    ///    BSIT " + ((p.badgeId || "").match(/\d{4}/) || [""])[0] + "    ///    ";

    function readColors() {
      var cs = getComputedStyle(root);
      colors.accent = cs.getPropertyValue("--accent").trim() || "#F87171";
      colors.band = "#101012";
    }
    readColors();
    new MutationObserver(readColors).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    function layout() {
      W = host.clientWidth; H = host.clientHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      ax = W / 2;
      var total = clamp(H - card.offsetHeight - 130, 170, H * 0.4); // strap length at rest (bigger number = card hangs higher)
      segRest = seg = total / N;
      // the strap canvas reaches well past the card area, so the strap is never cut off mid-swing
      PX = Math.round(total * 1.15 + 40); PB = Math.round(total * 0.2 + 40);
      var cw = W + PX * 2, ch = H + PT + PB;
      canvas.style.cssText = "inset:auto;left:" + -PX + "px;top:" + -PT + "px;width:" + cw + "px;height:" + ch + "px";
      canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    }
    function place(angle) { // lay the strap out in a straight line at an angle from straight down
      pts = [];
      for (var i = 0; i <= N; i++) {
        var x = ax + Math.sin(angle) * seg * i, y = ay + Math.cos(angle) * seg * i;
        pts.push({ x: x, y: y, px: x, py: y });
      }
    }

    function step() {
      var g = 0.55, damp = 0.985;
      // the strap stretches up to STRETCH times its rest length while dragged, then springs back
      var want = segRest;
      if (dragging) { var tx0 = target.x - ax, ty0 = target.y - ay; want = clamp(Math.sqrt(tx0 * tx0 + ty0 * ty0) / N, segRest, segRest * STRETCH); }
      seg += (want - seg) * (dragging ? 0.3 : 0.12);
      for (var i = 1; i <= N; i++) {
        var q = pts[i];
        if (i === N && dragging) { q.px = q.x; q.py = q.y; q.x = target.x; q.y = target.y; continue; }
        var vx = (q.x - q.px) * damp, vy = (q.y - q.py) * damp;
        q.px = q.x; q.py = q.y;
        q.x += vx; q.y += vy + g;
      }
      for (var k = 0; k < 24; k++) {
        pts[0].x = ax; pts[0].y = ay;
        for (var j = 0; j < N; j++) {
          var a = pts[j], b = pts[j + 1];
          var dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 0.001;
          var diff = (d - seg) / d;
          var wa = j === 0 ? 0 : 1, wb = j + 1 === N ? (dragging ? 0 : 0.35) : 1, s = wa + wb;
          if (!s) continue;
          a.x += dx * diff * wa / s; a.y += dy * diff * wa / s;
          b.x -= dx * diff * wb / s; b.y -= dy * diff * wb / s;
        }
      }
    }

    function draw(now) {
      var end = pts[N], prev = pts[N - 1];
      // card follows the strap's last link, and tilts in 3D with its sideways speed
      var ang = Math.atan2(end.x - prev.x, end.y - prev.y);
      rot += (-ang * 57.3 - rot) * 0.35;
      var vx = end.x - end.px;
      var idle = reduceMotion ? 0 : Math.sin((now - t0) / 1400) * 7;
      rotY += (clamp(vx * 5, -60, 60) + idle - rotY) * 0.12;
      if (!reduceMotion && !dragging && now - lastFlip > 6500) { flipTarget += 180; lastFlip = now; }
      flip += (flipTarget - flip) * 0.075;
      card.style.transform = "translate(" + end.x.toFixed(1) + "px," + end.y.toFixed(1) + "px) translate(-50%, 20px) rotate(" + rot.toFixed(2) + "deg) rotateY(" + (rotY + flip).toFixed(2) + "deg)";
      card.style.setProperty("--sheen", rotY.toFixed(1));

      ctx.setTransform(dpr, 0, 0, dpr, PX * dpr, PT * dpr);
      ctx.clearRect(-PX, -PT, W + PX * 2, H + PT + PB);
      // the band: a smooth curve through the chain, drawn in two widths for depth
      function path() {
        ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
        for (var i = 1; i < N; i++) {
          var mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
        }
        ctx.lineTo(end.x, end.y);
      }
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      path(); ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 41; ctx.stroke();
      path(); ctx.strokeStyle = "#27272A"; ctx.lineWidth = 37; ctx.stroke();
      path(); ctx.strokeStyle = colors.band; ctx.lineWidth = 33; ctx.stroke();

      // printed text running along the strap
      ctx.font = "800 12px Sora, sans-serif"; ctx.fillStyle = "#FAFAFA"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      var dist = 0, next = 18, ci = 0;
      for (var s = 0; s < N - 1; s++) {
        var a = pts[s], b = pts[s + 1], dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy);
        while (next <= dist + len) {
          var f = (next - dist) / len, ch = TEXT[ci % TEXT.length];
          ctx.save(); ctx.translate(a.x + dx * f, a.y + dy * f); ctx.rotate(Math.atan2(dy, dx));
          ctx.fillText(ch, 0, 0); ctx.restore();
          next += ch === " " ? 5 : 10.4; ci++;
        }
        dist += len;
      }

      // grey metal clamp on the strap's end, and a ring down to the card
      ctx.save(); ctx.translate(end.x, end.y); ctx.rotate(rot / 57.3);
      var hg = ctx.createLinearGradient(-9, 0, 9, 0);
      hg.addColorStop(0, "#71717A"); hg.addColorStop(.45, "#E4E4E7"); hg.addColorStop(1, "#71717A");
      ctx.strokeStyle = hg; ctx.lineWidth = 4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.ellipse(0, 28, 8, 13, 0, Math.PI * 0.2, Math.PI * 1.8); ctx.stroke();
      var grd = ctx.createLinearGradient(0, -8, 0, 16);
      grd.addColorStop(0, "#D4D4D8"); grd.addColorStop(.55, "#A1A1AA"); grd.addColorStop(1, "#52525B");
      ctx.fillStyle = grd; ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-23, -8, 46, 23, 4); else ctx.rect(-23, -8, 46, 23);
      ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(-20, -6, 40, 2);
      ctx.restore();
    }

    function loop(now) {
      if (!running) return;
      step(); draw(now);
      requestAnimationFrame(loop);
    }
    function play() { if (!running && visible && started && !reduceMotion) { running = true; requestAnimationFrame(loop); } }

    function local(e) { var r = host.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    card.addEventListener("pointerdown", function (e) {
      if (reduceMotion) { flipNow(); return; }
      down = { x: e.clientX, y: e.clientY, t: performance.now() };
      var m = local(e), end = pts[N];
      grab = { x: m.x - end.x, y: m.y - end.y };
      target = { x: end.x, y: end.y };
      dragging = true; card.classList.add("is-grabbed");
      try { card.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    });
    card.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var m = local(e), tx = m.x - grab.x, ty = m.y - grab.y;
      // keep the card on its strap: it cannot be pulled farther than the strap is long
      var dx = tx - ax, dy = ty - ay, d = Math.sqrt(dx * dx + dy * dy), max = segRest * N * STRETCH;
      if (d > max) { tx = ax + dx * max / d; ty = ay + dy * max / d; }
      target = { x: tx, y: ty };
    });
    function release() { dragging = false; card.classList.remove("is-grabbed"); }
    function flipNow() {
      flipTarget += 180; lastFlip = performance.now();
      if (reduceMotion || !running) { flip = flipTarget; draw(performance.now()); }
    }
    card.addEventListener("pointerup", function (e) {
      if (down && Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y) < 6 && performance.now() - down.t < 400) flipNow();
      down = null; release();
    });
    card.addEventListener("click", function (e) { if (reduceMotion && e.detail === 0) flipNow(); });
    card.addEventListener("pointercancel", release);

    layout();
    place(reduceMotion ? 0 : 1.1); // starts held out to the side, then drops and swings
    if (reduceMotion) { for (var i = 0; i < 400; i++) step(); }
    draw(performance.now());

    var lastW = W, lastH = H;
    var lanyardRO = new ResizeObserver(function () {
      layout();
      if (Math.abs(W - lastW) > 40 || Math.abs(H - lastH) > 80) { place(0); for (var i = 0; i < 120; i++) step(); }
      lastW = W; lastH = H;
      draw(performance.now());
    });
    lanyardRO.observe(host);
    if ("IntersectionObserver" in window) {
      var lanyardIO = new IntersectionObserver(function (en) {
        visible = en[en.length - 1].isIntersecting;
        if (visible) play(); else running = false;
      });
      lanyardIO.observe(host);
    }
    // backup in case an observer update was missed: restart when the card is on screen
    function inView() { var r = host.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; }
    window.addEventListener("scroll", function () { if (!running && started && inView()) { visible = true; play(); } }, { passive: true });
    lanyardStart = function () { started = true; if (inView()) visible = true; play(); };
  }

  /* ---------- loading screen: about 3 seconds in all (1.8 loading, 0.3 pause, 0.9 curtain) ---------- */
  function runLoader(done) {
    var el = $("[data-loader]");
    if (!el || !root.classList.contains("is-loading")) { if (el) el.remove(); done(); return; }
    var word = $("[data-loader-word]", el), bar = $("[data-loader-bar]", el), pct = $("[data-loader-pct]", el), yr = $("[data-loader-year]", el);
    if (yr) yr.textContent = new Date().getFullYear();
    var i = 0;
    function letters(t) { return t.split("").map(function (ch) { return '<span style="--i:' + (i++) + '">' + esc(ch) + "</span>"; }).join(""); }
    word.innerHTML = letters("Port") + "<em>" + letters("folio") + "</em>";
    // stagger the floating tiles and code glyphs so they arrive one by one
    $all(".loader__tile", el).forEach(function (t, k) { t.style.setProperty("--k", k); });
    $all(".loader__glyph", el).forEach(function (g, k) { g.style.setProperty("--k", k); });
    var start = null, DURATION = 1800, finished = false;
    function finish() {
      if (finished) return; finished = true;
      try { sessionStorage.setItem("intro-seen", "1"); } catch (e) {}
      el.classList.add("is-done");
      // let the curtain start lifting before the page underneath begins its own entrance
      setTimeout(function () { root.classList.remove("is-loading"); done(); }, 250);
      setTimeout(function () { el.remove(); }, 1100);
    }
    function tick(t) {
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / DURATION), eased = 1 - Math.pow(1 - p, 3);
      bar.style.setProperty("--p", (eased * 100).toFixed(1));
      pct.textContent = ("00" + Math.round(eased * 100)).slice(-3);
      if (p < 1) requestAnimationFrame(tick); else { el.classList.add("is-full"); setTimeout(finish, 300); }
    }
    requestAnimationFrame(tick);
    setTimeout(finish, DURATION + 1200); // in case animation frames are paused
    el.addEventListener("click", finish); // a click skips it
  }

  /* ---------- circuit lines: a glowing wire joins each card to the next ---------- */
  function circuit(host) {
    if (!host) return;
    host.classList.add("circuit-host");
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "circuit"); svg.setAttribute("aria-hidden", "true");
    host.insertBefore(svg, host.firstChild);
    function draw() {
      var cards = Array.prototype.filter.call(host.children, function (c) { return c !== svg; });
      var box = host.getBoundingClientRect(), d = "";
      for (var k = 0; k + 1 < cards.length; k++) {
        var a = cards[k].getBoundingClientRect(), b = cards[k + 1].getBoundingClientRect();
        var ax = a.left + a.width / 2 - box.left, ay = a.top + a.height / 2 - box.top;
        var bx = b.left + b.width / 2 - box.left, by = b.top + b.height / 2 - box.top;
        if (Math.abs(ay - by) < 4) d += "M" + ax + " " + ay + "H" + bx;
        else { var my = ((a.bottom - box.top) + (b.top - box.top)) / 2; d += "M" + ax + " " + ay + "V" + my + "H" + bx + "V" + by; }
      }
      svg.innerHTML = '<path class="c-base" d="' + d + '"/><path class="c-flow" d="' + d + '"/>';
    }
    draw();
    var ro = new ResizeObserver(draw); ro.observe(host);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  }

  function setupToTop() {
    var b = $("[data-to-top]");
    if (!b) return;
    function on() { b.classList.toggle("is-shown", window.scrollY > window.innerHeight * 0.8); }
    window.addEventListener("scroll", on, { passive: true }); on();
  }

  function typeRoles(roles, hold) {
    var el = $("[data-typed]");
    if (!el || roles.length < 2 || reduceMotion) return;
    var i = 0, chars = roles[0].length, deleting = true;
    setTimeout(function step() {
      var word = roles[i];
      if (deleting) {
        chars--;
        el.textContent = word.slice(0, chars);
        if (chars <= 0) { deleting = false; i = (i + 1) % roles.length; }
        setTimeout(step, 45);
      } else {
        word = roles[i];
        chars++;
        el.textContent = word.slice(0, chars);
        if (chars >= word.length) { deleting = true; setTimeout(step, hold); }
        else setTimeout(step, 85);
      }
    }, hold);
  }

  /* ---------- ambient glow follows the pointer ---------- */
  function ambient() {
    if (!finePointer || reduceMotion) return;
    var a = $(".ambient__a"), b = $(".ambient__b");
    window.addEventListener("pointermove", function (e) {
      var x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
      a.style.setProperty("--gx", (x * -120).toFixed(0) + "px"); a.style.setProperty("--gy", (y * -80).toFixed(0) + "px");
      b.style.setProperty("--gx", (x * 140).toFixed(0) + "px"); b.style.setProperty("--gy", (y * 90).toFixed(0) + "px");
    });
  }

  /* ---------- spotlight: card borders light up near the pointer ---------- */
  function spotlight() {
    if (!finePointer) return;
    $all(".spotlight").forEach(function (grid) {
      grid.addEventListener("pointermove", function (e) {
        $all(".spot", grid).forEach(function (card) {
          var r = card.getBoundingClientRect();
          card.style.setProperty("--mx", (e.clientX - r.left).toFixed(0) + "px");
          card.style.setProperty("--my", (e.clientY - r.top).toFixed(0) + "px");
        });
      });
      grid.addEventListener("pointerleave", function () {
        $all(".spot", grid).forEach(function (card) { card.style.setProperty("--my", "-400px"); });
      });
    });
  }

  /* ---------- about ---------- */
  function renderAbout() {
    var p = DATA.profile, a = DATA.about;

    var tag = $("[data-about-tagline]");
    if (tag) tag.textContent = a.tagline || "";
    var check = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    $("[data-about-bio]").innerHTML = a.bio.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") +
      (a.points && a.points.length ? '<ul class="about__points">' + a.points.map(function (t) { return "<li>" + check + esc(t) + "</li>"; }).join("") + "</ul>" : "");

    // Round photo with glowing rings, a status badge and a code tag
    var ph = $("[data-about-photo]");
    if (ph) ph.innerHTML =
      '<span class="about__orbit about__orbit--a"></span><span class="about__orbit about__orbit--b"></span><span class="about__orbit about__orbit--c"></span>' +
      '<span class="about__bracket"></span>' +
      '<div class="about__photo"><img src="assets/about-photo.jpg" alt="" width="600" height="600" loading="lazy"></div>' +
      '<span class="about__badge"><i></i>BSIT, Class of 2027</span>' +
      '<span class="about__code"><b>&lt;/&gt;</b> plan / build / improve</span>' +
      '<span class="about__coord">+ 15\u00B0 09\u2032 N</span>';

    $("[data-stats]").innerHTML = (p.stats || []).map(function (s) {
      var value = s.value === "auto:certificates" ? String(DATA.certificates.length) : s.value;
      return '<div class="stat"><p class="stat__value grad">' + esc(value) + '</p><p class="stat__label">' + esc(s.label) + "</p>" +
        (s.note ? '<p class="stat__note">' + esc(s.note) + "</p>" : "") + "</div>";
    }).join("");

    $("[data-timeline]").innerHTML = a.education.map(function (e, i) {
      // The period shows on the left on wide screens and inside the card on phones.
      return '<li class="timeline__item">' +
        '<p class="timeline__year" aria-hidden="true">' + esc(e.period) + "</p>" +
        '<div class="timeline__card">' +
          '<p class="timeline__head"><span class="timeline__year">' + esc(e.period) + "</span></p>" +
          '<h4 class="timeline__school">' + esc(e.school) + ' <span class="visually-hidden">, ' + esc(e.period) + "</span></h4>" +
          '<p class="timeline__title">' + esc(e.title) + "</p>" +
          (e.details && e.details.length ? '<ul class="timeline__list">' + e.details.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + "</ul>" : "") +
        "</div></li>";
    }).join("");
    eduArrows($("[data-timeline]"));
    $all(".timeline__card .timeline__year").forEach(function (y) { y.setAttribute("aria-hidden", "true"); });

    $("[data-honors]").innerHTML = a.honors.map(function (h) {
      return "<li><strong>" + esc(h.title) + "</strong><span>" + esc(h.detail) + "</span></li>";
    }).join("");
  }

  // On wide screens the education cards zig-zag; a curved arrow leads from each card to the next.
  function eduArrows(tl) {
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "timeline__arrows"); svg.setAttribute("aria-hidden", "true");
    tl.appendChild(svg);
    function drawArrows() {
      var cards = $all(".timeline__card", tl), box = tl.getBoundingClientRect();
      svg.setAttribute("viewBox", "0 0 " + box.width + " " + box.height);
      if (window.innerWidth < 900) { svg.innerHTML = ""; return; }
      var out = '<defs><marker id="edu-head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1 9 5 1 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>';
      for (var i = 0; i < cards.length - 1; i++) {
        var a = cards[i].getBoundingClientRect(), b = cards[i + 1].getBoundingClientRect();
        var right = a.left + a.width / 2 < b.left + b.width / 2; // next card sits to the right
        var sx = (right ? a.right : a.left) - box.left, sy = a.top - box.top + a.height * 0.72;
        var ex = (right ? b.left - 14 : b.right + 14) - box.left, ey = b.top - box.top + 34;
        var bend = (right ? 1 : -1) * Math.max(60, Math.abs(ex - sx) * 0.55);
        out += '<path d="M' + sx.toFixed(1) + " " + sy.toFixed(1) + " C" + (sx + bend).toFixed(1) + " " + sy.toFixed(1) + " " + (ex - bend).toFixed(1) + " " + ey.toFixed(1) + " " + ex.toFixed(1) + " " + ey.toFixed(1) + '" marker-end="url(#edu-head)"/>';
      }
      svg.innerHTML = out;
    }
    if ("ResizeObserver" in window) new ResizeObserver(drawArrows).observe(tl);
    window.addEventListener("resize", drawArrows);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawArrows);
    drawArrows();
  }

  // The violet line fills as the timeline scrolls past the middle of the screen.
  function timelineProgress() {
    var tl = $("[data-timeline]");
    var items = $all(".timeline__item", tl);
    var ticking = false;
    function update() {
      ticking = false;
      var r = tl.getBoundingClientRect(), mid = window.innerHeight * 0.6;
      var p = reduceMotion ? 1 : clamp((mid - r.top) / r.height, 0, 1);
      tl.style.setProperty("--p", p.toFixed(3));
      items.forEach(function (it) { it.classList.toggle("is-lit", reduceMotion || it.getBoundingClientRect().top + 40 < mid); });
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- skills: logo strip, filter pills, one card per tool ---------- */
  function initials(name) {
    var w = name.replace(/[^A-Za-z0-9#+ ]/g, " ").trim().split(/\s+/);
    return name.length <= 3 ? name : w.length > 1 ? (w[0][0] + w[1][0]) : name.slice(0, 2);
  }
  function usedIn(name) {
    return DATA.projects.filter(function (p) { return !p.placeholder && (p.tech || []).indexOf(name) !== -1; })
      .map(function (p) { return p.short || p.title.split(/[:(]/)[0].trim(); });
  }
  function skillCard(name, group) {
    var info = (DATA.skillInfo || {})[name] || {}, used = usedIn(name);
    var icon = info.icon
      ? '<span class="tool__icon"><i style="-webkit-mask-image:url(' + esc(info.icon) + ');mask-image:url(' + esc(info.icon) + ')"></i></span>'
      : '<span class="tool__icon tool__icon--text">' + esc(initials(name)) + "</span>";
    return '<li class="spot tool" data-group="' + esc(group) + '">' +
      '<div class="tool__top">' + icon + '<span class="tool__group">' + esc(group) + "</span></div>" +
      '<h4 class="tool__name">' + esc(name) + "</h4>" +
      (info.note ? '<p class="tool__note">' + esc(info.note) + "</p>" : "") +
      '<p class="tool__foot"><span>' + (used.length ? esc(used.join(" · ")) : "Coursework") + "</span>" +
        (used.length ? "<b>" + used.length + (used.length === 1 ? " project" : " projects") + "</b>" : "") + "</p>" +
    "</li>";
  }
  function renderSkills() {
    var host = $("[data-skills]");
    var groups = DATA.skills.filter(function (g) { return !/soft/i.test(g.group); });
    var soft = DATA.skills.filter(function (g) { return /soft/i.test(g.group); });
    var logos = [];
    groups.forEach(function (g) { g.items.forEach(function (n) { var i = (DATA.skillInfo || {})[n]; if (i && i.icon) logos.push({ n: n, icon: i.icon }); }); });
    var strip = logos.map(function (l) { return '<li title="' + esc(l.n) + '"><i style="-webkit-mask-image:url(' + esc(l.icon) + ');mask-image:url(' + esc(l.icon) + ')"></i><span>' + esc(l.n) + "</span></li>"; }).join("");
    var total = groups.reduce(function (a, g) { return a + g.items.length; }, 0);
    var opts = [{ value: "All", label: "All tools", count: total }].concat(groups.map(function (g) { return { value: g.group, label: g.group, count: g.items.length }; }));
    host.innerHTML =
      '<div class="logo-strip" aria-hidden="true"><ul>' + strip + strip + "</ul></div>" +
      '<div class="filters reveal" role="group" aria-label="Filter skills by area" data-skill-filters></div>' +
      '<ul class="tools spotlight">' + groups.map(function (g) { return g.items.map(function (n) { return skillCard(n, g.group); }).join(""); }).join("") + "</ul>" +
      soft.map(function (g) { return '<div class="soft"><h4>' + esc(g.group) + '</h4><ul class="chips">' + g.items.map(function (x) { return '<li class="chip">' + esc(x) + "</li>"; }).join("") + "</ul></div>"; }).join("");
    renderFilters($("[data-skill-filters]"), opts, "All", function (v) {
      $all(".tool", host).forEach(function (c) { c.hidden = v !== "All" && c.getAttribute("data-group") !== v; });
    });

    var list = $("[data-expertise]");
    if (!(DATA.expertise || []).length) { list.hidden = true; list.previousElementSibling.hidden = true; return; }
    list.innerHTML = DATA.expertise.map(function (x) {
      return '<li class="spot"><h4>' + esc(x.title) + "</h4><p>" + esc(x.detail) + "</p>" + tagList(x.tags, "Tools") + "</li>";
    }).join("");
  }

  /* ---------- filter buttons (projects, certificates) ---------- */
  function renderFilters(container, options, active, onChange) {
    container.innerHTML = options.map(function (o) {
      return '<button type="button" class="filter" data-value="' + esc(o.value) + '" aria-pressed="' + (o.value === active) + '">' + esc(o.label) +
        '<span class="count" aria-hidden="true">' + o.count + '</span><span class="visually-hidden">, ' + o.count + (o.count === 1 ? " item" : " items") + "</span></button>";
    }).join("");
    container.addEventListener("click", function (e) {
      var btn = e.target.closest(".filter");
      if (!btn) return;
      $all(".filter", container).forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      onChange(btn.getAttribute("data-value"));
    });
  }

  /* ---------- sideways rows with arrow buttons ---------- */
  var DETAILS_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  /* 3D coverflow: the middle card faces you, the rest angle away on each side; it loops */
  function setupRails() {
    var smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    $all("[data-rail]").forEach(function (wrap) {
      var rail = $(".rail", wrap), cur = 0, startX = null;
      var noun = rail.hasAttribute("data-certs") ? "Certificate" : "Project";
      var dots = document.createElement("div"); dots.className = "cf-dots"; wrap.appendChild(dots);
      var live = document.createElement("p"); live.className = "visually-hidden"; live.setAttribute("aria-live", "polite"); wrap.appendChild(live);
      if (!smooth) wrap.classList.add("cf-still");
      function cards() { return $all(".pcard", rail); }
      function layout(announce) {
        var cs = cards(), n = cs.length, tall = 0;
        if (!n) return;
        var narrow = window.innerWidth < 700;
        cs.forEach(function (c, k) {
          var d = k - cur;
          if (d > n / 2) d -= n; else if (d < -n / 2) d += n;
          var ad = Math.abs(d), sgn = d < 0 ? -1 : 1;
          var x = ad === 0 ? 0 : sgn * ((narrow ? 72 : 58) + (ad - 1) * (narrow ? 30 : 34));
          c.style.transform = "translateX(calc(-50% + " + x + "%)) translateZ(" + (-ad * (narrow ? 220 : 190)) + "px) rotateY(" + (ad ? -sgn * (narrow ? 38 : 44) : 0) + "deg)";
          c.style.zIndex = String(50 - ad);
          c.style.opacity = ad > 2 ? "0" : "1";
          c.style.setProperty("--dim", ad === 0 ? "0" : String(.28 + (ad - 1) * .2));
          c.classList.toggle("is-active", ad === 0);
          c.classList.toggle("is-off", ad > 2);
          c.setAttribute("aria-hidden", String(ad !== 0));
          $all("a, button", c).forEach(function (el) { if (!el.classList.contains("cert__thumb")) el.tabIndex = ad === 0 ? 0 : -1; });
          tall = Math.max(tall, c.offsetHeight);
        });
        rail.style.height = tall + "px";
        var media = $(".card__media", cs[cur]);
        if (media) wrap.style.setProperty("--nav-top", (rail.offsetTop + media.offsetTop + media.offsetHeight / 2) + "px");
        dots.innerHTML = cs.map(function (c, k) {
          return '<button type="button" class="cf-dot" data-go="' + k + '" aria-label="Show ' + noun.toLowerCase() + " " + (k + 1) + " of " + n + '"' + (k === cur ? ' aria-current="true"' : "") + "></button>";
        }).join("");
        if (announce) { var t = $(".card__title", cs[cur]); live.textContent = noun + " " + (cur + 1) + " of " + n + (t ? ": " + t.textContent : ""); }
      }
      function go(k) { var n = cards().length; if (!n) return; cur = ((k % n) + n) % n; layout(true); }
      wrap.cf = { layout: function () { layout(false); }, reset: function () { cur = 0; layout(false); } };
      $("[data-rail-prev]", wrap).addEventListener("click", function () { go(cur - 1); });
      $("[data-rail-next]", wrap).addEventListener("click", function () { go(cur + 1); });
      dots.addEventListener("click", function (e) { var d = e.target.closest("[data-go]"); if (d) go(Number(d.getAttribute("data-go"))); });
      // a side card brings itself to the middle instead of opening
      rail.addEventListener("click", function (e) {
        var c = e.target.closest(".pcard");
        if (c && !c.classList.contains("is-active")) { e.preventDefault(); e.stopPropagation(); go(cards().indexOf(c)); }
      }, true);
      rail.addEventListener("keydown", function (e) {
        if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
        else if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
      });
      rail.addEventListener("pointerdown", function (e) { startX = e.clientX; });
      rail.addEventListener("pointerup", function (e) {
        if (startX === null) return;
        var dx = e.clientX - startX; startX = null;
        if (Math.abs(dx) > 45) go(cur + (dx < 0 ? 1 : -1));
      });
      window.addEventListener("resize", function () { layout(false); });
      rail.addEventListener("load", function () { layout(false); }, true);
      layout(false);
    });
  }

  /* ---------- Portfolio tabs: Projects and Certificates ---------- */
  function selectTab(name, focus) {
    $all("[data-tabs] [role=tab]").forEach(function (t) {
      var on = t.getAttribute("data-tab") === name;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      $("#" + t.getAttribute("aria-controls")).hidden = !on;
      if (on && focus) t.focus();
    });
    $all(".pf-panel:not([hidden]) [data-rail]").forEach(function (w) { if (w.cf) w.cf.layout(); });
  }
  function setupTabs() {
    var list = $("[data-tabs]");
    list.addEventListener("click", function (e) { var t = e.target.closest("[role=tab]"); if (t) selectTab(t.getAttribute("data-tab")); });
    list.addEventListener("keydown", function (e) {
      var tabs = $all("[role=tab]", list), i = tabs.indexOf(document.activeElement), n = -1;
      if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") n = 0; else if (e.key === "End") n = tabs.length - 1;
      if (n < 0) return;
      e.preventDefault(); selectTab(tabs[n].getAttribute("data-tab"), true);
    });
  }

  /* ---------- folders: open a tab of the Portfolio ---------- */
  function renderFolders() {
    var host = $("[data-folders]");
    if (!host) return;
    var certImgs = DATA.certificates.map(function (c) { return c.preview || (isPdf(c.file) ? "" : c.file); }).filter(Boolean);
    var folders = [
      { tab: "projects", count: DATA.projects.length, label: "Projects", imgs: DATA.projects.map(function (p) { return p.thumbnail; }) },
      { tab: "certs", count: DATA.certificates.length, label: "Certificates", imgs: certImgs }
    ];
    host.innerHTML = folders.map(function (f) {
      var peek = f.imgs.slice(0, 5).map(function (src, i) {
        return '<span class="folder__peek folder__peek--' + (i + 1) + '"><img src="' + esc(src) + '" alt="" loading="lazy"></span>';
      }).join("");
      return '<div class="folder">' +
        '<span class="folder__back" aria-hidden="true"></span>' + peek +
        '<span class="folder__front"><span class="folder__text"><span class="folder__count">' + f.count + '</span><span class="folder__label">' + esc(f.label) + "</span></span>" +
        '<span class="folder__open" aria-hidden="true"><i></i><i></i><i></i></span></span></div>';
    }).join("");
  }

  /* ---------- the big PORTFOLIO word: slides up, then zooms into the F until the screen is its colour ---------- */
  function setupZoomWord() {
    var box = $("[data-zoomword]"), pf = $(".portfolio");
    if (!box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var stage = $(".zoomword__stage", box), text = $(".zoomword__text", box), ticking = false;
    text.innerHTML = 'PORT<span class="zoomword__f">F</span>OLIO';
    var f = $(".zoomword__f", text);
    function origin() { // the middle of the F's upright stroke, so the zoom always fills the screen
      text.style.transformOrigin = (f.offsetLeft + f.offsetWidth * 0.2).toFixed(1) + "px " + (f.offsetTop + f.offsetHeight * 0.55).toFixed(1) + "px";
    }
    function frame() {
      ticking = false;
      var r = box.getBoundingClientRect(), run = r.height - window.innerHeight;
      var p = clamp(-r.top / (run || 1), 0, 1);
      var rise = 1 - Math.pow(1 - clamp(p / 0.32, 0, 1), 3);   // ease out
      var z = clamp((p - 0.36) / 0.6, 0, 1);
      var scale = 1 + rise * 0.05 + Math.pow(z, 3.2) * 110;
      text.style.transform = "translateY(" + ((1 - rise) * 34).toFixed(2) + "vh) rotate(" + (-4 * Math.min(1, z * 1.6)).toFixed(2) + "deg) scale(" + scale.toFixed(3) + ")";
      stage.classList.toggle("is-filled", z > 0.985);
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () { origin(); frame(); });
    box.classList.add("is-live");
    origin(); frame();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { origin(); frame(); });

    // the Portfolio contents fade up once you reach them
    if (pf && "IntersectionObserver" in window) {
      pf.classList.add("pf-hide");
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { pf.classList.remove("pf-hide"); io.disconnect(); }
      }, { threshold: 0.2 });
      io.observe(pf);
    }
  }

  /* ---------- projects ---------- */
  function projectCard(p, index) {
    var live = p.links && p.links.demo ? '<a class="card__icon-btn" href="' + esc(p.links.demo) + '" target="_blank" rel="noopener" aria-label="Live demo of ' + esc(p.title) + ' (opens in a new tab)"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>' : "";
    var code = p.links && p.links.github ? '<a class="card__icon-btn" href="' + esc(p.links.github) + '" target="_blank" rel="noopener" aria-label="GitHub repository for ' + esc(p.title) + ' (opens in a new tab)"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="m8 8-4 4 4 4M16 8l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>' : "";
    return '<article class="card pcard" aria-labelledby="project-' + index + '-title">' +
      '<div class="card__media"><img src="' + esc(p.thumbnail) + '" alt="' + esc(p.thumbnailAlt || p.title) + '" loading="lazy" width="800" height="500"></div>' +
      '<div class="card__body">' +
        '<h3 class="card__title" id="project-' + index + '-title">' + esc(p.title) + "</h3>" +
        '<p class="card__desc">' + esc(p.summary) + "</p>" +
        '<div class="card__actions">' +
          '<button type="button" class="pf-btn" data-details="' + index + '">Details' + DETAILS_ICON + '<span class="visually-hidden"> of ' + esc(p.title) + "</span></button>" + live + code +
        "</div></div></article>";
  }

  function renderProjects() {
    var rail = $("[data-projects]");
    rail.innerHTML = DATA.projects.map(function (p, i) { return projectCard(p, i); }).join("");
  }

  function setupProjects() {
    renderProjects();
    $("[data-projects]").addEventListener("click", function (e) {
      var b = e.target.closest("[data-details]");
      if (b) openProject(Number(b.getAttribute("data-details")), b);
    });
  }

  /* ---------- dialogs ---------- */
  var modal = $("#project-modal"), viewer = $("#viewer");
  var triggers = { modal: null, viewer: null };
  function openDialog(d, key, trigger) {
    triggers[key] = trigger || document.activeElement;
    if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
    document.body.classList.add("has-dialog");
  }
  [[modal, "modal"], [viewer, "viewer"]].forEach(function (pair) {
    var d = pair[0], key = pair[1];
    d.addEventListener("close", function () {
      if (!modal.open && !viewer.open) document.body.classList.remove("has-dialog");
      if (triggers[key] && document.contains(triggers[key])) triggers[key].focus();
    });
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
  });

  function openProject(index, trigger) {
    var p = DATA.projects[index];
    if (!p) return;
    function list(items) { return items && items.length ? '<ul class="modal__list">' + items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>" : '<p class="card__desc">Not added yet.</p>'; }
    var gallery = p.gallery && p.gallery.length
      ? '<ul class="gallery">' + p.gallery.map(function (g, gi) {
          return '<li><button type="button" data-gallery="' + gi + '"><img src="' + esc(g.src) + '" alt="' + esc(g.alt || g.caption || "Screenshot") + '" loading="lazy">' +
            (g.caption ? "<span>" + esc(g.caption) + "</span>" : "") + '<span class="visually-hidden">, open larger</span></button></li>';
        }).join("") + "</ul>"
      : '<p class="card__desc">No screenshots added yet.</p>';

    $("[data-modal-body]", modal).innerHTML =
      '<div class="modal__top"><div>' +
        '<p class="modal__kicker">' + esc((p.category || []).join(", ")) + " · " + esc(p.date) + "</p>" +
        '<h2 class="modal__title" id="modal-title">' + esc(p.title) + "</h2></div>" +
        '<button type="button" class="icon-btn" data-close aria-label="Close project details"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>' +
      "</div>" +
      '<p class="card__meta"><strong>' + esc(p.role) + "</strong>" + (p.team ? " · " + esc(p.team) : "") + "</p>" +
      tagList(p.tech) +
      '<div class="modal__about"><h3 class="modal__h">Overview</h3><p>' + esc(p.description || p.summary) + "</p></div>" +
      '<div class="modal__grid">' +
        '<div><h3 class="modal__h">Key features</h3>' + list(p.features) + "</div>" +
        '<div><h3 class="modal__h">Results</h3>' + list(p.results) + "</div>" +
      "</div>" +
      '<div class="modal__gallery"><h3 class="modal__h">Screenshots</h3>' + gallery + "</div>";

    $("[data-close]", modal).addEventListener("click", function () { modal.close(); });
    $all("[data-gallery]", modal).forEach(function (b) {
      b.addEventListener("click", function () {
        var items = p.gallery.map(function (g) { return { src: g.src, alt: g.alt || g.caption, title: g.caption || p.title, meta: p.title }; });
        openViewer(items, Number(b.getAttribute("data-gallery")), b);
      });
    });
    openDialog(modal, "modal", trigger);
    modal.scrollTop = 0;
    $("[data-close]", modal).focus();
  }

  /* Viewer: one image at a time with previous / next and numbered dots */
  var viewerState = { items: [], index: 0 };
  function showViewerItem(i) {
    var items = viewerState.items, n = items.length;
    viewerState.index = (i + n) % n;
    var it = items[viewerState.index], img = $("[data-viewer-img]", viewer);
    img.classList.add("is-swapping");
    setTimeout(function () { img.src = it.src; img.alt = it.alt || it.title || ""; img.classList.remove("is-swapping"); }, reduceMotion ? 0 : 120);
    $("[data-viewer-count]", viewer).textContent = pad(viewerState.index + 1) + " / " + pad(n);
    $("[data-viewer-title]", viewer).textContent = it.title || "";
    $("[data-viewer-meta]", viewer).textContent = it.meta || "";
    $("[data-viewer-action]", viewer).innerHTML = it.action || "";
    $all("[data-viewer-dots] button", viewer).forEach(function (b, k) {
      if (k === viewerState.index) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
    var multi = n > 1;
    $("[data-viewer-prev]", viewer).hidden = !multi;
    $("[data-viewer-next]", viewer).hidden = !multi;
  }
  function openViewer(items, index, trigger) {
    viewerState.items = items;
    $("[data-viewer-dots]", viewer).innerHTML = items.length > 1
      ? items.map(function (it, k) { return '<button type="button" data-dot="' + k + '" aria-label="Show ' + esc(it.title) + '">' + (k + 1) + "</button>"; }).join("")
      : "";
    showViewerItem(index);
    openDialog(viewer, "viewer", trigger);
    $("[data-viewer-close]", viewer).focus();
  }
  $("[data-viewer-prev]", viewer).addEventListener("click", function () { showViewerItem(viewerState.index - 1); });
  $("[data-viewer-next]", viewer).addEventListener("click", function () { showViewerItem(viewerState.index + 1); });
  $("[data-viewer-close]", viewer).addEventListener("click", function () { viewer.close(); });
  $("[data-viewer-dots]", viewer).addEventListener("click", function (e) { var d = e.target.closest("[data-dot]"); if (d) showViewerItem(Number(d.getAttribute("data-dot"))); });
  viewer.addEventListener("keydown", function (e) {
    if (viewerState.items.length < 2) return;
    if (e.key === "ArrowRight") { e.preventDefault(); showViewerItem(viewerState.index + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); showViewerItem(viewerState.index - 1); }
  });
  (function () {
    var x0 = null;
    viewer.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    viewer.addEventListener("touchend", function (e) {
      if (x0 === null || viewerState.items.length < 2) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) showViewerItem(viewerState.index + (dx < 0 ? 1 : -1));
    });
  })();

  /* ---------- certificates ---------- */
  function pdfLink(c, cls, label) {
    return '<a class="' + cls + '" href="' + esc(c.file) + '" target="_blank" rel="noopener">' + label + '<span class="visually-hidden">: ' + esc(c.title) + " (PDF, opens in a new tab)</span></a>";
  }
  function certCard(c, pos) {
    var pdf = isPdf(c.file), preview = c.preview || (pdf ? "" : c.file);
    var media = preview
      ? '<button type="button" class="cert__thumb" data-cert-pos="' + pos + '" tabindex="-1" aria-hidden="true"><img src="' + esc(preview) + '" alt="" loading="lazy" width="800" height="566"></button>'
      : '<div class="cert__pdf" aria-hidden="true">PDF</div>';
    var view = preview
      ? '<button type="button" class="pf-btn" data-cert-pos="' + pos + '">Details' + DETAILS_ICON + '<span class="visually-hidden">: ' + esc(c.title) + "</span></button>"
      : pdfLink(c, "pf-btn", "Details" + DETAILS_ICON);
    return '<article class="card pcard cert">' +
      '<div class="card__media">' + media + "</div>" +
      '<div class="card__body">' +
        '<h3 class="card__title">' + esc(c.title) + "</h3>" +
        '<p class="card__desc">' + esc(c.issuer) + ", " + esc(c.date) + (c.issuerNote ? ". " + esc(c.issuerNote) : "") + "</p>" +
        '<div class="card__actions">' + view + "</div>" +
      "</div></article>";
  }
  function setupCerts() {
    var rail = $("[data-certs]");
    rail.innerHTML = DATA.certificates.map(function (c, pos) { return certCard(c, pos); }).join("");
    rail.addEventListener("click", function (e) {
      var b = e.target.closest("[data-cert-pos]");
      if (!b) return;
      var items = DATA.certificates.map(function (c) {
        return {
          src: c.preview || c.file,
          alt: c.alt || ("Certificate: " + c.title + ", " + c.issuer),
          title: c.title,
          meta: c.issuer + " · " + c.date,
          action: isPdf(c.file) ? pdfLink(c, "btn btn--small btn--primary", "Open PDF") : ""
        };
      });
      var trigger = b.classList.contains("cert__thumb") ? b.closest(".card").querySelector(".pf-btn") : b;
      openViewer(items, Number(b.getAttribute("data-cert-pos")), trigger);
    });
  }

  /* ---------- contact ---------- */
  function renderContact() {
    var email = DATA.contact.email;
    var link = $("[data-contact-email]");
    link.textContent = email;
    link.href = "mailto:" + email;
    var copy = $("[data-copy-email]");
    copy.addEventListener("click", function () {
      function done(ok) { copy.textContent = ok ? "Copied" : "Copy failed"; setTimeout(function () { copy.textContent = "Copy email"; }, 1800); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(email).then(function () { done(true); }, function () { done(false); });
      else done(false);
    });

    $("[data-socials]").innerHTML = DATA.contact.socials.map(function (s) {
      var icon = ICONS[s.icon] || "";
      if (!s.url) return '<li><span class="social social--missing" title="' + esc(s.label) + ' link not added yet">' + icon + esc(s.label) + '<span class="visually-hidden"> (not available yet)</span></span></li>';
      var ext = !/^mailto:/i.test(s.url);
      return '<li><a class="social" href="' + esc(s.url) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + icon + esc(s.label) +
        (ext ? '<span class="visually-hidden"> (opens in a new tab)</span>' : "") + "</a></li>";
    }).join("");
  }

  function setupContactForm() {
    var form = $("[data-contact-form]"), status = $("[data-contact-status]");
    var fields = [
      { el: form.elements.name, err: $("#cf-name-err"), ok: function (v) { return v.trim().length > 0; } },
      { el: form.elements.email, err: $("#cf-email-err"), ok: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); } },
      { el: form.elements.message, err: $("#cf-message-err"), ok: function (v) { return v.trim().length > 0; } }
    ];
    function check(f) {
      var ok = f.ok(f.el.value);
      f.el.setAttribute("aria-invalid", String(!ok));
      if (ok) f.el.removeAttribute("aria-describedby"); else f.el.setAttribute("aria-describedby", f.err.id);
      f.err.hidden = ok;
      return ok;
    }
    fields.forEach(function (f) {
      f.el.addEventListener("blur", function () { if (f.el.value) check(f); });
      f.el.addEventListener("input", function () { if (f.el.getAttribute("aria-invalid") === "true") check(f); });
    });
    function setStatus(t, err) { status.textContent = t; status.classList.toggle("is-error", !!err); }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = null;
      fields.forEach(function (f) { if (!check(f) && !bad) bad = f.el; });
      if (bad) { bad.focus(); return; }
      if (form.elements._gotcha.value) return;
      var name = form.elements.name.value.trim(), email = form.elements.email.value.trim(), message = form.elements.message.value.trim();
      var topicEl = form.querySelector('input[name="topic"]:checked'), topic = topicEl ? topicEl.value : "Message";
      var endpoint = DATA.contact.formspreeEndpoint, button = form.querySelector('button[type="submit"]');
      if (!endpoint) {
        var subject = encodeURIComponent(topic + ": message from " + name);
        var body = encodeURIComponent(message + "\n\n" + name + " (" + email + ")");
        window.location.href = "mailto:" + DATA.contact.email + "?subject=" + subject + "&body=" + body;
        setStatus("Your email app should open with the message filled in. If it doesn't, email me at " + DATA.contact.email + ".");
        return;
      }
      button.disabled = true; button.textContent = "Sending…"; setStatus("");
      fetch(endpoint, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); setStatus("Message sent. I'll reply to " + email + " soon."); })
        .catch(function () { setStatus("The message didn't send. Check your connection and try again, or email me at " + DATA.contact.email + ".", true); })
        .then(function () { button.disabled = false; button.textContent = "Send message"; });
    });
  }

  /* ---------- navbar colour ----------
     The site stays dark. From the Portfolio section down (Portfolio, Contact, footer) the page is light,
     so the navbar switches to the light colours while it sits over that part. */
  function setupNavTone() {
    var header = $(".site-header"), pf = $(".portfolio"), stage = $(".zoomword__stage");
    if (!header || !pf) return;
    var ticking = false;
    function update() {
      ticking = false;
      var over = pf.getBoundingClientRect().top <= header.offsetHeight / 2 || (stage && stage.classList.contains("is-filled"));
      if (over) header.setAttribute("data-theme", "light"); else header.removeAttribute("data-theme");
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- nav ---------- */
  function setupNav() {
    var header = $(".site-header"), btn = $(".nav__menu-btn"), links = $("#nav-links");
    function close() { links.classList.remove("is-open"); btn.setAttribute("aria-expanded", "false"); }
    btn.addEventListener("click", function () { var o = links.classList.toggle("is-open"); btn.setAttribute("aria-expanded", String(o)); });
    links.addEventListener("click", function (e) { if (e.target.closest("a")) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && links.classList.contains("is-open")) { close(); btn.focus(); } });
    document.addEventListener("click", function (e) { if (links.classList.contains("is-open") && !e.target.closest(".nav")) close(); });

    function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 10); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if ("IntersectionObserver" in window) {
      var navLinks = $all("a", links);
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          navLinks.forEach(function (a) {
            if (a.getAttribute("href") === "#" + en.target.id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
          });
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      $all("main > section[id]").forEach(function (s) { io.observe(s); });
    }
  }

  /* ---------- staggered reveals ----------
     Groups of items (cards, list rows, form fields) rise in one after another when their group scrolls into view;
     section headings ease in from a soft blur. Nothing moves with reduced motion. */
  function setupStagger() {
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    var groups = [
      [".about__bio", ":scope > *"], [".stats", ":scope > *"], [".timeline", ":scope > li"], [".honors", ":scope > li"],
      ["[data-skill-filters]", ":scope > .filter"], [".tools", ":scope > .tool"], [".expertise", ":scope > li"],
      [".folders", ":scope > .folder"], [".contact__intro", ":scope > *"], [".socials", ":scope > li"], [".contact__form", ":scope > *"],
      [".folders-sec .container", ":scope > .folders-hint"], [".site-footer__inner", ":scope > *"]
    ];
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        // 8% of a group, or 48px of a very tall one (the tool list on phones), is enough to start
        if (en.isIntersecting && (en.intersectionRatio >= 0.08 || en.intersectionRect.height >= 48)) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: [0, 0.01, 0.02, 0.04, 0.08] });
    groups.forEach(function (g) {
      $all(g[0]).forEach(function (host) {
        var kids = $all(g[1], host);
        if (!kids.length) return;
        host.classList.remove("reveal");
        host.classList.add("stagger");
        kids.forEach(function (k, i) { k.classList.add("rise"); k.style.setProperty("--i", i); });
        io.observe(host);
      });
    });
    $all(".about__title, .section__head .title, .subtitle, .edu-panel__title, .contact .title").forEach(function (h) {
      h.closest(".reveal") && h.closest(".reveal").classList.remove("reveal");
      h.classList.add("h-rise");
      io.observe(h);
    });
    // Items at the very end of the page (the footer) can never scroll up past the trigger line,
    // so once the bottom is reached, show anything still waiting.
    function atBottom() {
      if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 4) return;
      $all(".stagger:not(.is-in), .h-rise:not(.is-in)").forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) { el.classList.add("is-in"); io.unobserve(el); }
      });
    }
    window.addEventListener("scroll", atBottom, { passive: true });
    window.addEventListener("resize", atBottom);

    // re-number the visible tool cards after a filter, so they rise in order
    var filters = $("[data-skill-filters]");
    if (filters) filters.addEventListener("click", function () {
      requestAnimationFrame(function () {
        $all(".tools > .tool:not([hidden])").forEach(function (t, i) {
          t.style.setProperty("--i", i);
          t.style.animation = "none"; void t.offsetWidth; t.style.animation = "";
        });
      });
    });
  }

  /* ---------- hero drift ----------
     As you scroll away from the hero, its text drifts up a little and fades, so the page glides into About. */
  function setupHeroDrift() {
    var text = $("[data-hero-text]");
    if (reduceMotion || !text) return;
    var ticking = false;
    function update() {
      ticking = false;
      // in one column the text sits below the ID card, so it must stay visible while you scroll to it
      if (window.innerWidth < 960) { text.style.transform = ""; text.style.opacity = ""; return; }
      var h = window.innerHeight, y = Math.min(window.scrollY, h);
      text.style.transform = y > 0 ? "translate3d(0," + (y * 0.16).toFixed(1) + "px,0)" : "";
      text.style.opacity = y > 0 ? String(Math.max(0, 1 - y / (h * 0.85)).toFixed(3)) : "";
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- scroll reveal ---------- */
  function setupReveal() {
    var items = $all(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) { items.forEach(function (el) { el.classList.add("is-visible"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- go ---------- */
  renderHero();
  ambient();
  renderAbout();
  timelineProgress();
  renderSkills();
  circuit($("[data-expertise]"));
  renderFolders();
  setupProjects();
  setupCerts();
  setupTabs();
  setupRails();
  setupZoomWord();
  renderContact();
  setupContactForm();
  spotlight();
  setupNavTone();
  setupNav();
  setupStagger();
  setupHeroDrift();
  setupReveal();
  setupToTop();
  $all("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
