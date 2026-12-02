/* Flare site behaviour: nav, config-driven links, reveal, booking form. */
(function () {
  "use strict";
  var C = window.SITE_CONFIG || {};
  document.documentElement.classList.remove("no-js");
  setTimeout(function () { document.documentElement.classList.add("settled"); }, 1400);

  /* ---------- Tracking: Meta Pixel + Vercel Web Analytics (both switched on from config.js) ---------- */
  if (C.metaPixelId) {
    /* Meta's standard Pixel loader */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0;
      t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", String(C.metaPixelId).replace(/\D/g, ""));
    window.fbq("track", "PageView");
  }
  if (C.vercelAnalytics) {
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    var vs = document.createElement("script");
    vs.defer = true; vs.src = "/_vercel/insights/script.js";
    document.head.appendChild(vs);
  }
  function track(event, params) {
    try { if (window.fbq) window.fbq("track", event, params || {}); } catch (e) { /* tracking must never break the page */ }
    try { if (window.va) window.va("event", { name: event }); } catch (e) {}
  }
  // A tap on any WhatsApp link counts as a contact.
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="https://wa.me/"]') : null;
    if (a) track("Contact", { method: "whatsapp" });
  }, true);

  /* ---------- Lead source: keep campaign tags from whichever page the visitor lands on ---------- */
  var UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  var query = new URLSearchParams(window.location.search);
  if (query.get("utm_source")) {
    // A new campaign visit replaces the old tags as a set, so two campaigns never mix.
    UTM.forEach(function (k) { safeSet("flare_" + k, query.get(k) || ""); });
    safeSet("flare_landing", window.location.pathname);
  } else if (query.get("utm_content")) {
    // Our own links only say which page the click came from.
    safeSet("flare_utm_content", query.get("utm_content"));
  }
  if (!safeGet("flare_landing")) safeSet("flare_landing", window.location.pathname);

  /* ---------- Sticky header shadow ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 24); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var links = document.getElementById("nav-links");
  function setMenu(open) {
    links.classList.toggle("open", open);
    header.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  if (toggle && links) {
    toggle.addEventListener("click", function () { setMenu(!links.classList.contains("open")); });
    links.addEventListener("click", function (e) { if (e.target.closest("a")) { setMenu(false); closeGroups(); } });
  }

  /* ---------- Header dropdowns ---------- */
  var groups = Array.prototype.slice.call(document.querySelectorAll(".nav-group"));
  function setGroup(g, open) {
    g.classList.toggle("open", open);
    g.querySelector(".nav-drop").setAttribute("aria-expanded", open ? "true" : "false");
  }
  function closeGroups(except) { groups.forEach(function (g) { if (g !== except) setGroup(g, false); }); }
  groups.forEach(function (g) {
    g.querySelector(".nav-drop").addEventListener("click", function () {
      var open = !g.classList.contains("open");
      closeGroups(g);
      setGroup(g, open);
    });
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".nav-group")) closeGroups(); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var openGroup = document.querySelector(".nav-group.open");
    if (openGroup) { closeGroups(); openGroup.querySelector(".nav-drop").focus(); }
    else if (links && links.classList.contains("open")) { setMenu(false); toggle.focus(); }
  });

  /* ---------- Feature explorer: one item always stays open ---------- */
  var features = Array.prototype.slice.call(document.querySelectorAll(".explorer .ex-item"));
  features.forEach(function (item) {
    item.querySelector("summary").addEventListener("click", function (e) { if (item.open) e.preventDefault(); });
    item.addEventListener("toggle", function () {
      if (item.open) features.forEach(function (other) { if (other !== item) other.open = false; });
    });
  });

  /* ---------- Integration filters ---------- */
  var filters = document.querySelectorAll(".filters [data-filter]");
  filters.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-filter");
      filters.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      document.querySelectorAll("[data-cat]").forEach(function (li) { li.hidden = f !== "all" && li.getAttribute("data-cat") !== f; });
    });
  });

  /* ---------- Licence cost calculator (pricing.html) ---------- */
  var calc = document.getElementById("calc");
  if (calc) {
    var inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
    var runCalc = function () {
      var users = Math.max(0, Number(calc.querySelector("#c-users").value) || 0);
      var price = Math.max(0, Number(calc.querySelector("#c-price").value) || 0);
      document.getElementById("c-year").textContent = inr.format(users * price * 12);
      document.getElementById("c-three").textContent = inr.format(users * price * 36);
    };
    calc.addEventListener("input", runCalc);
    runCalc();
  }

  /* ---------- Config-driven contact links ---------- */
  function waLink(text) {
    if (!C.whatsapp) return "";
    return "https://wa.me/" + String(C.whatsapp).replace(/\D/g, "") + (text ? "?text=" + encodeURIComponent(text) : "");
  }
  var map = {
    email: C.email ? "mailto:" + C.email : "",
    whatsapp: waLink("Hi, I'd like to talk about a custom CRM / app."),
    phone: C.phone ? "tel:" + C.phone.replace(/[^\d+]/g, "") : "",
    booking: C.bookingUrl || ""
  };
  document.querySelectorAll("[data-cfg]").forEach(function (el) {
    var key = el.getAttribute("data-cfg");
    var href = map[key];
    if (!href) { el.hidden = true; return; }
    el.hidden = false;
    if (el.tagName === "A") el.setAttribute("href", href);
    if (el.hasAttribute("data-cfg-text")) {
      el.textContent = key === "email" ? C.email : key === "phone" ? C.phone : el.textContent;
    }
  });
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Reveal on scroll ---------- */
  var els = document.querySelectorAll(".reveal");
  // Stagger siblings: each revealed item in the same parent waits a little longer.
  els.forEach(function (el) {
    var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.classList.contains("reveal"); });
    el.style.setProperty("--i", sibs.indexOf(el));
  });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Booking form (book.html) ---------- */
  var form = document.getElementById("blueprint-form");
  if (form) initForm(form);

  function initForm(form) {
    var steps = Array.prototype.slice.call(form.querySelectorAll(".form-step"));
    var bars = Array.prototype.slice.call(form.querySelectorAll(".progress span"));
    var label = form.querySelector(".step-label");
    var status = form.querySelector(".form-status");
    var current = 0;

    // Fill the hidden lead-source fields (saved above, on whichever page they landed).
    UTM.forEach(function (k) {
      var f = form.querySelector('[name="' + k + '"]');
      if (f) f.value = query.get(k) || safeGet("flare_" + k) || "";
    });
    var ref = form.querySelector('[name="referrer"]');
    if (ref) ref.value = document.referrer || "";
    var page = form.querySelector('[name="landing_page"]');
    if (page) page.value = safeGet("flare_landing") || window.location.pathname;

    function show(i) {
      steps.forEach(function (s, n) { s.classList.toggle("active", n === i); });
      bars.forEach(function (b, n) { b.classList.toggle("on", n <= i); });
      if (label) label.textContent = "Step " + (i + 1) + " of " + steps.length;
      current = i;
      var first = steps[i].querySelector("input:not([type=hidden]), select, textarea");
      if (first && i > 0) first.focus({ preventScroll: true });
      var top = form.getBoundingClientRect().top + window.scrollY - 90;
      if (window.scrollY > top) window.scrollTo({ top: top, behavior: "smooth" });
    }

    function validate(step) {
      var ok = true;
      step.querySelectorAll(".field").forEach(function (field) {
        var bad = false;
        var inputs = field.querySelectorAll("input, select, textarea");
        if (field.hasAttribute("data-required-group")) {
          bad = !field.querySelector("input:checked");
        } else {
          inputs.forEach(function (inp) {
            if (inp.type === "hidden") return;
            var v = (inp.value || "").trim();
            if (inp.required && !v) bad = true;
            if (v && inp.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) bad = true;
            if (v && inp.type === "tel" && v.replace(/\D/g, "").length < 10) bad = true;
          });
        }
        field.classList.toggle("invalid", bad);
        if (bad) ok = false;
      });
      var consent = step.querySelector('[name="consent"]');
      if (consent && !consent.checked) {
        ok = false;
        if (status) status.textContent = "Please tick the box so we can contact you about this request.";
      }
      if (!ok) {
        var firstBad = step.querySelector(".invalid input, .invalid select, .invalid textarea");
        if (firstBad) firstBad.focus();
      }
      return ok;
    }

    form.addEventListener("click", function (e) {
      var t = e.target.closest("[data-next], [data-back]");
      if (!t) return;
      e.preventDefault();
      if (t.hasAttribute("data-next")) { if (validate(steps[current])) show(current + 1); }
      else show(Math.max(0, current - 1));
    });

    form.addEventListener("input", function (e) {
      var f = e.target.closest(".field");
      if (f && f.classList.contains("invalid")) f.classList.remove("invalid");
      if (status) status.textContent = "";
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(steps[current])) return;
      if (form.querySelector('[name="company_website"]').value) return; // bot trap

      var data = new FormData(form);
      var tools = data.getAll("current_tools").join(", ");
      data.delete("current_tools");
      data.append("current_tools", tools);
      data.delete("company_website");
      data.delete("consent");
      data.append("consent", "Yes: agreed to be contacted about this request");
      data.append("submitted_at", new Date().toISOString());
      if (C.formAccessKey) data.append("access_key", C.formAccessKey);
      data.append("subject", "New CRM blueprint request: " + (data.get("company") || ""));

      var lead = {};
      data.forEach(function (v, k) { lead[k] = v; });
      function rememberName() { safeSet("flare_lead_name", String(lead.name || "").split(" ")[0]); }
      safeSet("flare_lead_pending", "1"); // the thank-you page reports one Lead, then clears this

      var btn = form.querySelector('[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = "Sending…"; }

      if (C.formEndpoint) {
        fetch(C.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
          .then(function (r) { if (!r.ok) throw new Error(r.status); done(); })
          .catch(function () { fallback(lead); });
      } else {
        fallback(lead);
      }

      function done() {
        rememberName();
        if (window.dataLayer) window.dataLayer.push({ event: "generate_lead", form: "crm_blueprint" });
        window.location.href = "thank-you.html";
      }

      function fallback(lead) {
        var summary =
          "Hi, I'd like to book a free CRM blueprint call.\n\n" +
          "Name: " + lead.name + "\nCompany: " + lead.company + "\nEmail: " + lead.email + "\nWhatsApp: " + lead.whatsapp +
          "\nIndustry: " + lead.industry + "\nSales team size: " + lead.team_size + "\nCurrent tools: " + lead.current_tools +
          "\nNeed: " + lead.need + "\nTimeline: " + lead.timeline + "\nBiggest problem: " + lead.problem +
          (lead.utm_source ? "\n\nFound you via: " + [lead.utm_source, lead.utm_medium, lead.utm_campaign].filter(Boolean).join(" / ") : "");
        var url = waLink(summary) || (C.email ? "mailto:" + C.email + "?subject=" + encodeURIComponent("CRM blueprint call request") + "&body=" + encodeURIComponent(summary) : "");
        if (url) {
          rememberName();
          if (window.dataLayer) window.dataLayer.push({ event: "generate_lead", form: "crm_blueprint", method: "fallback" });
          if (url.indexOf("https://wa.me/") === 0) {
            // Open WhatsApp in a new tab/app and move this tab to the confirmation page.
            var w = window.open(url, "_blank");
            if (w) { try { w.opener = null; } catch (e) {} window.location.href = "thank-you.html"; }
            else {
              // Pop-up blocked (or an embedded preview): offer a real link instead of navigating away.
              if (btn) { btn.disabled = false; btn.textContent = "Send on WhatsApp & book my call"; }
              if (status) {
                status.innerHTML = "";
                var note = document.createElement("span");
                note.textContent = "Tap below to send your answers on WhatsApp.";
                note.style.display = "block"; note.style.margin = "0 0 12px";
                var link = document.createElement("a");
                link.className = "btn btn-primary"; link.href = url; link.target = "_blank"; link.rel = "noopener";
                link.innerHTML = 'Open WhatsApp with my answers <span class="arrow" aria-hidden="true">→</span>';
                link.addEventListener("click", function () { setTimeout(function () { window.location.href = "thank-you.html"; }, 800); });
                status.appendChild(note); status.appendChild(link);
              }
            }
          } else {
            window.location.href = url; // mailto: keeps this page open
            setTimeout(function () { window.location.href = "thank-you.html"; }, 1200);
          }
        } else {
          if (btn) { btn.disabled = false; btn.textContent = "Send on WhatsApp & book my call"; }
          if (status) status.textContent = "This form isn't connected yet. The site owner needs to add a form endpoint, WhatsApp number or email in assets/js/config.js.";
        }
      }
    });

    show(0);
  }

  /* ---------- Thank-you page: booking embed ---------- */
  var embed = document.getElementById("booking-embed");
  if (embed) {
    if (safeGet("flare_lead_pending")) {
      track("Lead", { content_name: "CRM blueprint call" });
      safeSet("flare_lead_pending", "");
    }
    var name = safeGet("flare_lead_name");
    var hi = document.getElementById("hi-name");
    if (hi && name) hi.textContent = ", " + name;
    if (!C.bookingUrl) {
      var h = document.getElementById("ty-title");
      var l = document.getElementById("ty-lead");
      if (h) h.innerHTML = 'Thanks<span id="hi-name">' + (name ? ", " + escapeHtml(name) : "") + "</span>. Your request is in.";
      if (l) l.hidden = true;
    } else {
      var iframe = document.createElement("iframe");
      iframe.src = C.bookingUrl;
      iframe.title = "Pick a time for your CRM blueprint call";
      iframe.loading = "lazy";
      embed.innerHTML = "";
      embed.appendChild(iframe);
    }
  }

  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function safeGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function safeSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
})();
