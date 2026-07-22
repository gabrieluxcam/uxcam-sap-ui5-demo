import { A as y, a as m, b as w, G as g, Z as A, D as b } from "./browser.DAhQtf15.js";
const p = (t) => {
  class o {
    constructor() {
      this.i = new t(), this.i.ondata = (r, i) => {
        this.ondata(null, r, i);
      };
    }
    push(r, i) {
      try {
        this.queuedSize += r.length, this.i.push(r, i), this.queuedSize -= r.length, this.ondrain && this.ondrain(r.length);
      } catch (n) {
        this.ondata(n, null, i || !1);
      }
    }
  }
  return o;
};
let c = 1;
try {
  new y().terminate();
} catch {
  c = 0;
}
const z = c ? {
  gzip: m,
  deflate: w,
  "deflate-raw": y
} : {
  gzip: p(g),
  deflate: p(A),
  "deflate-raw": p(b)
}, S = (t, o, f) => {
  class r extends t {
    constructor(n) {
      if (!arguments.length)
        throw new TypeError(`Failed to construct '${f}': 1 argument required, but only 0 present.`);
      const l = o[n];
      if (!l)
        throw new TypeError(`Failed to construct '${f}': Unsupported compression format: '${n}'`);
      let s = new l(), u;
      super({
        start: (e) => {
          s.ondata = (a, h, d) => {
            a ? e.error(a) : h && (e.enqueue(h), d && (u ? u() : e.terminate()));
          };
        },
        transform: (e) => {
          if (e instanceof ArrayBuffer)
            e = new Uint8Array(e);
          else if (ArrayBuffer.isView(e))
            e = new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
          else
            throw new TypeError("The provided value is not of type '(ArrayBuffer or ArrayBufferView)'");
          if (s.push(e), s.queuedSize >= 32768)
            return new Promise((a) => {
              s.ondrain = () => {
                s.queuedSize < 32768 && a();
              };
            });
        },
        flush: () => new Promise((e) => {
          u = e, s.push(new Uint8Array(0), !0);
        })
      }, {
        size: (e) => e.byteLength | 0,
        highWaterMark: 65536
      }, {
        size: (e) => e.byteLength | 0,
        highWaterMark: 65536
      });
    }
  }
  return r;
};
function B(t) {
  return S(t, z, "CompressionStream");
}
export {
  B as makeCompressionStream
};
