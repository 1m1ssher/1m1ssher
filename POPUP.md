# Popup on GitHub load — install guide

A styled popup that appears when a GitHub page loads in **your** browser.

GitHub strips `<script>` and `<style>` from READMEs, so no profile page can run
JavaScript for visitors. Anything that *actually* pops up has to live in your
browser. Two options, same popup.

---

## Option A — userscript (Tampermonkey / Violentmonkey)

1. Install [Tampermonkey](https://www.tampermonkey.net/) (Chrome, Edge, Firefox, Safari).
2. Open the raw script:
   <https://raw.githubusercontent.com/1m1ssher/1m1ssher/main/scripts/github-popup.user.js>
3. Tampermonkey → **Create a new script**, paste, save.

Fires on every `github.com/*` page.

## Option B — unpacked Chrome extension (no userscript manager)

```bash
git clone https://github.com/1m1ssher/1m1ssher.git
```

Then in Chrome/Edge:

1. `chrome://extensions`
2. Enable **Developer mode**
3. **Load unpacked** → select the `extension/` folder

Fires on every `github.com/*` page.

---

## Settings

Both builds start with this block — edit it, no other changes needed:

```js
window.__POPUP_CONFIG = {
  scope: "all",            // "all" | "profile" | "home"
  onlyPaths: null,         // e.g. ["/1m1ssher"] to restrict to exact paths
  oncePerSession: false,   // false = every page load / reload
  delayMs: 350,
  nativeAlert: false,      // true = plain browser alert() instead
  heading: "Welcome, operator.",
  lines: ["You have entered a restricted profile.", "integrity check · passed · 0 warnings"]
};
```

| Want | Set |
|---|---|
| Only on your profile | `scope: "profile"` |
| Only on the homepage | `scope: "home"` |
| Only on `/1m1ssher` and `/pulls` | `onlyPaths: ["/1m1ssher", "/pulls"]` |
| Once per tab, not every click | `oncePerSession: true` |
| Old-school blocking alert | `nativeAlert: true` |

Rebuild both files after editing `scripts/popup-body.js`:

```bash
bash scripts/build-popups.sh
```

---

## What does not work (tried / ruled out)

| Approach | Why not |
|---|---|
| JS in the profile README | GitHub sanitizes `<script>`, `<style>`, `on*` attributes |
| Bookmarklet | GitHub's CSP blocks inline script execution on `github.com` |
| GitHub Pages trick | Pages is a different origin; it cannot inject into `github.com` |
| Anything server-side | The popup has to run in your browser, not on GitHub's servers |

## Verified

- `/1m1ssher`, `/BaaRai/ARTEX`, `/settings/profile` — popup renders at all three
- Chrome extension loaded via `--load-extension` — popup renders
- `Esc`, the × button, and clicking the backdrop all close it
- `prefers-reduced-motion` disables the animation
