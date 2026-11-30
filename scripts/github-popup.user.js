// ==UserScript==
// @name         anime popup for github
// @namespace    local.1m1ssher.popup
// @version      2.0
// @description  Shows an anime-styled popup on GitHub page loads.
// @match        https://github.com/*
// @run-at       document-end
// @grant        none
// ==/UserScript==

// ---- settings: edit these ----
window.__POPUP_CONFIG = {
  scope: "all",            // "all" | "profile" | "home"
  onlyPaths: null,         // e.g. ["/1m1ssher"] to restrict to exact paths
  oncePerSession: false,   // false = every page load / reload
  delayMs: 350,
  nativeAlert: false,      // true = plain browser alert() instead
  heading: "Welcome, operator.",
  lines: ["You have entered a restricted profile.", "integrity check · passed · 0 warnings"]
};
// ------------------------------

/* Shared popup body.
 *
 * Injected by:
 *   - scripts/github-popup.user.js   (Tampermonkey, all of github.com)
 *   - extension/content.js           (unpacked Chrome extension)
 *
 * Configure via window.__POPUP_CONFIG before this file runs, e.g.
 *   <script>window.__POPUP_CONFIG = { onlyPaths: ['/1m1ssher'], oncePerSession: false }</script>
 *
 * Defaults below apply when nothing is set.
 */
(function () {
  'use strict';

  var DEFAULTS = {
    // 'all'     -> every github.com page
    // 'profile' -> only the profile page /1m1ssher
    // 'home'    -> only github.com/
    scope: 'all',
    onlyPaths: null,        // e.g. ['/1m1ssher'] — overrides scope when set
    oncePerSession: false,  // false = every page load / reload
    delayMs: 350,           // let the page paint first
    nativeAlert: false,     // true = real browser alert() instead of the styled box
    title: 'System :: Notice',
    heading: 'Welcome, operator.',
    lines: [
      'You have entered a restricted profile.',
      'integrity check · passed · 0 warnings'
    ]
  };

  var cfg = Object.assign({}, DEFAULTS, window.__POPUP_CONFIG || {});

  function pathAllowed() {
    var p = location.pathname;
    if (cfg.onlyPaths && cfg.onlyPaths.length) {
      return cfg.onlyPaths.some(function (x) { return p === x || p === x + '/'; });
    }
    if (cfg.scope === 'profile') return /^\/1m1ssher\/?$/.test(p);
    if (cfg.scope === 'home') return p === '/';
    return true; // 'all'
  }

  function run() {
    if (!pathAllowed()) return;
    if (cfg.oncePerSession) {
      if (sessionStorage.getItem('anime-popup-shown') === '1') return;
      sessionStorage.setItem('anime-popup-shown', '1');
    }

    if (cfg.nativeAlert) {
      setTimeout(function () {
        alert(cfg.heading + '\n\n' + cfg.lines.join('\n'));
      }, cfg.delayMs);
      return;
    }

    setTimeout(mount, cfg.delayMs);
  }

  function mount() {
    if (document.getElementById('anime-popup-host')) return;

    var host = document.createElement('div');
    host.id = 'anime-popup-host';
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;';
    var root = host.attachShadow({ mode: 'open' });

    root.innerHTML = [
      '<style>',
      ':host{all:initial}',
      '.backdrop{position:fixed;inset:0;background:rgba(4,7,18,.72);backdrop-filter:blur(3px);',
      'display:grid;place-items:center;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;',
      'animation:fade .28s ease-out both}',
      '.card{width:min(430px,92vw);border-radius:14px;',
      'background:linear-gradient(145deg,#0e1430,#12102b 55%,#1a0f2e);position:relative;',
      'box-shadow:0 24px 80px rgba(0,0,0,.75),0 0 0 1px rgba(167,139,250,.35);',
      'animation:pop .45s cubic-bezier(.2,.9,.3,1.1) both;overflow:hidden}',
      '.card:before{content:"";position:absolute;inset:0;border-radius:14px;padding:1.5px;',
      'background:linear-gradient(90deg,#22d3ee,#a78bfa,#f472b6);',
      '-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);',
      '-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}',
      '.bar{display:flex;align-items:center;gap:8px;padding:10px 14px;',
      'background:rgba(10,15,36,.9);border-bottom:1px solid rgba(167,139,250,.35)}',
      '.dot{width:9px;height:9px;border-radius:50%}',
      '.r{background:#f87171}.y{background:#fbbf24}.g{background:#34d399}',
      '.title{margin-left:6px;font-size:10.5px;letter-spacing:2.4px;color:#7dd3fc;text-transform:uppercase}',
      '.close{margin-left:auto;background:none;border:0;cursor:pointer;color:#94a3b8;',
      'font-size:18px;line-height:1;padding:2px 4px;border-radius:6px;transition:.15s}',
      '.close:hover{color:#67e8f9;background:rgba(34,211,238,.12)}',
      '.body{padding:22px 22px 20px}',
      'h2{margin:0 0 10px;font-size:17px;font-weight:700;color:#e2e8f0;letter-spacing:.3px}',
      'p{margin:0 0 8px;font-size:12.5px;line-height:1.55;color:#94a3b8}',
      '.dim{color:#64748b;font-size:11.5px}',
      '.bar-line{margin-top:16px;height:4px;border-radius:2px;background:#1e293b;overflow:hidden}',
      '.bar-line>i{display:block;height:100%;width:40%;',
      'background:linear-gradient(90deg,#22d3ee,#f472b6);animation:load 2.6s ease-in-out infinite}',
      '.foot{margin-top:14px;display:flex;align-items:center;gap:7px;font-size:10px;',
      'letter-spacing:1.6px;color:#475569;text-transform:uppercase}',
      '.pulse{width:7px;height:7px;border-radius:50%;background:#22d3ee;',
      'box-shadow:0 0 10px #22d3ee;animation:blink 1.6s ease-in-out infinite}',
      '@keyframes fade{from{opacity:0}to{opacity:1}}',
      '@keyframes pop{from{opacity:0;transform:translateY(18px) scale(.94)}',
      '60%{opacity:1;transform:translateY(-3px) scale(1.012)}',
      'to{opacity:1;transform:translateY(0) scale(1)}}',
      '@keyframes load{0%{width:4%}60%{width:82%}100%{width:100%}}',
      '@keyframes blink{0%,100%{opacity:1}50%{opacity:.15}}',
      '@media (prefers-reduced-motion:reduce){.card,.backdrop,.bar-line>i,.pulse{animation:none!important}}',
      '</style>',
      '<div class="backdrop">',
      '<div class="card" role="dialog" aria-modal="true" aria-labelledby="popup-title">',
      '<div class="bar"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span>',
      '<span class="title">' + esc(cfg.title) + '</span>',
      '<button class="close" aria-label="Close">\u00d7</button></div>',
      '<div class="body"><h2 id="popup-title">' + esc(cfg.heading) + '</h2>',
      cfg.lines.map(function (l, i) {
        return '<p class="' + (i > 0 ? 'dim' : '') + '">' + esc(l) + '</p>';
      }).join(''),
      '<div class="bar-line"><i></i></div>',
      '<div class="foot"><span class="pulse"></span> session established</div>',
      '</div></div></div>'
    ].join('');

    function esc(s) {
      return String(s).replace(/[&<>"]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
      });
    }

    function close() {
      var b = root.querySelector('.backdrop');
      b.style.transition = 'opacity .18s ease';
      b.style.opacity = '0';
      setTimeout(function () { host.remove(); }, 190);
      document.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }

    root.querySelector('.close').addEventListener('click', close);
    root.querySelector('.backdrop').addEventListener('click', function (e) {
      if (e.target.classList.contains('backdrop')) close();
    });
    document.addEventListener('keydown', onKey);

    (document.body || document.documentElement).appendChild(host);
    root.querySelector('.close').focus();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run, { once: true });
  } else {
    run();
  }
})();
