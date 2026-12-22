# UXCam Web SDK × SAP UI5 demo

A small SAP UI5 (OpenUI5) application with the [UXCam Web SDK](https://developer.uxcam.com/docs/quick-start-web)
installed, to try session recording and masking ("occlusion") on UI5 controls. It is based on
SAP's [openui5-sample-app](https://github.com/SAP/openui5-sample-app). All data in it is made up.

It has two entry pages:

- `launchpad.html`: a tile page that opens several UI5 apps in the same document, in the
  spirit of a Fiori Launchpad. This is the page to start with.
- `index.html`: the To-Do sample app on its own.

The files of the demo contain no UXCam app key. A copy you run from these files loads the SDK
only after you give it your own web app key.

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
   "App key …1234 set", with the last four characters of your key.

To use another key, press **Change**. To remove it, press **Clear**: the page reloads and the
SDK is not loaded any more.

Where the key lives:

- Only in your browser, in `localStorage` under `uxcamDemoAppKey`. Browsers keep `localStorage`
  per origin (scheme, host and port), so `http://localhost:8080` and any other address each
  have their own saved key.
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
| Forms & Controls | An "Occlusion" tab (see below) with two fragments and data bound at runtime, about 20 input controls, a table and a growing list, layout and media controls, popups (dialog, popover, message box, toast, action sheet, busy dialog) and a tab that updates the page several times per second |
| Orders | A list page and a detail page per order with its own address (`#/app/orders/order/4711`). The list page carries no occlusion mark |
| Embedded Page | `embedded.html` in a same-origin iframe |
| Shadow DOM | A web component that renders into a shadow root, next to the same card in normal DOM. `?shadow=on` turns on the SDK option `recordShadowDom` |

The launchpad has **one** SDK install, in `launchpad.html`. The apps render into that same
document and have no snippet of their own. Navigation is by address (`#/home`, `#/app/{id}`).

The apps send a few custom events through `window.uxc.event(...)` when the SDK is loaded
(`app_opened`, `order_opened`, `todo_added` and others); see the controllers.

Labels that say "no mark" sit on fields without any occlusion mark. What is recorded for them
depends on the page: `launchpad.html` puts the whole page under its mask list and unmasks a few
areas, `index.html` sets no mask list.

For what the SDK masks by default and all masking options, see UXCam's
[occlusion documentation](https://developer.uxcam.com/docs/occlusion-hide-sensitive-data).
Do not type real personal data into the demo while it records.

## Occlusion in a UI5 app

The names the Web SDK uses:

- `occlusion.mask` and `occlusion.unmask`: two lists of CSS selectors in the SDK options.
- `data-uxc="obfuscated"`: an attribute on an element. It masks that element and what is inside it.

`uxc-show` and `uxc-mask` are not SDK names. They are classes this demo chose; they work only
because the options below list them. Any selector can be used instead.

The nearest element at or above a node that carries a mark or matches a selector decides, so one
mark on a container covers its children, and a mark further inside can decide differently.

### Three ways to mark, by effort

The launchpad uses all three. Its options, in `webapp/launchpad.html`:

```js
occlusion: {
	mask: ['html', 'input', 'textarea', 'select', '.uxc-mask'],
	unmask: ['.uxc-show', '[id$="--listPage"]']
}
```

`html` in `mask` puts the whole page under the mask rule; `unmask` opens the areas that may be
read. What was checked with this config is listed under "How this was checked".

| | What you change | Effort | In this demo | Result in the check |
|---|---|---|---|---|
| **A. No XML change** | Only the SDK options: unmask areas by a selector the app already renders | One selector per area, no change to the app. Needs ids or classes that stay the same | Orders list page, opened by `[id$="--listPage"]`. The list page has no mark and nothing was added to its XML for this | The list page text was recorded readable. The order detail page of the same app was not |
| **B. One mark per view, fragment or container** | A class, or `CustomData`, on the container in XML | One line per view or fragment | Forms, "Occlusion" tab: `class="uxc-show"` on the tab's `VBox`; `CustomData` on a `VBox` and on a `List`; a dialog fragment with `class="uxc-show"` | Text inside the readable container was readable. Everything inside a marked container was masked |
| **C. One mark per field** | `CustomData`, or a class, on one control | One mark per field, or one per column on a table's cell template | Forms, "Occlusion" tab: a marked `Input` and `Text`; a table column marked once on its template | The marked field was masked; its unmarked neighbours stayed readable |

**Finding a selector for A.** Open the page, inspect the container in the browser's developer
tools and read its `id`. A control that has an `id` in its XML view gets an id that ends in
`--` plus that id, for example `__component1---main--listPage`. The first part is generated, so
match the end: `[id$="--listPage"]`. Ids such as `__text5` or `__page0` are numbered by UI5 in the order controls are created and
change when the app changes; do not use them.

**The reverse direction.** To record everything and mask only what is marked, leave `html` out:

```js
occlusion: {
	mask: ['.uxc-mask']
}
```

`data-uxc="obfuscated"` needs no entry in the options. Open the launchpad with
`?occlusion=marks` to run it this way. Everything that carries no mark is then recorded
readable. In the check that included the Orders detail page, the To-Do app, the text of the
embedded page and the value of an unmarked text `Input`. A new view or field that nobody
marked is readable in this direction, and masked in the other.

### The marks in XML

| What | XML | Rendered HTML | Result |
|---|---|---|---|
| Readable area (B) | `<VBox class="uxc-show">` | `<div class="sapMFlexBox ... uxc-show">` | Text inside is readable. The other tabs of the same page are not. |
| A container (B) | `<VBox><customData><core:CustomData key="uxc" value="obfuscated" writeToDom="true"/></customData> ... </VBox>` | `<div data-uxc="obfuscated" class="sapMFlexBox sapMVBox ...">` | Child `Text`, `Input` and `ObjectStatus` are masked. |
| One field (C) | `<Input>` with the same `customData` | `<div data-uxc="obfuscated" class="sapMInputBase ... sapMInput"><div><input ...></div></div>` | The attribute lands on the control's root `div`, not on the inner `<input>`. The value and what is typed are masked. |
| One text (C) | `<Text>` with the same `customData` | `<span data-uxc="obfuscated" class="sapMText ...">` | Text is masked. |
| A class (C) | `<Text class="uxc-mask">` | `<span class="sapMText ... uxc-mask">` | Text is masked. It needs `.uxc-mask` in `mask`. |

`<customData>` needs `xmlns:core="sap.ui.core"` on the view or fragment, and `writeToDom="true"`.

### Fragments

`webapp/apps/forms/fragment/CaseNotes.fragment.xml` is included in the view with
`<core:Fragment>`. It carries the same three kinds of mark, and they behaved the same as in the
view: its unmarked text was readable inside the readable area, its marked text, marked container
and `uxc-mask` text were masked.

`CaseDialog.fragment.xml` is opened as a dialog. UI5 renders a dialog outside the view, in
`#sap-ui-static`, so a mark on the view does not reach it. Without a mark of its own a dialog
falls under the `html` rule like the rest of the page. This one has `class="uxc-show"` on the `Dialog`: its title and unmarked text
were readable, its marked text and `uxc-mask` text were masked.

### Data bound at runtime

The "Occlusion" tab fills a model 1.5 seconds after the page is shown, as a backend call
would, and a button loads it again.

- A `Text` bound to the model, with `CustomData`: masked. The same without a mark: readable.
- A `Table` with three rows from an aggregation binding. The applicant column has
  `class="uxc-mask"` once, on the cell template: that column was masked in every row, the other
  two columns were readable.
- A `List` with `CustomData` once, on the list: every row was masked.
- After loading the data again, the new rows were masked in the same way.

### Iframes and Shadow DOM

- **Same-origin iframe** (Embedded Page tile; `embedded.html` has no snippet): its content was
  part of the recording. With `html` in `mask` it was masked. With `?occlusion=marks` its text
  was readable, except the block marked `data-uxc="obfuscated"` inside it and the value of its
  `type="email"` field.
- **Cross-origin iframe**: the demo has none. In a local test that framed `embedded.html` from
  another origin, with no SDK inside the framed page, the recording held the `iframe` element
  and its address but none of its content.
- **Shadow DOM** (Shadow DOM tile): with the SDK's default options the recording held the
  `<uxcam-shadow-card>` element without any content. With the SDK option `recordShadowDom: true`
  (open `launchpad.html?shadow=on#/app/shadow`) the content of the shadow root was recorded, and
  the mask rules applied to it: masked with `html` in `mask`, readable with `?occlusion=marks`.

### How this was checked

In December 2026, with the live SDK script in Chromium against stubbed UXCam servers, by reading
the data the SDK uploaded. "Masked" means the readable text was absent from the upload and
letters and digits arrived as `*`. "Readable" means the text was in the upload as written.

Checked controls: `Text`, `Input`, `ObjectStatus`, `Table` with `ColumnListItem`, `List` with
`StandardListItem`, `VBox` and `Dialog`. For any other control, check it in your own app. The standalone `index.html` has its own options and does not
use this config.

## Other files

- `webapp/uxcam-css-inline.js` copies same-origin stylesheets into `<style>` tags in the page.
  The SDK option `recordStylesheets` is on in both pages; add `?uxcss=off` to the address to
  turn it off.
- `npm run build` writes a static copy to `dist/` that any web server can host.

## License

Based on [SAP/openui5-sample-app](https://github.com/SAP/openui5-sample-app),
licensed under Apache-2.0 (see `LICENSE.txt`). Demo instrumentation changes by
UXCam.
