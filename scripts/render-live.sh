#!/usr/bin/env bash
# Regenerates live.svg — the "live" card on the profile README.
# Runs from GitHub Actions every 30 minutes.
set -euo pipefail

TZ_NAME="${TZ_NAME:-Asia/Yangon}"
export TZ="$TZ_NAME"

out="${1:-live.svg}"

now_hm="$(date '+%H:%M')"
now_date="$(date '+%a %d %b %Y')"
epoch="$(date +%s)"

statuses=(
  "compiling something nobody asked for"
  "reading logs like tea leaves"
  "shipping to main without fear"
  "hunting bugs in the dark"
  "refactoring at 3am, regretting nothing"
  "CTF boxes: cleared"
  "turning coffee into commits"
  "somewhere between recon and sleep"
  "nobody saw the 404 coming"
)
status="${statuses[$(( (epoch / 1800) % ${#statuses[@]} ))]}"

# days since first commit, for the "streak" line
epoch_anchor="$(date -u -d '2026-01-01' +%s)"
days=$(( (epoch - epoch_anchor) / 86400 ))

cat >"$out" <<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 132" width="460" height="132" role="img" aria-label="Live status card">
  <defs>
    <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b1020"/>
      <stop offset="100%" stop-color="#141033"/>
    </linearGradient>
    <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#22d3ee"/>
      <stop offset="50%" stop-color="#a78bfa"/>
      <stop offset="100%" stop-color="#f472b6"/>
    </linearGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="2.5"/></filter>
  </defs>

  <rect x="1" y="1" width="458" height="130" rx="12" fill="url(#lg)" stroke="url(#bar)" stroke-opacity=".45"/>
  <rect x="1" y="1" width="458" height="3" rx="2" fill="url(#bar)">
    <animate attributeName="opacity" values=".5;1;.5" dur="3s" repeatCount="indefinite"/>
  </rect>

  <g font-family="ui-monospace, SFMono-Regular, Menlo, monospace">
    <circle cx="26" cy="32" r="4.5" fill="#22d3ee" filter="url(#blur)">
      <animate attributeName="opacity" values="1;.1;1" dur="1.5s" repeatCount="indefinite"/>
    </circle>
    <circle cx="26" cy="32" r="3" fill="#67e8f9"/>

    <text x="42" y="37" fill="#67e8f9" font-size="11" letter-spacing="4">LIVE</text>
    <text x="430" y="37" fill="#64748b" font-size="10.5" text-anchor="end" letter-spacing="1">${TZ_NAME}</text>

    <text x="26" y="74" fill="#e2e8f0" font-size="26" font-weight="700" letter-spacing="1.5">${now_hm}</text>
    <text x="118" y="74" fill="#94a3b8" font-size="12.5" letter-spacing=".5">${now_date}</text>

    <rect x="26" y="86" width="408" height="1" fill="url(#bar)" opacity=".35"/>

    <text x="26" y="108" fill="#a5b4fc" font-size="11.5" letter-spacing=".3">$(printf '%s' "$status" | sed 's/&/\&amp;/g')</text>
    <text x="430" y="108" fill="#475569" font-size="10.5" text-anchor="end">day ${days}</text>
  </g>
</svg>
SVG

echo "wrote $out at ${now_hm} ${now_date}"
