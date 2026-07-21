sap.ui.define([
	"sap/m/MessageToast",
	"sap/ui/core/mvc/Controller"
], (MessageToast, Controller) => {
	"use strict";

	return Controller.extend("uxcam.demo.apps.orders.controller.Main", {

		onOrderPress(oEvent) {
			const oContext = oEvent.getSource().getBindingContext();
			const oDetailPage = this.byId("detailPage");

			oDetailPage.bindElement(oContext.getPath());
			this.byId("ordersNav").to(oDetailPage);

			// SPA route change: the SDK records URL updates, so the replay
			// timeline shows which order was opened.
			window.location.hash = "#/app/orders/order/" + oContext.getProperty("id");
			if (window.uxc && typeof window.uxc.event === "function") {
				window.uxc.event("order_opened", { order: oContext.getProperty("id") });
			}
		},

		onBack() {
			this.byId("ordersNav").back();
			window.location.hash = "#/app/orders";
		},

		onSaveNote() {
			MessageToast.show("Note saved (demo only)");
		}
	});
});
