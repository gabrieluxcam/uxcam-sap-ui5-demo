(() => {
var ae = Object.defineProperty;
var ce = (o, e, t) => e in o ? ae(o, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : o[e] = t;
var i = (o, e, t) => ce(o, typeof e != "symbol" ? e + "" : e, t);
const le = "[UXCam Transport]";
class he {
  constructor() {
    i(this, "aborted", !1);
    i(this, "blockedCount", 0);
    i(this, "onBlocked", null);
  }
  setOnBlocked(e) {
    this.onBlocked = e;
  }
  recordStatus(e) {
    this.aborted || (e === 0 ? (this.blockedCount++, this.blockedCount >= 5 && this.fireBlocked(`${this.blockedCount} consecutive uploads blocked`)) : this.blockedCount = 0);
  }
  isAborted() {
    return this.aborted;
  }
  reset() {
    this.aborted = !1, this.blockedCount = 0, this.onBlocked = null;
  }
  fireBlocked(e) {
    if (this.aborted || !this.onBlocked) return;
    console.warn(`${le} Upload delivery blocked (${e}). Aborting session.`), this.aborted = !0;
    const t = this.onBlocked;
    this.onBlocked = null, t();
  }
}
const ue = 64 * 1024, Y = ue * 0.8, de = 5, fe = 2e3, me = 6e4, ge = 3e3, pe = "0000", Se = [500, 1500], j = "uxcam:0.1:session:pending-uploads:", ye = 50, k = "[UXCam Transport]";
function F(o, e) {
  return o;
}
function we(o) {
  const e = o.get("file");
  return e instanceof Blob ? e.size : 0;
}
function Q(o, e) {
  if (typeof fetch != "function") return !1;
  try {
    return fetch(F(o, "keepalive"), {
      method: "POST",
      body: e,
      keepalive: !0,
      mode: "cors"
    }).catch(() => {
    }), !0;
  } catch {
    return !1;
  }
}
function be(o, e) {
  if (typeof fetch != "function") return !1;
  try {
    return fetch(o, { method: "POST", body: e, mode: "cors" }).catch(() => {
    }), !0;
  } catch {
    return !1;
  }
}
function J(o, e) {
  var t;
  try {
    return ((t = navigator.sendBeacon) == null ? void 0 : t.call(navigator, F(o, "beacon"), e)) ?? !1;
  } catch {
    return !1;
  }
}
function Z(o, e) {
  const t = we(e) < Y;
  return t && Q(o, e) || !t && be(o, e) ? !0 : J(o, e);
}
function Te() {
  return typeof fetch == "function" ? "fetch" : typeof XMLHttpRequest == "function" ? "xhr" : "fetch";
}
function M(o, e, t) {
  const s = new FormData(), n = `batch-${e}.bin`;
  for (const [r, a] of Object.entries(o.fields))
    r !== "file" && (r === "key" ? s.append(r, a.endsWith("/") ? `${a}${n}` : `${a}/${n}`) : s.append(r, a));
  return s.append("file", new Blob([t], { type: "application/octet-stream" }), n), s;
}
function ee(o, e, t) {
  return fetch(o, { method: "POST", body: e, keepalive: t }).then((s) => ({ ok: s.ok, status: s.status })).catch(() => ({ ok: !1, status: 0 }));
}
function te(o, e) {
  return new Promise((t) => {
    const s = new XMLHttpRequest();
    s.open("POST", o, !0), s.onreadystatechange = () => {
      s.readyState === 4 && t({ ok: s.status >= 200 && s.status < 300, status: s.status });
    }, s.onerror = () => t({ ok: !1, status: 0 }), s.send(e);
  });
}
function se(o) {
  return o === 408 || o === 429 || o >= 500;
}
function Ie(o) {
  return Math.min(fe * Math.pow(2, o), me);
}
function C(o) {
  return `${j}${o}`;
}
function ve(o) {
  const e = new Uint8Array(o);
  let t = "";
  const s = 32768;
  for (let n = 0; n < e.length; n += s)
    t += String.fromCharCode.apply(null, Array.from(e.subarray(n, n + s)));
  return btoa(t);
}
function N(o) {
  const e = atob(o), t = new Uint8Array(e.length);
  for (let s = 0; s < e.length; s++) t[s] = e.charCodeAt(s);
  return t.buffer;
}
function R(o) {
  try {
    const e = sessionStorage.getItem(C(o));
    if (!e) return [];
    const t = JSON.parse(e);
    return Array.isArray(t) ? t : [];
  } catch {
    return [];
  }
}
function ie(o, e) {
  try {
    if (e.length === 0) {
      sessionStorage.removeItem(C(o));
      return;
    }
    sessionStorage.setItem(C(o), JSON.stringify(e));
  } catch {
    try {
      const t = e.slice(Math.floor(e.length / 2));
      sessionStorage.setItem(C(o), JSON.stringify(t));
    } catch {
    }
  }
}
function ke(o, e, t) {
  const n = R(o).filter((a) => a.batchKey !== e);
  n.push({ batchKey: e, packedB64: ve(t) });
  const r = n.slice(-ye);
  ie(o, r);
}
function Ce(o, e) {
  const s = R(o).filter((n) => n.batchKey !== e);
  ie(o, s);
}
function Ue(o) {
  try {
    sessionStorage.removeItem(C(o));
  } catch {
  }
}
function De(o) {
  const e = C(o);
  try {
    const t = [];
    for (let s = 0; s < sessionStorage.length; s++) {
      const n = sessionStorage.key(s);
      n && n.startsWith(j) && n !== e && t.push(n);
    }
    console.log(`${k} Clearing ${t.length} stale sessionStorage bucket(s) for session ${o}`);
    for (const s of t) sessionStorage.removeItem(s);
  } catch {
  }
}
class H {
  constructor(e, t, s, n) {
    i(this, "queue", []);
    i(this, "pollTimer", null);
    i(this, "transport");
    i(this, "getConfig");
    i(this, "onSettled");
    i(this, "guard");
    this.transport = e, this.getConfig = t, this.onSettled = s, this.guard = n;
  }
  enqueue(e, t) {
    const s = Ie(t);
    this.queue.push({
      item: e,
      retryCount: t,
      retryAt: Date.now() + s
    }), console.debug(`${k} Retry enqueued: batch ${e.batchKey}, attempt ${t + 1}, delay ${s}ms`), this.startPolling();
  }
  startPolling() {
    this.pollTimer || this.poll();
  }
  poll() {
    this.pollTimer = setTimeout(async () => {
      await this.flush(), this.queue.length > 0 ? this.poll() : this.pollTimer = null;
    }, ge);
  }
  async flush() {
    const e = this.getConfig();
    if (!e) return;
    const t = Date.now(), s = this.queue.filter((n) => n.retryAt <= t);
    this.queue = this.queue.filter((n) => n.retryAt > t);
    for (const n of s) {
      const r = M(e, n.item.batchKey, n.item.packed), a = await this.send(e.url, r);
      if (this.guard.recordStatus(a.status), a.ok) {
        this.onSettled(n.item.batchKey);
        continue;
      }
      se(a.status) && n.retryCount < de ? this.enqueue(n.item, n.retryCount + 1) : (this.onSettled(n.item.batchKey), console.warn(`${k} Batch ${n.item.batchKey} dropped after ${n.retryCount + 1} attempts (status: ${a.status})`));
    }
  }
  send(e, t) {
    return this.transport === "fetch" ? ee(e, t, !1) : te(e, t);
  }
  /** Best-effort drain on page unload. fetch+keepalive with sendBeacon fallback. */
  drain() {
    const e = this.getConfig();
    if (!e) {
      this.queue = [];
      return;
    }
    for (const t of this.queue)
      try {
        const s = M(e, t.item.batchKey, t.item.packed);
        Z(e.url, s);
      } catch {
      }
    this.queue = [];
  }
  destroy() {
    this.pollTimer && (clearTimeout(this.pollTimer), this.pollTimer = null), this.queue = [];
  }
}
class _e {
  constructor() {
    i(this, "config", null);
    i(this, "sessionId", null);
    // Tracks keys already being processed (live or retry) so duplicate uploads
    // for the same batchKey are rejected. sessionStorage is the source of truth
    // for what needs delivering; this set just prevents in-memory double-work.
    i(this, "inFlightKeys", /* @__PURE__ */ new Set());
    i(this, "retryQueue");
    i(this, "transport");
    i(this, "isUnloading", !1);
    i(this, "duplicateTimers", /* @__PURE__ */ new Set());
    i(this, "guard", new he());
    this.transport = Te(), this.retryQueue = new H(
      this.transport,
      () => this.config,
      (e) => this.handleSettled(e),
      this.guard
    );
  }
  setConfig(e, t) {
    this.sessionId = t, this.config = { url: e.url, fields: e.body }, De(t), this.resumeFromStorage();
  }
  setOnBlocked(e) {
    this.guard.setOnBlocked(e);
  }
  upload(e, t, s) {
    this.guard.isAborted() || this.sessionId && s !== this.sessionId || (ke(s, e, t), !this.inFlightKeys.has(e) && (this.inFlightKeys.add(e), !(!this.config || this.isUnloading) && (this.sendItem({ batchKey: e, packed: t }), e === pe && this.scheduleDuplicateSends(e, t, s))));
  }
  // Schedule fire-and-forget redundant copies of batch-0000. These bypass
  // inFlightKeys/persistence/retryQueue — the canonical sendItem above owns
  // state. Duplicates only exist to win a race against a flaky first send.
  scheduleDuplicateSends(e, t, s) {
    for (const n of Se) {
      const r = setTimeout(() => {
        this.duplicateTimers.delete(r), this.sendDuplicate(e, t, s);
      }, n);
      this.duplicateTimers.add(r);
    }
  }
  sendDuplicate(e, t, s) {
    this.guard.isAborted() || this.sessionId === s && (!this.config || this.isUnloading || this.sendOnce({ batchKey: e, packed: t }).catch(() => {
    }));
  }
  /** Signal that page is unloading — upload() will queue instead of async fetch. */
  setUnloading() {
    this.isUnloading = !0;
  }
  /**
   * Fire-and-forget end marker — called BEFORE any other unload work.
   * The marker payload is tiny by construction, so we skip the size check
   * and go straight to fetch+keepalive. Falls back to sendBeacon if fetch
   * is unavailable or throws synchronously.
   */
  sendEndMarker(e, t) {
    if (!this.config) return !1;
    try {
      const s = M(this.config, e, t);
      return Q(this.config.url, s) || J(this.config.url, s);
    } catch {
      return !1;
    }
  }
  /**
   * Best-effort delivery on page unload. sendBeacon is fire-and-forget; we
   * don't remove anything from sessionStorage here — a successful beacon
   * can't be confirmed, so we keep the batch persisted. The next page load
   * will resume it; if S3 already received it, the duplicate is overwritten
   * by key (S3 is idempotent for presigned POST with the same key).
   */
  unload() {
    if (this.isUnloading = !0, !this.config || !this.sessionId) {
      this.retryQueue.drain();
      return;
    }
    const e = R(this.sessionId);
    for (const t of e)
      try {
        const s = N(t.packedB64), n = M(this.config, t.batchKey, s);
        Z(this.config.url, n);
      } catch {
      }
    this.retryQueue.drain();
  }
  /**
   * Hard reset: drop in-memory state AND clear persisted storage.
   * Used when session is invalidated — old-session frames must NOT be sent.
   */
  reset() {
    for (const e of this.duplicateTimers) clearTimeout(e);
    this.duplicateTimers.clear(), this.sessionId && Ue(this.sessionId), this.sessionId = null, this.config = null, this.inFlightKeys.clear(), this.guard.reset(), this.retryQueue.destroy(), this.retryQueue = new H(
      this.transport,
      () => this.config,
      (e) => this.handleSettled(e),
      this.guard
    );
  }
  destroy() {
    this.reset();
  }
  /**
   * Read sessionStorage and start uploading anything that isn't already
   * in flight. Called on setConfig (post-reload, or first config arrival)
   * and is safe to call repeatedly — inFlightKeys prevents double-sends.
   */
  resumeFromStorage() {
    if (!this.config || !this.sessionId) return;
    const e = R(this.sessionId);
    if (e.length) {
      console.debug(`${k} Resuming ${e.length} batch(es) from sessionStorage`);
      for (const t of e)
        if (!this.inFlightKeys.has(t.batchKey))
          try {
            const s = N(t.packedB64);
            this.inFlightKeys.add(t.batchKey), this.sendItem({ batchKey: t.batchKey, packed: s });
          } catch (s) {
            console.warn(`${k} Failed to resume batch ${t.batchKey}:`, s), this.inFlightKeys.delete(t.batchKey);
          }
    }
  }
  async sendOnce(e) {
    if (!this.config) return { ok: !1, status: 0 };
    const t = M(this.config, e.batchKey, e.packed), s = await this.send(this.config.url, t);
    return this.guard.recordStatus(s.status), s;
  }
  async sendItem(e) {
    const t = await this.sendOnce(e);
    if (this.guard.isAborted()) {
      this.handleSettled(e.batchKey);
      return;
    }
    if (t.ok) {
      this.handleSettled(e.batchKey);
      return;
    }
    se(t.status) ? this.retryQueue.enqueue(e, 0) : (this.handleSettled(e.batchKey), console.warn(`${k} Batch ${e.batchKey} failed with non-retriable status ${t.status}`));
  }
  handleSettled(e) {
    this.inFlightKeys.delete(e), this.sessionId && Ce(this.sessionId, e);
  }
  send(e, t) {
    if (this.transport === "fetch") {
      const n = (t.get("file") instanceof Blob ? t.get("file").size : 0) < Y, r = n ? F(e) : e;
      return ee(r, t, n);
    }
    return te(e, t);
  }
}
const Pe = "wss://websdk.uxcam.com";
var z;
if (typeof window < "u")
  try {
    const o = window.uxc;
    if (!!!window.__uxcShadowRoots && ((z = o == null ? void 0 : o.__o) != null && z.recordShadowDom) && typeof Element.prototype.attachShadow == "function") {
      const t = Element.prototype.attachShadow, s = /* @__PURE__ */ new WeakMap();
      Element.prototype.attachShadow = function(r) {
        const a = t.call(this, r);
        return s.set(this, a), a;
      };
      const n = window;
      n.__uxcShadowRoots = s, n.__uxcRestoreAttachShadow = () => {
        Element.prototype.attachShadow = t;
      };
    }
  } catch {
  }
let E = null;
var G;
if (typeof window < "u") {
  const o = window.uxc;
  if (o != null && o.__ak && ((G = o == null ? void 0 : o.__o) == null ? void 0 : G.captureMode) === "flutter") {
    const e = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(s, ...n) {
      const r = s === "experimental-webgl" ? "webgl" : s;
      if (["webgl", "webgl2"].includes(r)) {
        const a = n[0];
        a && typeof a == "object" ? a.preserveDrawingBuffer || (a.preserveDrawingBuffer = !0) : n[0] = { preserveDrawingBuffer: !0 };
      }
      return e.apply(this, [s, ...n]);
    };
    let t = null;
    typeof OffscreenCanvas < "u" && (t = OffscreenCanvas.prototype.getContext, OffscreenCanvas.prototype.getContext = function(s, ...n) {
      if (["webgl", "webgl2"].includes(s)) {
        const r = n[0];
        r && typeof r == "object" ? r.preserveDrawingBuffer || (r.preserveDrawingBuffer = !0) : n[0] = { preserveDrawingBuffer: !0 };
      }
      return t.apply(this, [s, ...n]);
    }), E = () => {
      HTMLCanvasElement.prototype.getContext = e, t && (OffscreenCanvas.prototype.getContext = t);
    };
  }
}
const y = "0.1", D = `uxcam:${y}:session:key`, _ = `uxcam:${y}:session:time`, P = `uxcam:${y}:session:seq`, A = `uxcam:${y}:session:lasttime`, p = `uxcam:${y}:deviceid`, x = `uxcam:${y}:appkey`, O = `uxcam:${y}:tmp_changes`, L = `uxcam:${y}:load_counter`, Me = `uxcam:${y}:session:batchIndex`, V = ["WebSockets", "CompressionStream", "Blob", "MutationObserver", "URL", "Proxy", "CSSStyleSheet", "CSSStyleSheet.insertRule", "CSSStyleSheet.deleteRule", "history", "Promise", "TransformStream"], K = (o, e, t) => {
  const s = window.location.hostname, n = "." + s.split(".").slice(-2).join("."), r = /* @__PURE__ */ new Date();
  r.setTime(r.getTime() + t * 24 * 60 * 60 * 1e3);
  try {
    if (document.cookie = `${o}=${e};expires=${r.toUTCString()};domain=${n};path=/`, ne(o) !== e) {
      document.cookie = `${o}=${e};expires=${r.toUTCString()};domain=${s};path=/`;
      return;
    }
  } catch {
    document.cookie = `${o}=${e};expires=${r.toUTCString()};domain=${s};path=/`;
  }
}, ne = (o) => {
  var s;
  const t = `; ${document.cookie}`.split(`; ${o}=`);
  if (t.length === 2)
    return (s = t.pop()) == null ? void 0 : s.split(";").shift();
}, g = (o) => o != null && o !== "null" && o.trim() !== "", W = () => {
  const o = ne(p), e = localStorage.getItem(p), t = sessionStorage.getItem(p);
  return g(o) ? (g(e) || localStorage.setItem(p, o), g(t) || sessionStorage.setItem(p, o), o) : g(e) ? (g(o) || K(p, e, 365), g(t) || sessionStorage.setItem(p, e), e) : g(t) ? (g(o) || K(p, t, 365), g(e) || localStorage.setItem(p, t), t) : null;
}, B = (o) => {
  K(p, o, 365), localStorage.setItem(p, o), sessionStorage.setItem(p, o);
}, h = class h {
  constructor(e, t) {
    i(this, "socket", null);
    i(this, "changesBucket", []);
    i(this, "binaryBucket", []);
    i(this, "globalBucket", []);
    i(this, "recordingStopped", !1);
    i(this, "lastSeq", 0);
    i(this, "deviceId", null);
    i(this, "sessionId", null);
    i(this, "collector", null);
    i(this, "sessionTime", null);
    i(this, "wsURL");
    i(this, "appKey");
    i(this, "debug");
    i(this, "min");
    i(this, "appVersion", "unknown");
    i(this, "recordIframes", !0);
    i(this, "recordCrossOriginIframes", !1);
    i(this, "enableSessionTelemetry", !1);
    i(this, "recordStylesheets", !1);
    i(this, "recordShadowDom", !1);
    i(this, "captureMode", "dom");
    i(this, "restoreGetContext", null);
    i(this, "canvasTransport", null);
    i(this, "initialised", !1);
    /**
     * Check if we're running in cross-origin iframe mode
     * When true, the SDK uses postMessage only (no WebSocket)
     */
    i(this, "isCrossOriginIframeMode", !1);
    i(this, "temporaryBucket", []);
    i(this, "socketLoadedPromise", null);
    i(this, "connectionFailures", 0);
    i(this, "maxConnectionFailures", 2);
    i(this, "isDisconnectedDueToFailures", !1);
    i(this, "isInitializing", !1);
    i(this, "userActivityListeners", []);
    /**
     * Session debug timeline: records every state-changing event in order.
     * Sent to server when session ends so we can reconstruct what happened.
     */
    i(this, "sessionTimeline", []);
    i(this, "timelineCapped", !1);
    i(this, "noInteractionSendCount", 0);
    i(this, "lastProcessTime", 0);
    i(this, "logTimeline", (e, t = {}) => {
      if (this.enableSessionTelemetry) {
        if (this.sessionTimeline.length >= 500) {
          this.timelineCapped || (this.timelineCapped = !0, this.sessionTimeline.push({ t: Date.now(), event: "timeline_capped", detail: { at: 500 } }));
          return;
        }
        this.sessionTimeline.push({ t: Date.now(), event: e, detail: t });
      }
    });
    // 2 hours
    i(this, "sendSessionTimeline", () => {
      if (!this.sessionTimeline.length) return;
      const e = this.sessionTime ? Date.now() - this.sessionTime : 0;
      if (e < h.SESSION_DURATION_THRESHOLD_MS) {
        this.sessionTimeline = [];
        return;
      }
      const t = {
        sessionId: this.sessionId,
        sessionTime: this.sessionTime,
        totalElapsed: Math.round(e / 1e3),
        timelineLength: this.sessionTimeline.length,
        timeline: this.sessionTimeline
      };
      this.sendLog(`[Session Timeline] ${JSON.stringify(t)}`), this.sessionTimeline = [];
    });
    i(this, "staticRequestIdleCallback", (e, t = !1) => {
      if (t) {
        e();
        return;
      }
      window.requestIdleCallback ? window.requestIdleCallback(e) : setTimeout(e, 100);
    });
    i(this, "getTemporaryChanges", () => {
      const e = sessionStorage.getItem(O);
      return e ? JSON.parse(e) : [];
    });
    i(this, "saveTemporaryChange", (e) => {
      const t = this.getTemporaryChanges();
      Array.isArray(e) ? t.push(...e) : t.push(e), sessionStorage.setItem(O, JSON.stringify(t));
    });
    i(this, "clearTemporaryChanges", () => {
      sessionStorage.removeItem(O);
    });
    // will generate a hex string of length
    i(this, "generateId", (e) => {
      const t = [], s = "abcdef0123456789", n = s.length;
      for (let r = 0; r < e; r++)
        t.push(s.charAt(Math.floor(Math.random() * n)));
      return t.join("");
    });
    i(this, "ensureDeviceId", () => {
      if (!g(this.deviceId)) {
        let e = W();
        e || (e = this.generateId(16)), this.deviceId = e;
        try {
          B(e);
        } catch {
          this.sendLog(`Failed to save deviceId to storage - ${this.appKey}`);
        }
      }
      return this.deviceId;
    });
    i(this, "ensureSessionTime", () => (this.sessionTime === null && (this.sessionTime = (/* @__PURE__ */ new Date()).getTime(), this.logTimeline("sessionTime_created", {
      value: this.sessionTime,
      source: "ensureSessionTime"
    })), this.sessionTime));
    i(this, "clearSession", () => {
      this.saveSessTimout && (clearTimeout(this.saveSessTimout), this.saveSessTimout = null), sessionStorage.removeItem(D), sessionStorage.removeItem(_), sessionStorage.removeItem(P), sessionStorage.removeItem(A), sessionStorage.removeItem(x), sessionStorage.removeItem(L), sessionStorage.removeItem(O), sessionStorage.removeItem(Me);
    });
    /**
     * Terminates the current session: cleans up runtime state and clears session storage.
     * Session persistence for page reloads is handled by beforeunload → saveSess(),
     * which does not go through this method.
     * @param notify - Whether to notify the server (only works if socket is connected)
     */
    i(this, "terminateCurrentSession", (e) => {
      var s, n, r;
      this.logTimeline("terminate", {
        notify: e,
        sessionId: this.sessionId,
        sessionTime: this.sessionTime,
        elapsedSec: this.sessionTime ? Math.round((Date.now() - this.sessionTime) / 1e3) : null,
        lastSeq: this.lastSeq,
        socketConnected: ((s = this.socket) == null ? void 0 : s.connected) ?? null
      }), this.sendSessionTimeline(), console.debug(`UXCam Web SDK: Terminating current session (notify: ${e})`);
      const t = this.sessionId;
      e && ((n = this.socket) != null && n.connected) && t && ((r = this.socket) == null || r.emit("session_abort", {
        sid: t,
        appKey: this.appKey,
        source: this.abortSource
      })), this.__processInterval && (clearInterval(this.__processInterval), this.__processInterval = null), this.stopHeartbeat(), this.collector && (this.collector.destroy(), this.collector = null), this.canvasTransport && (this.canvasTransport.destroy(), this.canvasTransport = null), this.restoreGetContext && (this.restoreGetContext(), this.restoreGetContext = null), this.socket && (this.socket.removeAllListeners(), this.socket.disconnect(), this.socket = null), this.clearSession(), this.sessionId = null, this.lastSeq = 0, this.sessionTime = null, this.connectionFailures = 0, this.isDisconnectedDueToFailures = !0, this.hasValidInteractionSinceLastSend = !1;
    });
    i(this, "onNewSessionTime", (e) => {
      this.logTimeline("sessionTime_set", {
        oldValue: this.sessionTime,
        newValue: e,
        source: "DomCollector.onNewStartTime"
      }), this.sessionTime = e;
    });
    i(this, "getSession", () => {
      const e = sessionStorage.getItem(A);
      let t = !!e;
      if (e) {
        const I = Date.now() - parseInt(e), U = 6 * 60 * 1e3;
        I > U && (this.clearSession(), t = !1);
      }
      if (e && t) {
        const I = sessionStorage.getItem(x);
        I && I !== this.appKey && (this.clearSession(), t = !1);
      }
      const s = sessionStorage.getItem(D), n = sessionStorage.getItem(_), r = sessionStorage.getItem(P), a = sessionStorage.getItem(L), u = s || h.generateUUID(), m = s && n ? new Date(parseInt(n)).getTime() : null, f = r ? parseInt(r) + 500 : 0;
      t && this.logTimeline("reconnect_attempt", {
        existingSessionId: s,
        existingSessionTime: n ? parseInt(n) : null,
        existingSeq: r ? parseInt(r) : null,
        lastTime: e ? parseInt(e) : null,
        idleGapSec: e ? Math.round((Date.now() - parseInt(e)) / 1e3) : null,
        sessionAgeSec: n ? Math.round((Date.now() - parseInt(n)) / 1e3) : null,
        runtimeSessionTime: this.sessionTime,
        runtimeSessionId: this.sessionId
      }), s || (sessionStorage.setItem(D, u), m && sessionStorage.setItem(_, m.toString()), sessionStorage.setItem(P, f.toString()), sessionStorage.setItem(x, this.appKey));
      let T = 0;
      a ? (T = parseInt(a), sessionStorage.setItem(L, (T + 1).toString())) : sessionStorage.setItem(L, "0");
      let w = W();
      return g(w) || (w = this.generateId(16), B(w)), this.deviceId = w, {
        sessionId: u,
        startTime: m,
        seq: f,
        reconnected: t,
        deviceId: w,
        counter: T
      };
    });
    i(this, "loadPolyfills", async () => {
      const e = h.getSupportedAPIs(), t = [];
      if (e.includes("WebSockets")) {
        if (!e.includes("Promise")) {
          const s = await import("./index.nY_nEAjq.js");
          window.Promise = s.default;
        }
        e.includes("CompressionStream") || t.push(
          // eslint-disable-next-line no-async-promise-executor
          new Promise(async (s) => {
            if (!e.includes("TransformStream")) {
              const r = await import("./polyfill.BioLh7M_.js").then((a) => a.p);
              Object.assign(window, r);
            }
            const {
              makeCompressionStream: n
            } = await import("./ponyfill.ClvznUux.js");
            window.CompressionStream = n(window.TransformStream), s();
          })
        ), await Promise.all(t);
      }
    });
    i(this, "__processInterval", null);
    i(this, "__heartbeatInterval", null);
    i(this, "heartbeatMissCount", 0);
    /** Flag to track if there was valid user interaction since last data send */
    i(this, "hasValidInteractionSinceLastSend", !1);
    i(this, "processBinaryBucket", () => {
      var r, a;
      const e = Date.now();
      if (this.lastProcessTime && e - this.lastProcessTime > 1e4 && this.logTimeline("wake_detected", {
        expectedMs: 200,
        actualMs: e - this.lastProcessTime,
        elapsedSec: this.sessionTime ? Math.round((e - this.sessionTime) / 1e3) : null,
        socketConnected: ((r = this.socket) == null ? void 0 : r.connected) ?? null
      }), this.lastProcessTime = e, !this.binaryBucket.length)
        return;
      const {
        sessionId: t
      } = this, s = this.binaryBucket.slice();
      this.binaryBucket = [];
      const n = this.hasValidInteractionSinceLastSend;
      if (this.hasValidInteractionSinceLastSend = !1, !n && s.length > 0) {
        this.noInteractionSendCount++;
        const u = this.noInteractionSendCount;
        (u === 1 || u === 10 || u % 50 === 0) && this.logTimeline("data_send_no_interaction", {
          totalCount: u,
          chunks: s.length,
          sessionId: t,
          elapsedSec: this.sessionTime ? Math.round((e - this.sessionTime) / 1e3) : null,
          socketConnected: ((a = this.socket) == null ? void 0 : a.connected) ?? null
        });
      } else n && (this.noInteractionSendCount = 0);
      Promise.all(
        s.map(async (u) => {
          const m = await new Blob(u).arrayBuffer();
          return new Uint8Array(m);
        })
      ).then(async (u) => {
        await this.socketLoadedPromise;
        const m = u.length;
        for (let f = 0; f < m; f++)
          this.socket.emit("session_data", {
            sid: t,
            data: u[f],
            vi: n
            // valid interaction flag - backend uses this to reset session timeout
          });
      });
    });
    i(this, "startHeartbeat", () => {
      this.stopHeartbeat(), this.__heartbeatInterval = setInterval(() => {
        var t;
        if (!((t = this.socket) != null && t.connected) || !this.sessionId)
          return;
        let e = !1;
        this.socket.emit("session_ping", { sid: this.sessionId }, (s) => {
          e = !0, s != null && s.alive ? this.heartbeatMissCount = 0 : this.handleSessionAbort();
        }), setTimeout(() => {
          var s;
          e || (this.heartbeatMissCount++, this.logTimeline("heartbeat_miss", {
            missCount: this.heartbeatMissCount,
            elapsedSec: this.sessionTime ? Math.round((Date.now() - this.sessionTime) / 1e3) : null,
            socketConnected: ((s = this.socket) == null ? void 0 : s.connected) ?? null
          }), this.heartbeatMissCount >= 3 && this.handleSessionAbort());
        }, 1e4);
      }, 6e4);
    });
    i(this, "stopHeartbeat", () => {
      this.__heartbeatInterval && (clearInterval(this.__heartbeatInterval), this.__heartbeatInterval = null), this.heartbeatMissCount = 0;
    });
    i(this, "setupUserActivityListeners", () => {
      var n;
      if (this.userActivityListeners.length > 0)
        return;
      this.logTimeline("activity_listeners_setup", {
        elapsedSec: this.sessionTime ? Math.round((Date.now() - this.sessionTime) / 1e3) : null,
        socketConnected: ((n = this.socket) == null ? void 0 : n.connected) ?? null
      });
      let e = !1;
      const t = () => {
        !e && this.isDisconnectedDueToFailures && (e = !0, this.removeUserActivityListeners(), this.isDisconnectedDueToFailures = !1, this.ensureDeviceId(), setTimeout(() => {
          this.init();
        }, 1e3));
      };
      ["click", "keydown", "scroll", "mousemove", "touchstart"].forEach((r) => {
        document.addEventListener(r, t, { once: !0, passive: !0 }), this.userActivityListeners.push(() => {
          document.removeEventListener(r, t);
        });
      });
    });
    i(this, "removeUserActivityListeners", () => {
      this.userActivityListeners.forEach((e) => e()), this.userActivityListeners = [];
    });
    i(this, "init", async () => {
      if (!this.isInitializing) {
        if (h.isBot()) {
          console.debug("[UXCam] Bot/crawler detected - skipping SDK initialization");
          return;
        }
        this.isDisconnectedDueToFailures && (this.isDisconnectedDueToFailures = !1, this.connectionFailures = 0), this.isInitializing = !0;
        try {
          if (console.debug("UXCam Web SDK Initialised"), this.socket && (this.socket.removeAllListeners(), this.socket.disconnect(), this.socket = null), h.allAPIsMet() || await new Promise((c) => {
            this.staticRequestIdleCallback(() => {
              this.loadPolyfills().then(c);
            });
          }), !h.allAPIsMet()) {
            const c = h.getSupportedAPIs(), l = V.filter((d) => !c.includes(d));
            this.sendLog(`APIs not supported: ${l.join(",")}`);
            return;
          }
          const [
            e,
            t
          ] = await new Promise((c) => {
            this.staticRequestIdleCallback(() => {
              Promise.all([
                import("./index.Bx2ehl_7.js"),
                import("./DomCollector.DfKSU0-Z.js")
              ]).then(([l, d]) => {
                c([l, d]);
              });
            });
          }), {
            sessionId: s,
            startTime: n,
            seq: r,
            reconnected: a,
            deviceId: u,
            counter: m
          } = this.getSession();
          this.sessionId = s, this.lastSeq = r, this.deviceId = u, n && (this.logTimeline("sessionTime_restored", {
            oldValue: this.sessionTime,
            restoredValue: n,
            ageSec: Math.round((Date.now() - n) / 1e3),
            source: "getSession:storage"
          }), this.sessionTime = n), a && console.debug("[UXCam] Reconnection detected - waiting for genuine user interaction");
          const f = e.io, { getDeviceData: T } = t, w = t.default, I = window.self !== window.top;
          let U = !1;
          if (I)
            try {
              window.parent.document;
            } catch {
              U = !0;
            }
          if (U && !this.recordCrossOriginIframes) {
            console.warn(
              "[UXCam] SDK detected in cross-origin iframe without recordCrossOriginIframes enabled. Disabling SDK to prevent session conflicts with parent site. To record this iframe, enable recordCrossOriginIframes: true in both parent and iframe SDK configs."
            );
            return;
          }
          if (this.recordCrossOriginIframes) {
            console.debug("[UXCam] Cross-origin iframe mode detected - skipping WebSocket initialization"), this.isCrossOriginIframeMode = !0, this.initDomCollectorNoSocket(w, T, s, n, r, u, m);
            return;
          }
          if (document.visibilityState !== "visible" && await new Promise((c) => {
            const l = () => {
              document.visibilityState === "visible" && (document.removeEventListener("visibilitychange", l), c());
            };
            document.addEventListener("visibilitychange", l);
          }), console.debug("[UXCam] Initializing WebSocket connection:", {
            sessionId: s,
            reconnected: a,
            wsURL: this.wsURL,
            deviceId: u
          }), this.socket = f(
            this.wsURL,
            {
              autoConnect: !0,
              transports: ["websocket"],
              reconnection: !1,
              // Disabled — custom activity-based reconnection in setupUserActivityListeners handles all retry logic
              timeout: 2e4,
              // 20 second timeout for connection
              query: {
                appKey: this.appKey,
                sessId: s,
                reconnected: a ? 1 : 0,
                captureMode: this.captureMode
              }
            }
          ), this.socket.on("connect_error", (c) => {
            this.connectionFailures++, this.logTimeline("connection_failure", {
              attempt: this.connectionFailures,
              message: c == null ? void 0 : c.message,
              isReconnect: a,
              elapsedSec: this.sessionTime ? Math.round((Date.now() - this.sessionTime) / 1e3) : null
            });
            const l = c;
            console.debug(`[UXCam] Connection error (attempt ${this.connectionFailures}/${this.maxConnectionFailures})`), console.debug("[UXCam] Connection error details:", {
              message: c == null ? void 0 : c.message,
              description: l == null ? void 0 : l.description,
              context: l == null ? void 0 : l.context,
              type: l == null ? void 0 : l.type,
              errorObject: c,
              reconnected: a,
              sessionId: s,
              appKey: this.appKey,
              wsURL: this.wsURL
            });
            const d = a && this.connectionFailures === 1;
            (d || this.connectionFailures >= this.maxConnectionFailures) && (console.debug(d ? "[UXCam] Reconnection rejected by server - session expired or already processed" : "[UXCam] Max connection failures reached - clearing session"), this.terminateCurrentSession(!1), this.setupUserActivityListeners());
          }), this.socketLoadedPromise = new Promise((c) => {
            console.debug("[UXCam] WebSocket connecting...");
            const l = () => {
              var d;
              console.log("[UXCam] connected successfully"), console.debug("[UXCam] Connection details:", {
                sessionId: this.sessionId,
                reconnected: a,
                socketId: (d = this.socket) == null ? void 0 : d.id
              }), this.connectionFailures = 0, this.isDisconnectedDueToFailures = !1, this.logTimeline("socket_connect", {
                sessionId: this.sessionId,
                elapsedSec: this.sessionTime ? Math.round((Date.now() - this.sessionTime) / 1e3) : null,
                isReconnect: a
              }), this.removeUserActivityListeners(), this.socket.off("connect", l), this.saveSess(), console.debug("[UXCam] Session saved to storage after successful connection"), c();
            };
            this.socket.on("connect", l), this.socket.send("conn");
          }), this.socket.on("disconnect", (c) => {
            this.logTimeline("socket_disconnect", {
              reason: c,
              elapsedSec: this.sessionTime ? Math.round((Date.now() - this.sessionTime) / 1e3) : null,
              lastSeq: this.lastSeq
            }), this.terminateCurrentSession(!1), this.setupUserActivityListeners();
          }), this.socket.on("session_abort", this.handleSessionAbort), this.socket.on("session_invalid", this.handleSessionInvalid), this.socket.on("frames_upload_config", (c) => {
            var l;
            (l = this.collector) == null || l.setFramesUploadConfig(c);
          }), this.socket.on("kill", this.handleSessionKill), a || this.socketLoadedPromise.then(() => {
            this.socket.emit("session_init", {
              sessionId: s,
              deviceId: u,
              appKey: this.appKey,
              deviceTime: h.getISODateTimeNow(),
              deviceData: T({
                appVersion: this.appVersion ? String(this.appVersion) : "unknown"
              })
            });
          }), this.scheduledAbort) {
            this.socketLoadedPromise.then(() => {
              this.socket.emit("session_abort", {
                sid: s,
                appKey: this.appKey,
                source: this.abortSource
              });
            }), this.clearSession();
            return;
          }
          this.__processInterval = setInterval(() => {
            this.processBinaryBucket();
          }, 200), this.startHeartbeat();
          const $ = async () => {
            const { recordingStopped: c } = this, l = c ? this.changesBucket.slice().filter((d) => {
              const S = d, b = d;
              switch (S.type) {
                case "EVENT":
                case "USER_PROPERTY":
                  return !0;
                default:
                  switch (b.ct) {
                    case "20":
                    case "19":
                      return !0;
                    default:
                      return !1;
                  }
              }
            }) : this.changesBucket.slice();
            if (l.length || c) {
              if (this.changesBucket = [], c) {
                this.saveTemporaryChange(l);
                return;
              }
              const S = (await new Promise((v) => {
                this.staticRequestIdleCallback(() => v(new Blob([JSON.stringify(l)])));
              })).stream(), b = [];
              S.pipeThrough(
                new CompressionStream("gzip")
              ).pipeTo(
                new WritableStream({
                  write: (v) => {
                    b.push(v);
                  }
                })
              ).then(() => {
                this.binaryBucket.push(b), setTimeout($, 200);
              });
              return;
            }
            this.staticRequestIdleCallback($);
          };
          $(), this.captureMode === "flutter" && (this.canvasTransport = new _e(), this.canvasTransport.setOnBlocked(() => {
            this.sendLog("Canvas uploads blocked (ad blocker detected) — aborting flutter session"), this.abortInternal(!0, "internal");
          }));
          const oe = () => {
            var l, d, S;
            this.logTimeline("visibility_change", {
              hidden: document.hidden,
              elapsedSec: this.sessionTime ? Math.round((Date.now() - this.sessionTime) / 1e3) : null,
              socketConnected: ((l = this.socket) == null ? void 0 : l.connected) ?? null
            });
            const c = (d = this.collector) == null ? void 0 : d.buildEndMarker();
            c && this.canvasTransport && this.canvasTransport.sendEndMarker(c.batchKey, c.packed), (S = this.socket) != null && S.connected && this.saveSess();
          }, re = () => {
            var l, d, S, b, v, X;
            this.recordingStopped = !0, (l = this.canvasTransport) == null || l.setUnloading(), this.logTimeline("beforeunload", {
              sessionId: this.sessionId,
              elapsedSec: this.sessionTime ? Math.round((Date.now() - this.sessionTime) / 1e3) : null,
              socketConnected: ((d = this.socket) == null ? void 0 : d.connected) ?? null,
              lastSeq: this.lastSeq
            }), this.sendSessionTimeline();
            const c = (S = this.collector) == null ? void 0 : S.buildEndMarker();
            c && this.canvasTransport && this.canvasTransport.sendEndMarker(c.batchKey, c.packed), (b = this.collector) == null || b.unload(), (v = this.canvasTransport) == null || v.unload(), (X = this.socket) != null && X.connected && this.saveSess();
          };
          document.addEventListener("visibilitychange", () => {
            document.visibilityState === "hidden" && oe();
          }, { capture: !0 }), window.addEventListener("onpagehide" in self ? "pagehide" : "unload", re, { capture: !0 }), this.collector = new w({
            onChange: this.onChange,
            onSeqUpdate: this.onSeqUpdate,
            onUserActivity: this.onUserActivity,
            onNewStartTime: this.onNewSessionTime,
            startTime: n,
            seq: r,
            min: this.min,
            sendLog: this.sendLog,
            // for debugging
            sessionCounter: m,
            abort: this.abortInternal,
            appKey: this.appKey,
            recordIframes: this.recordIframes,
            captureMode: this.captureMode,
            transport: this.canvasTransport ?? void 0,
            sessionId: s,
            recordStylesheets: this.recordStylesheets,
            recordShadowDom: this.recordShadowDom
          }, this.occlusionOptions), window.performance && window.performance.navigation.type === window.performance.navigation.TYPE_RELOAD && this.event("uxc_page_refresh", {}), this.processTemporaryBucket();
        } finally {
          this.isInitializing = !1;
        }
      }
    });
    /**
     * Initialize DomCollector without WebSocket (for cross-origin iframe mode)
     */
    i(this, "initDomCollectorNoSocket", (e, t, s, n, r, a, u) => {
      console.debug("[UXCam] Initializing DomCollector without socket (cross-origin iframe mode)"), this.sessionId = s, this.lastSeq = r, this.deviceId = a, n && (this.sessionTime = n), this.collector = new e({
        onChange: this.onChange,
        onSeqUpdate: this.onSeqUpdate,
        onUserActivity: this.onUserActivity,
        onNewStartTime: this.onNewSessionTime,
        startTime: n,
        seq: r,
        min: this.min,
        sendLog: this.sendLog,
        sessionCounter: u,
        abort: this.abortInternal,
        appKey: this.appKey,
        recordIframes: this.recordIframes,
        recordCrossOriginIframes: this.recordCrossOriginIframes,
        captureMode: this.captureMode,
        transport: this.canvasTransport ?? void 0,
        sessionId: s,
        recordStylesheets: this.recordStylesheets,
        recordShadowDom: this.recordShadowDom
      }, this.occlusionOptions), window.performance && window.performance.navigation.type === window.performance.navigation.TYPE_RELOAD && this.event("uxc_page_refresh", {}), this.processTemporaryBucket(), this.isInitializing = !1;
    });
    i(this, "processTemporaryBucket", () => {
      const e = this.globalBucket.slice();
      this.globalBucket = [], e.forEach((s) => {
        switch (s[0]) {
          case "event": {
            this.event(s[1], s[2]);
            break;
          }
          case "setUserIdentity": {
            this.setUserIdentity(s[1]);
            break;
          }
          case "setUserProperties": {
            this.setUserProperties(s[1]);
            break;
          }
          case "setUserProperty": {
            this.setUserProperty(s[1], s[2]);
            break;
          }
          case "abort": {
            this.abort();
            break;
          }
        }
      }), this.temporaryBucket.forEach((s) => {
        const n = s, r = s;
        n.ct ? (n.ct === "20" && this.event(n.n, n.p), n.ct === "19" && this.setUserProperty(n.k, n.v)) : (r.type === "EVENT" && this.event(r.name, r.properties), r.type === "USER_PROPERTY" && this.setUserProperty(r.key, r.value));
      }), this.temporaryBucket = [];
      const t = this.getTemporaryChanges();
      t.length && (t.forEach((s) => {
        this.onChange(s);
      }), this.clearTemporaryChanges());
    });
    i(this, "saveSess", () => {
      sessionStorage.setItem(P, this.lastSeq.toString()), sessionStorage.setItem(A, (/* @__PURE__ */ new Date()).getTime().toString()), sessionStorage.setItem(_, this.ensureSessionTime().toString()), this.sessionId && sessionStorage.setItem(D, this.sessionId), g(this.deviceId) && B(this.deviceId);
    });
    i(this, "saveSessTimout", null);
    i(this, "onSeqUpdate", (e) => {
      this.lastSeq = e, this.saveSessTimout && clearTimeout(this.saveSessTimout), this.saveSessTimout = setTimeout(() => {
        this.saveSeqOnly();
      }, 500);
    });
    /**
     * Save sequence number without updating SessionLastTime
     * This prevents passive DOM mutations from keeping sessions alive
     */
    i(this, "saveSeqOnly", () => {
      sessionStorage.setItem(P, this.lastSeq.toString()), sessionStorage.setItem(_, this.ensureSessionTime().toString()), this.sessionId && sessionStorage.setItem(D, this.sessionId), g(this.deviceId) && B(this.deviceId);
    });
    /**
     * Called when a meaningful user interaction occurs
     * Sets a flag that will be included in the next session_data message
     * Backend uses this flag to reset its session timeout timer
     *
     * Only refreshes SessionLastTime when the socket is connected.
     * Without this guard, user activity on a page with a dead socket
     * keeps SessionLastTime artificially fresh, causing getSession()
     * to attempt reconnection to sessions the server expired long ago.
     */
    i(this, "onUserActivity", () => {
      var e;
      this.hasValidInteractionSinceLastSend = !0, (e = this.socket) != null && e.connected && sessionStorage.setItem(A, Date.now().toString());
    });
    i(this, "sendLog", (e) => {
      const s = `https://${this.wsURL.replace("wss://", "").replace("ws://", "")}/logs`, n = {
        message: `[FE Error]: ${e}`,
        url: window.location.href
      };
      fetch(s, {
        method: "POST",
        body: JSON.stringify(n),
        headers: {
          "Content-Type": "application/json"
        }
      });
    });
    i(this, "occlusionOptions", {
      url: h.defaultOccludeUrlMapping,
      queryParams: h.defaultOccludeQueryParams
    });
    i(this, "onChange", (e) => {
      if (this.recordingStopped) {
        const t = e, s = e;
        switch (t.type) {
          case "EVENT":
          case "USER_PROPERTY": {
            this.saveTemporaryChange(e);
            return;
          }
          default:
            switch (s.ct) {
              case "20":
              case "19": {
                this.saveTemporaryChange(e);
                return;
              }
              default:
                return;
            }
        }
      }
      this.changesBucket.push(e);
    });
    i(this, "scheduledAbort", !1);
    i(this, "abortSource", "internal");
    /**
     * Handle server notification that the sessionId is invalid or expired
     * This occurs when client tries to reconnect with a sessionId the server doesn't recognize
     */
    i(this, "handleSessionInvalid", (e) => {
      console.debug("WebSDK: Server rejected session as invalid:", (e == null ? void 0 : e.reason) || "Unknown reason"), this.terminateCurrentSession(!1), this.setupUserActivityListeners();
    });
    /**
     * Handle server 'session_abort' event - server is telling us to stop this session due to inactivity
     * Unlike 'kill', abort allows the session to resume when the user returns
     * @param reason - Optional reason for the abort (e.g., 'inactivity', 'timeout')
     */
    i(this, "handleSessionAbort", () => {
      var e;
      this.logTimeline("session_abort", {
        sessionId: this.sessionId,
        sessionTime: this.sessionTime,
        elapsedSec: this.sessionTime ? Math.round((Date.now() - this.sessionTime) / 1e3) : null,
        heartbeatMisses: this.heartbeatMissCount,
        lastSeq: this.lastSeq,
        socketConnected: ((e = this.socket) == null ? void 0 : e.connected) ?? null
      }), this.sendSessionTimeline(), this.terminateCurrentSession(!1), this.setupUserActivityListeners();
    });
    /**
     * Handle server 'kill' event - session data exceeded the size limit (50 MB)
     * Unlike 'session_abort', kill does NOT set up activity listeners because
     * the same page will likely hit the size limit again immediately
     */
    i(this, "handleSessionKill", () => {
      this.terminateCurrentSession(!1);
    });
    i(this, "abortInternal", (e = !0, t = "internal") => {
      console.debug("WebSDK: Aborting session", e ? "(notifying server)" : "(server already knows)"), this.scheduledAbort = !0, this.abortSource = t, this.terminateCurrentSession(e), this.removeUserActivityListeners();
    });
    i(this, "abort", (e = !0) => {
      this.sendLog(`abort() called externally - appKey: ${this.appKey}`), this.abortInternal(e, "external");
    });
    i(this, "event", (e, t) => {
      if (this.collector) {
        this.collector.handleEvent(e, t);
        return;
      }
      const s = this.min ? {
        ct: "20",
        n: e,
        p: t,
        t: 0,
        s: 0
      } : {
        type: "EVENT",
        name: e,
        properties: t,
        time: 0,
        seq: 0
      };
      this.temporaryBucket.push(s);
    });
    i(this, "setUserIdentity", (e) => {
      this.setUserProperty("kUXCam_UserIdentity", String(e));
    });
    i(this, "setUserProperty", (e, t) => {
      if (this.collector) {
        this.collector.setUserProperty(e, t);
        return;
      }
      const s = this.min ? {
        ct: "19",
        k: e,
        v: t,
        t: 0,
        s: 0
      } : {
        type: "USER_PROPERTY",
        key: e,
        value: t,
        time: 0,
        seq: 0
      };
      this.temporaryBucket.push(s);
    });
    i(this, "setUserProperties", (e) => {
      const t = Object.keys(e);
      for (let s = 0; s < t.length; s++)
        this.setUserProperty(t[s], e[t[s]]);
    });
    i(this, "appendGestureContent", (e, t, s) => {
      this.collector && this.captureMode === "flutter" && this.collector.setFlutterGestureData(e, t, s || {});
    });
    var u, m, f;
    const s = (t == null ? void 0 : t.debug) || !1, n = (t == null ? void 0 : t.min) !== void 0 ? !!t.min : !0;
    if (this.occlusionOptions.url = h.safeUrlOcclusion(((u = t == null ? void 0 : t.occlusion) == null ? void 0 : u.url) || h.defaultOccludeUrlMapping), this.occlusionOptions.queryParams = ((m = t == null ? void 0 : t.occlusion) == null ? void 0 : m.queryParams) || h.defaultOccludeQueryParams, this.appVersion = (t == null ? void 0 : t.appVersion) || "unknown", this.recordIframes = (t == null ? void 0 : t.recordIframes) !== void 0 ? !!t.recordIframes : !0, this.recordCrossOriginIframes = !!(t != null && t.recordCrossOriginIframes), this.recordStylesheets = !!(t != null && t.recordStylesheets), this.recordStylesheets && console.log("[UXCam] CSS recording enabled"), this.recordShadowDom = !!(t != null && t.recordShadowDom), this.recordShadowDom && console.log("[UXCam] Shadow DOM recording enabled"), this.enableSessionTelemetry = !!(t != null && t.enableSessionTelemetry), this.enableSessionTelemetry && console.log("[UXCam] Session telemetry enabled"), this.captureMode = (t == null ? void 0 : t.captureMode) || "dom", this.captureMode === "flutter" && E && (this.restoreGetContext = E, E = null), this.globalBucket = ((f = window.uxc) == null ? void 0 : f.__t) || [], this.debug = s, this.wsURL = Pe, this.appKey = e, this.min = n, window.uxc_initialised)
      return;
    if (window.uxc = this, window.uxc_initialised = !0, !e) {
      this.sendLog("App Key is required"), console.warn("App Key is required");
      return;
    }
    if (this.captureMode === "flutter" && typeof Worker > "u") {
      this.sendLog("Flutter capture mode requires Web Worker support. SDK will not start.");
      return;
    }
    const r = e.split("-");
    if (r.length > 1 && r[1] !== "us" && (this.wsURL = `wss://websdk-${r[1]}.uxcam.com`), document.readyState === "complete") {
      this.init();
      return;
    }
    const a = () => {
      document.readyState === "complete" && (document.removeEventListener("readystatechange", a), this.init());
    };
    document.addEventListener("readystatechange", a);
  }
};
i(h, "SESSION_DURATION_THRESHOLD_MS", 2 * 60 * 60 * 1e3), i(h, "allAPIsMet", () => {
  const e = h.getSupportedAPIs();
  return V.every((t) => e.includes(t));
}), i(h, "getSupportedAPIs", () => {
  const e = [];
  return window.WebSocket && e.push("WebSockets"), window.CompressionStream && e.push("CompressionStream"), window.Blob && e.push("Blob"), window.MutationObserver && e.push("MutationObserver"), window.URL && e.push("URL"), window.Proxy && e.push("Proxy"), window.CSSStyleSheet && e.push("CSSStyleSheet"), window.CSSStyleSheet && typeof window.CSSStyleSheet.prototype.insertRule == "function" && e.push("CSSStyleSheet.insertRule"), window.CSSStyleSheet && typeof window.CSSStyleSheet.prototype.deleteRule == "function" && e.push("CSSStyleSheet.deleteRule"), window.history && e.push("history"), window.Promise && e.push("Promise"), window.TransformStream && e.push("TransformStream"), e;
}), i(h, "getISODateTimeNow", () => {
  const e = /* @__PURE__ */ new Date(), t = (f) => (f < 10 ? "0" : "") + f, s = e.getTimezoneOffset(), n = Math.floor(Math.abs(s / 60)), r = Math.abs(s % 60), a = `${n < 10 ? "0" : ""}${n}:${r < 10 ? "0" : ""}${r}`, u = s > 0 ? "-" : "+";
  return `${e.getFullYear() + "-" + t(e.getMonth() + 1) + "-" + t(e.getDate()) + " " + t(e.getHours()) + ":" + t(e.getMinutes()) + ":" + t(e.getSeconds())} GMT${u}${a}`;
}), i(h, "generateUUID", () => {
  const e = () => Math.floor((1 + Math.random()) * 65536).toString(16).substring(1);
  return `${e()}${e()}-${e()}-${e()}-${e()}-${e()}${e()}${e()}`;
}), i(h, "isBot", () => {
  var n;
  const e = navigator.userAgent.toLowerCase();
  if (navigator.webdriver)
    return !0;
  const t = [
    "bot",
    "crawl",
    "spider",
    "slurp",
    "mediapartners",
    "googlebot",
    "bingbot",
    "yandex",
    "baidu",
    "duckduck",
    "facebookexternalhit",
    "twitterbot",
    "linkedinbot",
    "whatsapp",
    "slack",
    "telegram",
    "discord",
    "headless",
    "phantom",
    "selenium",
    "puppeteer",
    "playwright",
    "prerender",
    "lighthouse",
    "pagespeed",
    "gtmetrix",
    "pingdom",
    "uptimerobot",
    "statuscake"
  ];
  for (const r of t)
    if (e.includes(r))
      return !0;
  const s = window;
  return !!(!s.chrome && !((n = navigator.vendor) != null && n.includes("Apple")) && !e.includes("firefox") && (!navigator.languages || navigator.languages.length === 0) || s._phantom || s.__nightmare || s.callPhantom);
}), i(h, "defaultOccludeUrlMapping", (e) => e), i(h, "defaultOccludeQueryParams", []), i(h, "safeUrlOcclusion", (e) => (t) => {
  try {
    return e(t);
  } catch (s) {
    return console.error(s), t;
  }
});
let q = h;
if (typeof window < "u" && !(window != null && window.uxc_initialised)) {
  const e = window.uxc;
  e != null && e.__ak && String(e.__ak).trim() && new q(e.__ak, e.__o);
}
})()