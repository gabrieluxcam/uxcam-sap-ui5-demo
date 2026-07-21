/*
 * Replay-compatibility helper: copy every same-origin <link rel="stylesheet">
 * into a literal <style> tag next to it.
 *
 * Why: the UXCam replay players resolve external stylesheets either via a
 * backend css-proxy (broken in some player builds) or via recordStylesheets
 * CSS events (not supported by all player builds). Plain <style> text is
 * captured as ordinary DOM by every SDK/player version, so replays stay
 * styled regardless of which player renders the session.
 *
 * url(...) values inside rules are rebased against the sheet's href, since
 * the copied text no longer lives at the stylesheet's URL.
 */
(function () {
	"use strict";

	function rebaseUrls(cssText, baseHref) {
		return cssText.replace(
			/url\(\s*(['"]?)(?!data:|https?:|\/\/|#)([^'")]+)\1\s*\)/g,
			function (match, quote, relative) {
				try {
					return "url(\"" + new URL(relative, baseHref).href + "\")";
				} catch {
					return match;
				}
			}
		);
	}

	function inlineSheet(link) {
		const sheet = link.sheet;
		if (!sheet) { return false; }   // not loaded yet — retry later

		let rules;
		try {
			rules = sheet.cssRules;
		} catch {
			link.setAttribute("data-uxc-css-inline", "skipped-cross-origin");
			return true;
		}
		if (!rules) { return false; }

		let text = "";
		for (let i = 0; i < rules.length; i++) {
			text += rules[i].cssText + "\n";
		}

		const style = document.createElement("style");
		style.setAttribute("data-uxc-css-inline", link.href);
		style.textContent = rebaseUrls(text, sheet.href || link.href);
		link.parentNode.insertBefore(style, link.nextSibling);
		link.setAttribute("data-uxc-css-inline", "done");
		return true;
	}

	function sweep() {
		const links = document.querySelectorAll("link[rel='stylesheet']:not([data-uxc-css-inline])");
		for (let i = 0; i < links.length; i++) {
			inlineSheet(links[i]);
		}
	}

	// UI5 injects its theme links asynchronously — sweep for a while, then stop.
	let tries = 0;
	const timer = setInterval(function () {
		sweep();
		if (++tries >= 30) { clearInterval(timer); }
	}, 1000);
	window.addEventListener("load", sweep);
})();
