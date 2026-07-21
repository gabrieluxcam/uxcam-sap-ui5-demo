# UXCam Web SDK × SAP UI5 Demo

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
# 1. Put your UXCam Web app key into webapp/index.html
#    (replace YOUR_APP_KEY_HERE)
npm start
# → http://localhost:8080/index.html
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

1. `npm start`, open `http://localhost:8080/index.html?token=secret123&user=x` in Chrome (not headless/automated — bot UAs are skipped).
2. Scripted flow: add a couple of todos → search/filter → open the profile dialog (avatar, top right) → type into each input → scroll the masked/unmasked panels → resize the window.
3. Close the tab, wait a few minutes for the session to finalize, then replay it from the dashboard **on this machine with `npm start` still running** (see caveats).

## Why replays are portable-ish

- UI5 framework CSS loads from the **public CDN** (`sdk.openui5.org`, pinned to `1.136.7`) — replay styling works on any machine.
- The app's own CSS is **inlined** into `index.html`, so it's captured into the snapshot itself.
- Remaining local assets (the tiny UI5 logo) are absolutized to `http://localhost:8080/...` — replays fetch them only while the dev server runs on the viewing machine.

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
