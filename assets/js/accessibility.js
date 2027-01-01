/* PCW accessibility widget — self-hosted. No third-party requests, no cookies.
   Preferences are stored in localStorage only. */
(function () {
  'use strict';
  var KEY = 'pcw-a11y';
  var root = document.documentElement;

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; }
    catch (e) { return {}; }
  }
  function save(prefs) {
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {}
  }
  function apply(prefs) {
    if (prefs.text) root.setAttribute('data-a11y-text', String(prefs.text));
    else root.removeAttribute('data-a11y-text');
    root.setAttribute('data-a11y-contrast', prefs.contrast ? '1' : '0');
    root.setAttribute('data-a11y-links', prefs.links ? '1' : '0');
    root.setAttribute('data-a11y-motion', prefs.motion ? '1' : '0');
  }

  var prefs = load();
  apply(prefs);

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="12" cy="4.5" r="1.9" fill="currentColor" stroke="none"></circle>' +
    '<path d="M4.5 8.5h15"></path>' +
    '<path d="M12 8.5v6"></path>' +
    '<path d="M12 14.5 8.6 20"></path>' +
    '<path d="M12 14.5 15.4 20"></path></svg>';

  function build() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pcw-a11y-toggle';
    btn.id = 'pcw-a11y-toggle';
    btn.setAttribute('aria-label', 'Accessibility options');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'pcw-a11y-panel');
    btn.innerHTML = ICON;

    var panel = document.createElement('div');
    panel.className = 'pcw-a11y-panel';
    panel.id = 'pcw-a11y-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Accessibility options');
    panel.hidden = true;
    panel.innerHTML =
      '<div class="pcw-a11y-panel-head"><h2>Accessibility</h2>' +
      '<button type="button" class="pcw-a11y-close" data-a11y-close aria-label="Close accessibility options">&times;</button></div>' +
      '<p class="pcw-a11y-note">Display options are saved on this device only.</p>' +
      '<div class="pcw-a11y-row"><span class="pcw-a11y-label" id="pcw-a11y-text-label">Text size</span>' +
      '<span class="pcw-a11y-sizes" role="group" aria-labelledby="pcw-a11y-text-label">' +
      '<button type="button" class="pcw-a11y-btn" data-a11y-dec aria-label="Decrease text size">A&minus;</button>' +
      '<button type="button" class="pcw-a11y-btn" data-a11y-level="0">A</button>' +
      '<button type="button" class="pcw-a11y-btn" data-a11y-inc aria-label="Increase text size">A+</button>' +
      '</span></div>' +
      '<div class="pcw-a11y-row"><span class="pcw-a11y-label">High contrast</span>' +
      '<button type="button" class="pcw-a11y-btn" data-a11y-toggle="contrast" aria-pressed="false">Off</button></div>' +
      '<div class="pcw-a11y-row"><span class="pcw-a11y-label">Underline links</span>' +
      '<button type="button" class="pcw-a11y-btn" data-a11y-toggle="links" aria-pressed="false">Off</button></div>' +
      '<div class="pcw-a11y-row"><span class="pcw-a11y-label">Reduce motion</span>' +
      '<button type="button" class="pcw-a11y-btn" data-a11y-toggle="motion" aria-pressed="false">Off</button></div>' +
      '<button type="button" class="pcw-a11y-btn pcw-a11y-reset" data-a11y-reset>Reset all settings</button>';

    document.body.appendChild(panel);
    document.body.appendChild(btn);

    function sync() {
      panel.querySelectorAll('[data-a11y-toggle]').forEach(function (b) {
        var on = !!prefs[b.getAttribute('data-a11y-toggle')];
        b.setAttribute('aria-pressed', String(on));
        b.textContent = on ? 'On' : 'Off';
      });
      var lvl = prefs.text || 0;
      panel.querySelectorAll('[data-a11y-level]').forEach(function (b) {
        var isOn = lvl === 0;
        b.setAttribute('aria-pressed', String(isOn));
        b.setAttribute('aria-label', 'Default text size');
      });
    }

    function open() {
      panel.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      sync();
      var first = panel.querySelector('button');
      if (first) first.focus();
    }
    function close() {
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    }
    function toggle() { panel.hidden ? open() : close(); }

    btn.addEventListener('click', toggle);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) { close(); btn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (panel.hidden) return;
      if (!panel.contains(e.target) && !btn.contains(e.target)) close();
    });

    panel.addEventListener('click', function (e) {
      var t = e.target.closest('button');
      if (!t) return;
      if (t.hasAttribute('data-a11y-inc')) { prefs.text = Math.min(3, (prefs.text || 0) + 1); apply(prefs); save(prefs); sync(); }
      else if (t.hasAttribute('data-a11y-dec')) { prefs.text = Math.max(0, (prefs.text || 0) - 1); apply(prefs); save(prefs); sync(); }
      else if (t.hasAttribute('data-a11y-level')) { prefs.text = 0; apply(prefs); save(prefs); sync(); }
      else if (t.hasAttribute('data-a11y-toggle')) {
        var k = t.getAttribute('data-a11y-toggle');
        prefs[k] = !prefs[k]; apply(prefs); save(prefs); sync();
      } else if (t.hasAttribute('data-a11y-reset')) {
        prefs = {}; apply(prefs); save(prefs); sync();
      }
    });
    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
