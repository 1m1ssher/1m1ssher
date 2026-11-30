#!/usr/bin/env bash
# Regenerates the userscript and the extension content script from
# scripts/popup-body.js so there is only one copy of the popup code.
set -euo pipefail
cd "$(dirname "$0")/.."

body="$(cat scripts/popup-body.js)"

config_block='// ---- settings: edit these ----
window.__POPUP_CONFIG = {
  scope: "all",            // "all" | "profile" | "home"
  onlyPaths: null,         // e.g. ["/1m1ssher"] to restrict to exact paths
  oncePerSession: false,   // false = every page load / reload
  delayMs: 350,
  nativeAlert: false,      // true = plain browser alert() instead
  heading: "Welcome, operator.",
  lines: ["You have entered a restricted profile.", "integrity check · passed · 0 warnings"]
};
// ------------------------------'

# --- userscript: every github.com page --------------------------------------
{
  cat <<'HDR'
// ==UserScript==
// @name         anime popup for github
// @namespace    local.1m1ssher.popup
// @version      2.0
// @description  Shows an anime-styled popup on GitHub page loads.
// @match        https://github.com/*
// @run-at       document-end
// @grant        none
// ==/UserScript==

HDR
  printf '%s\n\n' "$config_block"
  printf '%s\n' "$body"
} > scripts/github-popup.user.js

# --- extension content script ----------------------------------------------
{
  printf '%s\n\n' "$config_block"
  printf '%s\n' "$body"
} > extension/content.js

chmod +x scripts/*.sh 2>/dev/null || true
node --check scripts/github-popup.user.js
node --check extension/content.js
echo "built: scripts/github-popup.user.js, extension/content.js"
