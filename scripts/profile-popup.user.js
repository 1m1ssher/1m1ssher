// ==UserScript==
// @name         1m1ssher profile popup
// @namespace    local.1m1ssher.popup
// @version      1.0
// @description  Shows an anime-styled popup every time the profile page loads.
// @match        https://github.com/1m1ssher
// @match        https://github.com/1m1ssher/
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  // true  -> popup appears once per browser tab session
  // false -> popup appears on every single page load / reload (default)
  const ONCE_PER_SESSION = false;

  if (!/^\/1m1ssher\/?$/.test(location.pathname)) return;
  if (ONCE_PER_SESSION && sessionStorage.getItem('popup-shown') === '1') return;
  if (ONCE_PER_SESSION) sessionStorage.setItem('popup-shown', '1');

  const mount = () => {
    const host = document.createElement('div');
    host.id = 'anime-popup-host';
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;';
    const root = host.attachShadow({ mode: 'open' });

    root.innerHTML = `
      <style>
        :host { all: initial; }
        .backdrop {
          position: fixed; inset: 0;
          background: rgba(4, 7, 18, .72);
          backdrop-filter: blur(3px);
          display: grid; place-items: center;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          animation: fade .28s ease-out both;
        }
        .card {
          width: min(430px, 92vw);
          border-radius: 14px;
          background: linear-gradient(145deg, #0e1430, #12102b 55%, #1a0f2e);
          border: 1.5px solid transparent;
          background-clip: padding-box;
          position: relative;
          box-shadow: 0 24px 80px rgba(0,0,0,.75), 0 0 0 1px rgba(167,139,250,.35);
          transform-origin: 50% 60%;
          animation: pop .45s cubic-bezier(.2,.9,.3,1.1) both;
          overflow: hidden;
        }
        .card::before {
          content: ""; position: absolute; inset: 0; border-radius: 14px; padding: 1.5px;
          background: linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6);
          -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
          -webkit-mask-composite: xor; mask-composite: exclude;
          pointer-events: none;
        }
        .bar {
          display: flex; align-items: center; gap: 8px;
          padding: 10px 14px; background: rgba(10,15,36,.9);
          border-bottom: 1px solid rgba(167,139,250,.35);
        }
        .dot { width: 9px; height: 9px; border-radius: 50%; }
        .r { background: #f87171 } .y { background: #fbbf24 } .g { background: #34d399 }
        .title {
          margin-left: 6px; font-size: 10.5px; letter-spacing: 2.4px;
          color: #7dd3fc; text-transform: uppercase;
        }
        .close {
          margin-left: auto; background: none; border: 0; cursor: pointer;
          color: #94a3b8; font-size: 18px; line-height: 1; padding: 2px 4px;
          border-radius: 6px; transition: .15s;
        }
        .close:hover { color: #67e8f9; background: rgba(34,211,238,.12); }
        .body { padding: 22px 22px 20px; }
        h2 {
          margin: 0 0 10px; font-size: 17px; font-weight: 700;
          color: #e2e8f0; letter-spacing: .3px;
        }
        p { margin: 0 0 8px; font-size: 12.5px; line-height: 1.55; color: #94a3b8; }
        .dim { color: #64748b; font-size: 11.5px; }
        .bar-line {
          margin-top: 16px; height: 4px; border-radius: 2px; background: #1e293b; overflow: hidden;
        }
        .bar-line > i {
          display: block; height: 100%; width: 40%;
          background: linear-gradient(90deg, #22d3ee, #f472b6);
          animation: load 2.6s ease-in-out infinite;
        }
        .foot {
          margin-top: 14px; display: flex; align-items: center; gap: 7px;
          font-size: 10px; letter-spacing: 1.6px; color: #475569; text-transform: uppercase;
        }
        .pulse {
          width: 7px; height: 7px; border-radius: 50%; background: #22d3ee;
          box-shadow: 0 0 10px #22d3ee; animation: blink 1.6s ease-in-out infinite;
        }
        @keyframes fade { from { opacity: 0 } to { opacity: 1 } }
        @keyframes pop {
          from { opacity: 0; transform: translateY(18px) scale(.94); }
          60%  { opacity: 1; transform: translateY(-3px) scale(1.012); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes load { 0% { width: 4% } 60% { width: 82% } 100% { width: 100% } }
        @keyframes blink { 0%,100% { opacity: 1 } 50% { opacity: .15 } }
        @media (prefers-reduced-motion: reduce) {
          .card, .backdrop, .bar-line > i, .pulse { animation: none !important; }
        }
      </style>

      <div class="backdrop" part="backdrop">
        <div class="card" role="dialog" aria-modal="true" aria-labelledby="popup-title">
          <div class="bar">
            <span class="dot r"></span><span class="dot y"></span><span class="dot g"></span>
            <span class="title">System :: Notice</span>
            <button class="close" aria-label="Close">×</button>
          </div>
          <div class="body">
            <h2 id="popup-title">Welcome, operator.</h2>
            <p>You have entered a restricted profile.</p>
            <p class="dim">integrity check · passed · 0 warnings</p>
            <div class="bar-line"><i></i></div>
            <div class="foot"><span class="pulse"></span> session established</div>
          </div>
        </div>
      </div>
    `;

    const close = () => {
      const b = root.querySelector('.backdrop');
      b.style.transition = 'opacity .18s ease';
      b.style.opacity = '0';
      setTimeout(() => host.remove(), 190);
      document.removeEventListener('keydown', onKey);
    };
    const onKey = (e) => { if (e.key === 'Escape') close(); };

    root.querySelector('.close').addEventListener('click', close);
    root.querySelector('.backdrop').addEventListener('click', (e) => {
      if (e.target.classList.contains('backdrop')) close();
    });
    document.addEventListener('keydown', onKey);

    (document.body || document.documentElement).appendChild(host);
    root.querySelector('.close').focus();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
