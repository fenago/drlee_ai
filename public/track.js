// Visitor measuring for drlee.ai: Google Analytics and PostHog, each only if it's set up in the admin.
// Used by the Next.js pages and by the book chapters.
// Never runs for staff, in the admin, on the sign-in page, for anyone who said no,
// or for browsers that send a "don't sell or share my data" signal.
(function () {
  var w = window, d = document, cfg = null, on = false, paused = false;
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

  function start() {
    if (on || !cfg) return;
    on = true;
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
    if (yes) { paused = false; if (cfg && cfg.ga) w["ga-disable-" + cfg.ga] = false; blocked() || hidden() || start(); return; }
    w.trackQ = [];
    moved();
    d.cookie.split(";").forEach(function (c) {
      var n = c.split("=")[0].trim();
      if (/^(_ga|ph_)/.test(n)) ["", "; domain=.drlee.ai"].forEach(function (dom) { d.cookie = n + "=; path=/; max-age=0" + dom; });
    });
  }

  function banner() {
    if (d.getElementById("measuring")) return;
    var b = d.createElement("section");
    b.id = "measuring";
    b.setAttribute("aria-label", "Privacy choices");
    b.style.cssText = "position:fixed;left:16px;right:16px;bottom:16px;max-width:460px;z-index:70;background:#161B22;color:#fff;border:1px solid #ffffff40;border-radius:16px;padding:20px;font:16px/1.5 inherit;box-shadow:0 20px 50px #0008";
    b.innerHTML = '<p style="margin:0">Can we measure how you use this site? It helps us make it better. We use Google Analytics and PostHog, and never for ads. <a href="/privacy-policy" style="color:#61D8FE;text-decoration:underline">Privacy policy</a></p><div style="display:flex;gap:10px;margin-top:14px"><button type="button">Yes, that\'s fine</button><button type="button">No thanks</button></div>';
    var bs = b.querySelectorAll("button");
    [0, 1].forEach(function (i) {
      bs[i].style.cssText = "flex:1;min-height:46px;border-radius:12px;border:1px solid #fff;background:#fff;color:#0D1117;font:inherit;font-weight:600;cursor:pointer";
      bs[i].addEventListener("click", function () { say(i === 0); });
    });
    d.body.appendChild(b);
  }
  w.privacyChoices = banner;

  function decide() {
    if (!cfg || (!cfg.ga && !cfg.posthog) || blocked() || hidden()) return;
    var c = get(CHOICE);
    if (c === "no") return;
    if (c === "yes" || !cfg.ask) return start();
    banner();
  }

  fetch("/api/site").then(function (r) { return r.json(); }).then(function (c) { cfg = c; decide(); }).catch(function () {});
})();
