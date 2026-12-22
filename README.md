# UXCam Web SDK × SAP UI5 demo

A small SAP UI5 (OpenUI5) application with the [UXCam Web SDK](https://developer.uxcam.com/docs/quick-start-web)
installed, to try session recording and masking ("occlusion") on UI5 controls. It is based on
SAP's [openui5-sample-app](https://github.com/SAP/openui5-sample-app). All data in it is made up.

It has two entry pages:

- `launchpad.html`: a tile page that opens several UI5 apps in the same document, in the
  spirit of a Fiori Launchpad. This is the page to start with.
- `index.html`: the To-Do sample app on its own.

Nothing is recorded until you give the demo your own UXCam web app key. No key is stored in
this repository.

## Run it locally

Requires Node.js 20.11 or later (or 22 and later) and npm.

```bash
git clone https://github.com/gabrieluxcam/uxcam-sap-ui5-demo.git
cd uxcam-sap-ui5-demo
npm install
npm start
```

Then open:

- <http://localhost:8080/launchpad.html>
- <http://localhost:8080/index.html>

`npm start` runs `ui5 serve --port 8080`. UI5 itself is downloaded by the UI5 tooling on the
first start, so the first start needs internet access.

## Use your own app key

The demo records to the UXCam web app whose key you give it.

1. **Find the key.** It is the key in the web snippet UXCam shows for your app; the
   [Quick Start](https://developer.uxcam.com/docs/quick-start-web) points to
   <https://app.uxcam.com/integration>. Keys for EU apps contain `-eu-` and work unchanged.
2. **Give it to the demo**, in one of two ways:
   - Type it in the bar at the top of the page and press **Save**.
   - Or open the page once with the key in the address:
     `http://localhost:8080/launchpad.html?appKey=YOUR_APP_KEY`. The key is saved and then
     removed from the address.
3. The page reloads and loads the SDK. A small control at the bottom right shows
   "Recording to app …" with the last four characters of the key.

To use another key, press **Change**. To stop recording, press **Clear**: the key is removed
and the SDK is not loaded from the next page load on.

Where the key lives:

- Only in your browser, in `localStorage` under `uxcamDemoAppKey`, for the address you opened
  (so `localhost:8080` and a hosted copy each have their own).
- Without a key the page does not request the SDK script at all.
- The key bar is marked `data-uxc="obfuscated"`, so its text is masked in recordings.

Both pages share one script for this, `webapp/uxcam-key.js`. Each page sets its SDK options in
`window.uxcDemoOptions` first. `webapp/embedded.html` is shown inside the launchpad as a
same-origin iframe; it has no snippet and no key handling of its own.

### Check that it records

Open the browser's developer tools, **Network** tab, and reload. With a key you see the SDK
script from `websdk-recording.uxcam.com`, then a `POST` to a host ending in
`verifysession.uxcam.com` (`.eu.verifysession.uxcam.com` for an EU key), then uploads.
Without a key none of these appear.

Automated browsers (for example Playwright or Selenium, or a headless browser) are not
recorded by the SDK. Use a normal browser window.

## What is in the demo

| Launchpad tile | Content |
|---|---|
| To-Do List | The To-Do sample app, with a user profile dialog that holds a few form fields and two panels |
| Forms & Controls | An "Occlusion" tab (see below), about 20 input controls, a table and a growing list, layout and media controls, popups (dialog, popover, message box, toast, action sheet, busy dialog) and a tab that updates the page several times per second |
| Orders | A list with a detail page per order and its own address (`#/app/orders/order/4711`) |
| Embedded Page | `embedded.html` in a same-origin iframe |
| Shadow DOM | A web component that renders into a shadow root, next to the same card in normal DOM |

The launchpad has **one** SDK install, in `launchpad.html`. The apps render into that same
document and have no snippet of their own. Navigation is by address (`#/home`, `#/app/{id}`).

The apps send a few custom events through `window.uxc.event(...)` when the SDK is loaded
(`app_opened`, `order_opened`, `todo_added` and others); see the controllers.

Labels that say "no mark" sit on fields without any occlusion mark. What is recorded for them
depends on the page: `launchpad.html` masks everything outside `.uxc-show`, `index.html` sets
no mask list.

For what the SDK masks by default and all masking options, see UXCam's
[occlusion documentation](https://developer.uxcam.com/docs/occlusion-hide-sensitive-data).
Do not type real personal data into the demo while it records.

## Occlusion from XML views

The launchpad masks everything by default and opens only the areas that are marked in the
XML views. Open `launchpad.html#/app/forms`, first tab "Occlusion". All data in it is made up.

Config, in `window.uxcDemoOptions` in `webapp/launchpad.html`:

```js
occlusion: {
	mask: ['html', 'input', 'textarea', 'select', '.sapMSlt', '.uxc-mask'],
	unmask: ['.uxc-show']
}
```

- `html` in `mask` applies the mask to the whole document. UI5 renders dialogs outside the view, in `#sap-ui-static`; in the check, the text of a `Dialog` and a `MessageBox` was masked this way.
- `.uxc-show` in `unmask` makes an area readable again.
- `input`, `textarea` and `select` keep field values masked inside a readable area.
- `.sapMSlt` targets the root element of `sap.m.Select`.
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
`index.html` has its own options and does not use this config.

The example covers `Text`, `Input`, `ObjectStatus` and a container. Other controls (dropdowns,
combo boxes, date pickers, value helps) are not part of it; check them in your own app.

## Other files

- `webapp/uxcam-css-inline.js` copies same-origin stylesheets into `<style>` tags in the page.
  The SDK option `recordStylesheets` is on in both pages; add `?uxcss=off` to the address to
  turn it off.
- `npm run build` writes a static copy to `dist/` that any web server can host.

## License

Based on [SAP/openui5-sample-app](https://github.com/SAP/openui5-sample-app),
licensed under Apache-2.0 (see `LICENSE.txt`). Demo instrumentation changes by
UXCam.
