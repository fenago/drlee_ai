// Visitor measuring for drlee.ai: Google Analytics and PostHog, each only if it's set up in the admin.
// Used by the Next.js pages and by the book chapters.
// Sentry hears about errors only, and only when one happens.
// Measuring never runs for staff, in the admin, on the sign-in page, for anyone who said no,
// or for browsers that send a "don't sell or share my data" signal.
(function () {
  var w = window, d = document, cfg = null, on = false, paused = false, at = "";
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var CHOICE = "drlee-measuring";
  var staff = function () { var r = get("drlee-staff"); return !!r && r !== "none"; };
  var hidden = function () { return /^\/(admin|login)(\/|$)/.test(location.pathname); };
  var blocked = function () { return navigator.globalPrivacyControl === true || staff(); };

  // Addresses can carry coupon codes, order numbers or sign-in codes. Only campaign tags are kept.
  function clean(u) {
    try {
      var x = new URL(u, location.href), keep = new URLSearchParams();
      x.searchParams.forEach(function (v, k) { if (/^(utm_[a-z]+|gclid|fbclid|ref)$/.test(k)) keep.set(k, v); });
      var q = keep.toString();
      return x.origin + x.pathname + (q ? "?" + q : "");
    } catch (e) { return ""; }
  }

  // Came from one of our Google ads? Remember which one for 30 days, so a sale can be matched to the ad that brought it.
  // Read once, on arrival, because the address changes as they move around.
  var landed = new URLSearchParams(location.search);
  function ad() {
    var c = landed.get("utm_campaign") || "";
    if (landed.get("utm_source") !== "google" || landed.get("utm_medium") !== "cpc" || !/^[a-z0-9-]{1,80}_\d{1,20}$/.test(c)) return;
    set("drlee-ad", JSON.stringify({ campaign: c, term: tidy(landed.get("utm_term")), until: Date.now() + 30 * 864e5 }));
  }

  function start() {
    if (on || !cfg) return;
    on = true;
    ad();
    if (cfg.ga) {
      w.dataLayer = w.dataLayer || [];
      w.gtag = function () { w.dataLayer.push(arguments); };
      w.gtag("js", new Date());
      w.gtag("set", { page_location: clean(location.href) });
      w.gtag("config", cfg.ga, { page_location: clean(location.href), allow_google_signals: false, allow_ad_personalization_signals: false });
      var s = d.createElement("script");
      s.async = true;
      s.src = "https://www.googletagmanager.com/gtag/js?id=" + cfg.ga;
      d.head.appendChild(s);
    }
    if (cfg.posthog) {
      // PostHog's own loader, from posthog.com/docs/libraries/js
      !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
      w.posthog.init(cfg.posthog, {
        api_host: "https://" + cfg.host + ".i.posthog.com",
        defaults: "2026-08-30",
        person_profiles: "identified_only",
        disable_session_recording: !cfg.replay,
        session_recording: { maskAllInputs: true },
        before_send: function (e) {
          if (!e || paused) return null;
          var p = e.properties || {};
          ["$current_url", "$referrer", "$initial_current_url", "$session_entry_url", "$session_entry_referrer", "$prev_pageview_url"].forEach(function (k) {
            if (typeof p[k] === "string" && /^https?:/.test(p[k])) p[k] = clean(p[k]);
          });
          return e;
        },
      });
    }
    w.track = function (name, props) {
      if (paused) return;
      if (w.gtag) w.gtag("event", name, props || {});
      if (w.posthog && w.posthog.capture) w.posthog.capture(name, props || {});
    };
    (w.trackQ || []).forEach(function (x) { w.track(x[0], x[1]); });
    w.trackQ = [];
  }

  // Moving between pages doesn't reload them, so pause when someone reaches a page we don't measure.
  function moved() {
    var stop = hidden() || blocked() || get(CHOICE) === "no";
    arrived();
    if (!on) { if (!stop) decide(); return; }
    if (w.gtag) w.gtag("set", { page_location: clean(location.href) });
    if (stop === paused) return;
    paused = stop;
    if (cfg.ga) w["ga-disable-" + cfg.ga] = stop;
    if (cfg.posthog && cfg.replay && w.posthog) stop ? w.posthog.stopSessionRecording() : w.posthog.startSessionRecording();
  }
  ["pushState", "replaceState"].forEach(function (k) {
    var was = history[k];
    history[k] = function () { var r = was.apply(this, arguments); moved(); return r; };
  });
  w.addEventListener("popstate", moved);
  w.addEventListener("sessionchange", moved);

  function say(yes) {
    set(CHOICE, yes ? "yes" : "no");
    var b = d.getElementById("measuring");
    if (b) b.remove();
    if (yes) { paused = false; watch(); if (cfg && cfg.ga) w["ga-disable-" + cfg.ga] = false; blocked() || hidden() || start(); return; }
    w.trackQ = [];
    try { localStorage.removeItem("drlee-ad"); } catch (e) {}
    moved();
    d.cookie.split(";").forEach(function (c) {
      var n = c.split("=")[0].trim();
      if (/^(_ga|ph_)/.test(n)) ["", "; domain=.drlee.ai"].forEach(function (dom) { d.cookie = n + "=; path=/; max-age=0" + dom; });
    });
  }

  // Gone when the tab closes.
  var num = "";
  function visit() {
    try { num = num || sessionStorage.getItem("drlee-visit") || ""; } catch (e) {}
    if (!num) { num = Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 8); try { sessionStorage.setItem("drlee-visit", num); } catch (e) {} }
    return num;
  }

  // Sentry's small loader. The full tool downloads only if something actually breaks.
  var watching = false;
  function watch() {
    if (watching || !cfg || !cfg.sentry || /^\/login(\/|$)/.test(location.pathname) || get(CHOICE) === "no" || (cfg.ask && get(CHOICE) !== "yes")) return;
    var key = (cfg.sentry.match(/^https:\/\/([a-f0-9]{32})@/) || [])[1];
    if (!key) return;
    watching = true;
    var words = function (t) { return typeof t === "string" ? tidy(t.replace(/https?:\/\/\S+/g, clean)).slice(0, 80) : t; };
    w.sentryOnLoad = function () {
      w.Sentry.init({
        environment: /(^|\.)drlee\.ai$/.test(location.hostname) ? "production" : "preview",
        maxBreadcrumbs: 20,
        allowUrls: [location.origin], // other people's scripts and browser add-ons aren't ours to fix
        ignoreErrors: [/ResizeObserver loop/, /^Script error/, /Load failed|Failed to fetch|NetworkError/],
        beforeBreadcrumb: function (b) {
          if (b.category === "console" || b.category === "ui.input") return null;
          if (b.data) ["url", "from", "to"].forEach(function (k) { if (b.data[k]) b.data[k] = clean(b.data[k]); });
          return b;
        },
        beforeSend: function (e) {
          if (get(CHOICE) === "no") return null;
          // A random number for this visit, so ten errors from one person count as one person. It says nothing about who they are.
          e.user = { id: visit() };
          e.request = { url: clean((e.request && e.request.url) || location.href), headers: { "User-Agent": navigator.userAgent } };
          ((e.exception || {}).values || []).forEach(function (x) { x.value = words(x.value); });
          if (e.message) e.message = words(e.message);
          e.tags = Object.assign(e.tags || {}, { side: "browser" });
          return e;
        },
      });
    };
    var s = d.createElement("script");
    s.async = true;
    s.crossOrigin = "anonymous";
    s.src = "https://js.sentry-cdn.com/" + key + ".min.js";
    d.head.appendChild(s);
  }

  function banner() {
    if (d.getElementById("measuring")) return;
    var b = d.createElement("section");
    b.id = "measuring";
    b.setAttribute("aria-label", "Privacy choices");
    b.style.cssText = "position:fixed;left:16px;right:16px;bottom:16px;max-width:460px;z-index:70;background:#161B22;color:#fff;border:1px solid #ffffff40;border-radius:16px;padding:20px;font:16px/1.5 inherit;box-shadow:0 20px 50px #0008";
    b.innerHTML = '<p style="margin:0">Can we measure how you use this site? It helps us make it better. We use Google Analytics, PostHog and Sentry, never to follow you with ads. <a href="/privacy-policy" style="color:#61D8FE;text-decoration:underline">Privacy policy</a></p><div style="display:flex;gap:10px;margin-top:14px"><button type="button">Yes, that\'s fine</button><button type="button">No thanks</button></div>';
    var bs = b.querySelectorAll("button");
    [0, 1].forEach(function (i) {
      bs[i].style.cssText = "flex:1;min-height:46px;border-radius:12px;border:1px solid #fff;background:#fff;color:#0D1117;font:inherit;font-weight:600;cursor:pointer";
      bs[i].addEventListener("click", function () { say(i === 0); });
    });
    d.body.appendChild(b);
  }
  w.privacyChoices = banner;

  function decide() {
    watch();
    // Nobody will be measured here, so drop what was waiting.
    if (cfg && ((!cfg.ga && !cfg.posthog) || blocked() || get(CHOICE) === "no")) w.trackQ = [];
    if (!cfg || (!cfg.ga && !cfg.posthog) || blocked() || hidden()) return;
    var c = get(CHOICE);
    if (c === "no") return;
    if (c === "yes" || !cfg.ask) return start();
    banner();
  }

  // ---- What people do. lib/events.ts says what each name means.
  function send(name, props) { if (w.track) w.track(name, props); else if ((w.trackQ = w.trackQ || []).length < 40) w.trackQ.push([name, props]); }
  // People sometimes type an email or a phone number where it doesn't belong. Those never get sent.
  function tidy(t) { return String(t || "").replace(/\S+@\S+/g, "[email]").replace(/\d[\d\s().-]{6,}/g, "[number]").trim().slice(0, 80); }

  d.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-track],a[href],button.copy,button.zoom");
    if (!t) return;
    var name = t.getAttribute("data-track");
    if (name) return send(name, t.getAttribute("data-what") ? { what: t.getAttribute("data-what") } : {});
    if (t.matches("button.copy")) return send("copy_code", {});
    if (t.matches("button.zoom")) return send("zoom_picture", {});
    var h = t.getAttribute("href") || "", m;
    if (/^mailto:/i.test(h)) {
      var s = "";
      try { s = decodeURIComponent((h.match(/[?&]subject=([^&]*)/) || [])[1] || ""); } catch (x) {}
      if (/^Save me a spot/i.test(s)) return send("join_waitlist", { what: s.replace(/^Save me a spot:\s*/i, "").slice(0, 80) });
      if (/bundle|team or bootcamp/i.test(s)) return send("ask_bundle", { what: s.replace(/^I want in:\s*/i, "").slice(0, 80) });
      if (/^I want in/i.test(s)) return; // the Join buttons count themselves
      return send("email_click", {});
    }
    if (/colab\.research\.google\.com/.test(h)) return send("open_colab", {});
    if ((m = h.match(/^\/courses\/([\w-]+)/)) && location.pathname !== "/courses/" + m[1]) send("select_item", { items: [{ item_id: m[1] }], what: m[1] });
  }, true);

  // Search boxes: wait until they stop typing.
  var typing;
  d.addEventListener("input", function (e) {
    if (!e.target.matches || !e.target.matches("input[type=search]") || hidden()) return;
    clearTimeout(typing);
    var v = e.target;
    typing = setTimeout(function () { var q = tidy(v.value); if (q.length > 2) send("search", { search_term: q }); }, 1500);
  }, true);

  d.addEventListener("play", function (e) { if (e.target.tagName === "VIDEO" && e.target.controls && !e.target._said) { e.target._said = 1; send("video_start", { video_title: e.target.getAttribute("aria-label") || "film" }); } }, true);
  d.addEventListener("ended", function (e) { if (e.target.tagName === "VIDEO" && e.target.controls) send("video_complete", { video_title: e.target.getAttribute("aria-label") || "film" }); }, true);

  var errors = 0;
  w.addEventListener("error", function (e) {
    // Only our own code, and only a few, so one bad visit can't flood the numbers.
    if (errors++ < 3 && e.filename && e.filename.indexOf(location.origin) === 0) send("site_error", { what: tidy(e.message) });
  });

  // Runs on every page, including when people move around without a reload.
  function arrived() {
    if (location.pathname === at) return;
    at = location.pathname;
    if (hidden()) return;
    setTimeout(function () {
      if (location.pathname !== at) return;
      var item = d.querySelector("[data-item]"), q = new URLSearchParams(location.search);
      if (item) {
        var p = Number(item.getAttribute("data-price")) || undefined;
        send("view_item", { currency: "USD", value: p, what: item.getAttribute("data-item"), items: [{ item_id: item.getAttribute("data-item"), item_name: item.getAttribute("data-name"), price: p }] });
        if (q.get("code")) send("coupon_link", { what: item.getAttribute("data-item") });
        if (q.get("left") === "checkout") {
          send("checkout_left", { what: item.getAttribute("data-item") });
          history.replaceState(history.state, "", location.pathname + location.hash); // so a refresh doesn't count again
        }
      }
      if (d.querySelector("[data-missing]")) send("page_not_found", { what: at.slice(0, 80) });
      // Signing in happens on a page we don't measure, so it's counted on the next one.
      try { var n = localStorage.getItem("drlee-signed"); if (n) { localStorage.removeItem("drlee-signed"); n = JSON.parse(n); send(n.name, { method: n.method }); } } catch (x) {}
    }, 600);
  }

  // How far readers get in a chapter.
  if (/^\/books\//.test(location.pathname)) {
    var marks = [25, 50, 75, 100];
    w.addEventListener("scroll", function () {
      var main = d.querySelector("main");
      if (!main || !marks.length) return;
      var r = main.getBoundingClientRect(), pct = ((w.innerHeight - r.top) / r.height) * 100;
      while (marks.length && pct >= marks[0]) send("chapter_progress", { percent: marks.shift(), what: location.pathname });
    }, { passive: true });
  }

  // Live chat tells us when it opens and when someone writes.
  var T = (w.Tawk_API = w.Tawk_API || {});
  T.onChatMaximized = function () { send("chat_open", {}); };
  T.onChatStarted = function () { send("chat_start", {}); };
  arrived();

  fetch("/api/site").then(function (r) { return r.json(); }).then(function (c) { cfg = c; decide(); }).catch(function () {});
})();
