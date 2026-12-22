/*
 * Shared by index.html and launchpad.html: decides which UXCam web app key the
 * demo records to, and loads the UXCam Web SDK only when there is one.
 *
 * Key source, in this order:
 *   1. URL parameter ?appKey=...  (saved, then removed from the address bar)
 *   2. the key saved in this browser's localStorage
 *   3. none: the SDK is NOT loaded and a bar asks for a key
 *
 * The key is kept in the visitor's browser only (localStorage). No key is
 * stored in this repository.
 *
 * The page sets window.uxcDemoOptions (the SDK options object) before this
 * script runs. The key bar carries data-uxc="obfuscated", so it is masked in
 * recordings.
 */
(function (w, d) {
	"use strict";

	const STORAGE_KEY = "uxcamDemoAppKey";
	const PARAM = "appKey";
	const SDK_URL = "https://websdk-recording.uxcam.com/index.js";

	// App keys are accepted when they hold only letters, digits, hyphens and underscores (EU keys contain "-eu-").
	function clean(value) {
		const key = String(value || "").trim();
		return /^[A-Za-z0-9_-]{4,100}$/.test(key) ? key : "";
	}

	function readSaved() {
		try { return clean(w.localStorage.getItem(STORAGE_KEY)); } catch { return ""; }
	}

	function save(key) {
		try { w.localStorage.setItem(STORAGE_KEY, key); return true; } catch { return false; }
	}

	function clear() {
		try { w.localStorage.removeItem(STORAGE_KEY); } catch { /* nothing to clear */ }
	}

	// 1. URL parameter: save it and take it out of the address before the SDK is
	//    loaded, so the key is not bookmarked by accident and not in the page address
	//    the SDK sees. The name is matched in any letter case ("appKey", "appkey"), in
	//    the query string and in a query placed after the hash ("#/app/forms?appKey=...").
	let urlKeyRejected = false;

	// Removes every appKey parameter from a query string; returns the values found.
	function takeParam(query, found) {
		const params = new URLSearchParams(query);
		const names = [];
		params.forEach(function (value, name) {
			if (name.toLowerCase() === PARAM.toLowerCase()) {
				found.push(value);
				if (names.indexOf(name) < 0) { names.push(name); }
			}
		});
		names.forEach(function (name) { params.delete(name); });
		return names.length ? params.toString() : null;
	}

	function takeFromUrl() {
		const url = new URL(w.location.href);
		const found = [];
		let search = url.search;
		let hash = url.hash;
		const newSearch = takeParam(search.slice(1), found);
		if (newSearch !== null) { search = newSearch ? "?" + newSearch : ""; }
		const mark = hash.indexOf("?");
		if (mark >= 0) {
			const newHashQuery = takeParam(hash.slice(mark + 1), found);
			if (newHashQuery !== null) { hash = hash.slice(0, mark) + (newHashQuery ? "?" + newHashQuery : ""); }
		}
		if (!found.length) { return ""; }
		w.history.replaceState(w.history.state, "", url.pathname + search + hash);
		const key = clean(found[0]);
		urlKeyRejected = !key;
		if (key) { save(key); }
		return key;
	}

	function loadSdk(key) {
		const q = [];
		const options = w.uxcDemoOptions || {};
		w.uxc = {
			__t: q, __ak: key, __o: options,
			event: function () { q.push(["event", arguments]); },
			setUserIdentity: function () { q.push(["setUserIdentity", arguments]); },
			setUserProperty: function () { q.push(["setUserProperty", arguments]); },
			setUserProperties: function () { q.push(["setUserProperties", arguments]); },
			abort: function () { q.push(["abort", arguments]); }
		};
		const s = d.createElement("script");
		s.src = SDK_URL;
		s.async = true; s.defer = true; s.crossOrigin = "anonymous";
		s.id = "uxcam-web-sdk";
		d.head.appendChild(s);
	}

	// ---- key bar -----------------------------------------------------------

	function el(tag, style, text) {
		const node = d.createElement(tag);
		if (style) { node.style.cssText = style; }
		if (text) { node.textContent = text; }
		return node;
	}

	const BUTTON = "font:inherit;padding:.2rem .7rem;border:1px solid #0070f2;border-radius:.4rem;"
		+ "background:#0070f2;color:#fff;cursor:pointer;";
	const LINK = "font:inherit;padding:0;border:0;background:none;color:#0064d9;cursor:pointer;"
		+ "text-decoration:underline;";

	function buildForm(bar, currentKey, message) {
		bar.textContent = "";
		bar.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:2147483000;box-sizing:border-box;"
			+ "min-height:2.75rem;display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;padding:.4rem .8rem;"
			+ "font:14px/1.3 Arial,Helvetica,sans-serif;color:#1d2d3e;background:#fff8d6;"
			+ "border-bottom:1px solid #e76500;";
		// Push the page down so the bar does not cover the app header.
		d.documentElement.style.setProperty("--uxc-key-bar", "2.75rem");
		d.body.style.setProperty("margin-top", "2.75rem", "important");
		d.body.style.setProperty("height", "calc(100% - 2.75rem)", "important");

		const form = el("form", "display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin:0;");
		const label = el("label", "font-weight:bold;", "Enter your UXCam web app key");
		const input = el("input", "font:inherit;padding:.2rem .4rem;width:16rem;border:1px solid #556b82;border-radius:.3rem;");
		input.type = "text";
		input.id = "uxcam-key-input";
		input.autocomplete = "off";
		input.spellcheck = false;
		input.setAttribute("aria-label", "UXCam web app key");
		label.htmlFor = input.id;
		const saveButton = el("button", BUTTON, "Save");
		saveButton.type = "submit";
		saveButton.id = "uxcam-key-save";
		const note = el("span", "color:#556b82;", currentKey
			? "Replaces the key saved in this browser."
			: "The UXCam SDK is not loaded until you save a key. The key stays in this browser only.");
		note.id = "uxcam-key-note";
		if (message) {
			note.textContent = message;
			note.style.color = "#aa0808";
		}
		form.appendChild(label);
		form.appendChild(input);
		form.appendChild(saveButton);
		if (currentKey) {
			const cancel = el("button", LINK, "Cancel");
			cancel.type = "button";
			cancel.addEventListener("click", function () { w.location.reload(); });
			form.appendChild(cancel);
		}
		form.appendChild(note);
		form.addEventListener("submit", function (event) {
			event.preventDefault();
			const key = clean(input.value);
			if (!key) {
				note.textContent = "That does not look like an app key (letters, digits, hyphens and underscores only).";
				note.style.color = "#aa0808";
				return;
			}
			if (!save(key)) {
				note.textContent = "This browser blocks local storage. Open the page with ?appKey=YOUR_KEY instead; that works for one page load.";
				note.style.color = "#aa0808";
				return;
			}
			// Reload so the SDK starts with the page, as in a normal install.
			w.location.reload();
		});
		bar.appendChild(form);
	}

	function buildStatus(bar, key, message) {
		bar.textContent = "";
		bar.style.cssText = "position:fixed;right:.5rem;bottom:.5rem;z-index:2147483000;"
			+ "display:flex;align-items:center;gap:.4rem;padding:.2rem .6rem;"
			+ "font:12px/1.3 Arial,Helvetica,sans-serif;color:#556b82;background:rgba(255,255,255,.92);"
			+ "border:1px solid #d5dadd;border-radius:1rem;";
		const text = el("span", "", "App key \u2026" + key.slice(-4) + " set");
		text.id = "uxcam-key-status";
		text.title = "The key is saved in this browser only.";
		const change = el("button", LINK, "Change");
		change.type = "button";
		change.id = "uxcam-key-change";
		change.addEventListener("click", function () { buildForm(bar, key); });
		const clearButton = el("button", LINK, "Clear");
		clearButton.type = "button";
		clearButton.id = "uxcam-key-clear";
		clearButton.addEventListener("click", function () {
			clear();
			w.location.reload();
		});
		bar.appendChild(text);
		bar.appendChild(d.createTextNode("\u00b7"));
		bar.appendChild(change);
		bar.appendChild(d.createTextNode("\u00b7"));
		bar.appendChild(clearButton);
		if (message) {
			const note = el("span", "color:#aa0808;", message);
			note.id = "uxcam-key-note";
			bar.appendChild(note);
		}
	}

	function showBar(key) {
		const bar = el("div");
		bar.id = "uxcam-key-bar";
		// The bar carries the SDK's mask mark, so the text in it is sent masked.
		bar.setAttribute("data-uxc", "obfuscated");
		const invalid = "The appKey in the address is not a valid key (letters, digits, hyphens and underscores only).";
		if (urlKeyRejected && key) {
			buildStatus(bar, key, invalid + " It was ignored; the saved key \u2026" + key.slice(-4) + " is still in use.");
		} else if (urlKeyRejected) {
			buildForm(bar, "", invalid + " It was not saved.");
		} else if (key) {
			buildStatus(bar, key);
		} else {
			buildForm(bar, "");
		}
		d.body.appendChild(bar);
	}

	// ---- start -------------------------------------------------------------

	const key = takeFromUrl() || readSaved();
	if (key) { loadSdk(key); }

	if (d.body) {
		showBar(key);
	} else {
		d.addEventListener("DOMContentLoaded", function () { showBar(key); });
	}
})(window, document);
