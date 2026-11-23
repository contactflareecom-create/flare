/* Flare site behaviour: nav, config-driven links, reveal, booking form. */
(function () {
  "use strict";
  var C = window.SITE_CONFIG || {};
  document.documentElement.classList.remove("no-js");
  setTimeout(function () { document.documentElement.classList.add("settled"); }, 1400);

  /* ---------- Sticky header shadow ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 24); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var links = document.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") { links.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
    });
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

    // Remember UTM / referrer so you know which campaign a lead came from.
    var params = new URLSearchParams(window.location.search);
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (k) {
      var f = form.querySelector('[name="' + k + '"]');
      if (f) f.value = params.get(k) || safeGet("flare_" + k) || "";
      if (params.get(k)) safeSet("flare_" + k, params.get(k));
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
          "\nNeed: " + lead.need + "\nTimeline: " + lead.timeline + "\nBiggest problem: " + lead.problem;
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

  // Remember the first page a visitor landed on (for lead source tracking).
  if (!safeGet("flare_landing")) safeSet("flare_landing", window.location.pathname);

  /* ---------- Thank-you page: booking embed ---------- */
  var embed = document.getElementById("booking-embed");
  if (embed) {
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
