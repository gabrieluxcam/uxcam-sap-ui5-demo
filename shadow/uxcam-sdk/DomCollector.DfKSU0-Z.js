var ce = Object.defineProperty;
var he = (d, e, t) => e in d ? ce(d, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : d[e] = t;
var o = (d, e, t) => he(d, typeof e != "symbol" ? e + "" : e, t);
import { g as le } from "./browser.DAhQtf15.js";
var M = /* @__PURE__ */ ((d) => (d.IMG = "0", d.VIDEO = "1", d.IFRAME = "2", d))(M || {}), p = /* @__PURE__ */ ((d) => (d.WINDOW_RESIZE = "1", d.VIEWPORT_RESIZE_EXPERIMENTAL = "1.1e", d.CUSTOM_EVENT = "2", d.DOM_READY = "3", d.ADD_NODES = "4", d.ATTR_CHANGE = "5", d.REMOVE_NODES = "6", d.SCROLL = "7", d.FOCUS = "8", d.MOUSE_MOVE = "9", d.TOUCH = "9.1e", d.MOUSE_CLICK = "10", d.MOUSE_OVER = "11", d.MOUSE_OUT = "12", d.PAGE_LOAD = "13", d.CHARACTER_DATA_CHANGE = "14", d.CSS_INSERT_RULE = "15", d.CSS_DELETE_RULE = "16", d.URL_CHANGE = "17", d.INPUT_CHANGE = "18", d.CHECKED_CHANGE = "18.c", d.USER_PROPERTY = "19", d.EVENT = "20", d.CLIENT_IP = "21", d.MEDIA_INFO = "22", d.MOUSE_DOUBLE_CLICK = "23", d.GESTURE = "24", d.CANVAS_FRAME_EXPERIMENTAL = "25", d.IFRAME_LOAD = "26", d.CANVAS_FRAME_REF = "27", d.CSS_REPLACE = "28", d.ADOPTED_STYLE_SHEET = "29", d.CSS_STYLE_DECLARATION = "30", d))(p || {}), L = /* @__PURE__ */ ((d) => (d.SWIPE_UP = "1", d.SWIPE_DOWN = "2", d.SWIPE_LEFT = "3", d.SWIPE_RIGHT = "4", d.TRAIL = "5", d))(L || {});
const V = "0.1", J = V.split(".").map((d, e) => parseInt(d) * Math.pow(10, 2 - e)).reduce((d, e) => d + e, 0), Y = "UXCAM_CROSS_ORIGIN_EVENT", X = (d, e) => Math.sqrt(Math.pow(d[0] - e[0], 2) + Math.pow(d[1] - e[1], 2)), de = (d) => {
  if (d.length < 2)
    return !1;
  let e = 0;
  const t = d[0], s = d[d.length - 1], n = X(t, s);
  for (let h = 0; h < d.length - 1; h++)
    e += X(d[h], d[h + 1]);
  return n / e > 0.8 && n > 30;
}, ue = (d) => {
  const e = d[0], t = d[d.length - 1], s = t[0] - e[0], n = t[1] - e[1];
  return Math.abs(s) > Math.abs(n) ? s > 0 ? L.SWIPE_RIGHT : L.SWIPE_LEFT : n > 0 ? L.SWIPE_DOWN : L.SWIPE_UP;
};
function q(d) {
  const e = d.map((u) => ({ t: u.t, sz: u.data.byteLength, w: u.w, h: u.h })), t = new TextEncoder().encode(JSON.stringify(e)), s = le(t), n = d.reduce((u, c) => u + c.data.byteLength, 0), i = 4 + s.byteLength + n, r = new Uint8Array(i);
  new DataView(r.buffer).setUint32(0, s.byteLength, !1), r.set(s, 4);
  let h = 4 + s.byteLength;
  for (const u of d)
    r.set(new Uint8Array(u.data), h), h += u.data.byteLength;
  return r.buffer;
}
class ge {
  constructor(e, t) {
    /** Child UUID -> Parent UUID */
    o(this, "childToParent", /* @__PURE__ */ new Map());
    /** Parent UUID -> Child UUID */
    o(this, "parentToChild", /* @__PURE__ */ new Map());
    /** UUID generator function (from parent DomCollector's namespace) */
    o(this, "generateId");
    /** The parent-namespace UUID of the iframe element itself */
    o(this, "iframeUUID");
    this.iframeUUID = e, this.generateId = t;
  }
  /**
   * Get or create a parent-namespace UUID for a child UUID.
   * If the child UUID has been seen before, returns the existing mapping.
   * Otherwise, generates a new parent UUID and stores the bidirectional mapping.
   */
  getRemappedId(e) {
    const t = this.childToParent.get(e);
    if (t !== void 0)
      return t;
    const s = this.generateId();
    return this.childToParent.set(e, s), this.parentToChild.set(s, e), s;
  }
  /**
   * Get the original child UUID from a parent UUID.
   */
  getChildId(e) {
    return this.parentToChild.get(e);
  }
  /**
   * Check if a child UUID has been mapped.
   */
  has(e) {
    return this.childToParent.has(e);
  }
  /**
   * Get the iframe element's UUID in the parent namespace.
   */
  getIframeUUID() {
    return this.iframeUUID;
  }
  /**
   * Reset all mappings. Called when the iframe navigates
   * (child sends a new PAGE_LOAD), because all old UUIDs become invalid.
   */
  reset() {
    this.childToParent.clear(), this.parentToChild.clear();
  }
  /**
   * Get the number of mappings (for diagnostics).
   */
  size() {
    return this.childToParent.size;
  }
  /**
   * Destroy and release memory.
   */
  destroy() {
    this.childToParent.clear(), this.parentToChild.clear();
  }
}
class fe {
  constructor(e) {
    o(this, "enabled", !1);
    o(this, "sendLog");
    this.sendLog = e;
  }
  /**
   * Enable or disable debug mode
   */
  setEnabled(e) {
    this.enabled = e;
  }
  /**
   * Log a debug message with context
   */
  log(e, t) {
    if (!this.enabled) return;
    const s = `[UXCam][iframe][${e}] ${JSON.stringify(t || {})}`;
    console.log(s);
  }
  /**
   * Log a warning
   */
  warn(e, t) {
    const s = `[UXCam][iframe][WARN][${e}] ${JSON.stringify(t || {})}`;
    console.warn(s), this.sendLog(s);
  }
  /**
   * Log an error
   */
  error(e, t) {
    const s = `[UXCam][iframe][ERROR][${e}] ${t}`;
    console.error(s), this.sendLog(s);
  }
  /**
   * Log cross-origin specific events
   */
  logCrossOrigin(e, t) {
    this.log(`cross-origin:${e}`, t);
  }
  /**
   * Log same-origin specific events
   */
  logSameOrigin(e, t) {
    this.log(`same-origin:${e}`, t);
  }
}
const D = class D {
  /**
   * Create a new IFrameManager instance
   */
  constructor(e, t) {
    // Configuration
    o(this, "config");
    o(this, "debug");
    // Same-origin iframe tracking
    o(this, "__iframeMap", /* @__PURE__ */ new Map());
    o(this, "__iframeMutationObservers", /* @__PURE__ */ new Map());
    o(this, "__iframeDocumentMap", /* @__PURE__ */ new Map());
    o(this, "__iframeCleanupMap", /* @__PURE__ */ new Map());
    o(this, "__iframeLastDocument", /* @__PURE__ */ new Map());
    o(this, "__iframeUnloadListeners", /* @__PURE__ */ new Map());
    o(this, "__iframeUnloadListenerWindow", /* @__PURE__ */ new Map());
    o(this, "__iframeSrcMap", /* @__PURE__ */ new Map());
    o(this, "__iframeSnapshotSent", /* @__PURE__ */ new WeakSet());
    // Cross-origin (child) mode
    o(this, "isCrossSiteChild", !1);
    // Cross-origin iframe tracking (parent mode)
    o(this, "crossOriginIframeMap", /* @__PURE__ */ new Map());
    o(this, "crossOriginMirrors", /* @__PURE__ */ new Map());
    // Callbacks
    o(this, "onChange");
    o(this, "getSeq");
    o(this, "getTime");
    o(this, "createId");
    o(this, "getIframeUUID");
    o(this, "getIframeFullSelector");
    this.config = e, this.onChange = t.onChange, this.getSeq = t.getSeq, this.getTime = t.getTime, this.createId = t.createId, this.getIframeUUID = t.getIframeUUID, this.getIframeFullSelector = t.getIframeFullSelector, this.debug = new fe(e.sendLog), this.config.enableCrossSiteIframes && this.detectCrossSiteMode();
  }
  // ============================================================================
  // Cross-Origin Detection
  // ============================================================================
  /**
   * Check if we're running inside an iframe
   */
  static isInIframe() {
    try {
      return window.self !== window.top;
    } catch {
      return !0;
    }
  }
  /**
   * Detect if we're running as a cross-site child iframe
   */
  detectCrossSiteMode() {
    if (!D.isInIframe()) {
      this.isCrossSiteChild = !1;
      return;
    }
    try {
      const e = window.parent.document;
      this.isCrossSiteChild = !1;
    } catch {
      this.isCrossSiteChild = !0;
    }
    this.debug.logCrossOrigin("detection", {
      isInIframe: D.isInIframe(),
      isCrossSiteChild: this.isCrossSiteChild,
      origin: window.location.origin
    });
  }
  /**
   * Get the cross-origin detection result
   */
  getCrossOriginDetectionResult() {
    return {
      isInIframe: D.isInIframe(),
      isCrossSiteChild: this.isCrossSiteChild,
      origin: window.location.origin,
      hasParent: window.parent !== window
    };
  }
  /**
   * Check if running in cross-site child mode
   */
  isCrossSiteMode() {
    return this.isCrossSiteChild;
  }
  // ============================================================================
  // Cross-Origin Communication (Child Mode)
  // ============================================================================
  /**
   * Extract payload type from DOMChanges or DOMChangesMin
   */
  getPayloadType(e) {
    const t = e.ct;
    if (t) return t;
    const s = e.type;
    return s || "unknown";
  }
  /**
   * Send payload to parent window via postMessage (for cross-origin iframes)
   */
  sendToParent(e) {
    if (!this.isCrossSiteChild || !this.config.enableCrossSiteIframes)
      return;
    const t = this.getPayloadType(e);
    this.debug.logCrossOrigin("send-to-parent", {
      appKey: this.config.appKey,
      origin: window.location.origin,
      payloadType: t
    }), window.parent.postMessage({
      type: Y,
      payload: e,
      appKey: this.config.appKey,
      sourceOrigin: window.location.origin
    }, "*");
  }
  /**
   * Initialize listener for cross-origin messages (for parent window)
   * Returns a cleanup function.
   *
   * When a message arrives from a registered cross-origin iframe:
   * 1. Validate (type, appKey, origin anti-forwarding)
   * 2. Resolve event.source → HTMLIFrameElement via crossOriginIframeMap
   * 3. Look up CrossOriginIframeMirror for UUID remapping
   * 4. Discard irrelevant events (WINDOW_RESIZE, DOM_READY, etc.)
   * 5. Transform event (remap UUIDs, convert PAGE_LOAD→IFRAME_LOAD)
   * 6. Re-sequence (assign new seq/time)
   * 7. Emit via onChange
   */
  initCrossSiteListener() {
    if (this.isCrossSiteChild || !this.config.enableCrossSiteIframes)
      return this.debug.logCrossOrigin("listener-skip", { reason: "is-child-or-disabled" }), () => {
      };
    this.debug.logCrossOrigin("listener-attached");
    const e = (t) => {
      if (!t.data || t.data.type !== Y)
        return;
      if (t.data.appKey && t.data.appKey !== this.config.appKey) {
        this.debug.logCrossOrigin("listener-rejected", { reason: "appkey-mismatch" });
        return;
      }
      if (t.data.sourceOrigin && t.origin && t.data.sourceOrigin !== t.origin) {
        this.debug.logCrossOrigin("listener-rejected", { reason: "origin-mismatch" });
        return;
      }
      const s = t.data.payload, n = this.getPayloadType(s);
      if (!t.source) {
        this.debug.logCrossOrigin("listener-no-source");
        return;
      }
      const i = this.crossOriginIframeMap.get(t.source) ?? this.discoverIframeFromSource(t.source);
      if (!i) {
        this.debug.logCrossOrigin("listener-unregistered-source", {
          origin: t.origin,
          payloadType: n
        }), this.emitLegacyPassThrough(s);
        return;
      }
      const r = this.crossOriginMirrors.get(i);
      if (!r) {
        this.debug.logCrossOrigin("listener-no-mirror", { origin: t.origin }), this.emitLegacyPassThrough(s);
        return;
      }
      if (this.debug.logCrossOrigin("listener-received", {
        origin: t.origin,
        payloadType: n,
        iframeUUID: r.getIframeUUID()
      }), this.shouldDiscardEvent(n)) {
        this.debug.logCrossOrigin("listener-discarded", { payloadType: n });
        return;
      }
      const a = this.transformCrossOriginEvent(
        s,
        n,
        r,
        r.getIframeUUID(),
        i
      );
      a && (this.config.min ? (a.s = this.getSeq(), a.t = this.getTime(), a.f = !0) : (a.seq = this.getSeq(), a.time = this.getTime(), a.fromIframe = !0), this.onChange(a));
    };
    return window.addEventListener("message", e), () => window.removeEventListener("message", e);
  }
  /**
   * Legacy pass-through for messages from unregistered sources.
   * Just re-sequences and emits without remapping (backward compatible).
   */
  emitLegacyPassThrough(e) {
    this.config.min ? (e.s = this.getSeq(), e.t = this.getTime(), e.f = !0) : (e.seq = this.getSeq(), e.time = this.getTime(), e.fromIframe = !0), this.onChange(e);
  }
  // ============================================================================
  // Cross-Origin Iframe Registration (Parent Mode)
  // ============================================================================
  /**
   * Register a cross-origin iframe for event remapping.
   * Creates the mapping from event.source → iframe element
   * and initializes a CrossOriginIframeMirror for UUID translation.
   */
  addCrossOriginIframe(e, t) {
    if (this.config.enableCrossSiteIframes) {
      try {
        const s = e.contentWindow;
        s && this.crossOriginIframeMap.set(
          s,
          e
        );
      } catch (s) {
        this.debug.error("addCrossOriginIframe-contentWindow", s);
      }
      if (!this.crossOriginMirrors.has(e)) {
        const s = new ge(
          t,
          this.createId
        );
        this.crossOriginMirrors.set(e, s), this.debug.logCrossOrigin("mirror-created", { iframeUUID: t });
      }
    }
  }
  /**
   * Remove a cross-origin iframe and clean up its mirror.
   */
  removeCrossOriginIframe(e) {
    const t = this.crossOriginMirrors.get(e);
    t && (t.destroy(), this.crossOriginMirrors.delete(e), this.debug.logCrossOrigin("mirror-removed", { iframeUUID: t.getIframeUUID() }));
    try {
      const s = e.contentWindow;
      s && this.crossOriginIframeMap.delete(s);
    } catch {
    }
  }
  /**
   * Re-register the contentWindow mapping for a cross-origin iframe.
   * Called when iframe navigates (contentWindow stays same WindowProxy
   * but re-registering ensures the map is up to date).
   */
  refreshCrossOriginIframeMapping(e) {
    try {
      const t = e.contentWindow;
      t && this.crossOriginIframeMap.set(
        t,
        e
      );
    } catch (t) {
      this.debug.error("refreshCrossOriginIframeMapping", t);
    }
  }
  /**
   * Auto-discover an iframe element from a postMessage source.
   * Scans all iframes on the page to find which one has contentWindow === source,
   * then registers it for cross-origin event remapping.
   * This is a safety net for cases where the iframe wasn't pre-registered
   * (e.g., iframe started as same-origin about:blank then navigated cross-origin).
   */
  discoverIframeFromSource(e) {
    const t = [document];
    for (const [s] of this.__iframeDocumentMap)
      try {
        s && t.push(s);
      } catch {
      }
    for (const s of t) {
      const n = s.querySelectorAll("iframe");
      for (const i of n)
        try {
          if (i.contentWindow === e) {
            const r = this.getIframeUUID(i);
            if (r)
              return this.addCrossOriginIframe(i, r), this.debug.logCrossOrigin("auto-discovered", { uuid: r }), i;
          }
        } catch {
        }
    }
    return null;
  }
  shouldDiscardEvent(e) {
    return D.DISCARDED_CHANGE_TYPES.has(e) || D.DISCARDED_FULL_TYPES.has(e);
  }
  /**
   * Central routing method that dispatches each cross-origin event
   * to the appropriate transformation handler.
   */
  transformCrossOriginEvent(e, t, s, n, i) {
    return t === p.PAGE_LOAD || t === "PAGE_LOAD" ? (s.reset(), this.transformPageLoadToIframeLoad(e, s, n)) : t === p.IFRAME_LOAD || t === "IFRAME_LOAD" ? this.transformIframeLoad(e, s, n) : t === p.ADD_NODES || t === "ADD_NODES" ? this.transformAddNodes(e, s, n) : t === p.REMOVE_NODES || t === "REMOVE_NODES" ? this.transformRemoveNodes(e, s, n) : t === p.CSS_INSERT_RULE || t === "CSS_INSERT_RULE" || t === p.CSS_DELETE_RULE || t === "CSS_DELETE_RULE" ? this.transformCSSEvent(e, s, n) : t === p.EVENT || t === "EVENT" ? this.transformEventPayload(e, n, i) : this.transformSingleTargetEvent(e, s, n, i);
  }
  /**
   * Convert a child's PAGE_LOAD into a parent's IFRAME_LOAD.
   * The child's full DOM snapshot becomes a subtree attached under the iframe element.
   */
  transformPageLoadToIframeLoad(e, t, s) {
    if (this.config.min) {
      const i = JSON.parse(JSON.stringify(e.n));
      return this.remapNodeTreeMin(i, t), {
        s: 0,
        t: 0,
        ct: p.IFRAME_LOAD,
        tg: s,
        n: i
      };
    } else {
      const i = JSON.parse(JSON.stringify(e.node));
      return this.remapNodeTree(i, t), {
        seq: 0,
        time: 0,
        type: "IFRAME_LOAD",
        target: s,
        node: i
      };
    }
  }
  /**
   * Transform a nested IFRAME_LOAD from a child cross-origin iframe.
   */
  transformIframeLoad(e, t, s) {
    if (this.config.min) {
      const n = e, i = JSON.parse(JSON.stringify(n.n));
      this.remapNodeTreeMin(i, t);
      const r = n.if;
      return {
        ...n,
        tg: t.getRemappedId(n.tg),
        n: i,
        if: r ? t.getRemappedId(r) : s
      };
    } else {
      const n = e, i = JSON.parse(JSON.stringify(n.node));
      this.remapNodeTree(i, t);
      const r = n.iframeContext;
      return {
        ...n,
        target: t.getRemappedId(n.target),
        node: i,
        iframeContext: r ? t.getRemappedId(r) : s
      };
    }
  }
  /**
   * Transform ADD_NODES: remap parentUUID, prevUUID, nextUUID, and all child node trees.
   */
  transformAddNodes(e, t, s) {
    if (this.config.min) {
      const n = e, i = JSON.parse(JSON.stringify(n.c));
      for (const a of i)
        this.remapNodeTreeMin(a, t);
      const r = n.if;
      return {
        ...n,
        p: t.getRemappedId(n.p),
        c: i,
        pu: n.pu ? t.getRemappedId(n.pu) : null,
        nu: n.nu ? t.getRemappedId(n.nu) : null,
        if: r ? t.getRemappedId(r) : s
      };
    } else {
      const n = e, i = JSON.parse(JSON.stringify(n.children));
      for (const a of i)
        this.remapNodeTree(a, t);
      const r = n.iframeContext;
      return {
        ...n,
        parentUUID: t.getRemappedId(n.parentUUID),
        children: i,
        prevUUID: n.prevUUID ? t.getRemappedId(n.prevUUID) : null,
        nextUUID: n.nextUUID ? t.getRemappedId(n.nextUUID) : null,
        iframeContext: r ? t.getRemappedId(r) : s
      };
    }
  }
  /**
   * Transform REMOVE_NODES: remap all UUID references.
   */
  transformRemoveNodes(e, t, s) {
    if (this.config.min) {
      const n = e, i = n.if;
      return {
        ...n,
        u: n.u.map((r) => t.getRemappedId(r)),
        if: i ? t.getRemappedId(i) : s
      };
    } else {
      const n = e, i = n.iframeContext;
      return {
        ...n,
        UUIDs: n.UUIDs.map((r) => t.getRemappedId(r)),
        iframeContext: i ? t.getRemappedId(i) : s
      };
    }
  }
  /**
   * Transform CSS events (CSS_INSERT_RULE, CSS_DELETE_RULE).
   * Full format uses 'targetStyle' (not 'target'), min format uses 'tg'.
   */
  transformCSSEvent(e, t, s) {
    if (this.config.min) {
      const n = { ...e };
      "tg" in n && typeof n.tg == "string" && (n.tg = t.getRemappedId(n.tg));
      const i = e.if;
      return n.if = i ? t.getRemappedId(i) : s, n;
    } else {
      const n = { ...e };
      "targetStyle" in n && typeof n.targetStyle == "string" && (n.targetStyle = t.getRemappedId(
        n.targetStyle
      ));
      const i = e.iframeContext;
      return n.iframeContext = i ? t.getRemappedId(i) : s, n;
    }
  }
  /**
   * Transform single-target events (ATTR_CHANGE, CHARACTER_DATA_CHANGE,
   * SCROLL, MOUSE_MOVE, MOUSE_CLICK, MOUSE_OVER, MOUSE_OUT,
   * MOUSE_DOUBLE_CLICK, INPUT_CHANGE, CHECKED_CHANGE, FOCUS,
   * TOUCH, MEDIA_INFO, GESTURE, URL_CHANGE, etc.)
   *
   * Remaps the `target`/`tg` field if present, adds iframeContext.
   */
  transformSingleTargetEvent(e, t, s, n) {
    if (this.config.min) {
      const i = { ...e };
      "tg" in i && typeof i.tg == "string" && (i.tg = t.getRemappedId(i.tg));
      const r = e.if;
      if (i.if = r ? t.getRemappedId(r) : s, "sel" in i && typeof i.sel == "string") {
        const a = this.getIframeFullSelector(n);
        i.sel = `${a} >>> ${i.sel}`;
      }
      return i;
    } else {
      const i = { ...e };
      "target" in i && typeof i.target == "string" && (i.target = t.getRemappedId(
        i.target
      ));
      const r = e.iframeContext;
      if (i.iframeContext = r ? t.getRemappedId(r) : s, "selector" in i && typeof i.selector == "string") {
        const a = this.getIframeFullSelector(n);
        i.selector = `${a} >>> ${i.selector}`;
      }
      return i;
    }
  }
  /**
   * Transform EVENT type payloads (uxc_input, uxc_dead_click, etc.) from cross-origin iframes.
   * Prefixes selector-like fields inside the event properties with the iframe's full path.
   * EVENT payloads have properties nested inside `p` (min) or `properties` (full).
   */
  transformEventPayload(e, t, s) {
    const n = this.getIframeFullSelector(s), i = (r) => `${n} >>> ${r}`;
    if (this.config.min) {
      const r = { ...e };
      r.if = t;
      const a = r.p;
      if (a) {
        const h = { ...a };
        typeof h.selector == "string" && (h.selector = i(h.selector)), typeof h.uxc_target == "string" && (h.uxc_target = i(h.uxc_target)), r.p = h;
      }
      return r;
    } else {
      const r = { ...e };
      r.iframeContext = t;
      const a = r.properties;
      if (a) {
        const h = { ...a };
        typeof h.selector == "string" && (h.selector = i(h.selector)), typeof h.uxc_target == "string" && (h.uxc_target = i(h.uxc_target)), r.properties = h;
      }
      return r;
    }
  }
  // ============================================================================
  // Node Tree UUID Remapping
  // ============================================================================
  /**
   * Recursively remap all UUIDs in an INode tree (full format).
   */
  remapNodeTree(e, t) {
    if (e.UUID = t.getRemappedId(e.UUID), e.cssRules)
      for (const s of e.cssRules)
        s.targetStyle && (s.targetStyle = t.getRemappedId(s.targetStyle));
    if (e.meta && e.meta.type === M.IFRAME) {
      const s = e.meta;
      s.contentDocumentUUID && (s.contentDocumentUUID = t.getRemappedId(
        s.contentDocumentUUID
      ));
    }
    for (const s of e.childNodes)
      this.remapNodeTree(s, t);
  }
  /**
   * Recursively remap all UUIDs in an INodeMin tree (minified format).
   */
  remapNodeTreeMin(e, t) {
    if (e.u = t.getRemappedId(e.u), e.r)
      for (const s of e.r)
        s.t && (s.t = t.getRemappedId(s.t));
    if (e.m && e.m.type === M.IFRAME) {
      const s = e.m;
      s.cd && (s.cd = t.getRemappedId(s.cd));
    }
    for (const s of e.c)
      this.remapNodeTreeMin(s, t);
  }
  // ============================================================================
  // Same-Origin Iframe Handling
  // ============================================================================
  /**
   * Check if an iframe is same-origin
   */
  isSameOriginIframe(e) {
    try {
      return !!e.contentDocument;
    } catch {
      return !1;
    }
  }
  /**
   * Get iframe origin information
   */
  getIframeOriginInfo(e) {
    var t;
    try {
      const s = e.contentDocument;
      let n = "unknown";
      try {
        n = ((t = s == null ? void 0 : s.location) == null ? void 0 : t.origin) ?? "unknown";
      } catch {
        n = "access-denied";
      }
      return {
        isSameOrigin: !!s,
        origin: n,
        hasContentDocument: !!s
      };
    } catch {
      return {
        isSameOrigin: !1,
        origin: "access-denied",
        hasContentDocument: !1
      };
    }
  }
  /**
   * Process an iframe element for recording
   */
  processIframe(e, t, s, n, i, r) {
    if (!this.config.enableSameSiteIframes) {
      this.debug.logSameOrigin("disabled", { src: e.src });
      return;
    }
    try {
      const a = e.contentDocument;
      if (!a) {
        this.debug.logSameOrigin("no-content-doc", { src: e.src }), this.recordIframeMetadata(e, s, !1);
        return;
      }
      if (a.readyState !== "loading" && a.documentElement) {
        this.debug.logSameOrigin("ready", { iframeUUID: t, src: e.src }), this.__iframeMap.set(t, e), this.__iframeSrcMap.set(e, e.src || e.getAttribute("src") || ""), i(a.documentElement);
        const u = r(a.documentElement);
        if (!u)
          return;
        this.__iframeDocumentMap.set(a, t);
        const c = n(a.documentElement);
        this.__iframeSnapshotSent.add(a), this.recordIframeMetadata(e, s, !0, u, c), this.observeIframeDocument(e, a, t, n, i);
      } else {
        this.debug.logSameOrigin("waiting-for-load", { iframeUUID: t, src: e.src }), this.__iframeMap.set(t, e), this.__iframeSrcMap.set(e, e.src || e.getAttribute("src") || ""), this.recordIframeMetadata(e, s, !0);
        const u = () => {
          try {
            const c = e.contentDocument;
            if (c && c.documentElement) {
              if (this.debug.logSameOrigin("load-handled", { iframeUUID: t, src: e.src }), i(c.documentElement), !r(c.documentElement))
                return;
              this.__iframeDocumentMap.set(c, t), this.__iframeSrcMap.set(e, e.src || e.getAttribute("src") || "");
              const g = n(c.documentElement);
              this.__iframeSnapshotSent.add(c), this.sendIframeLoadEvent(t, g), this.observeIframeDocument(e, c, t, n, i);
            }
          } catch (c) {
            this.debug.error("iframe-load-handler", c);
          }
        };
        e.addEventListener("load", u, { once: !0 });
      }
    } catch (a) {
      this.debug.error("process-iframe", a), this.recordIframeMetadata(e, s, !1);
    }
  }
  /**
   * Record iframe metadata on a node
   */
  recordIframeMetadata(e, t, s, n, i) {
    const r = this.config.min ? {
      type: M.IFRAME,
      s: e.src || "",
      so: s,
      ...n && { cd: n }
    } : {
      type: M.IFRAME,
      src: e.src || "",
      isSameOrigin: s,
      ...n && { contentDocumentUUID: n }
    };
    this.config.min ? (t.m = r, i && t.c.push(i)) : (t.meta = r, i && t.childNodes.push(i));
  }
  /**
   * Send IFRAME_LOAD event
   */
  sendIframeLoadEvent(e, t) {
    const s = this.config.min ? {
      s: this.getSeq(),
      t: this.getTime(),
      ct: p.IFRAME_LOAD,
      tg: e || "",
      n: t
    } : {
      seq: this.getSeq(),
      time: this.getTime(),
      type: "IFRAME_LOAD",
      target: e || "",
      node: t
    };
    this.onChange(s);
  }
  /**
   * Observe mutations in an iframe document
   */
  observeIframeDocument(e, t, s, n, i) {
    const r = this.__iframeLastDocument.get(e);
    if (r && r !== t) {
      this.debug.logSameOrigin("document-changed", { iframeUUID: s });
      const h = this.__iframeCleanupMap.get(e);
      h && h(), this.__iframeDocumentMap.delete(r);
    }
    if (this.__iframeMutationObservers.has(e)) {
      this.debug.logSameOrigin("observer-exists", { iframeUUID: s });
      const h = this.__iframeMutationObservers.get(e);
      h == null || h.disconnect(), this.__iframeMutationObservers.delete(e);
    }
    const a = () => {
      const h = e.contentDocument;
      if (!h || !h.body) {
        this.debug.logSameOrigin("observer-waiting", { iframeUUID: s }), e.addEventListener("load", a, { once: !0 });
        return;
      }
      this.debug.logSameOrigin("observer-attaching", { iframeUUID: s }), this.__iframeLastDocument.set(e, h);
      const u = h.defaultView || window, c = new MutationObserver(() => {
        const _ = this.config.min ? {
          s: this.getSeq(),
          t: this.getTime(),
          ct: p.IFRAME_LOAD,
          tg: s,
          n: { nn: "IFRAME_MUTATION_BATCH", c: [], a: {}, u: s, r: [], s: !1, nt: 0, t: "IFRAME_MUTATION_BATCH" }
        } : {
          seq: this.getSeq(),
          time: this.getTime(),
          type: "IFRAME_LOAD",
          target: s,
          node: { nodeName: "IFRAME_MUTATION_BATCH", tagName: "IFRAME_MUTATION_BATCH", attributes: {}, UUID: s, childNodes: [], cssRules: [], isSVG: !1, nodeType: 0 }
        };
        this.onChange(_);
      });
      h.documentElement && c.observe(h.documentElement, {
        childList: !0,
        attributes: !0,
        characterData: !0,
        subtree: !0
      }), this.__iframeMutationObservers.set(e, c);
      const l = () => {
        this.debug.logSameOrigin("cleanup", { iframeUUID: s }), c.disconnect(), this.__iframeMutationObservers.delete(e), this.__iframeDocumentMap.delete(h), this.__iframeCleanupMap.delete(e), this.__iframeLastDocument.delete(e), this.__iframeSrcMap.delete(e);
        const _ = this.__iframeUnloadListeners.get(e), S = this.__iframeUnloadListenerWindow.get(e);
        _ && S && S.removeEventListener("unload", _), this.__iframeUnloadListeners.delete(e), this.__iframeUnloadListenerWindow.delete(e);
      };
      this.__iframeCleanupMap.set(e, l);
      const g = this.__iframeUnloadListeners.get(e), f = this.__iframeUnloadListenerWindow.get(e);
      g && f && f.removeEventListener("unload", g);
      const m = () => {
        this.debug.logSameOrigin("unload", { iframeUUID: s }), l(), e.isConnected && e.addEventListener("load", a, { once: !0 });
      };
      if (this.__iframeUnloadListeners.set(e, m), this.__iframeUnloadListenerWindow.set(e, u), u == null || u.addEventListener("unload", m, { once: !0 }), s && h.documentElement && !this.__iframeSnapshotSent.has(h))
        try {
          const _ = n(h.documentElement);
          this.sendIframeLoadEvent(s, _), this.__iframeSnapshotSent.add(h);
        } catch (_) {
          this.debug.error("initial-snapshot", _);
        }
    };
    a();
  }
  /**
   * Handle iframe removal from DOM
   */
  handleIframeRemoval(e) {
    const t = this.__iframeCleanupMap.get(e);
    if (t)
      this.debug.logSameOrigin("removed-cleanup", { src: e.src }), t();
    else {
      this.debug.logSameOrigin("removed-manual", { src: e.src });
      const s = this.__iframeMutationObservers.get(e);
      s && (s.disconnect(), this.__iframeMutationObservers.delete(e));
      for (const [r, a] of this.__iframeMap)
        if (a === e) {
          this.__iframeMap.delete(r);
          break;
        }
      try {
        const r = e.contentDocument;
        r && this.__iframeDocumentMap.delete(r);
      } catch {
      }
      this.__iframeLastDocument.delete(e), this.__iframeSrcMap.delete(e);
      const n = this.__iframeUnloadListeners.get(e), i = this.__iframeUnloadListenerWindow.get(e);
      n && i && i.removeEventListener("unload", n), this.__iframeUnloadListeners.delete(e), this.__iframeUnloadListenerWindow.delete(e);
    }
  }
  // ============================================================================
  // Cleanup
  // ============================================================================
  /**
   * Destroy the IFrameManager and clean up all resources
   */
  destroy() {
    this.debug.log("destroy"), this.__iframeCleanupMap.forEach((e) => {
      e();
    });
    for (const [, e] of this.crossOriginMirrors)
      e.destroy();
    this.crossOriginMirrors.clear(), this.crossOriginIframeMap = /* @__PURE__ */ new Map(), this.__iframeMap.clear(), this.__iframeMutationObservers.clear(), this.__iframeDocumentMap.clear(), this.__iframeCleanupMap.clear(), this.__iframeLastDocument.clear(), this.__iframeUnloadListeners.clear(), this.__iframeUnloadListenerWindow.clear(), this.__iframeSrcMap.clear();
  }
  /**
   * Get debug information about tracked iframes
   */
  getDebugInfo() {
    return {
      config: {
        enableSameSite: this.config.enableSameSiteIframes,
        enableCrossSite: this.config.enableCrossSiteIframes,
        isCrossSiteChild: this.isCrossSiteChild
      },
      stats: {
        totalIframes: this.__iframeMap.size,
        totalObservers: this.__iframeMutationObservers.size,
        totalDocuments: this.__iframeDocumentMap.size
      },
      crossOrigin: {
        registeredIframes: this.crossOriginMirrors.size,
        mirrors: Array.from(this.crossOriginMirrors.entries()).map(
          ([, e]) => ({
            iframeUUID: e.getIframeUUID(),
            mappingCount: e.size()
          })
        )
      }
    };
  }
};
// ============================================================================
// Cross-Origin Event Transformation
// ============================================================================
/** Event types from child frames that should be discarded */
o(D, "DISCARDED_CHANGE_TYPES", /* @__PURE__ */ new Set([
  p.WINDOW_RESIZE,
  p.VIEWPORT_RESIZE_EXPERIMENTAL,
  p.DOM_READY,
  p.CLIENT_IP,
  p.USER_PROPERTY
])), o(D, "DISCARDED_FULL_TYPES", /* @__PURE__ */ new Set([
  "WINDOW_RESIZE",
  "VIEWPORT_RESIZE_EXPERIMENTAL",
  "DOM_READY",
  "CLIENT_IP",
  "USER_PROPERTY",
  "DEVICE_DATA"
]));
let B = D;
const me = `/**
 * Canvas Snapshot Worker
 *
 * Runs in a Web Worker context. Receives ImageBitmap frames, applies occlusion,
 * encodes to WebP, and deduplicates identical frames before sending back.
 *
 * Imported as a raw string via Vite's \`?raw\` suffix and loaded as a Blob URL
 * at runtime — this avoids code-splitting issues in the IIFE build.
 */

let lastFrameHash = 0;
let lastFrameSize = 0;
let isFirstFrame = true;
const transparentBlobMap = new Map();
let resolvedFormat = null;

// Reuse OffscreenCanvas + context across messages to avoid allocation/GC pressure.
// Resized only when frame dimensions change.
let reusableCanvas = null;
let reusableCtx = null;
let reusableW = 0;
let reusableH = 0;

function getReusableCanvas(width, height) {
	if (reusableCanvas && reusableW === width && reusableH === height) {
		return { offscreen: reusableCanvas, ctx: reusableCtx };
	}
	reusableCanvas = new OffscreenCanvas(width, height);
	reusableCtx = reusableCanvas.getContext('2d', { alpha: false, willReadFrequently: false });
	reusableW = width;
	reusableH = height;
	return { offscreen: reusableCanvas, ctx: reusableCtx };
}

async function getTransparentBlobFor(width, height, dataURLOptions) {
	const key = width + '-' + height;
	if (transparentBlobMap.has(key)) return transparentBlobMap.get(key);
	// Match the encode path: opaque white background (alpha:false context).
	// A "blank" first frame from Flutter (canvas not yet rendered) draws
	// nothing on top of white, so the encoded bytes equal this reference.
	const offscreen = new OffscreenCanvas(width, height);
	const refCtx = offscreen.getContext('2d', { alpha: false, willReadFrequently: false });
	refCtx.fillStyle = '#FFFFFF';
	refCtx.fillRect(0, 0, width, height);
	const blob = await offscreen.convertToBlob(dataURLOptions);
	const arrayBuffer = await blob.arrayBuffer();
	const bytes = new Uint8Array(arrayBuffer);
	transparentBlobMap.set(key, bytes);
	return bytes;
}

/** FNV-1a hash — fast, good distribution, no allocations. */
function fnv1a(bytes) {
	let h = 0x811c9dc5;
	for (let i = 0; i < bytes.byteLength; i++) {
		h ^= bytes[i];
		h = Math.imul(h, 0x01000193);
	}
	return h >>> 0;
}

function bytesAreEqual(a, b) {
	if (a.byteLength !== b.byteLength) return false;
	for (let i = 0; i < a.byteLength; i++) {
		if (a[i] !== b[i]) return false;
	}
	return true;
}

/**
 * Lightweight luma-thresholded unsharp mask.
 *
 * Why this shape:
 *   - Screen content (UI, text) carries almost all its detail in luma, so
 *     sharpening Y only and copying chroma gives ~3x the throughput of a
 *     per-channel pass with no visible difference on text.
 *   - A 5-tap cross Laplacian on the green channel approximates luma well
 *     enough for an 8-bit pipeline (G is ~59% of Rec.601 luma).
 *   - Flat regions (low local variance) skip the kernel entirely — most
 *     UI pixels are flat, so this is where the speedup comes from.
 *
 * Buffers are module-scoped and reused across frames; only resized when
 * dimensions change. No per-frame allocation.
 */
const SHARPEN_AMOUNT = 0.6;        // 0 = off, 1 = strong. 0.6 is crisp without ringing.
const SHARPEN_THRESHOLD = 6;       // skip pixels whose local luma range < this (0..255)

let sharpenOut = null;             // Uint8ClampedArray destination
let sharpenW = 0;
let sharpenH = 0;

function ensureSharpenBuffers(width, height) {
	if (sharpenW === width && sharpenH === height && sharpenOut) return;
	const len = width * height * 4;
	sharpenOut = new Uint8ClampedArray(len);
	sharpenW = width;
	sharpenH = height;
}

function applySharpen(ctx, width, height) {
	if (width < 3 || height < 3) return;

	ensureSharpenBuffers(width, height);

	const img = ctx.getImageData(0, 0, width, height);
	const src = img.data;
	const src32 = new Uint32Array(src.buffer);
	const out = sharpenOut;

	// Bulk copy first — borders and skipped pixels are then already correct.
	out.set(src);

	const w = width;
	const h = height;
	const amount = SHARPEN_AMOUNT;
	const threshold = SHARPEN_THRESHOLD;

	for (let y = 1; y < h - 1; y++) {
		const rowMid = y * w;
		const rowUp = rowMid - w;
		const rowDn = rowMid + w;

		for (let x = 1; x < w - 1; x++) {
			const iE = rowMid + x;
			// Green-channel proxy for luma — byte 1 of each RGBA word.
			const gE = (src32[iE] >>> 8) & 0xff;
			const gB = (src32[rowUp + x] >>> 8) & 0xff;
			const gH = (src32[rowDn + x] >>> 8) & 0xff;
			const gD = (src32[iE - 1] >>> 8) & 0xff;
			const gF = (src32[iE + 1] >>> 8) & 0xff;

			let mn = gB; if (gD < mn) mn = gD; if (gE < mn) mn = gE; if (gF < mn) mn = gF; if (gH < mn) mn = gH;
			let mx = gB; if (gD > mx) mx = gD; if (gE > mx) mx = gE; if (gF > mx) mx = gF; if (gH > mx) mx = gH;

			// Flat region — leave pixel untouched (already copied via out.set).
			if (mx - mn < threshold) continue;

			// 5-tap unsharp on each color channel: out = e + amount*(e - mean(neighbors))
			const px = iE * 4;
			const upx = (rowUp + x) * 4;
			const dpx = (rowDn + x) * 4;
			const lpx = px - 4;
			const rpx = px + 4;

			const r = src[px];
			const g = src[px + 1];
			const b = src[px + 2];

			const rN = (src[upx] + src[dpx] + src[lpx] + src[rpx]) * 0.25;
			const gN = (src[upx + 1] + src[dpx + 1] + src[lpx + 1] + src[rpx + 1]) * 0.25;
			const bN = (src[upx + 2] + src[dpx + 2] + src[lpx + 2] + src[rpx + 2]) * 0.25;

			out[px]     = r + (r - rN) * amount;
			out[px + 1] = g + (g - gN) * amount;
			out[px + 2] = b + (b - bN) * amount;
		}
	}

	ctx.putImageData(new ImageData(out, w, h), 0, 0);
}

async function probeWebPSupport(requestedOptions) {
	const probe = new OffscreenCanvas(1, 1);
	probe.getContext('2d');
	const blob = await probe.convertToBlob({ type: 'image/webp', quality: requestedOptions.quality });
	if (blob.type === 'image/webp') {
		return requestedOptions;
	}
	return { type: 'image/jpeg', quality: requestedOptions.quality };
}

self.onmessage = async (e) => {
	const { bitmap, width, height, occlusionRects, dataURLOptions, captureTime, disableDedup=false } = e.data;

	if (!('OffscreenCanvas' in globalThis)) {
		bitmap.close();
		self.postMessage({ skipped: true, captureTime });
		return;
	}

	if (!resolvedFormat) {
		resolvedFormat = await probeWebPSupport(dataURLOptions);
	}

	const { offscreen, ctx } = getReusableCanvas(width, height);

	// Opaque background — context is alpha:false, so we must fill before drawImage.
	// Drawing onto an opaque RGB surface stops the encoder from spending bits on
	// alpha and avoids halos around anti-aliased glyphs.
	ctx.fillStyle = '#FFFFFF';
	ctx.fillRect(0, 0, width, height);

	// Bitmap is pre-scaled on main thread via createImageBitmap — draw 1:1
	ctx.drawImage(bitmap, 0, 0);
	bitmap.close();

	// Occlusion: solid red fill (from Dart-provided rects)
	if (occlusionRects && occlusionRects.length > 0) {
		ctx.fillStyle = '#FF0000';
		for (const rect of occlusionRects) {
			ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
		}
	}

	applySharpen(ctx, width, height);

	const blob = await offscreen.convertToBlob(resolvedFormat);
	const type = blob.type;
	const arrayBuffer = await blob.arrayBuffer();
	const currentBytes = new Uint8Array(arrayBuffer);

	// First frame: skip if transparent (canvas not yet rendered by Flutter)
	if (isFirstFrame) {
		isFirstFrame = false;
		const transparentRef = await getTransparentBlobFor(width, height, resolvedFormat);
		if (bytesAreEqual(currentBytes, transparentRef)) {
			lastFrameSize = currentBytes.byteLength;
			lastFrameHash = fnv1a(currentBytes);
			self.postMessage({ skipped: true, captureTime });
			return;
		}
	}

	if (!disableDedup) {
		const currentHash = fnv1a(currentBytes);
		if (currentBytes.byteLength === lastFrameSize && currentHash === lastFrameHash) {
			self.postMessage({ skipped: true, captureTime });
			return;
		}
		lastFrameSize = currentBytes.byteLength;
		lastFrameHash = currentHash;
	}

	self.postMessage({ buffer: arrayBuffer, type, width, height, captureTime }, [arrayBuffer]);
};
`, F = "uxcam:0.1:session:batchIndex", pe = 3e3, Se = 3, _e = "image/webp", Ee = 0.4, ye = {
  FullHD: { width: 1920, height: 1080 },
  HD: { width: 1280, height: 720 },
  MD: { width: 1024, height: 576 },
  SD: { width: 854, height: 480 }
}, $ = ye.HD;
function W(d) {
  if (!(d instanceof Element)) return null;
  const e = d.querySelector("canvas");
  if (e) return e;
  if (!d.shadowRoot) return null;
  const t = d.shadowRoot.querySelector("canvas");
  if (t) return t;
  for (const s of d.shadowRoot.children) {
    const n = W(s);
    if (n) return n;
  }
  return null;
}
function ve(d) {
  var r, a, h;
  const e = window, t = d;
  if (((h = (a = (r = e._flutter) == null ? void 0 : r.loader) == null ? void 0 : a.config) == null ? void 0 : h.renderer) === "skwasm") return "skwasm";
  const s = window.devicePixelRatio || 1, n = d.width > d.clientWidth * (s * 0.9);
  return !!t._ckSurface || !!t.grContext || n, "canvaskit";
}
function Z() {
  const d = window, e = !!d._flutter || !!d.flutterConfiguration, t = document.querySelector("flutter-view"), s = document.querySelector("flt-glass-pane");
  let n = null;
  s && (n = W(s)), !n && t && (n = W(t));
  const r = !!n && (e || !!(s ?? t)), a = n ? ve(n) : null;
  return { isFlutter: r, canvas: n, renderingMode: a };
}
class Ie {
  constructor(e) {
    o(this, "canvas");
    o(this, "options");
    o(this, "worker");
    o(this, "snapshotInProgress", !1);
    o(this, "rafId", 0);
    o(this, "lastSnapshotTime", 0);
    o(this, "timeBetweenSnapshots");
    o(this, "destroyed", !1);
    o(this, "preserveBufferChecked", !1);
    o(this, "visibilityHandler", null);
    // Batch upload state
    o(this, "frameBuffer", []);
    o(this, "batchIndex", 0);
    o(this, "batchFlushTimer", null);
    this.canvas = e.canvas, this.options = e, this.timeBetweenSnapshots = 1e3 / Se, this.restoreBatchIndex(), this.initWorker(), this.setupVisibilityHandler(), this.startCaptureLoop(), this.batchFlushTimer = setInterval(() => this.flushBatch(), pe);
  }
  restoreBatchIndex() {
    const e = sessionStorage.getItem(F);
    e && (this.batchIndex = parseInt(e, 10));
  }
  initWorker() {
    this.worker = this.createWorker(), this.worker.onmessage = (e) => this.onWorkerMessage(e);
  }
  createWorker() {
    const e = new Blob([me], { type: "application/javascript" }), t = URL.createObjectURL(e), s = new Worker(t);
    return URL.revokeObjectURL(t), s;
  }
  // --- RAF Capture Loop ---
  startCaptureLoop() {
    const e = (t) => {
      if (this.destroyed) return;
      if (this.lastSnapshotTime && t - this.lastSnapshotTime < this.timeBetweenSnapshots || this.snapshotInProgress) {
        this.rafId = requestAnimationFrame(e);
        return;
      }
      this.lastSnapshotTime = t, this.captureSnapshot(), this.rafId = requestAnimationFrame(e);
    };
    this.rafId = requestAnimationFrame(e);
  }
  // --- Canvas Staleness Detection ---
  /**
   * Flutter may replace its canvas element (route navigation, hot reload,
   * engine restart). Detect this by checking if the stored reference is
   * still connected to the DOM. If stale, re-detect and swap.
   * Returns false if no valid canvas could be found.
   */
  ensureCanvasIsLive() {
    if (this.canvas.isConnected) return !0;
    const e = Z();
    return e.canvas ? (this.canvas = e.canvas, !0) : !1;
  }
  // --- Snapshot Capture ---
  captureSnapshot() {
    this.snapshotInProgress || this.ensureCanvasIsLive() && (this.canvas.width === 0 || this.canvas.height === 0 || (this.snapshotInProgress = !0, this.captureSnapshotAsync().catch(() => {
    })));
  }
  async captureSnapshotAsync() {
    const e = this.getOcclusionRects(), { targetWidth: t, targetHeight: s, scale: n } = this.computeScaledDimensions(), i = this.scaleRects(e, n), r = this.options.getTime();
    try {
      this.applyWebGLHack();
      const a = await createImageBitmap(this.canvas, {
        resizeWidth: t,
        resizeHeight: s,
        resizeQuality: "high"
      });
      if (this.destroyed) {
        a.close(), this.snapshotInProgress = !1;
        return;
      }
      this.worker.postMessage(
        {
          bitmap: a,
          width: t,
          height: s,
          occlusionRects: i,
          dataURLOptions: { type: _e, quality: Ee },
          captureTime: r
        },
        [a]
      );
    } catch {
      this.snapshotInProgress = !1;
    }
  }
  getOcclusionRects() {
    const e = window.__uxcam_getOcclusionRects;
    return (e ? e() : []).map((s) => ({
      x: s.left,
      y: s.top,
      width: Math.max(0, s.right - s.left),
      height: Math.max(0, s.bottom - s.top)
    }));
  }
  computeScaledDimensions() {
    const e = this.canvas.width, t = this.canvas.height, s = Math.min(
      $.width / e,
      $.height / t,
      1
    );
    return {
      targetWidth: Math.round(e * s),
      targetHeight: Math.round(t * s),
      scale: s
    };
  }
  /**
   * Scale factor from gesture logical (CSS) pixels to stored frame pixels.
   * Flutter delivers gesture coords in clientWidth/clientHeight space; frames
   * are captured at nativeW/H and downscaled to targetW/H — so multiplying
   * by this factor puts a click in the same coordinate space as the frame.
   * Returns 1 if the canvas has no layout yet.
   */
  getFrameScale() {
    const { targetWidth: e, targetHeight: t } = this.computeScaledDimensions(), s = this.canvas.clientWidth, n = this.canvas.clientHeight, i = s > 0 ? e / s : 1, r = n > 0 ? t / n : 1;
    return { sx: i, sy: r, frameWidth: e, frameHeight: t };
  }
  scaleRects(e, t) {
    return t >= 1 ? e : e.map((s) => ({
      x: s.x * t,
      y: s.y * t,
      width: s.width * t,
      height: s.height * t
    }));
  }
  /**
   * One-time check: verify that the early SDKClient getContext patch
   * succeeded in setting preserveDrawingBuffer=true. If it didn't
   * (SDK loaded after Flutter created the context), log a warning —
   * canvas captures will produce black frames on mobile.
   *
   * We intentionally do NOT call gl.clear(COLOR_BUFFER_BIT) here
   * because it wipes the visible canvas every capture frame, causing
   * user-visible flicker on the live site.
   */
  applyWebGLHack() {
    var t, s;
    if (this.preserveBufferChecked) return;
    this.preserveBufferChecked = !0;
    const e = this.canvas.getContext("webgl2") ?? this.canvas.getContext("webgl");
    ((s = (t = e == null ? void 0 : e.getContextAttributes) == null ? void 0 : t.call(e)) == null ? void 0 : s.preserveDrawingBuffer) === !1 && console.warn(
      "[UXCam Flutter web] preserveDrawingBuffer is false — recorded video may be black (affects mobile and desktop). Place the UXCam script in <head> or above flutter_bootstrap.js."
    );
  }
  // --- Visibility Handling ---
  setupVisibilityHandler() {
    const e = () => {
      document.hidden ? (this.flushBatch(), this.rafId && (cancelAnimationFrame(this.rafId), this.rafId = 0)) : !this.rafId && !this.destroyed && this.startCaptureLoop();
    };
    document.addEventListener("visibilitychange", e), this.visibilityHandler = e;
  }
  removeVisibilityHandler() {
    this.visibilityHandler && (document.removeEventListener("visibilitychange", this.visibilityHandler), this.visibilityHandler = null);
  }
  // --- Worker Encoding ---
  onWorkerMessage(e) {
    if (this.snapshotInProgress = !1, e.data.skipped || !e.data.buffer) return;
    const { buffer: t, width: s, height: n, captureTime: i } = e.data;
    this.addFrameToBuffer({ data: t, w: s, h: n, t: i });
  }
  // --- Batch Buffer Management ---
  addFrameToBuffer(e) {
    this.frameBuffer.push(e);
  }
  flushBatch() {
    if (!this.frameBuffer.length) return;
    const e = this.frameBuffer, t = this.batchIndex;
    this.frameBuffer = [], this.batchIndex++, sessionStorage.setItem(F, this.batchIndex.toString());
    const s = t.toString().padStart(4, "0"), n = q(e);
    this.options.transport.upload(s, n, this.options.sessionId);
  }
  /**
   * Build a lightweight end-marker batch: a single frame with sz=0 carrying
   * the current relative timestamp. Returns { batchKey, packed } for the
   * caller to send via sendBeacon before any heavier payloads.
   * Advances batchIndex so subsequent batches don't collide.
   */
  buildEndMarker() {
    const e = this.batchIndex.toString().padStart(4, "0");
    this.batchIndex++, sessionStorage.setItem(F, this.batchIndex.toString());
    const t = this.options.getTime(), s = { data: new ArrayBuffer(0), w: 0, h: 0, t };
    return { batchKey: e, packed: q([s]) };
  }
  /** Synchronous best-effort flush for page unload — uses sendBeacon via transport. */
  unload() {
    if (this.destroyed = !0, this.batchFlushTimer && (clearInterval(this.batchFlushTimer), this.batchFlushTimer = null), this.rafId && (cancelAnimationFrame(this.rafId), this.rafId = 0), this.frameBuffer.length) {
      const e = this.batchIndex.toString().padStart(4, "0");
      this.batchIndex++, sessionStorage.setItem(F, this.batchIndex.toString());
      const t = q(this.frameBuffer);
      this.frameBuffer = [], this.options.transport.upload(e, t, this.options.sessionId);
    }
  }
  destroy() {
    this.unload(), this.removeVisibilityHandler(), this.worker.terminate();
  }
}
const Fe = () => {
  try {
    return window.self !== window.top;
  } catch {
    return !0;
  }
}, U = (d) => d || "", Ce = /url\((?:'([^']*)'|"([^"]*)"|([^)]*))\)/g, R = (d, e) => d && d.replace(Ce, (t, s, n, i) => {
  const r = (s ?? n ?? i ?? "").trim();
  if (!r || r.startsWith("data:") || r.startsWith("blob:") || r.startsWith("#") || /^[a-z][a-z0-9+.-]*:\/\//i.test(r))
    return t;
  try {
    return `url("${new URL(r, e).href}")`;
  } catch {
    return t;
  }
}), be = 8e3, we = 20, Me = 4 * 1024 * 1024, Te = 8 * 1024 * 1024, z = 1024, De = "@uxc-css-ref:", K = "uxcam:0.1:session:css-dedup:", Oe = 500, Re = (d, e = 0) => {
  let t = 3735928559 ^ e, s = 1103547991 ^ e;
  for (let n = 0; n < d.length; n++) {
    const i = d.charCodeAt(n);
    t = Math.imul(t ^ i, 2654435761), s = Math.imul(s ^ i, 1597334677);
  }
  return t = Math.imul(t ^ t >>> 16, 2246822507), t ^= Math.imul(s ^ s >>> 13, 3266489909), s = Math.imul(s ^ s >>> 16, 2246822507), s ^= Math.imul(t ^ t >>> 13, 3266489909), 4294967296 * (2097151 & s) + (t >>> 0);
}, H = (d) => `${Re(d).toString(36)}-${d.length.toString(36)}`, k = "data-uxc-sh", Le = 150, Ne = /* @__PURE__ */ new Set([
  "transform",
  "opacity",
  "transition",
  "animation",
  "offset",
  "offset-distance",
  "offset-path",
  "offset-rotate"
]), Ue = 256 * 1024, Q = () => {
  let d = "Unknown OS";
  return navigator.userAgent.indexOf("Win") != -1 && (d = "Windows"), navigator.userAgent.indexOf("Mac") != -1 && (d = "Mac OS"), navigator.userAgent.indexOf("Linux") != -1 && (d = "Linux"), navigator.userAgent.indexOf("Android") != -1 && (d = "Android"), navigator.userAgent.indexOf("like Mac") != -1 && (d = "iOS"), d;
}, x = () => {
  const { search: d } = location, e = new URLSearchParams(d), t = {};
  for (const [s, n] of e.entries())
    s.startsWith("utm_") && (t[s] = n);
  return t;
}, ee = () => {
  const d = "Unknown Browser", e = navigator.userAgent;
  return e.indexOf("YaBrowser") !== -1 ? "Yandex" : e.indexOf("SamsungBrowser") !== -1 ? "Samsung" : e.indexOf("Edge") !== -1 || e.indexOf("Edg/") !== -1 ? "Edge" : e.indexOf("MSIE") !== -1 ? "IE" : e.indexOf("OPR") !== -1 ? "Opera" : e.indexOf("Chrome") !== -1 || e.indexOf("CriOS") !== -1 ? "Chrome" : e.indexOf("Firefox") !== -1 ? "Firefox" : e.indexOf("Safari") !== -1 ? "Safari" : d;
}, te = () => {
  const d = "Unknown Version", e = navigator.userAgent;
  if (e.indexOf("YaBrowser") !== -1) {
    const t = e.match(/YaBrowser\/([0-9.]*)/);
    if (t)
      return t[1];
  }
  if (e.indexOf("SamsungBrowser") !== -1) {
    const t = e.match(/SamsungBrowser\/([0-9.]*)/);
    if (t)
      return t[1];
  }
  if (e.indexOf("Edge") !== -1) {
    const t = e.match(/Edge\/([0-9.]*)/);
    if (t)
      return t[1];
  }
  if (e.indexOf("Edg/") !== -1) {
    const t = e.match(/Edg\/([0-9.]*)/);
    if (t)
      return t[1];
  }
  if (e.indexOf("MSIE") !== -1) {
    const t = e.match(/MSIE ([0-9.]*)/);
    if (t)
      return t[1];
  }
  if (e.indexOf("OPR") !== -1) {
    const t = e.match(/OPR\/([0-9.]*)/);
    if (t)
      return t[1];
  }
  if (e.indexOf("Chrome") !== -1) {
    const t = e.match(/Chrome\/([0-9.]*)/);
    if (t)
      return t[1];
  }
  if (e.indexOf("CriOS") !== -1) {
    const t = e.match(/CriOS\/([0-9.]*)/);
    if (t)
      return t[1];
  }
  if (e.indexOf("Firefox") !== -1) {
    const t = e.match(/Firefox\/([0-9.]*)/);
    if (t)
      return t[1];
  }
  if (e.indexOf("Safari") !== -1) {
    const t = e.match(/Version\/([0-9.]*)/);
    if (t)
      return t[1];
  }
  return d;
}, se = () => {
  const d = "unknown", e = navigator.userAgent;
  if (e.indexOf("Windows") !== -1) {
    if (/(Windows 11.0)/.test(e)) return "11";
    if (/(Windows 10.0|Windows NT 10.0)/.test(e)) return "10";
    if (/(Windows 8.1|Windows NT 6.3)/.test(e)) return "8.1";
    if (/(Windows 8|Windows NT 6.2)/.test(e)) return "8";
    if (/(Windows 7|Windows NT 6.1)/.test(e)) return "7";
    if (/(Windows Vista|Windows NT 6.0)/.test(e)) return "Vista";
    if (/(Windows Server 2003)/.test(e)) return "Server 2003";
    if (/(Windows NT 5.1|Windows XP)/.test(e)) return "XP";
  }
  if (e.indexOf("iPhone") !== -1 || e.indexOf("iPad") !== -1) {
    const t = e.match(/OS ([0-9_]*) like Mac OS X/);
    if (t)
      return t[1].replace("_", ".");
  }
  if (e.indexOf("Mac") !== -1) {
    const t = e.match(/Mac OS X (10[\.\_\d]+)/);
    if (t)
      return t[1].replace("_", ".");
  }
  if (e.indexOf("Android") !== -1) {
    const t = e.match(/Android\s([0-9.]*)/);
    if (t)
      return t[1];
  }
  if (e.indexOf("like Mac") !== -1) {
    const t = e.match(/CPU OS ([0-9_]*) like Mac OS X/);
    if (t)
      return t[1].replace("_", ".");
  }
  if (e.indexOf("Linux") !== -1) {
    const t = e.match(/Linux\s([0-9.]*)/);
    if (t)
      return t[1] || "unknown";
  }
  return d;
}, ne = () => {
  const d = navigator.userAgent;
  return /(Tablet|IPad)/.test(d) ? (/iPad/.test(d), "Tablet") : /Mobile|IPhone/.test(d) ? (/iPhone/.test(d), "Phone") : xe() ? window.screen.availWidth > 1024 ? "Tablet" : "Phone" : "Desktop";
}, xe = () => "ontouchstart" in window || navigator.maxTouchPoints > 0, ie = () => {
  const d = navigator.userAgent;
  return /Android/.test(d) ? "unknown" : /(iPod|iPad|iPhone|Mac)/.test(d) ? "Apple" : "unknown";
}, re = () => (navigator.connection || {}).effectiveType || "unknown", oe = () => document.referrer || null, Ae = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().locale;
  } catch {
  }
  try {
    return navigator.language;
  } catch {
  }
  return "N/A";
}, qe = (d = {}) => {
  const e = Q(), t = se(), s = ee(), n = te(), i = x(), r = oe();
  return {
    osType: e,
    osVersion: t,
    deviceType: ne(),
    deviceManufacturer: ie(),
    deviceClass: "unknown",
    deviceModel: "unknown",
    deviceLanguage: Ae(),
    browser: s,
    browserVersion: n,
    displayWidth: window.screen.availWidth,
    displayHeight: window.screen.availHeight,
    displayDpi: window.devicePixelRatio,
    networkType: re(),
    sdkVersion: V,
    sdkVersionNumber: J,
    appVersion: "unknown",
    utm: i,
    referer: r,
    userAgent: navigator.userAgent,
    ...d
  };
}, He = () => {
  const d = Q(), e = se(), t = ee(), s = te(), n = x(), i = oe();
  return {
    ot: d,
    ov: e,
    dt: ne(),
    dm: ie(),
    dw: window.screen.availWidth,
    dh: window.screen.availHeight,
    dd: window.devicePixelRatio,
    dc: "unknown",
    dmo: "unknown",
    br: t,
    dl: navigator.language,
    bv: s,
    nt: re(),
    sv: V,
    svn: J,
    av: "unknown",
    utm: n,
    ref: i,
    ua: navigator.userAgent
  };
}, O = class O {
  constructor({ onChange: e, startTime: t, onSeqUpdate: s, onUserActivity: n, onNewStartTime: i, seq: r, min: a, sendLog: h, sessionCounter: u, abort: c, appKey: l, recordIframes: g, recordCrossOriginIframes: f, captureMode: m, transport: _, sessionId: S, recordStylesheets: E, recordShadowDom: y }, v) {
    o(this, "sendLog");
    // [IFRAME SUPPORT] IFrameManager instance for handling iframe functionality
    o(this, "iframeManager");
    // [IFRAME SUPPORT] Track observed documents to prevent double attachment
    o(this, "observedDocuments", /* @__PURE__ */ new WeakMap());
    // Track windows we've already patched for CSS rule interception
    o(this, "cssPatchedWindows", /* @__PURE__ */ new WeakSet());
    // Track windows we've already patched for input property setter interception
    o(this, "inputPatchedWindows", /* @__PURE__ */ new WeakSet());
    // [IFRAME SUPPORT] Flag to indicate if running as cross-site child iframe
    o(this, "isCrossSiteChild", !1);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    o(this, "debug", (...e) => {
    });
    // private error = ( ...args: unknown[] ) => {
    // 	console.error( ...[ 'UXCamWeb:' ].concat( args as string[] ) )
    // }
    // private warn = ( ...args: unknown[] ) => {
    // 	console.warn( ...[ 'UXCamWeb:' ].concat( args as string[] ) )
    // }
    // private info = ( ...args: unknown[] ) => {
    // 	console.info( ...[ 'UXCamWeb:' ].concat( args as string[] ) )
    // }
    // private log = ( ...args: unknown[] ) => {
    // 	console.log( ...[ 'UXCamWeb:' ].concat( args as string[] ) )
    // }
    o(this, "getSeq", (e = 1) => {
      const t = this.seq, s = t + e;
      return this.seq = s, this.onSeqUpdate(t), t;
    });
    o(this, "min");
    // [CSS RECORD] Feature flag; when false every CSS path behaves exactly as before.
    o(this, "recordStylesheets", !1);
    o(this, "getTime", () => this.startTime === null ? (this.startTime = (/* @__PURE__ */ new Date()).getTime(), this.onNewStartTime(this.startTime), 0) : (/* @__PURE__ */ new Date()).getTime() - this.startTime);
    /**
     * Returns cursor position relative to the document where the event occurred.
     * - Main document: x,y are viewport-relative; pageX,pageY are document-relative.
     * - Iframe: same, but relative to that iframe's document (no translation to top document).
     * Replay/consumer should use iframeContext (when present) and apply iframe rect at replay time:
     *   globalX = iframeRect.left + x, globalY = iframeRect.top + y
     */
    o(this, "getCursorPosition", (e) => ({
      x: e.clientX,
      y: e.clientY,
      pageX: e.pageX,
      pageY: e.pageY
    }));
    // Helper that respects the node's own document (needed for iframe DOM)
    o(this, "isNodeTrackedInDocument", (e) => {
      var s;
      const t = (s = e == null ? void 0 : e.ownerDocument) == null ? void 0 : s.documentElement;
      return !!t && t.contains(e);
    });
    o(this, "onNewStartTime");
    o(this, "obfuscatedSelector", '[data-uxc="obfuscated"]');
    o(this, "createID", () => `${this.sessionCounter}_${crypto.randomUUID()}`);
    o(this, "__domMap", (() => {
      const e = /* @__PURE__ */ new Map();
      return e.set("#document", document), e.set("#doctype", document.doctype), e.set("#html", document.documentElement), e.set("#body", document.body), e.set("#head", document.head), e;
    })());
    o(this, "__reverseDomMap", (() => {
      const e = /* @__PURE__ */ new Map();
      return e.set(document, "#document"), e.set(document.doctype, "#doctype"), e.set(document.documentElement, "#html"), e.set(document.body, "#body"), e.set(document.head, "#head"), e;
    })());
    // WeakMap (not Map) so removed <style>/<link> sheets can be GC'd on SPA route churn.
    // Only .set()/.has() are used — never iterated, sized, or deleted — so this is a safe swap.
    o(this, "__styleSheetMap", /* @__PURE__ */ new WeakMap());
    // [CSS RECORD] Stable numeric id per constructable/adopted sheet (no ownerNode to key on)
    o(this, "__styleIdMirror", /* @__PURE__ */ new WeakMap());
    o(this, "__styleIdCounter", 0);
    // [CSS RECORD] Adopted sheets whose full rule set has already been serialized (send once)
    o(this, "__adoptedSheetsSerialized", /* @__PURE__ */ new WeakSet());
    // [CSS RECORD] Links whose deferred (on-load) inline has been scheduled — dedupe so we attach one
    // listener and emit at most one CSS_REPLACE per link.
    o(this, "__pendingLinkInline", /* @__PURE__ */ new WeakSet());
    // [CSS RECORD] Serialized <link> CSS bytes inlined so far this session (budget gate).
    o(this, "__cssLinkInlineBytesUsed", 0);
    // [CSS RECORD] Content keys of CSS payloads already shipped this session (dedup refs).
    // Hydrated from sessionStorage so reloads dedup against earlier page loads.
    o(this, "__cssShippedHashes", /* @__PURE__ */ new Set());
    // Set once a sessionStorage write fails (quota/private mode) — dedup degrades to
    // in-memory (current page load) only.
    o(this, "__cssDedupPersistDisabled", !1);
    // [CSS RECORD] Live <link>-inline fallback timers, cleared on teardown so none fires post-destroy.
    o(this, "__linkInlineTimers", /* @__PURE__ */ new Set());
    o(this, "__iframeMap", /* @__PURE__ */ new Map());
    o(this, "__iframeMutationObservers", /* @__PURE__ */ new Map());
    o(this, "__iframeDocumentMap", /* @__PURE__ */ new Map());
    o(this, "__iframeCleanupMap", /* @__PURE__ */ new Map());
    // Track the last observed document per iframe to handle remount/navigation
    o(this, "__iframeLastDocument", /* @__PURE__ */ new Map());
    // Track unload listeners so they can be replaced safely on remount
    o(this, "__iframeUnloadListeners", /* @__PURE__ */ new Map());
    // Track which window the unload listener was attached to
    o(this, "__iframeUnloadListenerWindow", /* @__PURE__ */ new Map());
    // Track iframe src to detect navigation changes (debug/diagnostics)
    o(this, "__iframeSrcMap", /* @__PURE__ */ new Map());
    // Track iframe documents that already emitted a snapshot
    o(this, "__iframeSnapshotSent", /* @__PURE__ */ new WeakSet());
    o(this, "registerElement", (e) => {
      if (this.__reverseDomMap.has(e))
        return;
      const t = this.createID().toString();
      this.__domMap.set(t, e), this.__reverseDomMap.set(e, t);
    });
    o(this, "unregisterElement", (e) => {
      const t = this.__reverseDomMap.get(e);
      t !== void 0 && (this.__reverseDomMap.delete(e), this.__domMap.delete(t));
    });
    o(this, "scheduleUnregisterElement", (e) => {
      setTimeout(() => {
        if (Array.isArray(e))
          for (const t of e)
            this.unregisterElement(t);
        else
          this.isNodeTrackedInDocument(e) || this.unregisterElement(e);
      });
    });
    o(this, "getElementByUUID", (e, t) => {
      const s = this.__domMap.get(e);
      return s === void 0 && t && this.debug("Debug Error below", t), s;
    });
    o(this, "getUUIDByElement", (e, t) => {
      let s = this.__reverseDomMap.get(e);
      if (s === void 0) {
        t && this.debug("Debug Error below", t), this.debug("Could not find element in reverse map", e);
        const n = this.createID().toString();
        this.__domMap.set(n, e), this.__reverseDomMap.set(e, n), s = n;
      }
      return s;
    });
    /**
     * `onChange` is a function that will be called with the changes
     */
    o(this, "__onChange");
    /**
     * `onSeqUpadte` is a function that will be called with the new seq
     */
    o(this, "onSeqUpdate");
    /**
     * `onUserActivity` is called when meaningful user interaction occurs
     */
    o(this, "onUserActivity");
    /**
     * `seq` is a number that will be incremented for each change
     */
    o(this, "seq", 0);
    /**
     * `startTime` is the time when the collection started
     */
    o(this, "startTime", null);
    /**
     * `sessionCounter` is used for debugging
     */
    o(this, "sessionCounter");
    o(this, "occlusionOptions");
    o(this, "appKey");
    o(this, "recordIframes");
    o(this, "isCrossOriginIframeMode", !1);
    // [FLUTTER SUPPORT] FlutterCanvasManager instance
    o(this, "flutterCanvasManager", null);
    o(this, "captureMode", "dom");
    o(this, "transport");
    o(this, "sessionId");
    o(this, "pendingGestureContent", null);
    o(this, "destroy");
    o(this, "abort");
    /** Called by Flutter via window.uxc.setFlutterGestureData(x, y, data) to provide widget hit-test info for the next click. */
    o(this, "setFlutterGestureData", (e, t, s) => {
      this.pendingGestureContent = { x: e, y: t, data: s };
    });
    o(this, "init", () => {
      const e = this.iframeManager.initCrossSiteListener(), t = this.initShadowDomCapture(), s = this.startMutationObserver(), n = this.startInputObserver(), i = this.hookInputPropertySetters(), r = this.startUrlObserver(), a = this.injectCSSObserver(), h = this.observeAdoptedStyleSheets();
      return this.initFlutterCanvasCapture(), this.idleMutWork && this.clearIdleCallback(this.idleMutWork), () => {
        e(), s(), n(), i(), r(), a(), h(), t();
        for (const u of this.__linkInlineTimers)
          clearTimeout(u);
        this.__linkInlineTimers.clear(), this.flutterRetryTimer && (clearTimeout(this.flutterRetryTimer), this.flutterRetryTimer = null), this.flutterCanvasManager && (this.flutterCanvasManager.destroy(), this.flutterCanvasManager = null), this.iframeManager.destroy();
      };
    });
    // [FLUTTER SUPPORT] Initialize Flutter canvas capture if applicable
    // Flutter bootstraps asynchronously, so the DOM (flutter-view, flt-glass-pane,
    // canvas) may not exist yet when the SDK runs. We retry detection up to a
    // maximum timeout to handle this race condition.
    o(this, "flutterRetryTimer", null);
    o(this, "initFlutterCanvasCapture", () => {
      console.debug("[UXCam Flutter] initFlutterCanvasCapture called", {
        captureMode: this.captureMode
      }), this.captureMode === "flutter" && this.tryFlutterDetection(Date.now());
    });
    o(this, "tryFlutterDetection", (e) => {
      const t = Z();
      if (t.canvas) {
        console.debug("[UXCam Flutter] Starting FlutterCanvasManager", {
          isFlutter: t.isFlutter,
          renderingMode: t.renderingMode,
          canvasSize: `${t.canvas.width}x${t.canvas.height}`
        }), this.flutterCanvasManager = new Ie({
          canvas: t.canvas,
          renderingMode: t.renderingMode,
          onChange: this.__onChange,
          getSeq: () => this.getSeq(),
          getTime: () => this.getTime(),
          getUUID: (n) => this.getUUIDByElement(n),
          min: this.min,
          transport: this.transport,
          sessionId: this.sessionId
        });
        return;
      }
      const s = Date.now() - e;
      s < O.FLUTTER_MAX_RETRY_MS ? (console.debug(`[UXCam Flutter] Canvas not found yet, retrying in ${O.FLUTTER_RETRY_INTERVAL_MS}ms (${(s / 1e3).toFixed(1)}s elapsed)`), this.flutterRetryTimer = setTimeout(() => this.tryFlutterDetection(e), O.FLUTTER_RETRY_INTERVAL_MS)) : console.warn("[UXCam Flutter] Canvas not found after", (s / 1e3).toFixed(1), "s — giving up");
    });
    // [IFRAME SUPPORT] Cross-origin iframe mode initialization
    // This method is used when recordCrossOriginIframes is true
    // Collects DOM, user interactions and sends via postMessage (no websocket)
    o(this, "initCrossOriginIframeMode", () => {
      const e = this.startMutationObserver(), t = this.startInputObserver(), s = this.hookInputPropertySetters(), n = this.injectCSSObserver(), i = this.observeAdoptedStyleSheets();
      return () => {
        e(), t(), s(), n(), i(), this.iframeManager.destroy();
      };
    });
    o(this, "scheduleOnChangeEvent", (e) => {
      setTimeout(() => {
        this.__onChange(e);
      });
    });
    // ==========================================================================
    // [CSS RECORD] Helpers — all only reached when this.recordStylesheets is true.
    // ==========================================================================
    /** Stable numeric id for a constructable/adopted sheet that has no ownerNode. */
    o(this, "getStyleId", (e) => {
      let t = this.__styleIdMirror.get(e);
      return t === void 0 && (t = ++this.__styleIdCounter, this.__styleIdMirror.set(e, t)), t;
    });
    /**
     * Identify a stylesheet on the wire: by ownerNode UUID for <style>/<link> sheets,
     * or by styleId for constructable/adopted sheets that have no DOM node.
     */
    o(this, "resolveSheetTarget", (e) => {
      const t = e.ownerNode;
      return t ? { targetStyle: this.getUUIDByElement(t) } : { targetStyle: "", styleId: this.getStyleId(e) };
    });
    /**
     * Flatten a CSSRuleList to absolute-url'd rule strings. @import rules are inlined
     * recursively when readable; a cross-origin @import is kept as-is (replay re-fetches).
     */
    o(this, "serializeCssRules", (e, t, s, n = 0) => {
      const i = [];
      for (let r = 0; r < e.length; r++) {
        const a = e[r];
        if (a.type === CSSRule.IMPORT_RULE)
          try {
            const h = a.styleSheet, u = s ?? /* @__PURE__ */ new Set();
            if (h && h.cssRules && n < we && !u.has(h)) {
              u.add(h), i.push(...this.serializeCssRules(h.cssRules, h.href || t, u, n + 1));
              continue;
            }
          } catch {
          }
        i.push(R(a.cssText || "", t));
      }
      return i;
    });
    /** Serialize a readable sheet to INodeCSSRule[] (targetStyle left blank — caller keys it).
     * A sheet whose content already shipped this session collapses to a single ref entry. */
    o(this, "serializeSheetRules", (e) => {
      let t;
      try {
        if (t = e.cssRules, !t)
          return [];
      } catch {
        return [];
      }
      const s = e.href || document.baseURI, n = this.serializeCssRules(t, s), i = n.join(`
`), r = this.getCssRef(i);
      return r !== null ? [this.min ? { r, i: 0, t: "" } : { rule: r, index: 0, targetStyle: "" }] : (this.markCssShipped(i), n.map((a, h) => this.min ? { r: a, i: h, t: "" } : { rule: a, index: h, targetStyle: "" }));
    });
    // ---- [CSS RECORD] In-session dedup refs -------------------------------------------
    o(this, "cssDedupStoreKey", () => this.sessionId ? K + this.sessionId : null);
    /**
     * Restore this session's shipped-CSS dictionary (persisted per page load) and purge
     * dictionaries left behind by other sessions in this tab. A fresh session (seq 0 —
     * nothing shipped yet) starts empty even if a stale dictionary survived under a reused
     * sessionId: a ref is only resolvable when its body is in THIS session's stream.
     */
    o(this, "hydrateCssDedup", () => {
      const e = this.cssDedupStoreKey();
      if (e)
        try {
          for (let n = sessionStorage.length - 1; n >= 0; n--) {
            const i = sessionStorage.key(n);
            i && i.startsWith(K) && i !== e && sessionStorage.removeItem(i);
          }
          if (this.seq === 0) {
            sessionStorage.removeItem(e);
            return;
          }
          const t = sessionStorage.getItem(e);
          if (!t)
            return;
          const s = JSON.parse(t);
          if (Array.isArray(s.h))
            for (const n of s.h)
              this.__cssShippedHashes.add(n);
        } catch {
        }
    });
    o(this, "persistCssDedup", () => {
      if (this.__cssDedupPersistDisabled || this.__cssShippedHashes.size > Oe)
        return;
      const e = this.cssDedupStoreKey();
      if (e)
        try {
          sessionStorage.setItem(e, JSON.stringify({ h: [...this.__cssShippedHashes] }));
        } catch {
          this.__cssDedupPersistDisabled = !0;
        }
    });
    /** Ref marker for a payload already shipped this session, or null if new/too small. */
    o(this, "getCssRef", (e) => {
      if (!e || e.length < z)
        return null;
      const t = H(e);
      return this.__cssShippedHashes.has(t) ? De + t : null;
    });
    /** Record a payload as shipped so later identical payloads become refs. */
    o(this, "markCssShipped", (e) => {
      !e || e.length < z || (this.__cssShippedHashes.add(H(e)), this.persistCssDedup());
    });
    /** Body on first occurrence (recorded as shipped), `@uxc-css-ref:` marker on repeats. */
    o(this, "dedupCssText", (e) => {
      const t = this.getCssRef(e);
      return t !== null ? t : (this.markCssShipped(e), e);
    });
    /**
     * [CSS RECORD] Text to record for a <style> element: the authored text while it still
     * matches the parsed CSSOM, or the serialized CSSOM once the two have diverged (rules
     * inserted or edited through CSSOM APIs before this serialization — e.g. insertRule
     * calls made before the SDK started). Recording the CSSOM then keeps the replay
     * baseline aligned with the rule indices later CSS_* events carry; rrweb snapshots
     * <style> elements from the CSSOM for the same reason. Falls back to the authored text
     * whenever the comparison cannot run (oversized text, @import — dropped by replaceSync,
     * so it would read as a false divergence — or no constructable-sheet support).
     */
    o(this, "resolveStyleSnapshotText", (e, t, s) => {
      if (!t.trim() || t.length > Ue || t.indexOf("@import") !== -1)
        return t;
      try {
        const n = this.serializeCssRules(e.cssRules, s).join(`
`), i = new CSSStyleSheet();
        return i.replaceSync(t), this.serializeCssRules(i.cssRules, s).join(`
`) === n ? t : n;
      } catch {
        return t;
      }
    });
    /**
     * [CSS RECORD] Gate for inlining a <link> sheet: enforces the per-sheet cap and the
     * session-wide budget, consuming budget on success. Callers keep the href fallback
     * (and leave the sheet untracked) when this returns false.
     */
    o(this, "consumeLinkInlineBudget", (e) => e > Me || this.__cssLinkInlineBytesUsed + e > Te ? !1 : (this.__cssLinkInlineBytesUsed += e, !0));
    /**
     * Serialize a <style>/<link> sheet directly into a snapshot node's cssRules[] / r[].
     * Returns false (capturing nothing) on cross-origin sheets so the caller keeps the href.
     * `enforceLinkBudget` (link sheets only) additionally bails out — keeping the href
     * fallback — when the sheet is over the per-sheet cap or the session inline budget.
     */
    o(this, "serializeSheetInto", (e, t, s, n = !1) => {
      let i;
      try {
        if (i = t.cssRules, !i)
          return !1;
      } catch {
        return !1;
      }
      const r = t.href || document.baseURI, a = this.serializeCssRules(i, r), h = a.join(`
`), u = this.getCssRef(h);
      return u !== null ? (this.min ? e.r.push({ r: u, i: 0, t: s }) : e.cssRules.push({ rule: u, index: 0, targetStyle: s }), !0) : n && !this.consumeLinkInlineBudget(h.length) ? !1 : (this.markCssShipped(h), a.forEach((c, l) => {
        this.min ? e.r.push({ r: c, i: l, t: s }) : e.cssRules.push({ rule: c, index: l, targetStyle: s });
      }), !0);
    });
    /** Index path of a rule from the top of its stylesheet (for @media/@supports nesting). */
    /**
     * Run CSS emit logic from inside a CSSOM Proxy trap without letting a throw escape into the
     * host app's own insertRule/deleteRule/replace/setProperty call. Any failure (e.g. a
     * SecurityError deep in serialization, or a __onChange failure) is swallowed so recording
     * degrades gracefully instead of breaking the page's styling engine.
     */
    o(this, "safeEmit", (e) => {
      try {
        e();
      } catch {
      }
    });
    o(this, "getRulePath", (e) => {
      var n;
      const t = [];
      let s = e;
      for (; s; ) {
        const i = s.parentRule;
        let r;
        try {
          r = i ? i.cssRules : (n = s.parentStyleSheet) == null ? void 0 : n.cssRules;
        } catch {
          break;
        }
        if (!r)
          break;
        t.unshift(Array.prototype.indexOf.call(r, s)), s = i;
      }
      return t;
    });
    /** Emit a CSS_INSERT_RULE. nestedPath is the path to the grouping rule (undefined = top level). */
    o(this, "emitInsertRule", (e, t, s, n) => {
      const { targetStyle: i, styleId: r } = this.resolveSheetTarget(e), a = R(t, e.href || document.baseURI), h = n ? [...n, s] : s, u = this.min ? {
        s: this.getSeq(),
        t: this.getTime(),
        ct: p.CSS_INSERT_RULE,
        r: a,
        i: h,
        tg: i,
        ...r !== void 0 ? { sid: r } : {}
      } : {
        seq: this.getSeq(),
        time: this.getTime(),
        type: "CSS_INSERT_RULE",
        rule: a,
        index: h,
        targetStyle: i,
        ...r !== void 0 ? { styleId: r } : {}
      };
      this.__onChange(u);
    });
    /** Emit a CSS_DELETE_RULE. */
    o(this, "emitDeleteRule", (e, t, s) => {
      const { targetStyle: n, styleId: i } = this.resolveSheetTarget(e), r = s ? [...s, t] : t, a = this.min ? {
        s: this.getSeq(),
        t: this.getTime(),
        ct: p.CSS_DELETE_RULE,
        i: r,
        tg: n,
        ...i !== void 0 ? { sid: i } : {}
      } : {
        seq: this.getSeq(),
        time: this.getTime(),
        type: "CSS_DELETE_RULE",
        index: r,
        targetStyle: n,
        ...i !== void 0 ? { styleId: i } : {}
      };
      this.__onChange(a);
    });
    /** Emit a CSS_REPLACE (whole-sheet swap via replace / replaceSync). Text identical to a
     * payload already shipped this session (e.g. replaceSync re-called with the same sheet)
     * goes out as a ref marker instead of the body. */
    o(this, "emitReplace", (e, t) => {
      const { targetStyle: s, styleId: n } = this.resolveSheetTarget(e), i = this.dedupCssText(R(t || "", e.href || document.baseURI)), r = this.min ? {
        s: this.getSeq(),
        t: this.getTime(),
        ct: p.CSS_REPLACE,
        tx: i,
        tg: s,
        ...n !== void 0 ? { sid: n } : {}
      } : {
        seq: this.getSeq(),
        time: this.getTime(),
        type: "CSS_REPLACE",
        text: i,
        targetStyle: s,
        ...n !== void 0 ? { styleId: n } : {}
      };
      this.__onChange(r);
    });
    /**
     * [CSS RECORD] For a <link rel=stylesheet> whose sheet is not yet parsed at collect time, emit a
     * standalone CSS_REPLACE with the full serialized sheet once it loads — so replay inlines it (via
     * the <style> carrier keyed on the link's UUID) instead of re-fetching the href on another origin.
     * The already-serialized snapshot/ADD_NODES node is NOT back-filled (it has already shipped).
     * Cross-origin sheets throw on .cssRules and are left to their href fallback.
     */
    o(this, "inlineLinkStylesheetOnLoad", (e) => {
      if (!this.recordStylesheets || this.__pendingLinkInline.has(e))
        return;
      this.__pendingLinkInline.add(e);
      let t = !1;
      const s = () => {
        if (t)
          return;
        const i = e.sheet;
        if (!i)
          return;
        let r;
        try {
          if (r = i.cssRules, !r)
            return;
        } catch {
          t = !0;
          return;
        }
        t = !0, this.safeEmit(() => {
          const a = i.href || e.href || document.baseURI, h = this.serializeCssRules(r, a).join(`
`);
          !(this.getCssRef(h) !== null) && !this.consumeLinkInlineBudget(h.length) || (this.__styleSheetMap.set(i, !0), this.emitReplace(i, h));
        });
      };
      e.addEventListener("load", s, { once: !0 });
      const n = setTimeout(() => {
        this.__linkInlineTimers.delete(n), s();
      }, be);
      this.__linkInlineTimers.add(n);
    });
    /**
     * [CSS RECORD] Skip streaming rule-level setProperty/removeProperty for the animation-driven
     * properties in CSS_IGNORED_DECLARATION_PROPERTIES (rrweb's ignoreCSSAttributes approach).
     * Called before getRulePath so the ignored common case also skips that walk. Only reached on
     * the recordStylesheets path.
     */
    o(this, "shouldRecordDeclaration", (e) => !Ne.has(e));
    /** Emit a CSS_STYLE_DECLARATION (setProperty / removeProperty on a rule declaration). */
    o(this, "emitStyleDeclaration", (e, t) => {
      const s = e.parentStyleSheet;
      if (!s)
        return;
      const { targetStyle: n, styleId: i } = this.resolveSheetTarget(s), r = this.getRulePath(e), a = this.min ? {
        s: this.getSeq(),
        t: this.getTime(),
        ct: p.CSS_STYLE_DECLARATION,
        i: r,
        tg: n,
        ...i !== void 0 ? { sid: i } : {},
        ...t.set ? { set: { p: t.set.property, v: t.set.value, pr: t.set.priority } } : {},
        ...t.remove !== void 0 ? { rm: t.remove } : {}
      } : {
        seq: this.getSeq(),
        time: this.getTime(),
        type: "CSS_STYLE_DECLARATION",
        index: r,
        targetStyle: n,
        ...i !== void 0 ? { styleId: i } : {},
        ...t.set ? { set: t.set } : {},
        ...t.remove !== void 0 ? { remove: t.remove } : {}
      };
      this.__onChange(a);
    });
    /**
     * Snapshot the adoptedStyleSheets of a document/shadow host. Full rules are sent only the
     * first time a sheet is seen; subsequent calls carry just the ordered styleId list.
     */
    o(this, "captureAdoptedStyleSheets", (e, t) => {
      const s = e.adoptedStyleSheets;
      if (!s || !s.length)
        return;
      const n = [], i = [];
      for (const a of s) {
        this.__styleSheetMap.set(a, !0);
        const h = this.getStyleId(a);
        if (n.push(h), !this.__adoptedSheetsSerialized.has(a)) {
          this.__adoptedSheetsSerialized.add(a);
          const u = this.serializeSheetRules(a);
          i.push(this.min ? { sid: h, r: u } : { styleId: h, rules: u });
        }
      }
      const r = this.min ? {
        s: this.getSeq(),
        t: this.getTime(),
        ct: p.ADOPTED_STYLE_SHEET,
        h: t,
        sids: n,
        sh: i
      } : {
        seq: this.getSeq(),
        time: this.getTime(),
        type: "ADOPTED_STYLE_SHEET",
        host: t,
        styleIds: n,
        sheets: i
      };
      this.__onChange(r);
    });
    /**
     * Patch document.adoptedStyleSheets so live re-assignments are captured. Shadow-root
     * adopted sheets need shadow traversal (not yet implemented) and are intentionally skipped.
     */
    o(this, "observeAdoptedStyleSheets", (e = window) => {
      const t = e.Document;
      if (!this.recordStylesheets || !t)
        return () => {
        };
      const s = t.prototype, n = Object.getOwnPropertyDescriptor(s, "adoptedStyleSheets");
      if (!n || typeof n.get != "function" || typeof n.set != "function")
        return () => {
        };
      const i = n.get, r = n.set, a = this.captureAdoptedStyleSheets, h = e.document;
      return Object.defineProperty(s, "adoptedStyleSheets", {
        configurable: !0,
        enumerable: n.enumerable,
        get() {
          return i.call(this);
        },
        set(u) {
          r.call(this, u), this === h && a(this, "#document");
        }
      }), () => {
        Object.defineProperty(s, "adoptedStyleSheets", n);
      };
    });
    /**
     * [CSS RECORD] Whether CSSOM calls on this sheet should be recorded. Rewriting a <style>'s
     * text content replaces its CSSStyleSheet object, so identity tracking via __styleSheetMap
     * goes stale after runtime regeneration (e.g. Tailwind Play CDN). When recordStylesheets is
     * on, fall back to the sheet's ownerNode — rrweb resolves targets this way at call time —
     * and adopt a sheet owned by an already-tracked element so its later calls keep recording.
     * With the flag off this is exactly the legacy __styleSheetMap identity check.
     */
    o(this, "isSheetTracked", (e) => {
      if (this.__styleSheetMap.has(e))
        return !0;
      if (!this.recordStylesheets)
        return !1;
      const t = e.ownerNode;
      return t && this.__reverseDomMap.has(t) ? (this.__styleSheetMap.set(e, !0), !0) : !1;
    });
    o(this, "injectCSSObserver", (e = window) => {
      if (!e || this.cssPatchedWindows.has(e))
        return () => {
        };
      const { CSSStyleSheet: t } = e;
      if (!t)
        return () => {
        };
      const s = t.prototype.insertRule, n = t.prototype.deleteRule;
      t.prototype.insertRule = new Proxy(t.prototype.insertRule, {
        apply: (r, a, h) => {
          const [u, c] = h, l = r.apply(a, h);
          if (this.isSheetTracked(a))
            if (this.recordStylesheets)
              this.safeEmit(() => this.emitInsertRule(a, u, typeof l == "number" ? l : c ?? 0));
            else {
              const g = this.min ? {
                s: this.getSeq(),
                t: this.getTime(),
                ct: p.CSS_INSERT_RULE,
                r: U(u),
                i: c,
                tg: this.getUUIDByElement(a.ownerNode)
              } : {
                seq: this.getSeq(),
                time: this.getTime(),
                type: "CSS_INSERT_RULE",
                rule: U(u),
                index: c,
                targetStyle: this.getUUIDByElement(a.ownerNode)
              };
              this.__onChange(g);
            }
          return l;
        }
      }), t.prototype.deleteRule = new Proxy(t.prototype.deleteRule, {
        apply: (r, a, h) => {
          const [u] = h, c = r.apply(a, h);
          if (this.isSheetTracked(a))
            if (this.recordStylesheets)
              this.safeEmit(() => this.emitDeleteRule(a, u));
            else {
              const l = this.min ? {
                s: this.getSeq(),
                t: this.getTime(),
                ct: p.CSS_DELETE_RULE,
                i: u,
                tg: this.getUUIDByElement(a.ownerNode)
              } : {
                seq: this.getSeq(),
                time: this.getTime(),
                type: "CSS_DELETE_RULE",
                index: u,
                targetStyle: this.getUUIDByElement(a.ownerNode)
              };
              this.__onChange(l);
            }
          return c;
        }
      });
      const i = [];
      return this.recordStylesheets && this.installExtraCssPatches(e, i), this.cssPatchedWindows.add(e), () => {
        t.prototype.insertRule = s, t.prototype.deleteRule = n;
        for (const r of i)
          r();
        this.cssPatchedWindows.delete(e);
      };
    });
    /**
     * [CSS RECORD] Patch replace / replaceSync (whole-sheet swaps), nested grouping-rule
     * insert/delete (rules inside @media/@supports), and setProperty / removeProperty on rule
     * declaration blocks. Only called when recordStylesheets is true.
     */
    o(this, "installExtraCssPatches", (e, t) => {
      const { CSSStyleSheet: s, CSSGroupingRule: n, CSSStyleDeclaration: i } = e, r = (c) => {
        const l = s.prototype, g = l[c];
        typeof g == "function" && (l[c] = new Proxy(g, {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          apply: (f, m, _) => {
            const S = f.apply(m, _);
            return this.isSheetTracked(m) && this.safeEmit(() => this.emitReplace(m, _[0])), S;
          }
        }), t.push(() => {
          l[c] = g;
        }));
      };
      r("replace"), r("replaceSync");
      const a = s.prototype, h = a.addRule;
      typeof h == "function" && (a.addRule = function(c, l, g = this.cssRules.length) {
        return a.insertRule.call(this, `${c} { ${l} }`, g), -1;
      }, t.push(() => {
        a.addRule = h;
      }));
      const u = a.removeRule;
      if (typeof u == "function" && (a.removeRule = function(c = 0) {
        a.deleteRule.call(this, c);
      }, t.push(() => {
        a.removeRule = u;
      })), n) {
        const c = n.prototype.insertRule, l = n.prototype.deleteRule;
        n.prototype.insertRule = new Proxy(c, {
          apply: (g, f, m) => {
            const [_, S] = m, E = g.apply(f, m), y = f.parentStyleSheet;
            return y && this.isSheetTracked(y) && this.safeEmit(() => this.emitInsertRule(y, _, typeof E == "number" ? E : S ?? 0, this.getRulePath(f))), E;
          }
        }), n.prototype.deleteRule = new Proxy(l, {
          apply: (g, f, m) => {
            const [_] = m;
            let S = [];
            this.safeEmit(() => {
              S = this.getRulePath(f);
            });
            const E = g.apply(f, m), y = f.parentStyleSheet;
            return y && this.isSheetTracked(y) && this.safeEmit(() => this.emitDeleteRule(y, _, S)), E;
          }
        }), t.push(() => {
          n.prototype.insertRule = c, n.prototype.deleteRule = l;
        });
      }
      if (i) {
        const c = i.prototype.setProperty, l = i.prototype.removeProperty;
        i.prototype.setProperty = new Proxy(c, {
          apply: (g, f, m) => {
            const _ = g.apply(f, m), S = f.parentRule;
            if (S && S.parentStyleSheet && this.isSheetTracked(S.parentStyleSheet)) {
              const [E, y, v] = m;
              this.shouldRecordDeclaration(E) && this.safeEmit(() => this.emitStyleDeclaration(S, { set: { property: E, value: y ?? "", priority: v ?? "" } }));
            }
            return _;
          }
        }), i.prototype.removeProperty = new Proxy(l, {
          apply: (g, f, m) => {
            const _ = g.apply(f, m), S = f.parentRule;
            if (S && S.parentStyleSheet && this.isSheetTracked(S.parentStyleSheet)) {
              const E = m[0];
              this.shouldRecordDeclaration(E) && this.safeEmit(() => this.emitStyleDeclaration(S, { remove: E }));
            }
            return _;
          }
        }), t.push(() => {
          i.prototype.setProperty = c, i.prototype.removeProperty = l;
        });
      }
    });
    o(this, "collectDocument", (e) => {
      const t = [];
      for (const n of e.childNodes) {
        const i = this.collectElement(n);
        t.push(i);
      }
      return this.min ? {
        nn: "#document",
        nt: Node.DOCUMENT_NODE,
        t: "#document",
        a: {},
        u: "#document",
        c: t,
        r: [],
        s: !1
      } : {
        nodeName: "#document",
        tagName: "#document",
        attributes: {},
        UUID: "#document",
        nodeType: Node.DOCUMENT_NODE,
        cssRules: [],
        childNodes: t,
        isSVG: !1
      };
    });
    o(this, "collectTextNode", (e) => {
      const t = this.getUUIDByElement(e);
      let s = e.textContent || "";
      if (e.parentNode && e.parentNode.nodeName === "STYLE")
        if (this.recordStylesheets) {
          const i = e.parentNode.sheet, r = i && i.href || document.baseURI;
          let a = e.textContent || "";
          i && !e.previousSibling && !e.nextSibling && (a = this.resolveStyleSnapshotText(i, a, r)), s = this.dedupCssText(R(a, r));
        } else
          s = U(e.textContent || "");
      else e.parentNode && e.parentNode.nodeName === "SCRIPT" ? s = "/* script content */" : e.parentNode && this.isTextSensitive(e.parentNode) && (s = s.replace(/[\p{L}\p{N}]/gu, "*"));
      return this.min ? {
        nn: "#text",
        nt: Node.TEXT_NODE,
        t: "#text",
        a: {
          textContent: s
        },
        u: t,
        c: [],
        r: [],
        s: !1
      } : {
        nodeName: "#text",
        tagName: "#text",
        nodeType: Node.TEXT_NODE,
        cssRules: [],
        attributes: {
          textContent: s
        },
        UUID: t,
        childNodes: [],
        isSVG: !1
      };
    });
    o(this, "collectCommentNode", (e) => this.min ? {
      nn: "#comment",
      nt: Node.COMMENT_NODE,
      t: "#comment",
      a: {
        textContent: e.textContent || ""
      },
      u: this.getUUIDByElement(e),
      c: [],
      r: [],
      s: !1
    } : {
      nodeName: "#comment",
      tagName: "#comment",
      nodeType: Node.COMMENT_NODE,
      cssRules: [],
      attributes: {
        textContent: e.textContent || ""
      },
      UUID: this.getUUIDByElement(e),
      childNodes: [],
      isSVG: !1
    });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    o(this, "collectDocumentTypeNode", (e) => this.min ? {
      nn: "#doctype",
      nt: Node.DOCUMENT_TYPE_NODE,
      t: "#doctype",
      a: {},
      u: "#doctype",
      c: [],
      r: [],
      s: !1
    } : {
      nodeName: "#doctype",
      tagName: "#doctype",
      nodeType: Node.DOCUMENT_TYPE_NODE,
      cssRules: [],
      attributes: {},
      UUID: "#doctype",
      childNodes: [],
      isSVG: !1
    });
    o(this, "getSourceURL", (e) => (!e.match(/^http/) && !e.match(/^data:/) && (e.startsWith("/") ? e.startsWith("//") ? e = `${window.location.protocol}${e}` : e = `${window.location.origin}${e}` : e = `${window.location.origin}/${e}`), e));
    o(this, "collectElementNode", (e, t) => {
      const s = this.getUUIDByElement(e), n = this.min, i = n ? {
        nn: e.nodeName,
        nt: Node.ELEMENT_NODE,
        t: e.tagName,
        a: {},
        u: s,
        c: [],
        r: [],
        s: e instanceof SVGElement
      } : {
        nodeName: e.nodeName,
        tagName: e.tagName,
        nodeType: Node.ELEMENT_NODE,
        attributes: {},
        cssRules: [],
        UUID: s,
        childNodes: [],
        isSVG: e instanceof SVGElement
      }, r = !!this.closestThroughShadow(e, this.obfuscatedSelector);
      if (e.nodeName === "IMG" || e.nodeName === "VIDEO") {
        if (e.naturalWidth || e.videoWidth) {
          const c = e.nodeName === "IMG" ? e.naturalWidth : e.videoWidth, l = e.nodeName === "IMG" ? e.naturalHeight : e.videoHeight, g = e.nodeName === "IMG" ? M.IMG : M.VIDEO, f = n ? {
            type: g,
            w: c,
            h: l
          } : {
            type: g,
            width: c,
            height: l
          };
          n ? i.m = f : i.meta = f;
        } else if (e.nodeName === "IMG") {
          const c = () => {
            this.handleMetaLoad(e), e.removeEventListener("load", c);
          };
          e.addEventListener("load", c);
        } else if (e.nodeName === "VIDEO") {
          const c = () => {
            this.handleMetaLoad(e), e.removeEventListener("loadedmetadata", c);
          };
          e.addEventListener("loadedmetadata", c);
        }
      }
      if (e.nodeName === "IFRAME" && this.recordIframes) {
        const c = e;
        try {
          const l = c.contentDocument, g = !!l;
          if (g && l && l.readyState !== "loading" && l.documentElement) {
            this.__iframeMap.set(s, c), this.__iframeSrcMap.set(c, c.src || c.getAttribute("src") || ""), this.registerElement(l.documentElement);
            const m = this.getUUIDByElement(l.documentElement);
            if (!m)
              return i;
            this.__iframeDocumentMap.set(l, s);
            const _ = this.collectElement(l.documentElement, t);
            this.__iframeSnapshotSent.add(l);
            const S = n ? {
              type: M.IFRAME,
              s: c.src || "",
              so: !0,
              cd: m
            } : {
              type: M.IFRAME,
              src: c.src || "",
              isSameOrigin: !0,
              contentDocumentUUID: m
            };
            n ? (i.m = S, i.c.push(_)) : (i.meta = S, i.childNodes.push(_)), this.observeIframeDocument(c, l, s);
          } else if (g && l) {
            const m = n ? {
              type: M.IFRAME,
              s: c.src || "",
              so: !0
            } : {
              type: M.IFRAME,
              src: c.src || "",
              isSameOrigin: !0
            };
            n ? i.m = m : i.meta = m, this.__iframeMap.set(s, c), this.__iframeSrcMap.set(c, c.src || c.getAttribute("src") || "");
            const _ = () => {
              try {
                const S = c.contentDocument;
                if (S && S.documentElement) {
                  if (this.registerElement(S.documentElement), !this.getUUIDByElement(S.documentElement))
                    return;
                  this.__iframeDocumentMap.set(S, s), this.__iframeSrcMap.set(c, c.src || c.getAttribute("src") || "");
                  const y = this.collectElement(
                    S.documentElement
                  );
                  this.__iframeSnapshotSent.add(S);
                  const v = this.min ? {
                    s: this.getSeq(),
                    t: this.getTime(),
                    ct: p.IFRAME_LOAD,
                    tg: s || "",
                    n: y
                  } : {
                    seq: this.getSeq(),
                    time: this.getTime(),
                    type: "IFRAME_LOAD",
                    target: s || "",
                    node: y
                  };
                  this.__onChange(v), this.observeIframeDocument(c, S, s);
                } else
                  this.iframeManager.addCrossOriginIframe(c, s), c.addEventListener("load", () => {
                    this.iframeManager.refreshCrossOriginIframeMapping(c);
                  });
              } catch {
                this.iframeManager.addCrossOriginIframe(c, s), c.addEventListener("load", () => {
                  this.iframeManager.refreshCrossOriginIframeMapping(c);
                });
              }
            };
            c.addEventListener("load", _, { once: !0 });
          } else {
            const m = n ? {
              type: M.IFRAME,
              s: c.src || "",
              so: !1
            } : {
              type: M.IFRAME,
              src: c.src || "",
              isSameOrigin: !1
            };
            n ? i.m = m : i.meta = m, this.iframeManager.addCrossOriginIframe(c, s), c.addEventListener("load", () => {
              this.iframeManager.refreshCrossOriginIframeMapping(c);
            });
          }
        } catch {
          const g = n ? {
            type: M.IFRAME,
            s: c.src || "",
            so: !1
          } : {
            type: M.IFRAME,
            src: c.src || "",
            isSameOrigin: !1
          };
          n ? i.m = g : i.meta = g, this.iframeManager.addCrossOriginIframe(c, s), c.addEventListener("load", () => {
            this.iframeManager.refreshCrossOriginIframeMapping(c);
          });
        }
      }
      if (e.scrollTop || e.scrollLeft) {
        const c = n ? {
          s: this.getSeq(),
          t: this.getTime(),
          ct: p.SCROLL,
          tg: s,
          st: e.scrollTop,
          sl: e.scrollLeft
        } : {
          seq: this.getSeq(),
          time: this.getTime(),
          type: "SCROLL",
          target: s,
          scrollTop: e.scrollTop,
          scrollLeft: e.scrollLeft
        };
        this.__onChange(c);
      }
      if (e instanceof SVGElement && (n ? i.a.xmlns = "http://www.w3.org/2000/svg" : i.attributes.xmlns = "http://www.w3.org/2000/svg"), e.nodeName !== "SCRIPT") {
        const c = r && (e.nodeName === "IMG" || e.nodeName === "VIDEO");
        for (let l = 0; l < e.attributes.length; l++) {
          const g = e.attributes[l];
          let f = g.value;
          if (!c) {
            if (e.nodeName === "INPUT" && g.name === "value" && (this.isSensitiveInput(e) || this.isElementUXCamObfuscated(e)) && (e.type === "number" ? f = "000000" : f = "******"), g.name === "src" || g.name === "href") {
              if (f.startsWith("data:image") && f.length > 1e3)
                continue;
              g.name === "src" ? f = e.src : g.name === "href" ? f = e.href : f = this.getSourceURL(f);
            }
            if (g.name === "srcset" && f)
              try {
                f = f.split(",").map((_) => {
                  const [S, E] = _.trim().split(" ");
                  return `${this.getSourceURL(S)} ${E}`;
                }).join(", ");
              } catch {
              }
            n ? i.a[g.name] = f : i.attributes[g.name] = f;
          }
        }
      }
      if (e instanceof HTMLInputElement) {
        const c = e;
        if (c.type === "checkbox" || c.type === "radio") {
          const l = e.hasAttribute("checked");
          c.checked !== l && (n ? i.a.checked = c.checked ? "" : void 0 : c.checked ? i.attributes.checked = "" : delete i.attributes.checked);
        } else {
          const l = e.getAttribute("value");
          if (c.value !== (l || "")) {
            let g = c.value;
            (this.isSensitiveInput(e) || this.isElementUXCamObfuscated(e)) && (g = c.type === "number" ? "000000" : "******"), n ? i.a.value = g : i.attributes.value = g;
          }
        }
      } else if (e instanceof HTMLTextAreaElement) {
        const c = e.textContent || "";
        if (e.value !== c) {
          let l = e.value;
          (this.isSensitiveInput(e) || this.isElementUXCamObfuscated(e)) && (l = "******"), n ? i.a.value = l : i.attributes.value = l;
        }
      } else if (e instanceof HTMLSelectElement)
        e.value && (n ? i.a.value = e.value : i.attributes.value = e.value);
      else if (e instanceof HTMLOptionElement) {
        const c = e.hasAttribute("selected");
        e.selected !== c && (e.selected ? n ? i.a.selected = "" : i.attributes.selected = "" : n ? delete i.a.selected : delete i.attributes.selected);
      }
      const a = Array.from(e.childNodes), h = (t == null ? void 0 : t.backTrackedNodes) && t.backTrackedNodes.get(e);
      if (h)
        for (const c of h) {
          const {
            prevSibling: l,
            node: g
          } = c, f = l ? a.indexOf(l) + 1 : a.length;
          a.splice(f, 0, g);
        }
      const u = this.getShadowRoot(e);
      if (u)
        this.collectShadowContent(e, u, i);
      else
        for (const c of a) {
          if (this.recordShadowDom && c instanceof HTMLSlotElement) {
            const g = c.assignedNodes({ flatten: !0 }), f = g.length ? g : Array.from(c.childNodes);
            for (const m of f) {
              const _ = this.collectElement(m, t);
              n ? i.c.push(_) : i.childNodes.push(_);
            }
            continue;
          }
          const l = this.collectElement(c, t);
          n ? i.c.push(l) : i.childNodes.push(l);
        }
      if (e.nodeName === "STYLE") {
        const c = e.sheet;
        if (c) {
          if (this.__styleSheetMap.set(c, !0), this.recordStylesheets)
            !!(e.textContent && e.textContent.trim()) || this.serializeSheetInto(i, c, s);
          else if (!e.innerText.trim() && c.cssRules.length) {
            const l = c.cssRules.length;
            for (let g = 0; g < l; g++) {
              const f = c.cssRules[g];
              n ? i.r.push({
                r: U(f.cssText || ""),
                i: g,
                t: s
              }) : i.cssRules.push({
                rule: U(f.cssText || ""),
                index: g,
                targetStyle: s
              });
            }
          }
        }
      } else if (this.recordStylesheets && e.nodeName === "LINK" && e.rel === "stylesheet") {
        const c = e;
        c.sheet ? this.serializeSheetInto(i, c.sheet, s, !0) && this.__styleSheetMap.set(c.sheet, !0) : this.inlineLinkStylesheetOnLoad(c);
      }
      return i;
    });
    o(this, "collectElement", (e, t) => {
      const { nodeType: s } = e;
      switch (this.registerElement(e), s) {
        case Node.DOCUMENT_NODE:
          return this.collectDocument(e);
        case Node.ELEMENT_NODE:
          return this.collectElementNode(e, t);
        case Node.TEXT_NODE:
          return this.collectTextNode(e);
        case Node.COMMENT_NODE:
          return this.collectCommentNode(e);
        case Node.DOCUMENT_TYPE_NODE:
          return this.collectDocumentTypeNode(e);
        default:
          throw new Error("Unknown node type");
      }
    });
    // ─────────────────────────────────────────────────────────────────────────────
    // [SHADOW DOM] Flattened shadow DOM capture (recordShadowDom).
    //
    // Strategy: serialize each shadow root's COMPOSED tree (what the user sees, slots
    // resolved to their assigned nodes) as ordinary children of the host element, and
    // rewrite shadow-scoped CSS into attribute-scoped global CSS. The output uses only
    // node shapes and change types that predate this feature, so every replay player
    // can render it without changes. Fidelity trade-offs are documented in
    // docs/shadow-dom-capture.md.
    // ─────────────────────────────────────────────────────────────────────────────
    o(this, "recordShadowDom", !1);
    /** Roots created after init — includes closed roots, which element.shadowRoot hides. */
    o(this, "__shadowRoots", /* @__PURE__ */ new WeakMap());
    o(this, "__shadowObserved", /* @__PURE__ */ new WeakSet());
    /** Top-level serialized child UUIDs per host — removed wholesale on resend. */
    o(this, "__shadowHostChildUUIDs", /* @__PURE__ */ new WeakMap());
    o(this, "__shadowResendTimers", /* @__PURE__ */ new Map());
    o(this, "__shadowObservers", /* @__PURE__ */ new Set());
    /** Scoped-stylesheet content keys already shipped this page load (one per component class). */
    o(this, "__shadowStyleKeysSent", /* @__PURE__ */ new Set());
    /** Scoped style nodes discovered mid-snapshot, flushed to <head> after the snapshot ships. */
    o(this, "__pendingShadowStyleNodes", []);
    o(this, "__shadowStyleFlushScheduled", !1);
    o(this, "__restoreAttachShadow", null);
    /** Patch attachShadow so roots created after init are known — including closed ones. */
    o(this, "initShadowDomCapture", () => {
      if (!this.recordShadowDom || this.captureMode !== "dom")
        return () => {
        };
      const e = window;
      if (e.__uxcShadowRoots)
        this.__shadowRoots = e.__uxcShadowRoots, this.__restoreAttachShadow = () => {
          var t;
          (t = e.__uxcRestoreAttachShadow) == null || t.call(e);
        };
      else if (typeof Element.prototype.attachShadow == "function") {
        const t = Element.prototype.attachShadow, s = this.__shadowRoots;
        Element.prototype.attachShadow = function(n) {
          const i = t.call(this, n);
          return s.set(this, i), i;
        }, this.__restoreAttachShadow = () => {
          Element.prototype.attachShadow = t;
        };
      }
      return () => {
        this.__restoreAttachShadow && (this.__restoreAttachShadow(), this.__restoreAttachShadow = null);
        for (const t of this.__shadowObservers)
          t.disconnect();
        this.__shadowObservers.clear();
        for (const t of this.__shadowResendTimers.values())
          clearTimeout(t);
        this.__shadowResendTimers.clear();
      };
    });
    /**
     * The shadow root of an element, if shadow capture is on. Open roots come from
     * element.shadowRoot (covers roots created before the SDK loaded); closed roots
     * only from the attachShadow patch (pre-init closed roots stay invisible).
     */
    o(this, "getShadowRoot", (e) => this.recordShadowDom && (e.shadowRoot || this.__shadowRoots.get(e)) || null);
    /**
     * closest() that keeps walking through shadow boundaries (root → host → …).
     * Behaves exactly like Element.closest for nodes outside any shadow tree.
     */
    o(this, "closestThroughShadow", (e, t) => {
      let s = e instanceof Element ? e : (e == null ? void 0 : e.parentElement) ?? null;
      for (; s; ) {
        const n = s.closest(t);
        if (n)
          return n;
        const i = s.getRootNode();
        s = i instanceof ShadowRoot ? i.host : null;
      }
      return null;
    });
    /**
     * Serialize a shadow root into its host's node: composed children plus one
     * shared scoped stylesheet per component class. Also attaches the per-root
     * observer that keeps the flattened subtree up to date.
     */
    o(this, "collectShadowContent", (e, t, s) => {
      const { scopeKey: n, styleNode: i } = this.collectShadowStyles(e, t);
      n && (this.min ? s.a[k] = n : s.attributes[k] = n), i && this.queueSharedShadowStyle(i);
      const r = [];
      for (const a of Array.from(t.childNodes))
        this.collectComposedNode(a, r);
      for (const a of r)
        this.min ? s.c.push(a) : s.childNodes.push(a);
      this.__shadowHostChildUUIDs.set(
        e,
        r.map((a) => this.min ? a.u : a.UUID)
      ), this.observeShadowRoot(e, t);
    });
    /**
     * One composed-tree node: slots are replaced by their assigned nodes (fallback
     * content when nothing is assigned), top-level <style> elements are skipped here
     * because collectShadowStyles ships them scoped and deduplicated.
     */
    o(this, "collectComposedNode", (e, t) => {
      if (e instanceof HTMLSlotElement) {
        const s = e.assignedNodes({ flatten: !0 }), n = s.length ? s : Array.from(e.childNodes);
        for (const i of n)
          t.push(this.collectElement(i));
        return;
      }
      e.nodeName !== "STYLE" && t.push(this.collectElement(e));
    });
    /**
     * Gather a root's style sources (top-level <style> elements + adoptedStyleSheets),
     * derive the component-class scope key from tag + raw CSS content, and build the
     * scoped stylesheet node — only for the first host of its class this page load.
     */
    o(this, "collectShadowStyles", (e, t) => {
      const s = [];
      let n = "";
      const i = (u) => {
        if (u)
          try {
            const c = u.cssRules;
            s.push(c);
            for (let l = 0; l < c.length; l++)
              n += c[l].cssText;
          } catch {
          }
      };
      for (const u of Array.from(t.children))
        u.nodeName === "STYLE" && i(u.sheet);
      for (const u of t.adoptedStyleSheets || [])
        i(u);
      if (!s.length)
        return { scopeKey: null, styleNode: null };
      const r = `${e.tagName.toLowerCase()}-${H(n)}`;
      if (this.__shadowStyleKeysSent.has(r))
        return { scopeKey: r, styleNode: null };
      this.__shadowStyleKeysSent.add(r);
      const a = `[${k}="${r}"]`, h = [];
      for (const u of s)
        this.scopeShadowCssRules(u, a, h);
      return { scopeKey: r, styleNode: this.buildScopedStyleNode(h) };
    });
    /** Rewrite shadow-scoped rules to attribute-scoped global rules (recursing into @media/@supports). */
    o(this, "scopeShadowCssRules", (e, t, s) => {
      for (let n = 0; n < e.length; n++) {
        const i = e[n];
        if (i instanceof CSSStyleRule) {
          const r = i.cssText.slice(i.cssText.indexOf("{")), a = i.selectorText.split(",").map((h) => this.rewriteShadowSelector(h.trim(), t)).join(", ");
          s.push(R(`${a} ${r}`, document.baseURI));
        } else if ((i instanceof CSSMediaRule || i instanceof CSSSupportsRule) && i.cssRules) {
          const r = [];
          this.scopeShadowCssRules(i.cssRules, t, r);
          const a = i.cssText.slice(0, i.cssText.indexOf("{")).trim();
          s.push(`${a} { ${r.join(`
`)} }`);
        } else
          s.push(R(i.cssText, document.baseURI));
      }
    });
    /**
     * Selector rewrites for the flattened tree:
     *   :host            → [data-uxc-sh="key"]
     *   :host(.x)        → [data-uxc-sh="key"].x
     *   :host-context(x) → x [data-uxc-sh="key"]
     *   ::slotted(x)     → [data-uxc-sh="key"] x   (approximation: slotted nodes become descendants)
     *   anything else    → [data-uxc-sh="key"] sel (descendant prefix = scoping)
     */
    o(this, "rewriteShadowSelector", (e, t) => {
      if (e.includes(":host-context("))
        return e.replace(/:host-context\(([^)]+)\)/g, `$1 ${t}`);
      if (e.includes(":host("))
        return e.replace(/:host\(([^)]+)\)/g, `${t}$1`);
      if (e.includes(":host"))
        return e.replace(/:host/g, t);
      if (e.includes("::slotted(")) {
        const s = /::slotted\(([^)]+)\)/.exec(e);
        return `${t} ${s ? s[1] : "*"}`;
      }
      return `${t} ${e}`;
    });
    /**
     * A synthetic <style> node carrying the scoped rules as a plain TEXT CHILD —
     * exactly how an authored <style> tag serializes. Chosen over the cssRules[]
     * channel because players apply style text universally, while rule arrays on
     * dynamically ADDED nodes are ignored by at least one player build (verified
     * against replay: content rendered, rules-channel styles did not).
     */
    o(this, "buildScopedStyleNode", (e) => {
      const t = this.createID().toString(), s = this.createID().toString(), n = e.join(`
`);
      if (this.min) {
        const r = {
          nn: "#text",
          nt: Node.TEXT_NODE,
          t: "#text",
          a: { textContent: n },
          u: s,
          c: [],
          r: [],
          s: !1
        };
        return {
          nn: "STYLE",
          nt: Node.ELEMENT_NODE,
          t: "STYLE",
          a: { "data-uxc-shadow-css": "" },
          u: t,
          c: [r],
          r: [],
          s: !1
        };
      }
      const i = {
        nodeName: "#text",
        tagName: "#text",
        nodeType: Node.TEXT_NODE,
        attributes: { textContent: n },
        UUID: s,
        childNodes: [],
        cssRules: [],
        isSVG: !1
      };
      return {
        nodeName: "STYLE",
        tagName: "STYLE",
        nodeType: Node.ELEMENT_NODE,
        attributes: { "data-uxc-shadow-css": "" },
        UUID: t,
        childNodes: [i],
        cssRules: [],
        isSVG: !1
      };
    });
    /**
     * Shared scoped stylesheets live under <head> so they survive host resends and
     * apply to every instance. Queued and flushed on a macrotask so a style found
     * during the initial snapshot is emitted AFTER the snapshot ships.
     */
    o(this, "queueSharedShadowStyle", (e) => {
      this.__pendingShadowStyleNodes.push(e), !this.__shadowStyleFlushScheduled && (this.__shadowStyleFlushScheduled = !0, setTimeout(() => {
        this.__shadowStyleFlushScheduled = !1;
        const t = this.__pendingShadowStyleNodes.splice(0);
        t.length && this.safeEmit(() => {
          const s = this.getUUIDByElement(document.head);
          s && this.emitShadowAddNodes(s, t);
        });
      }, 0));
    });
    o(this, "observeShadowRoot", (e, t) => {
      if (this.__shadowObserved.has(t))
        return;
      this.__shadowObserved.add(t);
      const s = new MutationObserver(() => this.scheduleShadowResend(e));
      s.observe(t, { childList: !0, attributes: !0, characterData: !0, subtree: !0 }), this.__shadowObservers.add(s), t.addEventListener("slotchange", () => this.scheduleShadowResend(e));
    });
    o(this, "scheduleShadowResend", (e) => {
      this.__shadowResendTimers.has(e) || this.__shadowResendTimers.set(e, setTimeout(() => {
        this.__shadowResendTimers.delete(e), this.safeEmit(() => this.resendShadowHost(e));
      }, Le));
    });
    /**
     * Coarse update: re-serialize the host's composed tree and replace its children
     * in one REMOVE + ADD pair. Chosen over fine-grained shadow mutation mapping for
     * simplicity and robustness; the throttle above bounds the cost.
     */
    o(this, "resendShadowHost", (e) => {
      const t = this.getShadowRoot(e), s = this.getUUIDByElement(e);
      if (!t || !s || !e.isConnected)
        return;
      const { scopeKey: n, styleNode: i } = this.collectShadowStyles(e, t);
      i && this.queueSharedShadowStyle(i), n && this.emitShadowHostAttr(s, n);
      const r = [];
      for (const h of Array.from(t.childNodes))
        this.collectComposedNode(h, r);
      const a = this.__shadowHostChildUUIDs.get(e) || [];
      if (a.length) {
        const h = this.min ? {
          s: this.getSeq(),
          t: this.getTime(),
          ct: p.REMOVE_NODES,
          u: a
        } : {
          seq: this.getSeq(),
          time: this.getTime(),
          type: "REMOVE_NODES",
          UUIDs: a
        };
        this.__onChange(h);
      }
      this.emitShadowAddNodes(s, r), this.__shadowHostChildUUIDs.set(
        e,
        r.map((h) => this.min ? h.u : h.UUID)
      );
    });
    o(this, "emitShadowAddNodes", (e, t) => {
      const s = this.min ? {
        s: this.getSeq(),
        t: this.getTime(),
        ct: p.ADD_NODES,
        p: e,
        c: t,
        pu: null,
        nu: null
      } : {
        seq: this.getSeq(),
        time: this.getTime(),
        type: "ADD_NODES",
        parentUUID: e,
        children: t,
        prevUUID: null,
        nextUUID: null
      };
      this.__onChange(s);
    });
    o(this, "emitShadowHostAttr", (e, t) => {
      const s = this.min ? {
        s: this.getSeq(),
        t: this.getTime(),
        ct: p.ATTR_CHANGE,
        tg: e,
        a: k,
        v: t
      } : {
        seq: this.getSeq(),
        time: this.getTime(),
        type: "ATTR_CHANGE",
        target: e,
        attr: k,
        value: t
      };
      this.__onChange(s);
    });
    o(this, "backtrackMutations", (e) => {
      const t = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map();
      for (const n of e)
        if (n.type === "childList") {
          for (const i of n.addedNodes)
            s.set(i, !0);
          for (const i of n.removedNodes) {
            const r = t.get(n.target) || [];
            r.push({
              parent: n.target,
              node: i,
              prevSibling: n.previousSibling,
              nextSibling: n.nextSibling
            }), t.set(n.target, r);
          }
        }
      return {
        removedNodesMap: t,
        directlyAddedNodesMap: s
      };
    });
    o(this, "isElementUXCamObfuscated", (e) => e.getAttribute("data-uxc") === "obfuscated");
    o(this, "isAttributeChangeSensitive", (e) => {
      if (e.type !== "attributes")
        return !1;
      const { attributeName: t, target: s } = e;
      return t !== "value" || !(s instanceof HTMLInputElement) ? !1 : !!(s.matches(this.obfuscatedSelector) || s.matches(this.sensitiveTypeSelector) || s.matches(this.sensitiveNameSelector) || s.matches(this.sensitiveAutoCompleteSelector));
    });
    o(this, "sensitiveTypeSelector", [
      "password",
      "email",
      "tel",
      "hidden",
      "number",
      "hidden"
    ].map((e) => `[type="${e}"]`).join(", "));
    o(this, "sensitiveNameSelector", [
      "password",
      "cc-",
      "email",
      "phone"
    ].map((e) => `[name*="${e}"]`).join(", "));
    o(this, "sensitiveAutoCompleteSelector", [
      "cc-",
      "address",
      "phone",
      "email",
      "password"
    ].map((e) => `[autocomplete*="${e}"]`).join(", "));
    o(this, "isSensitiveInput", (e) => !!(e.matches(this.sensitiveTypeSelector) || e.matches(this.obfuscatedSelector) || e.matches(this.sensitiveNameSelector) || e.matches(this.sensitiveAutoCompleteSelector)));
    o(this, "isTextSensitive", (e) => {
      var s, n;
      return e.parentNode && (((s = e.parentNode) == null ? void 0 : s.nodeName) === "STYLE" || ((n = e.parentNode) == null ? void 0 : n.nodeName) === "SCRIPT") ? !1 : !!this.closestThroughShadow(e, this.obfuscatedSelector);
    });
    o(this, "mutCollection", []);
    o(this, "MUT_MAX_WAIT_TIME", 3e3);
    o(this, "scheduledTimestamp", null);
    o(this, "clearIdleCallback", (e) => {
      typeof window.cancelIdleCallback == "function" ? window.cancelIdleCallback(e) : clearTimeout(e);
    });
    o(this, "idleMutWork", null);
    o(this, "scheduleMutationWork", () => {
      this.scheduledTimestamp || (this.scheduledTimestamp = (/* @__PURE__ */ new Date()).getTime()), this.idleMutWork && (this.clearIdleCallback(this.idleMutWork), this.idleMutWork = null);
      const t = (/* @__PURE__ */ new Date()).getTime() - this.scheduledTimestamp, s = () => {
        this.mutationWork(), this.scheduledTimestamp = null;
      };
      if (t > this.MUT_MAX_WAIT_TIME) {
        s();
        return;
      }
      this.idleMutWork = O.saveIdleCallback(s);
    });
    // private __internalFlagged = false
    o(this, "backFillElement", (e, t, s) => {
      if (!this.isNodeTrackedInDocument(e) || this.__reverseDomMap.has(e))
        return;
      const n = e.parentNode, i = e.previousSibling;
      if (!this.__reverseDomMap.has(n)) {
        let c = n;
        for (; c && !this.__reverseDomMap.has(c); )
          c = c.parentNode;
        if (c) {
          const l = this.collectElement(c), g = this.getUUIDByElement(c.parentNode, "backfill parent recv"), f = c.previousSibling;
          if (f && !this.__reverseDomMap.has(f)) {
            const S = [];
            let E = f;
            for (; E && !this.__reverseDomMap.has(E); )
              S.push(E), E = E.previousSibling;
            for (const y of S.reverse()) {
              const v = this.collectElement(y), I = y.previousSibling, C = I ? this.getUUIDByElement(I, "backfill parent sibl recv") : null, b = this.min ? {
                s: t,
                t: s,
                ct: p.ADD_NODES,
                p: g,
                c: [
                  v
                ],
                pu: C,
                nu: null
              } : {
                seq: t,
                time: s,
                type: "ADD_NODES",
                parentUUID: g,
                children: [
                  v
                ],
                prevUUID: C,
                nextUUID: null
              };
              this.__onChange(b);
            }
          }
          const m = f ? this.getUUIDByElement(f, "backfill parent prev sibl") : null, _ = this.min ? {
            s: t,
            t: s,
            ct: p.ADD_NODES,
            p: g,
            c: [
              l
            ],
            pu: m,
            nu: null
          } : {
            seq: t,
            time: s,
            type: "ADD_NODES",
            parentUUID: g,
            children: [
              l
            ],
            prevUUID: m,
            nextUUID: null
          };
          this.__onChange(_);
        }
      }
      this.__reverseDomMap.has(n) || this.sendLog("Backfilling nodes with missing parent");
      const r = this.getUUIDByElement(n, "backfill parent");
      if (i && !this.__reverseDomMap.has(i)) {
        let c = i;
        const l = [];
        for (; c && !this.__reverseDomMap.has(c); )
          l.push(c), c = c.previousSibling;
        for (const g of l.reverse()) {
          const f = this.collectElement(g), m = g.previousSibling, _ = m ? this.getUUIDByElement(m, "backfill sibl recv") : null, S = this.min ? {
            s: t,
            t: s,
            ct: p.ADD_NODES,
            p: r,
            c: [
              f
            ],
            pu: _,
            nu: null
          } : {
            seq: t,
            time: s,
            type: "ADD_NODES",
            parentUUID: r,
            children: [
              f
            ],
            prevUUID: _,
            nextUUID: null
          };
          this.__onChange(S);
        }
      }
      i && !this.__reverseDomMap.has(i) && this.sendLog("Backfilling nodes with missing siblings");
      const a = this.collectElement(e), h = i ? this.getUUIDByElement(i, "backfill sibl") : null, u = this.min ? {
        s: t,
        t: s,
        ct: p.ADD_NODES,
        p: r,
        c: [
          a
        ],
        pu: h,
        nu: null
      } : {
        seq: t,
        time: s,
        type: "ADD_NODES",
        parentUUID: r,
        children: [
          a
        ],
        prevUUID: h,
        nextUUID: null
      };
      this.__onChange(u);
    });
    /**
     * Helper to tag mutations with iframe context
     * This ensures the replay player knows which document to query for the target element
     */
    o(this, "tagMutationWithContext", (e, t) => e.map((s) => {
      const n = {
        type: s.type,
        target: s.target,
        addedNodes: Array.from(s.addedNodes),
        removedNodes: Array.from(s.removedNodes),
        previousSibling: s.previousSibling,
        nextSibling: s.nextSibling,
        attributeName: s.attributeName,
        attributeNamespace: s.attributeNamespace,
        oldValue: s.oldValue,
        seq: Number(this.getSeq()),
        time: Number(this.getTime())
      };
      return n.__iframeContext = t, n;
    }));
    o(this, "mutationWork", () => {
      try {
        const e = Array.from(this.mutCollection);
        this.mutCollection = [];
        const {
          directlyAddedNodesMap: t,
          removedNodesMap: s
        } = this.backtrackMutations(e);
        for (const n of e) {
          const { type: i, target: r, seq: a, time: h } = n;
          switch (i) {
            case "attributes": {
              if (!this.__reverseDomMap.has(r)) {
                if (!this.isNodeTrackedInDocument(r))
                  continue;
                try {
                  this.backFillElement(r, a, h);
                } catch (m) {
                  this.sendLog(`Backfill: ${m.message || "Backfilling failed"}`), this.abort();
                  return;
                }
                !this.__reverseDomMap.has(r) && !sessionStorage.getItem("uxc:debug:addedNodesToUnknownElement") && (this.sendLog("Nodes were added to an previously unknown element"), sessionStorage.setItem("uxc:debug:addedNodesToUnknownElement", "1"));
              }
              const { attributeName: u } = n, c = r.getAttribute(u);
              let l = c;
              if (typeof c == "string" && (u === "src" || u === "href")) {
                if (c.startsWith("data:image") && c.length > 1e3)
                  continue;
                l = l.replace(/^\//, `${window.location.origin}/`);
              }
              if (u === "transform")
                continue;
              if (this.isAttributeChangeSensitive(n) && (l = "******"), this.isElementUXCamObfuscated(r) && u === "src") {
                const m = () => {
                  this.handleMetaLoad(r), r.removeEventListener("load", m);
                };
                r.addEventListener("load", m);
                continue;
              }
              if (!this.__reverseDomMap.has(r)) {
                this.debug("element not collected", r, e);
                continue;
              }
              if (u === "src" && r.nodeName === "SCRIPT")
                continue;
              const g = n.__iframeContext, f = this.min ? {
                s: a,
                t: h,
                ct: p.ATTR_CHANGE,
                tg: this.getUUIDByElement(r, n),
                a: u,
                v: l,
                ...g && { if: g }
              } : {
                seq: a,
                time: h,
                type: "ATTR_CHANGE",
                target: this.getUUIDByElement(r, n),
                attr: u,
                value: l,
                ...g && { iframeContext: g }
              };
              this.__onChange(f);
              break;
            }
            case "childList": {
              const {
                addedNodes: u,
                removedNodes: c
              } = n, l = Array.from(u), g = Array.from(c);
              if (l.length) {
                if (!this.__reverseDomMap.has(r)) {
                  if (!this.isNodeTrackedInDocument(r))
                    continue;
                  try {
                    this.backFillElement(r, a, h);
                  } catch (C) {
                    this.sendLog(`Backfill: ${C.message || "Backfilling failed"}`), this.abort();
                    return;
                  }
                  !this.__reverseDomMap.has(r) && !sessionStorage.getItem("uxc:debug:addedNodesToUnknownElement") && (this.sendLog("Nodes were added to an previously unknown element"), sessionStorage.setItem("uxc:debug:addedNodesToUnknownElement", "1"));
                }
                this.registerElement(r);
                let f = n.previousSibling, m = n.nextSibling;
                const _ = this.getUUIDByElement(r, n), S = [];
                for (const C of l) {
                  const b = this.collectElement(C, {
                    backTrackedNodes: s,
                    directlyAddedNodesMap: t
                  });
                  if (S.push(b), C.nodeName === "STYLE") {
                    const w = C.sheet;
                    w && this.__styleSheetMap.set(w, !0);
                  } else if (C.nodeName === "LINK") {
                    const w = C;
                    if (w.rel === "stylesheet")
                      if (w.sheet)
                        try {
                          w.sheet.cssRules, this.__styleSheetMap.set(w.sheet, !0);
                        } catch {
                        }
                      else
                        this.inlineLinkStylesheetOnLoad(w);
                  }
                }
                for (; f && !this.__reverseDomMap.has(f); )
                  S.unshift(this.collectElement(f, {
                    backTrackedNodes: s,
                    directlyAddedNodesMap: t
                  })), f = f.previousSibling;
                for (; m && !this.__reverseDomMap.has(m); )
                  S.push(this.collectElement(m, {
                    backTrackedNodes: s,
                    directlyAddedNodesMap: t
                  })), m = m.nextSibling;
                const E = f ? this.getUUIDByElement(f, n) : null, y = m ? this.getUUIDByElement(m, n) : null, v = n.__iframeContext, I = this.min ? {
                  s: a,
                  t: h,
                  ct: p.ADD_NODES,
                  p: _,
                  c: S,
                  pu: E,
                  nu: y,
                  ...v && { if: v }
                } : {
                  seq: a,
                  time: h,
                  type: "ADD_NODES",
                  parentUUID: _,
                  children: S,
                  prevUUID: E,
                  nextUUID: y,
                  ...v && { iframeContext: v }
                };
                this.__onChange(I);
                for (const C of l)
                  if (C.nodeName === "IFRAME" && this.recordIframes) {
                    const b = C, w = this.getUUIDByElement(b);
                    let N = !1;
                    const A = () => {
                      if (!N) {
                        N = !0;
                        try {
                          const T = b.contentDocument;
                          if (T && T.documentElement) {
                            this.registerElement(T.documentElement), this.__iframeMap.set(w, b), this.__iframeDocumentMap.set(T, w), this.__iframeSrcMap.set(b, b.src || b.getAttribute("src") || "");
                            const G = this.collectElement(
                              T.documentElement
                            );
                            this.__iframeSnapshotSent.add(T);
                            const ae = this.min ? {
                              s: this.getSeq(),
                              t: this.getTime(),
                              ct: p.IFRAME_LOAD,
                              tg: w || "",
                              n: G
                            } : {
                              seq: this.getSeq(),
                              time: this.getTime(),
                              type: "IFRAME_LOAD",
                              target: w || "",
                              node: G
                            };
                            this.__onChange(ae), this.observeIframeDocument(b, T, w);
                          } else
                            this.iframeManager.addCrossOriginIframe(b, w), b.addEventListener("load", () => {
                              this.iframeManager.refreshCrossOriginIframeMapping(b);
                            });
                        } catch {
                          this.iframeManager.addCrossOriginIframe(b, w), b.addEventListener("load", () => {
                            this.iframeManager.refreshCrossOriginIframeMapping(b);
                          });
                        }
                      }
                    };
                    (() => {
                      const T = b.contentDocument;
                      return !!T && T.readyState !== "loading";
                    })() ? A() : b.addEventListener("load", A, { once: !0 });
                  }
              }
              if (g.length) {
                const f = [];
                for (const E of g)
                  try {
                    const y = this.getUUIDByElement(E, n);
                    f.push(y);
                  } catch (y) {
                    this.debug(y, "Node not found", E);
                  }
                const m = n.__iframeContext, _ = this.min ? {
                  s: a,
                  t: h,
                  ct: p.REMOVE_NODES,
                  u: f,
                  ...m && { if: m }
                } : {
                  seq: a,
                  time: h,
                  type: "REMOVE_NODES",
                  UUIDs: f,
                  ...m && { iframeContext: m }
                }, S = [];
                for (const E of g) {
                  if (E.nodeName === "IFRAME") {
                    const I = E;
                    this.iframeManager.removeCrossOriginIframe(I);
                    const C = this.__iframeCleanupMap.get(I);
                    if (C)
                      C();
                    else {
                      const b = this.__iframeMutationObservers.get(I);
                      b && (b.disconnect(), this.__iframeMutationObservers.delete(I));
                      const w = this.__reverseDomMap.get(I);
                      w && this.__iframeMap.delete(w);
                      try {
                        const P = I.contentDocument;
                        P && this.__iframeDocumentMap.delete(P);
                      } catch {
                      }
                      this.__iframeLastDocument.delete(I), this.__iframeSrcMap.delete(I);
                      const N = this.__iframeUnloadListeners.get(I), A = this.__iframeUnloadListenerWindow.get(I);
                      N && A && A.removeEventListener("unload", N), this.__iframeUnloadListeners.delete(I), this.__iframeUnloadListenerWindow.delete(I);
                    }
                  }
                  S.push(E);
                  const y = document.createNodeIterator(E, NodeFilter.SHOW_ALL);
                  let v;
                  for (; v = y.nextNode(); )
                    S.push(v);
                }
                this.__onChange(_), this.scheduleUnregisterElement(S);
              }
              break;
            }
            case "characterData": {
              if (!this.isNodeTrackedInDocument(r))
                continue;
              if (!this.__reverseDomMap.has(r))
                try {
                  this.backFillElement(r, a, h);
                } catch (f) {
                  this.sendLog(f.message || "Backfilling failed"), this.abort();
                  return;
                }
              const { textContent: u } = n.target;
              let c = u || "";
              if (n.target.parentNode && n.target.parentNode.nodeName === "STYLE")
                if (this.recordStylesheets) {
                  const f = n.target.parentNode.sheet, m = f && f.href || document.baseURI;
                  c = R(c, m);
                } else
                  c = U(c);
              else this.isTextSensitive(n.target.parentNode) && (c = c.replace(/[\p{L}\p{N}]/gu, "*"));
              const l = n.__iframeContext, g = this.min ? {
                s: a,
                t: h,
                ct: p.CHARACTER_DATA_CHANGE,
                tg: this.getUUIDByElement(r, n),
                tc: c,
                ...l && { if: l }
              } : {
                seq: a,
                time: h,
                type: "CHARACTER_DATA_CHANGE",
                target: this.getUUIDByElement(r, n),
                textContent: c,
                ...l && { iframeContext: l }
              };
              this.__onChange(g);
              break;
            }
          }
        }
      } catch (e) {
        throw console.error(e), e;
      }
    });
    o(this, "onMutation", (e) => {
      this.pageCollected || (this.debug("collecting page from mutation"), this.collectDOM());
      for (const t of e) {
        const s = t;
        s.seq = this.getSeq(), s.time = this.getTime(), this.mutCollection.push(s);
      }
      this.debug("mutation"), this.scheduleMutationWork();
    });
    o(this, "handleScroll", (e) => {
      var u, c;
      const t = e.__iframeContext, s = e.target, n = s && s.nodeType === Node.DOCUMENT_NODE;
      if (t && n) {
        const l = s, g = ((u = l.documentElement) == null ? void 0 : u.scrollTop) ?? 0, f = ((c = l.documentElement) == null ? void 0 : c.scrollLeft) ?? 0, m = this.min ? {
          s: this.getSeq(),
          t: this.getTime(),
          ct: p.SCROLL,
          tg: "#html",
          st: g,
          sl: f,
          if: t
        } : {
          seq: this.getSeq(),
          time: this.getTime(),
          type: "SCROLL",
          target: "#html",
          scrollTop: g,
          scrollLeft: f,
          iframeContext: t
        };
        this.__onChange(m);
        return;
      }
      if (!this.__reverseDomMap.has(s) && s !== document && s !== document.documentElement)
        return;
      let i, r, a;
      s === document || s === document.documentElement ? (i = document.documentElement.scrollTop, r = document.documentElement.scrollLeft, a = this.getUUIDByElement(document.documentElement)) : (i = s.scrollTop, r = s.scrollLeft, a = this.getUUIDByElement(s));
      const h = this.min ? {
        s: this.getSeq(),
        t: this.getTime(),
        ct: p.SCROLL,
        tg: a,
        st: i,
        sl: r,
        ...t && { if: t }
      } : {
        seq: this.getSeq(),
        time: this.getTime(),
        type: "SCROLL",
        target: a,
        scrollTop: i,
        scrollLeft: r,
        ...t && { iframeContext: t }
      };
      this.__onChange(h);
    });
    o(this, "handleFocus", (e) => {
      if (!this.__reverseDomMap.has(e.target))
        return;
      const t = this.min ? {
        s: this.getSeq(),
        t: this.getTime(),
        ct: p.FOCUS,
        tg: this.getUUIDByElement(e.target)
      } : {
        seq: this.getSeq(),
        time: this.getTime(),
        type: "FOCUS",
        target: this.getUUIDByElement(e.target)
      };
      this.__onChange(t);
    });
    o(this, "handleMouseMove", (e) => {
      if (!this.__reverseDomMap.has(e.target))
        return;
      const t = this.getCursorPosition(e), s = e.__iframeContext, n = this.min ? {
        s: this.getSeq(),
        t: this.getTime(),
        ct: p.MOUSE_MOVE,
        tg: this.getUUIDByElement(e.target),
        x: t.x,
        y: t.y,
        ...s && { if: s }
      } : {
        seq: this.getSeq(),
        time: this.getTime(),
        type: "MOUSE_MOVE",
        target: this.getUUIDByElement(e.target),
        x: t.x,
        y: t.y,
        ...s && { iframeContext: s }
      };
      this.__onChange(n);
    });
    o(this, "handleMetaLoad", (e) => {
      const t = e.nodeName === "IMG" ? e.naturalWidth : e.videoWidth, s = e.nodeName === "IMG" ? e.naturalHeight : e.videoHeight, n = e.nodeName === "IMG" ? M.IMG : M.VIDEO, i = this.min ? {
        type: n,
        w: t,
        h: s
      } : {
        type: n,
        width: t,
        height: s
      };
      try {
        const r = this.min ? {
          s: this.getSeq(),
          t: this.getTime(),
          ct: p.MEDIA_INFO,
          tg: this.getUUIDByElement(e),
          m: i
        } : {
          seq: this.getSeq(),
          time: this.getTime(),
          type: "MEDIA_INFO",
          target: this.getUUIDByElement(e),
          meta: i
        };
        this.__onChange(r);
      } catch {
        return;
      }
    });
    o(this, "getElementSelector", (e) => {
      var s, n, i, r, a, h;
      if (!e || !e.tagName || typeof e.tagName != "string")
        return "N/A";
      const t = [];
      for (; e; ) {
        let u = "";
        const c = (s = e.tagName) == null ? void 0 : s.toLowerCase();
        if (e.id) {
          u = `#${e.id}`, t.unshift(u);
          break;
        } else if (((n = e.classList) == null ? void 0 : n.length) > 0) {
          const l = Array.from(e.classList).map((f) => `.${f}`).join("");
          if (u = `${c}${l}`, Array.from(((i = e.parentNode) == null ? void 0 : i.children) || []).filter((f) => f.tagName.toLowerCase() === c && f.classList.toString() === e.classList.toString()).length > 1) {
            const f = Array.from(((r = e.parentNode) == null ? void 0 : r.children) || []).indexOf(e) + 1;
            u += `:nth-child(${f})`;
          }
          t.unshift(u);
        } else {
          if (u = c, Array.from(((a = e.parentNode) == null ? void 0 : a.children) || []).filter((g) => g.tagName.toLowerCase() === c).length > 1) {
            const g = Array.from(((h = e.parentNode) == null ? void 0 : h.children) || []).indexOf(e) + 1;
            u += `:nth-child(${g})`;
          }
          t.unshift(u);
        }
        if (e = e.parentNode, !e || e.tagName === "HTML") break;
      }
      return t.join(" > ");
    });
    /**
     * Get the full selector path for an element, including iframe ancestry.
     * For elements inside iframes, this returns a path like:
     * "body > div#app > iframe.embedded >>> body > div.content"
     * The ">>>" delimiter separates document boundaries (parent doc -> iframe doc).
     */
    o(this, "getFullSelector", (e, t) => {
      const s = this.getElementSelector(e);
      if (!t)
        return s;
      const n = this.__iframeMap.get(t);
      return n ? `${this.getIframeAncestrySelector(n)} >>> ${s}` : `iframe[uxc-iframe-id="${t}"] > ${s}`;
    });
    /**
     * Build the full selector path for an iframe element, including any parent iframe ancestry.
     * For nested iframes, this recursively traverses up through all iframe boundaries.
     * Example output for a doubly-nested iframe:
     * "#toproot > div > iframe.outer >>> body > div > iframe.inner"
     */
    o(this, "getIframeAncestrySelector", (e) => {
      const t = this.getElementSelector(e), s = this.__iframeDocumentMap.get(e.ownerDocument);
      if (!s)
        return t;
      const n = this.__iframeMap.get(s);
      return n ? `${this.getIframeAncestrySelector(n)} >>> ${t}` : t;
    });
    o(this, "handleEvent", (e, t = {}) => {
      const s = this.min ? {
        s: this.getSeq(),
        t: this.getTime(),
        ct: p.EVENT,
        n: e,
        p: t
      } : {
        seq: this.getSeq(),
        time: this.getTime(),
        type: "EVENT",
        name: e,
        properties: t
      };
      this.__onChange(s);
    });
    o(this, "clickQueue", []);
    o(this, "scheduledClickWork", null);
    o(this, "scheduleClickWork", () => {
      this.scheduledClickWork && (clearTimeout(this.scheduledClickWork), this.scheduledClickWork = null), this.scheduledClickWork = setTimeout(this.clickWork, 500);
    });
    // check if elements are focusable
    o(this, "isElementInteractive", (e) => {
      if (!e)
        return !1;
      const t = e.nodeName;
      return e === document.activeElement && e !== document.body && (!e.hasAttribute("tabindex") || e.tabIndex > -1) || e.hasAttribute("tabindex") && e.tabIndex > -1 ? !0 : [
        "BUTTON",
        "DETAILS",
        "EMBED",
        "IFRAME",
        "KEYGEN",
        "LABEL",
        "SELECT",
        "TEXTAREA",
        "AUDIO",
        "VIDEO",
        "INPUT"
      ].includes(e.nodeName) ? !e.disabled : e.nodeName === "A" && e.hasAttribute("href") || e instanceof HTMLInputElement && e.type !== "hidden" || ["AUDIO", "VIDEO"].includes(t) && e.hasAttribute("controls") || ["IMG", "OBJECT"].includes(t) && e.hasAttribute("usemap") || e.getAttribute("onclick") ? !0 : e.parentElement ? this.isElementInteractive(e.parentElement) : !1;
    });
    o(this, "clickWork", () => {
      const e = this.clickQueue.slice();
      this.clickQueue = [];
      const t = [];
      for (; ; ) {
        const n = e.shift();
        if (!n)
          break;
        const { pgX: i, pgY: r } = n;
        let a = !1;
        for (const h of t) {
          const u = h[h.length - 1];
          if (u) {
            const { pgX: c, pgY: l, t: g } = u;
            if (Math.abs(i - c) <= 10 && Math.abs(r - l) <= 10 && n.t - g < 300) {
              h.push(n), a = !0;
              break;
            }
          }
        }
        a || t.push([n]);
      }
      const s = [];
      for (const n of t) {
        const i = n.length > 2;
        for (const r of n)
          r.isRage = i, s.push(r);
      }
      s.sort((n, i) => n.s - i.s);
      for (const n of s) {
        if (n.ignore)
          continue;
        const i = n.type === p.MOUSE_CLICK ? "MOUSE_CLICK" : "MOUSE_DOUBLE_CLICK", r = n.type, a = this.min ? {
          s: n.s,
          t: n.t,
          ct: r,
          tg: n.target,
          a: n.activity,
          ires: n.isResponsive,
          x: n.x,
          y: n.y,
          rg: n.isRage,
          sel: n.selector,
          ...n.iframeContext && { if: n.iframeContext },
          ...n.elementId && { ei: n.elementId },
          ...n.elementName && { en: n.elementName },
          ...n.elementClass && { ec: n.elementClass },
          ...n.elementType !== void 0 && { et: n.elementType }
        } : {
          seq: n.s,
          time: n.t,
          type: i,
          target: n.target,
          isResponsive: n.isResponsive,
          activity: n.activity,
          x: n.x,
          y: n.y,
          isRage: n.isRage,
          selector: n.selector,
          ...n.iframeContext && { iframeContext: n.iframeContext },
          ...n.elementId && { elementId: n.elementId },
          ...n.elementName && { elementName: n.elementName },
          ...n.elementClass && { elementClass: n.elementClass },
          ...n.elementType !== void 0 && { elementType: n.elementType }
        };
        this.__onChange(a);
      }
    });
    o(this, "handleMouseClick", (e) => {
      var a;
      if (this.captureMode === "flutter" && this.pendingGestureContent) {
        const h = this.pendingGestureContent;
        this.pendingGestureContent = null, this.onUserActivity();
        const u = new URL(this.getOccludedURL()).pathname, c = h.data, l = (a = this.flutterCanvasManager) == null ? void 0 : a.getFrameScale(), g = l ? h.x * l.sx : h.x, f = l ? h.y * l.sy : h.y, m = c.class || "", _ = c.isInteractive === !0, S = typeof c.type == "number" ? c.type : void 0, E = c.isSensitive === !0;
        this.clickQueue.push({
          x: g,
          y: f,
          pgX: g,
          pgY: f,
          target: c.id || "",
          selector: m,
          isResponsive: _,
          s: this.getSeq(),
          t: this.getTime(),
          activity: u,
          isRage: !1,
          type: p.MOUSE_CLICK,
          ...!E && {
            elementId: c.id,
            elementName: c.name,
            elementClass: c.class,
            elementType: S
          }
        }), this.scheduleClickWork(), _ || this.handleEvent("uxc_dead_click", {
          x: g,
          y: f,
          selector: m
        });
        return;
      }
      if (!e.target || !this.__reverseDomMap.has(e.target))
        return;
      this.onUserActivity();
      const t = this.getCursorPosition(e), s = e.__iframeContext, n = new URL(this.getOccludedURL()).pathname;
      let i;
      try {
        i = this.getUUIDByElement(e.target);
      } catch {
        this.registerElement(e.target);
        return;
      }
      const r = this.getFullSelector(e.target, s);
      this.clickQueue.push({
        x: t.x,
        y: t.y,
        pgX: t.pageX,
        pgY: t.pageY,
        target: i,
        selector: r,
        isResponsive: this.isElementInteractive(e.target),
        s: this.getSeq(),
        t: this.getTime(),
        activity: n,
        isRage: !1,
        type: p.MOUSE_CLICK,
        iframeContext: s
      }), this.scheduleClickWork(), this.isElementInteractive(e.target) || this.handleEvent("uxc_dead_click", {
        x: t.x,
        y: t.y,
        selector: r
      });
    });
    o(this, "handleDoubleClick", (e) => {
      var a;
      if (this.captureMode === "flutter" && this.pendingGestureContent) {
        const h = this.pendingGestureContent;
        this.pendingGestureContent = null, this.onUserActivity();
        const u = new URL(this.getOccludedURL()).pathname, c = h.data, l = (a = this.flutterCanvasManager) == null ? void 0 : a.getFrameScale(), g = l ? h.x * l.sx : h.x, f = l ? h.y * l.sy : h.y, m = c.id || "", _ = c.class || "", S = c.isInteractive === !0, E = typeof c.type == "number" ? c.type : void 0, v = c.isSensitive === !0 ? {} : {
          elementId: c.id,
          elementName: c.name,
          elementClass: c.class,
          elementType: E
        };
        this.clickQueue.push({
          x: g,
          y: f,
          pgX: g,
          pgY: f,
          target: m,
          selector: _,
          isResponsive: S,
          s: this.getSeq(),
          t: this.getTime(),
          activity: u,
          isRage: !1,
          type: p.MOUSE_DOUBLE_CLICK,
          ...v
        }), this.clickQueue.push({
          x: g,
          y: f,
          pgX: g,
          pgY: f,
          target: m,
          selector: _,
          isResponsive: S,
          s: this.getSeq(),
          t: this.getTime(),
          activity: u,
          isRage: !1,
          type: p.MOUSE_DOUBLE_CLICK,
          ignore: !0,
          ...v
        }), this.scheduleClickWork(), S || this.handleEvent("uxc_dead_click", {
          x: g,
          y: f,
          selector: _
        });
        return;
      }
      const t = this.getCursorPosition(e), s = e.__iframeContext;
      if (!e.target || !this.__reverseDomMap.has(e.target))
        return;
      const n = new URL(this.getOccludedURL()).pathname;
      let i;
      try {
        i = this.getUUIDByElement(e.target);
      } catch {
        return;
      }
      const r = this.getFullSelector(e.target, s);
      this.clickQueue.push({
        x: t.x,
        y: t.y,
        pgX: t.pageX,
        pgY: t.pageY,
        target: i,
        selector: r,
        isResponsive: this.isElementInteractive(e.target),
        s: this.getSeq(),
        t: this.getTime(),
        activity: n,
        isRage: !1,
        type: p.MOUSE_DOUBLE_CLICK,
        iframeContext: s
      }), this.clickQueue.push({
        x: t.x,
        y: t.y,
        pgX: t.pageX,
        pgY: t.pageY,
        target: i,
        selector: r,
        isResponsive: this.isElementInteractive(e.target),
        s: this.getSeq(),
        t: this.getTime(),
        activity: n,
        isRage: !1,
        type: p.MOUSE_DOUBLE_CLICK,
        ignore: !0
      }), this.scheduleClickWork(), this.isElementInteractive(e.target) || this.handleEvent("uxc_dead_click", {
        x: t.x,
        y: t.y,
        selector: r
      });
    });
    o(this, "handleMouseOver", (e) => {
      if (!this.__reverseDomMap.has(e.target))
        return;
      const t = e.__iframeContext, s = this.min ? {
        s: this.getSeq(),
        t: this.getTime(),
        ct: p.MOUSE_OVER,
        tg: this.getUUIDByElement(e.target),
        ...t && { if: t }
      } : {
        seq: this.getSeq(),
        time: this.getTime(),
        type: "MOUSE_OVER",
        target: this.getUUIDByElement(e.target),
        ...t && { iframeContext: t }
      };
      this.__onChange(s);
    });
    o(this, "handleMouseOut", (e) => {
      if (!this.__reverseDomMap.has(e.target))
        return;
      const t = e.__iframeContext, s = this.min ? {
        s: this.getSeq(),
        t: this.getTime(),
        ct: p.MOUSE_OUT,
        tg: this.getUUIDByElement(e.target),
        ...t && { if: t }
      } : {
        seq: this.getSeq(),
        time: this.getTime(),
        type: "MOUSE_OUT",
        target: this.getUUIDByElement(e.target),
        ...t && { iframeContext: t }
      };
      this.__onChange(s);
    });
    o(this, "touchMap", /* @__PURE__ */ new Map());
    o(this, "handleTouchStart", (e) => {
      this.onUserActivity();
      const t = e.view || window;
      for (const s of e.changedTouches) {
        const { identifier: n, clientX: i, clientY: r } = s, {
          scrollX: a,
          scrollY: h
        } = t;
        this.touchMap.set(n, {
          prevX: i,
          prevY: r,
          id: n,
          points: [[i, r]],
          initScrollX: a,
          initScrollY: h,
          seq: this.getSeq(),
          time: this.getTime()
        });
      }
    });
    o(this, "handleTouchMove", (e) => {
      for (const t of e.changedTouches) {
        const { identifier: s, clientX: n, clientY: i } = t, r = this.touchMap.get(s);
        if (!r)
          continue;
        const a = e.view || window, {
          initScrollX: h,
          initScrollY: u
        } = r, {
          scrollX: c,
          scrollY: l
        } = a, g = n + (c - h), f = i + (l - u), m = this.min ? {
          s: this.getSeq(),
          t: this.getTime(),
          ct: p.TOUCH,
          tg: this.getUUIDByElement(e.target),
          ox: r.prevX,
          oy: r.prevY,
          x: g,
          y: f
        } : {
          seq: this.getSeq(),
          time: this.getTime(),
          type: "TOUCH_EXPERIMENTAL",
          target: this.getUUIDByElement(e.target),
          ox: r.prevX,
          oy: r.prevY,
          x: g,
          y: f
        };
        r.prevX = n, r.prevY = i, r.initScrollX = c, r.initScrollY = l;
        const _ = [
          n + a.scrollX,
          i + a.scrollY
        ];
        r.points.push(_), this.__onChange(m);
      }
    });
    o(this, "handleTouchEnd", (e) => {
      for (const t of e.changedTouches) {
        const { identifier: s, clientX: n, clientY: i } = t, r = this.touchMap.get(s);
        if (!r)
          continue;
        const a = this.min ? {
          s: this.getSeq(),
          t: this.getTime(),
          ct: p.TOUCH,
          tg: this.getUUIDByElement(e.target),
          ox: r.prevX,
          oy: r.prevY,
          x: n,
          y: i
        } : {
          seq: this.getSeq(),
          time: this.getTime(),
          type: "TOUCH_EXPERIMENTAL",
          target: this.getUUIDByElement(e.target),
          ox: r.prevX,
          oy: r.prevY,
          x: n,
          y: i
        };
        this.__onChange(a);
        const {
          points: h,
          seq: u,
          time: c
        } = r;
        if (h.length > 1) {
          const l = h[0][0], g = h[0][1];
          if (de(h)) {
            const m = ue(h);
            this.__onChange(this.min ? {
              seq: u,
              time: c,
              type: "GESTURE",
              gestureType: m,
              x: l,
              y: g,
              points: h
            } : {
              s: u,
              t: c,
              ct: p.GESTURE,
              gt: m,
              d: m,
              p: h,
              x: l,
              y: g
            });
          } else
            this.__onChange(this.min ? {
              seq: u,
              time: c,
              type: "GESTURE",
              gestureType: L.TRAIL,
              x: l,
              y: g,
              points: h
            } : {
              s: u,
              t: c,
              ct: p.GESTURE,
              gt: L.TRAIL,
              x: l,
              y: g,
              p: h
            });
        }
        this.touchMap.delete(s);
      }
    });
    o(this, "handleWindowResize", (e) => {
      if (e == null ? void 0 : e.__iframeContext)
        return;
      const s = (e == null ? void 0 : e.currentTarget) || (e == null ? void 0 : e.target) || window, n = this.min ? {
        s: this.getSeq(),
        t: this.getTime(),
        ct: p.WINDOW_RESIZE,
        w: s.innerWidth,
        h: s.innerHeight
      } : {
        seq: this.getSeq(),
        time: this.getTime(),
        type: "WINDOW_RESIZE",
        width: s.innerWidth,
        height: s.innerHeight
      };
      this.__onChange(n);
    });
    o(this, "handleViewPortResize", (e) => {
      if (e == null ? void 0 : e.__iframeContext)
        return;
      const s = e.target, {
        width: n,
        height: i,
        scale: r,
        offsetLeft: a,
        offsetTop: h,
        pageLeft: u,
        pageTop: c
      } = s, l = this.min ? {
        s: this.getSeq(),
        t: this.getTime(),
        ct: p.VIEWPORT_RESIZE_EXPERIMENTAL,
        w: n,
        h: i,
        sc: r,
        ol: a,
        ot: h,
        pl: u,
        pt: c
      } : {
        seq: this.getSeq(),
        time: this.getTime(),
        type: "VIEWPORT_RESIZE_EXPERIMENTAL",
        width: n,
        height: i,
        scale: r,
        offsetLeft: a,
        offsetTop: h,
        pageLeft: u,
        pageTop: c
      };
      this.__onChange(l);
    });
    o(this, "handleSubmit", (e) => {
      this.__reverseDomMap.has(e.target) && (this.onUserActivity(), this.handleEvent("uxc_submit", {
        uxc_target: this.getElementSelector(e.target),
        uxc_page: new URL(this.getOccludedURL()).pathname,
        internal: !0
      }));
    });
    o(this, "setUserProperty", (e, t) => {
      const s = this.min ? {
        s: this.getSeq(),
        t: this.getTime(),
        ct: p.USER_PROPERTY,
        k: e,
        v: t
      } : {
        seq: this.getSeq(),
        time: this.getTime(),
        type: "USER_PROPERTY",
        key: e,
        value: t
      };
      this.__onChange(s);
    });
    o(this, "setFramesUploadConfig", (e) => {
      var t;
      this.sessionId && ((t = this.transport) == null || t.setConfig(e, this.sessionId));
    });
    o(this, "setClientIP", (e) => {
      const t = this.min ? {
        s: this.getSeq(),
        t: this.getTime(),
        ct: p.CLIENT_IP,
        ip: e
      } : {
        seq: this.getSeq(),
        time: this.getTime(),
        type: "CLIENT_IP",
        ip: e
      };
      this.__onChange(t);
    });
    // [IFRAME SUPPORT] Generic method to observe any document (main or iframe)
    o(this, "observeDocument", (e) => {
      if (this.observedDocuments.get(e)) return () => {
      };
      this.observedDocuments.set(e, !0);
      const t = new MutationObserver(this.onMutation);
      return e.head && t.observe(e.head, { childList: !0, attributes: !0, characterData: !0, subtree: !0 }), e.body && t.observe(e.body, { childList: !0, attributes: !0, characterData: !0, subtree: !0 }), e.addEventListener("scroll", this.handleScroll, !0), e.addEventListener("focus", this.handleFocus, !0), e.addEventListener("mousemove", this.handleMouseMove, !0), e.addEventListener("click", this.handleMouseClick, !0), e.addEventListener("dblclick", this.handleDoubleClick, !0), e.addEventListener("mouseenter", this.handleMouseOver, !0), e.addEventListener("mouseleave", this.handleMouseOut, !0), e.addEventListener("submit", this.handleSubmit, !0), e.addEventListener("touchstart", this.handleTouchStart, !0), e.addEventListener("touchend", this.handleTouchEnd, !0), e.addEventListener("touchmove", this.handleTouchMove, !0), () => {
        t && t.disconnect(), e.removeEventListener("scroll", this.handleScroll, !0), e.removeEventListener("focus", this.handleFocus, !0), e.removeEventListener("mousemove", this.handleMouseMove, !0), e.removeEventListener("click", this.handleMouseClick, !0), e.removeEventListener("dblclick", this.handleDoubleClick, !0), e.removeEventListener("mouseenter", this.handleMouseOver, !0), e.removeEventListener("mouseleave", this.handleMouseOut, !0), e.removeEventListener("submit", this.handleSubmit, !0), e.removeEventListener("touchstart", this.handleTouchStart, !0), e.removeEventListener("touchend", this.handleTouchEnd, !0), e.removeEventListener("touchmove", this.handleTouchMove, !0), this.observedDocuments.delete(e);
      };
    });
    o(this, "__mutObserver", null);
    o(this, "observeIframeDocument", (e, t, s) => {
      const n = e.contentDocument, i = this.__iframeLastDocument.get(e);
      if (i && n && i !== n) {
        const a = this.__iframeCleanupMap.get(e);
        a && a(), this.__iframeDocumentMap.delete(i);
      }
      if (this.__iframeMutationObservers.has(e)) {
        const a = this.__iframeMutationObservers.get(e);
        a == null || a.disconnect(), this.__iframeMutationObservers.delete(e);
      }
      const r = () => {
        const a = e.contentDocument;
        if (!a || !a.body) {
          e.addEventListener("load", r, { once: !0 });
          return;
        }
        this.__iframeLastDocument.set(e, a);
        const h = a.defaultView || window, u = new MutationObserver((v) => {
          const I = this.tagMutationWithContext(v, s);
          this.mutCollection.push(...I), this.scheduleMutationWork();
        });
        a.documentElement && u.observe(a.documentElement, {
          childList: !0,
          attributes: !0,
          characterData: !0,
          subtree: !0
        }), this.__iframeMutationObservers.set(e, u);
        const c = this.injectCSSObserver(h), l = this.attachDocumentEventListeners(a, h, s), g = this.setupIframeInputObserver(a, s), f = this.hookInputPropertySetters(h), m = h ? this.startUrlObserverForWindow(h, s) : () => {
        };
        this.registerDocumentStyleSheets(a);
        const _ = () => {
          u.disconnect(), this.__iframeMutationObservers.delete(e), l(), g(), f(), c(), m(), s && this.__iframeMap.delete(s), this.__iframeDocumentMap.delete(a), this.__iframeCleanupMap.delete(e), this.__iframeLastDocument.delete(e), this.__iframeSrcMap.delete(e);
          const v = this.__iframeUnloadListeners.get(e), I = this.__iframeUnloadListenerWindow.get(e);
          v && I && I.removeEventListener("unload", v), this.__iframeUnloadListeners.delete(e), this.__iframeUnloadListenerWindow.delete(e);
        };
        this.__iframeCleanupMap.set(e, _);
        const S = this.__iframeUnloadListeners.get(e), E = this.__iframeUnloadListenerWindow.get(e);
        S && E && E.removeEventListener("unload", S);
        const y = () => {
          _(), s && this.__iframeMap.set(s, e), e.isConnected && e.addEventListener("load", r, { once: !0 });
        };
        if (this.__iframeUnloadListeners.set(e, y), this.__iframeUnloadListenerWindow.set(e, h), h == null || h.addEventListener("unload", y, { once: !0 }), this.registerIframeStylesheets(a), s && a.documentElement && !this.__iframeSnapshotSent.has(a))
          try {
            this.registerElement(a.documentElement), this.__iframeDocumentMap.set(a, s);
            const v = this.collectElement(a.documentElement), I = this.min ? {
              s: this.getSeq(),
              t: this.getTime(),
              ct: p.IFRAME_LOAD,
              tg: s || "",
              n: v
            } : {
              seq: this.getSeq(),
              time: this.getTime(),
              type: "IFRAME_LOAD",
              target: s || "",
              node: v
            };
            this.__onChange(I), this.__iframeSnapshotSent.add(a);
          } catch {
          }
      };
      r();
    });
    /**
     * Setup input observer for iframe documents to capture input/change events
     */
    o(this, "setupIframeInputObserver", (e, t) => this.attachInputObserver(e, e.defaultView, t));
    /**
     * Register stylesheets from iframe document for CSS observer
     * This allows dynamic CSS rules added via insertRule/deleteRule to be captured
     */
    o(this, "registerIframeStylesheets", (e) => {
      this.registerDocumentStyleSheets(e);
    });
    /**
     * Register all accessible stylesheets (style + link rel=stylesheet) for a document.
     * This ensures insertRule/deleteRule tracking works even for external sheets.
     */
    o(this, "registerDocumentStyleSheets", (e) => {
      try {
        const t = Array.from(e.styleSheets || []);
        for (const s of t)
          try {
            s.cssRules, this.__styleSheetMap.set(s, !0);
          } catch {
            continue;
          }
      } catch {
      }
    });
    /**
     * Attach DOM event listeners for a document/sourceWindow pair.
     * Used for both main document and same-origin iframes to keep parity.
     */
    o(this, "attachDocumentEventListeners", (e, t, s) => {
      const n = (y) => (v) => {
        s && (v.__iframeContext = s), y.call(this, v);
      }, i = n(this.handleScroll), r = n(this.handleFocus), a = n(this.handleMouseMove), h = n(this.handleMouseClick), u = n(this.handleDoubleClick), c = n(this.handleMouseOver), l = n(this.handleMouseOut), g = n(this.handleSubmit), f = n(this.handleTouchStart), m = n(this.handleTouchEnd), _ = n(this.handleTouchMove), S = n(this.handleViewPortResize), E = n(this.handleWindowResize);
      return e.addEventListener("scroll", i, !0), e.addEventListener("focus", r, !0), e.addEventListener("mousemove", a, !0), e.addEventListener("click", h, !0), e.addEventListener("dblclick", u, !0), e.addEventListener("mouseenter", c, !0), e.addEventListener("mouseleave", l, !0), e.addEventListener("submit", g, !0), e.addEventListener("touchstart", f, !0), e.addEventListener("touchend", m, !0), e.addEventListener("touchmove", _, !0), t.addEventListener("beforeunload", this.clickWork, !0), t.visualViewport && t.visualViewport.addEventListener("resize", S), t.addEventListener("resize", E), () => {
        e.removeEventListener("scroll", i, !0), e.removeEventListener("focus", r, !0), e.removeEventListener("mousemove", a, !0), e.removeEventListener("click", h, !0), e.removeEventListener("dblclick", u, !0), e.removeEventListener("mouseenter", c, !0), e.removeEventListener("mouseleave", l, !0), e.removeEventListener("submit", g, !0), e.removeEventListener("touchstart", f, !0), e.removeEventListener("touchend", m, !0), e.removeEventListener("touchmove", _, !0), t.removeEventListener("beforeunload", this.clickWork, !0), t.visualViewport && t.visualViewport.removeEventListener("resize", S), t.removeEventListener("resize", E);
      };
    });
    /**
     * Attach input/change listeners with UXCam semantics (debounce, masking, analytics)
     * for any document/window pair. Supports optional iframe context tagging.
     */
    o(this, "attachInputObserver", (e, t, s) => {
      const n = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), r = (a) => {
        const h = a.target;
        if (!h || !this.__reverseDomMap.has(h))
          return;
        this.onUserActivity();
        const u = n.get(a.target), c = i.get(a.target);
        u && clearTimeout(u);
        let { value: l } = h;
        if (h.type === "checkbox" || h.type === "radio") {
          const f = h.checked || !1, m = this.min ? {
            s: this.getSeq(),
            t: this.getTime(),
            ct: p.CHECKED_CHANGE,
            tg: this.getUUIDByElement(h),
            c: f,
            ...s && { if: s }
          } : {
            seq: this.getSeq(),
            time: this.getTime(),
            type: "CHECKED_CHANGE",
            target: this.getUUIDByElement(h),
            checked: f,
            ...s && { iframeContext: s }
          };
          this.__onChange(m);
          return;
        }
        this.isSensitiveInput(h) && (h.type === "number" ? l = "000000" : l = "******");
        const g = setTimeout(() => {
          const f = this.min ? {
            s: this.getSeq(),
            t: this.getTime(),
            ct: p.INPUT_CHANGE,
            tg: this.getUUIDByElement(h),
            v: l,
            ...s && { if: s }
          } : {
            seq: this.getSeq(),
            time: this.getTime(),
            type: "INPUT_CHANGE",
            target: this.getUUIDByElement(h),
            value: l,
            ...s && { iframeContext: s }
          };
          this.__onChange(f), n.delete(h);
        }, 200);
        if (!c) {
          i.set(a.target, !0);
          const f = () => {
            const m = {
              uxc_target: this.getElementSelector(h),
              uxc_page: new URL(this.getOccludedURLFor(t)).pathname,
              internal: !0
            };
            h.name && (m.uxc_name = h.name), this.handleEvent("uxc_input", m), i.delete(h);
          };
          h.addEventListener("blur", f, { once: !0 });
        }
        n.set(h, g);
      };
      return e.addEventListener("input", r, !0), e.addEventListener("change", r, !0), () => {
        e.removeEventListener("input", r, !0), e.removeEventListener("change", r, !0);
      };
    });
    o(this, "startMutationObserver", () => {
      this.debug("Observer started!"), this.__mutObserver = new MutationObserver(this.onMutation), this.collectDOM(), this.registerDocumentStyleSheets(document), this.__mutObserver.observe(document.head, {
        childList: !0,
        attributes: !0,
        characterData: !0,
        subtree: !0
      }), this.__mutObserver.observe(document.body, {
        childList: !0,
        attributes: !0,
        characterData: !0,
        subtree: !0
      });
      const e = this.attachDocumentEventListeners(document, window);
      return () => {
        document.documentElement.style.border = "none", this.__mutObserver && this.__mutObserver.disconnect(), e();
      };
    });
    o(this, "getOccludedURLFor", (e = window) => {
      const t = this.occlusionOptions.url(e.location.toString()), s = new URL(t), n = new URLSearchParams(s.search);
      for (const r of this.occlusionOptions.queryParams)
        n.has(r) && n.set(r, "__occluded__");
      const i = n.toString();
      return `${s.origin}${s.pathname}${i ? "?" + i : ""}${s.hash}`;
    });
    o(this, "getOccludedURL", () => this.getOccludedURLFor(window));
    o(this, "capturePageView", (e = window) => {
      const t = this.getOccludedURLFor(e), s = new URL(t);
      this.handleEvent("uxc_url_navigate", {
        url: t,
        query: s.search,
        path: s.pathname,
        hash: s.hash,
        hostname: s.hostname
      });
    });
    o(this, "startUrlObserverForWindow", (e, t) => {
      const s = e.history.pushState, n = e.history.replaceState;
      let i = this.getOccludedURLFor(e);
      const r = () => {
        const a = this.getOccludedURLFor(e);
        if (a === i)
          return;
        i = a;
        const h = this.min ? {
          s: this.getSeq(),
          t: this.getTime(),
          ct: p.URL_CHANGE,
          u: a,
          utm: x(),
          ...t && { if: t }
        } : {
          seq: this.getSeq(),
          time: this.getTime(),
          type: "URL_CHANGE",
          url: a,
          utm: x(),
          ...t && { iframeContext: t }
        };
        this.__onChange(h), this.capturePageView(e);
      };
      return e.history.pushState = new Proxy(e.history.pushState, {
        apply: (a, h, u) => {
          const c = a.apply(h, u);
          return r(), c;
        }
      }), e.history.replaceState = new Proxy(e.history.replaceState, {
        apply: (a, h, u) => {
          const c = a.apply(h, u);
          return r(), c;
        }
      }), e.addEventListener("popstate", r), e.addEventListener("hashchange", r), () => {
        e.history.pushState = s, e.history.replaceState = n, e.removeEventListener("popstate", r), e.removeEventListener("hashchange", r);
      };
    });
    o(this, "startUrlObserver", () => this.startUrlObserverForWindow(window));
    o(this, "startInputObserver", () => {
      const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Map(), s = (n) => {
        const i = this.recordShadowDom && typeof n.composedPath == "function" ? n.composedPath()[0] : null, r = i && this.__reverseDomMap.has(i) ? i : n.target;
        if (!r || !this.__reverseDomMap.has(r))
          return;
        this.onUserActivity();
        const a = e.get(n.target), h = t.get(n.target);
        a && clearTimeout(a);
        let { value: u } = r;
        if (r.type === "checkbox" || r.type === "radio") {
          const l = r.checked || !1, g = this.min ? {
            s: this.getSeq(),
            t: this.getTime(),
            ct: p.CHECKED_CHANGE,
            tg: this.getUUIDByElement(r),
            c: l
          } : {
            seq: this.getSeq(),
            time: this.getTime(),
            type: "CHECKED_CHANGE",
            target: this.getUUIDByElement(r),
            checked: l
          };
          this.__onChange(g);
          return;
        }
        this.isSensitiveInput(r) && (r.type === "number" ? u = "000000" : u = "******");
        const c = setTimeout(() => {
          const l = this.min ? {
            s: this.getSeq(),
            t: this.getTime(),
            ct: p.INPUT_CHANGE,
            tg: this.getUUIDByElement(r),
            v: u
          } : {
            seq: this.getSeq(),
            time: this.getTime(),
            type: "INPUT_CHANGE",
            target: this.getUUIDByElement(r),
            value: u
          };
          this.__onChange(l), e.delete(r);
        }, 200);
        if (!h) {
          t.set(n.target, !0);
          const l = () => {
            const g = {
              uxc_target: this.getElementSelector(r),
              uxc_page: new URL(this.getOccludedURL()).pathname,
              internal: !0
            };
            r.name && (g.uxc_name = r.name), this.handleEvent("uxc_input", g), t.delete(r);
          };
          r.addEventListener("blur", l, { once: !0 });
        }
        e.set(r, c);
      };
      return document.addEventListener("input", s, !0), document.addEventListener("change", s, !0), () => {
        document.removeEventListener("input", s, !0), document.removeEventListener("change", s, !0);
      };
    });
    /**
     * Hook property setters on form element prototypes to capture programmatic changes.
     */
    o(this, "hookInputPropertySetters", (e = window) => {
      if (!e || this.inputPatchedWindows.has(e))
        return () => {
        };
      const t = e, s = [
        { proto: t.HTMLInputElement.prototype, prop: "value" },
        { proto: t.HTMLInputElement.prototype, prop: "checked" },
        { proto: t.HTMLSelectElement.prototype, prop: "value" },
        { proto: t.HTMLSelectElement.prototype, prop: "selectedIndex" },
        { proto: t.HTMLTextAreaElement.prototype, prop: "value" },
        { proto: t.HTMLOptionElement.prototype, prop: "selected" }
      ], n = Object.getOwnPropertyDescriptor(
        t.HTMLInputElement.prototype,
        "value"
      );
      if (!n || !n.set)
        return () => {
        };
      const i = this, r = [];
      for (const { proto: a, prop: h } of s) {
        const u = Object.getOwnPropertyDescriptor(a, h);
        if (!u || !u.set)
          continue;
        const c = u.set, l = u.get;
        Object.defineProperty(a, h, {
          set(g) {
            c.call(this, g), setTimeout(() => {
              const f = this;
              if (!i.__reverseDomMap.has(f))
                return;
              const m = i.getUUIDByElement(f);
              if (!m)
                return;
              if (h === "checked") {
                const E = i.min ? {
                  s: i.getSeq(),
                  t: i.getTime(),
                  ct: p.CHECKED_CHANGE,
                  tg: m,
                  c: !!g
                } : {
                  seq: i.getSeq(),
                  time: i.getTime(),
                  type: "CHECKED_CHANGE",
                  target: m,
                  checked: !!g
                };
                i.__onChange(E);
                return;
              }
              if (h === "selected") {
                const y = f.closest("select");
                if (y && i.__reverseDomMap.has(y)) {
                  const v = i.getUUIDByElement(y);
                  if (v) {
                    const I = i.min ? {
                      s: i.getSeq(),
                      t: i.getTime(),
                      ct: p.INPUT_CHANGE,
                      tg: v,
                      v: y.value
                    } : {
                      seq: i.getSeq(),
                      time: i.getTime(),
                      type: "INPUT_CHANGE",
                      target: v,
                      value: y.value
                    };
                    i.__onChange(I);
                  }
                }
                return;
              }
              if (h === "selectedIndex") {
                let y = f.value;
                (i.isSensitiveInput(f) || i.isElementUXCamObfuscated(f)) && (y = "******");
                const v = i.min ? {
                  s: i.getSeq(),
                  t: i.getTime(),
                  ct: p.INPUT_CHANGE,
                  tg: m,
                  v: y
                } : {
                  seq: i.getSeq(),
                  time: i.getTime(),
                  type: "INPUT_CHANGE",
                  target: m,
                  value: y
                };
                i.__onChange(v);
                return;
              }
              let _ = String(g);
              (i.isSensitiveInput(f) || i.isElementUXCamObfuscated(f)) && (_ = f.type === "number" ? "000000" : "******");
              const S = i.min ? {
                s: i.getSeq(),
                t: i.getTime(),
                ct: p.INPUT_CHANGE,
                tg: m,
                v: _
              } : {
                seq: i.getSeq(),
                time: i.getTime(),
                type: "INPUT_CHANGE",
                target: m,
                value: _
              };
              i.__onChange(S);
            }, 0);
          },
          get: l,
          enumerable: u.enumerable,
          configurable: !0
        }), r.push(() => {
          Object.defineProperty(a, h, u);
        });
      }
      return this.inputPatchedWindows.add(e), () => {
        for (const a of r)
          a();
        this.inputPatchedWindows.delete(e);
      };
    });
    o(this, "pageCollected", !1);
    o(this, "collectDOM", () => {
      if (this.pageCollected)
        return;
      this.pageCollected = !0, this.debug("start collecting page");
      const e = this.collectElement(document.documentElement);
      this.debug("collected page");
      const t = this.getTime(), s = this.getSeq(), n = this.min, i = n ? {
        s,
        t,
        ct: p.WINDOW_RESIZE,
        w: window.innerWidth,
        h: window.innerHeight
      } : {
        seq: s,
        time: t,
        type: "WINDOW_RESIZE",
        width: window.innerWidth,
        height: window.innerHeight
      };
      this.__onChange(i);
      const r = this.getOccludedURL(), a = n ? {
        s,
        t,
        ct: p.PAGE_LOAD,
        n: e,
        u: r,
        utm: x(),
        ts: document.documentElement.scrollTop,
        ls: document.documentElement.scrollLeft
      } : {
        seq: s,
        time: t,
        type: "PAGE_LOAD",
        node: e,
        url: r,
        utm: x(),
        topScroll: document.documentElement.scrollTop,
        leftScroll: document.documentElement.scrollLeft
      };
      this.__onChange(a), this.capturePageView(), this.recordStylesheets && this.captureAdoptedStyleSheets(document, "#document");
      const h = n ? {
        s,
        t,
        ct: p.DOM_READY
      } : {
        seq: s,
        time: t,
        type: "DOM_READY"
      };
      this.scheduleOnChangeEvent(h);
    });
    this.iframeManager = new B({
      enableSameSiteIframes: g ?? !0,
      enableCrossSiteIframes: !0,
      recordCrossOriginIframes: f ?? !1,
      appKey: l,
      min: a,
      sendLog: h
    }, {
      onChange: e,
      getSeq: () => this.getSeq(),
      getTime: () => this.getTime(),
      createId: () => this.createID(),
      getIframeUUID: (C) => this.__reverseDomMap.get(C),
      getIframeFullSelector: (C) => this.getIframeAncestrySelector(C)
    });
    const I = this.iframeManager.getCrossOriginDetectionResult();
    this.isCrossSiteChild = I.isCrossSiteChild, this.isCrossOriginIframeMode = f === !0 && this.isCrossSiteChild, this.appKey = l, this.__onChange = (C) => {
      this.isCrossOriginIframeMode ? this.iframeManager.sendToParent(C) : this.isCrossSiteChild ? this.iframeManager.sendToParent(C) : e(C);
    }, this.onSeqUpdate = s, this.onUserActivity = n, this.onNewStartTime = i, this.startTime = t, this.seq = r, this.min = a, this.occlusionOptions = v, this.sendLog = h, this.sessionCounter = u, this.recordIframes = g ?? !0, this.recordStylesheets = E ?? !1, this.recordShadowDom = y ?? !1, this.captureMode = m || "dom", this.transport = _, this.sessionId = S, this.recordStylesheets && this.hydrateCssDedup(), this.debug("DomCollector opts", v), this.isCrossOriginIframeMode ? this.destroy = this.initCrossOriginIframeMode() : this.destroy = this.init(), this.abort = c, this.appKey = l;
  }
  /** Synchronous best-effort flush for page unload. */
  unload() {
    var e;
    (e = this.flutterCanvasManager) == null || e.unload();
  }
  /** Build a lightweight end-marker batch for session close. Returns null if no canvas manager. */
  buildEndMarker() {
    var e;
    return ((e = this.flutterCanvasManager) == null ? void 0 : e.buildEndMarker()) ?? null;
  }
};
o(O, "FLUTTER_MAX_RETRY_MS", 15e3), o(O, "FLUTTER_RETRY_INTERVAL_MS", 500), o(O, "saveIdleCallback", (e, t = 500) => typeof window.requestIdleCallback == "function" ? window.requestIdleCallback(e, {
  timeout: t
}) : setTimeout(e, t));
let j = O;
export {
  x as collectUTM,
  j as default,
  qe as getDeviceData,
  He as getDeviceDataMin,
  Fe as isInIframe
};
