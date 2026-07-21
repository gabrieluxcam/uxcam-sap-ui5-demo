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
		{ id: "embedded", title: "Embedded Page", subheader: "Same-origin iframe", icon: "sap-icon://popup-window" }
	];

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
		const oContent = oAppInfo.component
			? new ComponentContainer({
				name: oAppInfo.component,
				async: true,
				manifest: true,
				height: "100%"
			})
			: new HTML({
				content: '<iframe src="./embedded.html" title="Embedded page" style="width:100%;height:100%;border:0;"></iframe>'
			});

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
