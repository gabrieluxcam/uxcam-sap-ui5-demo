# UXCam Web SDK × SAP UI5 Demo

**Live demo (GitHub Pages):**
<https://gabrieluxcam.github.io/uxcam-sap-ui5-demo/launchpad.html>
(standalone To-Do app: [index.html](https://gabrieluxcam.github.io/uxcam-sap-ui5-demo/index.html)).
Sessions recorded there have fully public asset URLs, so replays render anywhere with
no localhost dependency. Redeploy after changes: `npm run build`, strip
`dist/test-resources`, and push `dist/` to the `gh-pages` branch.

A locally-run SAPUI5/Fiori app (based on SAP's official
[openui5-sample-app](https://github.com/SAP/openui5-sample-app), Apache-2.0)
instrumented with the **UXCam Web SDK** to demo session capture, replay, and
privacy masking for SAP BTP / UI5 applications.

Everything runs on `localhost` — nothing is hosted live. Session data still
flows to UXCam's real servers over WSS, so recordings appear in the dashboard
normally.

## Quick start

Requires Node 20+.

```bash
npm install
# 1. Put your UXCam Web app key into BOTH webapp/index.html and
#    webapp/launchpad.html (replace YOUR_APP_KEY_HERE)
npm start
# → http://localhost:8080/launchpad.html   (multi-app launchpad)
# → http://localhost:8080/index.html       (standalone To-Do app)
```

Verify: DevTools → Network → WS should show a Socket.IO connection to
`wss://websdk.uxcam.com` with `appKey`/`sessId` params and periodic binary
`session_data` frames. The session appears in the dashboard a few minutes
after you close the tab / go idle.

## What this demo showcases

Masking is **client-side, DOM-level, and ancestor-inherited** — sensitive data
never leaves the browser.

| # | Feature | Where |
|---|---------|-------|
| 1 | **Auto-masking heuristics** — `<Input type="Email">` and `<Input type="Tel">` are masked with zero config | User Profile dialog (avatar in the shell bar) |
| 2 | **The risk case** — a plain, un-annotated IBAN input records **verbatim** | User Profile dialog |
| 3 | **Field-level masking in UI5** — `CustomData key="uxc" value="obfuscated" writeToDom="true"` renders `data-uxc="obfuscated"` on the control's root element | User Profile dialog (second IBAN) |
| 4 | **Container-level masking** — one `data-uxc` on a Panel masks every descendant; no per-field annotation needed | "Payment details" panel vs. the unmasked "Account overview" panel |
| 5 | **The `sap-ui-static` trap** — UI5 renders dialogs/popovers at the end of `<body>`, *outside* the view subtree, so tagging the app root does NOT cover popups | User Profile dialog (inspect `#sap-ui-static` in Elements) |
| 6 | **URL occlusion** — open `http://localhost:8080/index.html?token=secret123&user=x`; the replay URL shows `token=__occluded__` | Snippet config (`occlusion.queryParams`) in `webapp/index.html` |
| 7 | **Custom events** — `todo_added`, `profile_dialog_opened` land in the dashboard event stream | `webapp/controller/App.controller.js` |
| 8 | **User identity & properties** — `setUserIdentity` / `setUserProperty` on init | `App.controller.js` `onInit` |
| 9 | **One snippet per document** — same-origin iframes and all UI5 components in one DOM are covered by a single install | `webapp/index.html` |

## Occlusion from XML views

The launchpad masks everything by default and opens only the areas that are marked in the
XML views. Open `launchpad.html#/app/forms`, first tab "Occlusion". All data in it is made up.

Config, in the snippet in `webapp/launchpad.html`:

```js
occlusion: {
	mask: ['html', 'input', 'textarea', 'select', '.sapMSlt', '.uxc-mask'],
	unmask: ['.uxc-show']
}
```

- `html` in `mask` masks the whole document, including the popups UI5 renders in `#sap-ui-static`.
- `.uxc-show` in `unmask` makes an area readable again.
- `input`, `textarea`, `select` and `.sapMSlt` (the `sap.m.Select` root) stay masked inside a readable area.
- `.uxc-mask` is a class you can put on any control to mask it.

The nearest marked element at or above a node decides, so a mark on a container covers its children.

| What | XML | Rendered HTML | Result |
|---|---|---|---|
| Readable area | `<Page class="uxc-show">` | `<div class="sapMPage ... uxc-show">` | Text inside is sent readable. A view without the class (Orders) stays masked. |
| One field | `<Input><customData><core:CustomData key="uxc" value="obfuscated" writeToDom="true"/></customData></Input>` | `<div data-uxc="obfuscated" class="sapMInputBase ... sapMInput"><div><input ...></div></div>` | The attribute lands on the control's root `div`, not on the inner `<input>`. The value and what is typed are masked, also with `input` removed from `mask`. |
| One text | `<Text>` with the same `customData` | `<span data-uxc="obfuscated" class="sapMText ...">` | Text is masked. |
| A container | `<VBox>` with the same `customData` | `<div data-uxc="obfuscated" class="sapMFlexBox sapMVBox ...">` | Child `Text`, `Input` and `ObjectStatus` are masked. |
| A class | `<Text class="uxc-mask">` | `<span class="sapMText ... uxc-mask">` | Text is masked. It needs `.uxc-mask` in `mask`. |

`<customData>` needs `xmlns:core="sap.ui.core"` on the view.

Checked in December 2026 with the live SDK script in Chromium against stubbed UXCam servers,
by reading the uploaded data. "Masked" means the readable text is absent from the upload and
letters and digits arrive as `*`.

With this config the launchpad home, To-Do, Orders and Embedded Page showed no readable page
text in the upload either, because none of them carries `.uxc-show`. The standalone
`index.html` has its own snippet and is unchanged.

Observed gaps in that check:

- `sap.m.Select`: in the stubbed runs the upload held two text nodes under the Select's hidden
  `div` (`sapMSltHiddenSelect`), one masked and one with the readable first value, also inside a
  marked container and with `.sapMSlt` in `mask`. A value chosen later was masked.
- `sap.m.ComboBox`: while typing, the suggestion list held readable text nodes next to masked ones.
- Not checked: the date picker popup, value helps, the Shadow DOM tile.

## The launchpad: multiple apps, one SDK install

`launchpad.html` is a portal shell in the spirit of a Fiori Launchpad: a tile
home page that opens **four different apps in the same document**. The UXCam
snippet lives **only in the shell HTML** — none of the apps ship their own —
which answers the "do we install the SDK in every app?" question: one install
per page/document, period.

| Tile | What it is | What it proves about capture |
|------|------------|------------------------------|
| **To-Do List** | The unmodified masking-showcase component, dropped in as-is | Existing UI5 components embed without SDK changes |
| **Forms & Controls** | ~20 control types (date/time pickers, combo boxes, sliders, radio/check, rating, step input...), a data table with statuses and progress bars, a growing list, carousel, expandable panel, message strips, and a **Popups** tab (Dialog, Popover, MessageBox, Toast, ActionSheet, BusyDialog — all `sap-ui-static`) | Capture fidelity across the sap.m control zoo, popup capture outside the view subtree |
| **Forms & Controls → Live Stress tab** | A switch that drives 4 model mutations per second (counter, progress bar, slider, status, capped log list) plus an "Add 100 rows" burst | UI5's aggressive re-rendering under sustained mutation load — watch bandwidth in the WS frames |
| **Orders** | List → detail navigation with element binding, per-order hash routes (`#/app/orders/order/4711`), a **container-masked Customer tab**, and a notes TextArea | SPA route changes appear on the replay timeline; masking composes with navigation |
| **Embedded Page** | A same-origin iframe whose document has **no snippet**, containing an email input and a `data-uxc` block | The parent SDK captures same-origin iframes automatically, masking rules included |
| **Shadow DOM** | A native web component (red dashed card) rendering into a shadow root, next to an identical light-DOM card (green) | The honesty slide: shadow DOM is NOT captured — the red card is an empty hole in the replay, the green twin replays fully. Relevant for UI5 *Web Components*; classic UI5 is light DOM and unaffected |

Navigation is hash-based (`#/home`, `#/app/{id}`), so tile opens, browser
back/forward, and in-app drill-downs all show up as URL changes in the replay.
The shell also fires `app_opened` / `order_opened` / `live_stress_toggled`
custom events.

## UI5 integration pattern (the one-liner for customers)

Masking any UI5 control, field or container:

```xml
<Input value="DE89 3704 0044 0532 0130 00">
    <customData>
        <core:CustomData key="uxc" value="obfuscated" writeToDom="true"/>
    </customData>
</Input>
```

## Demo runbook

1. `npm start`, open `http://localhost:8080/launchpad.html?token=secret123&user=x` in Chrome (not headless/automated — bot UAs are skipped).
2. Scripted flow:
   - **To-Do tile**: add a couple of todos → search/filter → open the profile dialog (avatar, top right) → type into each input → scroll the masked/unmasked panels.
   - **Orders tile**: open an order → flip through Items / Customer (masked) / Notes tabs → type a note → back → open another order → browser back button.
   - **Forms & Controls tile**: fill a few inputs on the Inputs tab → open every popup on the Popups tab → turn on Live Stress for ~30 seconds → "Add 100 rows" on the Data tab → scroll the growing list.
   - **Embedded tile**: type in the iframe inputs, click the counter button.
   - Resize the window somewhere along the way.
3. Close the tab, wait a few minutes for the session to finalize, then replay it from the dashboard **on this machine with `npm start` still running** (see caveats).

## Why replays stay styled

- **`uxcam-css-inline.js`** (loaded by both entry pages) copies every same-origin
  stylesheet `<link>` into a literal `<style>` tag with `url()` values rebased.
  Plain `<style>` text is captured as ordinary DOM by every SDK and replay-player
  version — no proxy fetch, no special CSS events — so replays stay styled on any
  player build. UI5 must be served **same-origin** for this (as configured:
  `resources/sap-ui-core.js` via `ui5 serve` / the built `dist/`), because the
  browser blocks `cssRules` access on cross-origin sheets.
- The SDK's **`recordStylesheets`** option is **on by default** (`?uxcss=off`
  disables): it inlines all same-origin CSS into the recording stream, and the
  app.uxcam.com player consumes it (`[CSS INLINE]` in the player console). Tara's
  player (tara.uxcam.com) doesn't yet — it drops those events as "Unknown change
  type" and its `/css-proxy` endpoint 404s — which is exactly what the
  `uxcam-css-inline.js` `<style>` fallback covers.
- Images/SVGs/videos are always fetched from their original URLs at replay time —
  recording on the public GitHub Pages URL keeps those working everywhere; on
  localhost, only the tiny UI5 logo is affected.

## Caveats / gotchas

| Caveat | Mitigation |
|--------|------------|
| App key may have a **domain allowlist** | Add `localhost`, or use a dedicated demo key; verify a localhost session lands in the dashboard *before* demo day |
| Transport is **WebSocket-only** (no fallback) | Corporate Wi-Fi/VPN blocking WSS = silent no-record. Test on the venue network; keep a hotspot fallback |
| Mixed content: HTTPS dashboard + `http://localhost` assets | Chrome treats localhost as a secure context — demo in Chrome |
| Session **reconnection window** (~5 min) | Reload continues the same session; SDK re-inits on user gesture. For a clean new session clear `sessionStorage` keys `uxcam:0.1:*` |
| **Bot detection** | Record manually, never via Playwright/Selenium |
| **Shadow DOM not captured** | UI5 *Web Components* (`<ui5-input>`) won't replay; classic UI5 controls (light DOM) are fine |
| Plain text inputs record **verbatim** | That's the demo narrative — but don't type real personal data while recording |
| UI5 re-renders aggressively; sessions hard-capped at 50 MB | Irrelevant for a short demo; POC sizing note |

## License

Based on [SAP/openui5-sample-app](https://github.com/SAP/openui5-sample-app),
licensed under Apache-2.0 (see `LICENSE.txt`). Demo instrumentation changes by
UXCam.
