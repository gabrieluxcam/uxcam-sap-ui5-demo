/* Custom elements exercising every shadow DOM capture dimension. */
(function () {
	"use strict";

	// A/B — open root, named + default slots with fallback, :host/::slotted styles.
	customElements.define("ss-card", class extends HTMLElement {
		connectedCallback() {
			if (this.shadowRoot) { return; }
			this.attachShadow({ mode: "open" }).innerHTML = `
				<style>
					:host { display: block; border: 2px dashed #aa0808; border-radius: .5rem; padding: 1rem; width: 22rem; }
					:host([data-uxc]) { border-color: #7d2ba8; }
					.hdr { font-weight: bold; color: #aa0808; }
					::slotted(p) { background: #ffe9a9; padding: .3rem; }
				</style>
				<div class="hdr"><slot name="title">Fallback title (no slotted title)</slot></div>
				<slot>Fallback body — nothing slotted.</slot>
				<div>Static shadow text under the slots.</div>`;
		}
	});

	// C — inputs inside a shadow root.
	customElements.define("ss-form", class extends HTMLElement {
		connectedCallback() {
			if (this.shadowRoot) { return; }
			this.attachShadow({ mode: "open" }).innerHTML = `
				<style>:host { display: block; border: 2px dashed #aa0808; padding: 1rem; width: 22rem; }
					input { display: block; margin: .3rem 0 .8rem; padding: .3rem; width: 18rem; }</style>
				<label>Email (auto-mask expected)<input type="email" value="shadow.form@example.com"></label>
				<label>Plain text (records verbatim)<input type="text" value="typed inside shadow"></label>`;
		}
	});

	// D — closed root: invisible to element.shadowRoot, only the attachShadow patch sees it.
	customElements.define("ss-closed", class extends HTMLElement {
		connectedCallback() {
			if (this.__built) { return; }
			this.__built = true;
			const root = this.attachShadow({ mode: "closed" });
			root.innerHTML = `
				<style>:host { display: block; border: 2px dashed #aa0808; padding: 1rem; width: 22rem; }</style>
				<div>CLOSED-ROOT-CONTENT: visible on screen, captured only via the patch.</div>`;
		}
	});

	// E — nested: outer shadow containing an <ss-card> (its own shadow) plus slotting.
	customElements.define("ss-nested", class extends HTMLElement {
		connectedCallback() {
			if (this.shadowRoot) { return; }
			this.attachShadow({ mode: "open" }).innerHTML = `
				<style>:host { display: block; border: 2px dashed #aa0808; padding: 1rem; width: 24rem; }</style>
				<div>Outer shadow layer.</div>
				<ss-card><span slot="title">Inner card inside outer shadow</span><p>NESTED-DEPTH-2 body.</p></ss-card>`;
		}
	});

	// F — constructable stylesheet via adoptedStyleSheets (UI5 Web Components pattern).
	const adoptedSheet = new CSSStyleSheet();
	adoptedSheet.replaceSync(`
		:host { display: block; border: 2px dashed #aa0808; padding: 1rem; width: 22rem; }
		.adopted-styled { color: #0070f2; font-weight: bold; }
	`);
	customElements.define("ss-adopted", class extends HTMLElement {
		connectedCallback() {
			if (this.shadowRoot) { return; }
			const root = this.attachShadow({ mode: "open" });
			root.adoptedStyleSheets = [adoptedSheet];
			root.innerHTML = '<div class="adopted-styled">ADOPTED-SHEET-STYLED text (blue + bold via constructable stylesheet).</div>';
		}
	});

	// G — many identical instances: scoped stylesheet must ship once, not per tile.
	customElements.define("ss-tile", class extends HTMLElement {
		connectedCallback() {
			if (this.shadowRoot) { return; }
			this.attachShadow({ mode: "open" }).innerHTML = `
				<style>:host { display: inline-block; border: 1px dashed #aa0808; border-radius: .3rem; padding: .4rem .6rem; font-size: .8rem; }
					.n { color: #0a6ed1; }</style>
				<span class="n">tile #${this.getAttribute("n")}</span>`;
		}
	});

	// H — timer-driven mutations inside a shadow root.
	customElements.define("ss-ticker", class extends HTMLElement {
		connectedCallback() {
			if (this.shadowRoot) { return; }
			this.attachShadow({ mode: "open" }).innerHTML = `
				<style>:host { display: block; border: 2px dashed #aa0808; padding: 1rem; width: 22rem; }</style>
				<div id="tick">ticks: 0</div><ul id="log"></ul>`;
			this.count = 0;
			this.timer = null;
		}
		toggle() {
			if (this.timer) { clearInterval(this.timer); this.timer = null; return; }
			const root = this.shadowRoot;
			this.timer = setInterval(() => {
				this.count++;
				root.getElementById("tick").textContent = "ticks: " + this.count;
				const li = document.createElement("li");
				li.textContent = "shadow tick #" + this.count;
				const log = root.getElementById("log");
				log.prepend(li);
				while (log.children.length > 10) { log.removeChild(log.lastChild); }
			}, 250);
		}
	});

	// Controls.
	const grid = document.getElementById("tileGrid");
	const countEl = document.getElementById("tileCount");
	let tileN = 0;
	function addTiles(n) {
		for (let i = 0; i < n; i++) {
			const t = document.createElement("ss-tile");
			t.setAttribute("n", String(++tileN));
			grid.appendChild(t);
		}
		countEl.textContent = grid.children.length + " tiles";
	}
	addTiles(100);

	document.getElementById("addTiles").addEventListener("click", () => addTiles(50));
	document.getElementById("removeTiles").addEventListener("click", () => {
		for (let i = 0; i < 25 && grid.lastChild; i++) { grid.removeChild(grid.lastChild); }
		countEl.textContent = grid.children.length + " tiles";
	});
	document.getElementById("toggleTicker").addEventListener("click", () => {
		document.getElementById("tickerH").toggle();
	});
	document.getElementById("reassignSlot").addEventListener("click", () => {
		const card = document.getElementById("cardA");
		const p = document.createElement("p");
		p.textContent = "REASSIGNED slotted paragraph @ " + new Date().toLocaleTimeString();
		card.querySelector("p").replaceWith(p);
	});
})();
