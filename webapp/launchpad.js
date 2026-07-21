sap.ui.define([
	"sap/m/App",
	"sap/m/FlexBox",
	"sap/m/GenericTile",
	"sap/m/ImageContent",
	"sap/m/Page",
	"sap/m/TileContent",
	"sap/ui/core/ComponentContainer",
	"sap/ui/core/HTML"
], (App, FlexBox, GenericTile, ImageContent, Page, TileContent, ComponentContainer, HTML) => {
	"use strict";

	const APPS = [
		{ id: "todo", title: "To-Do List", subheader: "Masking showcase", icon: "sap-icon://activity-2", component: "sap.ui.demo.todo" },
		{ id: "forms", title: "Forms & Controls", subheader: "Capture stress test", icon: "sap-icon://form", component: "uxcam.demo.apps.forms" },
		{ id: "orders", title: "Orders", subheader: "Multi-page navigation", icon: "sap-icon://sales-order", component: "uxcam.demo.apps.orders" },
		{ id: "embedded", title: "Embedded Page", subheader: "Same-origin iframe", icon: "sap-icon://popup-window" },
		{ id: "shadow", title: "Shadow DOM", subheader: "Known capture gap", icon: "sap-icon://hide" }
	];

	const CARD_MARKUP = '<h4 style="margin:0 0 .5rem">Customer card</h4>'
		+ '<label style="display:block;font-size:.8rem">Email'
		+ '<input type="email" value="card.user@example.com" style="display:block;width:16rem;padding:.3rem"></label>'
		+ '<p style="background:#ffe9a9;padding:.5rem;width:18rem">Reference: 4711-SECRET-0815</p>';

	// A native web component rendering into a shadow root — same technology as UI5 Web
	// Components (<ui5-input> etc.). The SDK does not capture shadow DOM, so in the
	// replay this card is an empty hole while the light-DOM twin below replays fully.
	function defineShadowCard() {
		if (customElements.get("uxcam-shadow-card")) { return; }
		customElements.define("uxcam-shadow-card", class extends HTMLElement {
			connectedCallback() {
				this.attachShadow({ mode: "open" }).innerHTML =
					'<div style="border:2px dashed #aa0808;border-radius:.5rem;padding:1rem;font-family:sans-serif">'
					+ CARD_MARKUP + "</div>";
			}
		});
	}

	function shadowDemoHtml() {
		defineShadowCard();
		return new HTML({
			content: '<div style="padding:1.5rem;max-width:46rem;font-family:sans-serif">'
				+ '<h3>Shadow DOM — known capture gap</h3>'
				+ '<p>The red card renders inside a <b>shadow root</b> (the technology behind UI5 Web Components such as <code>&lt;ui5-input&gt;</code>). '
				+ 'The SDK does not capture shadow DOM: in the replay this card is an <b>empty hole</b>.</p>'
				+ '<uxcam-shadow-card></uxcam-shadow-card>'
				+ '<h3 style="margin-top:1.5rem">Same card in light DOM — captured normally</h3>'
				+ '<div style="border:2px solid #2b7d2b;border-radius:.5rem;padding:1rem">' + CARD_MARKUP + "</div>"
				+ '<p style="color:#556">Classic UI5 libraries (sap.m, sap.f, ...) render light DOM only — this gap concerns UI5 <i>Web Components</i> apps.</p>'
				+ "</div>"
		});
	}

	function trackEvent(sName, oProperties) {
		if (window.uxc && typeof window.uxc.event === "function") {
			window.uxc.event(sName, oProperties || {});
		}
	}

	const oApp = new App("launchpadApp");
	const mAppPages = {};

	function createTile(oAppInfo) {
		return new GenericTile({
			header: oAppInfo.title,
			subheader: oAppInfo.subheader,
			press: () => {
				window.location.hash = "#/app/" + oAppInfo.id;
			},
			tileContent: new TileContent({
				content: new ImageContent({ src: oAppInfo.icon })
			})
		}).addStyleClass("sapUiTinyMargin");
	}

	const oHomePage = new Page("homePage", {
		title: "UXCam Demo Launchpad",
		content: new FlexBox({
			wrap: "Wrap",
			items: APPS.map(createTile)
		}).addStyleClass("sapUiSmallMargin")
	});

	function createAppPage(oAppInfo) {
		let oContent;
		if (oAppInfo.component) {
			oContent = new ComponentContainer({
				name: oAppInfo.component,
				async: true,
				manifest: true,
				height: "100%"
			});
		} else if (oAppInfo.id === "shadow") {
			oContent = shadowDemoHtml();
		} else {
			oContent = new HTML({
				content: '<iframe src="./embedded.html" title="Embedded page" style="width:100%;height:100%;border:0;"></iframe>'
			});
		}

		const oPage = new Page("page-" + oAppInfo.id, {
			title: oAppInfo.title,
			showNavButton: true,
			navButtonPress: () => {
				window.location.hash = "#/home";
			},
			enableScrolling: false,
			content: [oContent]
		});
		oApp.addPage(oPage);
		return oPage;
	}

	// Routes: "#/home" → tile home, "#/app/{id}[/...]" → that app's page.
	// App-internal segments after the id (e.g. "#/app/orders/2") are left to the app.
	function route() {
		const aParts = window.location.hash.split("/");
		const sAppId = aParts[1] === "app" ? aParts[2] : null;
		const oAppInfo = APPS.find((oCandidate) => oCandidate.id === sAppId);

		if (!oAppInfo) {
			if (oApp.getCurrentPage() !== oHomePage) {
				oApp.backToPage(oHomePage.getId());
			}
			return;
		}

		mAppPages[oAppInfo.id] ??= createAppPage(oAppInfo);
		if (oApp.getCurrentPage() !== mAppPages[oAppInfo.id]) {
			oApp.to(mAppPages[oAppInfo.id]);
			trackEvent("app_opened", { app: oAppInfo.id });
		}
	}

	oApp.addPage(oHomePage);
	oApp.placeAt("content");
	window.addEventListener("hashchange", route);
	route();
});
