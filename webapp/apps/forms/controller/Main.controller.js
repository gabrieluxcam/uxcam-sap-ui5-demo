sap.ui.define([
	"sap/m/ActionSheet",
	"sap/m/BusyDialog",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/Input",
	"sap/m/Label",
	"sap/m/MessageBox",
	"sap/m/MessageToast",
	"sap/m/Popover",
	"sap/m/Text",
	"sap/m/VBox",
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel"
], (ActionSheet, BusyDialog, Button, Dialog, Input, Label, MessageBox, MessageToast, Popover, Text, VBox, Controller, JSONModel) => {
	"use strict";

	const STATES = ["Success", "Warning", "Error", "None"];
	const STATUS_TEXT = { Success: "Healthy", Warning: "Degraded", Error: "Failing", None: "Idle" };

	return Controller.extend("uxcam.demo.apps.forms.controller.Main", {

		onInit() {
			this.getView().setModel(new JSONModel({
				products: this._createProducts(8),
				bigList: this._createListItems(100),
				live: { counter: 0, value: 30, percent: 40, status: "Idle", state: "None", log: [] },
				caseSummary: { officer: "", applicant: "" },
				cases: [],
				hearings: []
			}));
			this.onLoadCases();
		},

		// Stands in for a backend call: the made-up data reaches the model 1.5 seconds later,
		// so the bound controls get their text after the page was first rendered.
		onLoadCases() {
			const oModel = this.getView().getModel();
			oModel.setProperty("/caseSummary", { officer: "", applicant: "" });
			oModel.setProperty("/cases", []);
			oModel.setProperty("/hearings", []);
			clearTimeout(this._iCasesTimer);
			this._iCasesTimer = setTimeout(() => {
				oModel.setProperty("/caseSummary", { officer: "RT-OFFICER-3101", applicant: "RT-APPLICANT-3202" });
				oModel.setProperty("/cases", [1, 2, 3].map((i) => ({
					id: "RT-CASE-410" + i,
					applicant: "RT-NAME-420" + i,
					status: "RT-STATUS-430" + i
				})));
				oModel.setProperty("/hearings", [1, 2, 3].map((i) => ({
					title: "RT-HEARING-510" + i,
					room: "RT-ROOM-520" + i
				})));
			}, 1500);
		},

		async onOpenCaseDialog() {
			this._pCaseDialog ??= this.loadFragment({ name: "uxcam.demo.apps.forms.fragment.CaseDialog" });
			(await this._pCaseDialog).open();
		},

		async onCloseCaseDialog() {
			(await this._pCaseDialog).close();
		},

		onExit() {
			clearTimeout(this._iCasesTimer);
			this._stopLiveUpdates();
		},

		_createProducts(iCount) {
			const aNames = ["Notebook Basic", "Monitor 27\"", "Dock Station", "Keyboard Pro", "Mouse Wireless", "Headset", "Webcam 4K", "USB Hub"];
			return Array.from({ length: iCount }, (_, i) => ({
				id: "HT-10" + (i + 10),
				name: aNames[i % aNames.length],
				supplier: i % 2 ? "Becker Berlin" : "Tokyo Traders",
				status: STATUS_TEXT[STATES[i % STATES.length]],
				state: STATES[i % STATES.length],
				progress: (i + 1) * 12 % 100,
				price: (199 + i * 50).toFixed(2)
			}));
		},

		_createListItems(iCount, iOffset = 0) {
			return Array.from({ length: iCount }, (_, i) => ({
				title: "Item " + (iOffset + i + 1),
				description: "Generated row",
				info: (iOffset + i) % 3 === 0 ? "new" : ""
			}));
		},

		onAddRows() {
			const oModel = this.getView().getModel();
			const aList = oModel.getProperty("/bigList");
			oModel.setProperty("/bigList", aList.concat(this._createListItems(100, aList.length)));
			MessageToast.show("100 rows added (" + (aList.length + 100) + " total)");
		},

		onOpenDialog() {
			this._oDialog ??= new Dialog({
				title: "Dialog",
				contentWidth: "24rem",
				content: new VBox({
					items: [
						new Label({ text: "Email (type Email)" }),
						new Input({ type: "Email", value: "popup.user@example.com" }),
						new Label({ text: "Plain input (no mark)" }).addStyleClass("sapUiTinyMarginTop"),
						new Input({ value: "typed in a dialog" })
					]
				}).addStyleClass("sapUiSmallMargin"),
				beginButton: new Button({ text: "Close", press: () => this._oDialog.close() })
			});
			this.getView().addDependent(this._oDialog);
			this._oDialog.open();
		},

		onOpenPopover(oEvent) {
			this._oPopover ??= new Popover({
				title: "Popover",
				content: new Text({ text: "Rendered into sap-ui-static." }).addStyleClass("sapUiSmallMargin")
			});
			this.getView().addDependent(this._oPopover);
			this._oPopover.openBy(oEvent.getSource());
		},

		onMessageBox() {
			MessageBox.information("MessageBox — also a sap-ui-static popup.");
		},

		onToast() {
			MessageToast.show("Toast at " + new Date().toLocaleTimeString());
		},

		onActionSheet(oEvent) {
			this._oActionSheet ??= new ActionSheet({
				title: "Choose an action",
				buttons: [
					new Button({ text: "Approve", icon: "sap-icon://accept" }),
					new Button({ text: "Reject", icon: "sap-icon://decline" }),
					new Button({ text: "Forward", icon: "sap-icon://forward" })
				]
			});
			this.getView().addDependent(this._oActionSheet);
			this._oActionSheet.openBy(oEvent.getSource());
		},

		onBusy() {
			this._oBusyDialog ??= new BusyDialog({ title: "Working", text: "Simulated load..." });
			this._oBusyDialog.open();
			setTimeout(() => this._oBusyDialog.close(), 1500);
		},

		onToggleLive(oEvent) {
			if (oEvent.getParameter("state")) {
				this._startLiveUpdates();
			} else {
				this._stopLiveUpdates();
			}
			if (window.uxc && typeof window.uxc.event === "function") {
				window.uxc.event("live_stress_toggled", { on: oEvent.getParameter("state") });
			}
		},

		_startLiveUpdates() {
			const oModel = this.getView().getModel();
			this._iLiveTimer = setInterval(() => {
				const oLive = Object.assign({}, oModel.getProperty("/live"));
				oLive.counter++;
				oLive.value = (oLive.value + 7) % 100;
				oLive.percent = (oLive.percent + 3) % 100;
				oLive.state = STATES[oLive.counter % STATES.length];
				oLive.status = STATUS_TEXT[oLive.state];
				oLive.log = [{ msg: "tick #" + oLive.counter + " → " + oLive.status }]
					.concat(oLive.log).slice(0, 50);
				oModel.setProperty("/live", oLive);
			}, 250);
		},

		_stopLiveUpdates() {
			if (this._iLiveTimer) {
				clearInterval(this._iLiveTimer);
				this._iLiveTimer = null;
			}
		}
	});
});
