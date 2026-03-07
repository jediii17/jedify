const r = {
  SUCCESS: "success",
  ERROR: "error",
  INFO: "info",
  WARNING: "warning",
  DEFAULT: "default"
}, g = {
  BOTTOM_RIGHT: "bottom-right"
}, h = {
  NEWEST: "newest",
  OLDEST: "oldest"
}, c = {
  duration: 3e3,
  dismissible: !0,
  position: g.BOTTOM_RIGHT,
  order: h.OLDEST,
  visibleCount: 5,
  type: r.DEFAULT
}, f = {
  [r.SUCCESS]: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
  [r.ERROR]: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
  [r.INFO]: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  [r.WARNING]: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  [r.DEFAULT]: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>'
}, a = /* @__PURE__ */ new Map();
function p(i) {
  if (a.has(i))
    return a.get(i);
  const e = document.createElement("div");
  return e.className = `jedify-container jedify-position-${i}`, e.setAttribute("data-jedify-position", i), e.setAttribute("aria-live", "polite"), e.setAttribute("aria-relevant", "additions removals"), e.setAttribute("role", "status"), document.body.appendChild(e), a.set(i, e), e;
}
function w(i) {
  const e = document.createElement("div");
  return e.className = `jedify-toast jedify-toast--${i.type}`, e.setAttribute("data-jedify-id", i.id), e.setAttribute("role", "alert"), e.innerHTML = y(i), requestAnimationFrame(() => {
    e.classList.add("jedify-toast--visible");
  }), e;
}
function y(i) {
  const e = f[i.type] || f[r.DEFAULT], t = i.dismissible ? '<button class="jedify-toast__close" aria-label="Close notification">&times;</button>' : "";
  return `
    <div class="jedify-toast__icon">${e}</div>
    <div class="jedify-toast__content">
      <p class="jedify-toast__message">${i.message}</p>
    </div>
    ${t}
    ${i.duration > 0 ? `<div class="jedify-toast__progress"><div class="jedify-toast__progress-bar" style="animation-duration: ${i.duration}ms"></div></div>` : ""}
  `;
}
function m(i) {
  return new Promise((e) => {
    const t = document.querySelector(`[data-jedify-id="${i}"]`);
    if (!t) {
      e();
      return;
    }
    t.classList.remove("jedify-toast--visible"), t.classList.add("jedify-toast--exiting");
    const s = () => {
      t.removeEventListener("animationend", s), t.remove(), a.forEach((n, d) => {
        n.children.length === 0 && (n.remove(), a.delete(d));
      }), e();
    };
    t.addEventListener("animationend", s), setTimeout(() => {
      t.parentNode && t.remove(), e();
    }, 400);
  });
}
function T(i, e) {
  const t = document.querySelector(`[data-jedify-id="${i}"]`);
  t && (t.className = `jedify-toast jedify-toast--${e.type} jedify-toast--visible`, t.innerHTML = y(e));
}
let v = 0;
function b() {
  return v += 1, `jedify-${Date.now()}-${v}`;
}
class E {
  constructor() {
    this.active = /* @__PURE__ */ new Map(), this.queue = [], this.timers = /* @__PURE__ */ new Map(), this.order = c.order, this.visibleCount = c.visibleCount, this.defaultPosition = c.position, this.defaultDuration = c.duration;
  }
  /**
   * Adds a new toast notification.
   * @param {object} options
   * @returns {string} The toast ID
   */
  add(e) {
    const t = {
      id: b(),
      message: e.message || "",
      type: e.type || c.type,
      duration: e.duration !== void 0 ? e.duration : this.defaultDuration,
      dismissible: e.dismissible !== void 0 ? e.dismissible : c.dismissible,
      position: e.position || this.defaultPosition
    };
    return this._countActiveByPosition(t.position) >= this.visibleCount ? (this.queue.push(t), t.id) : (this._showToast(t), t.id);
  }
  /**
   * Actually renders a toast on screen.
   * @param {object} toastData
   * @private
   */
  _showToast(e) {
    this.active.set(e.id, e);
    const t = p(e.position), s = w(e);
    if (this.order === h.NEWEST ? t.prepend(s) : t.appendChild(s), e.dismissible) {
      const n = s.querySelector(".jedify-toast__close");
      n && n.addEventListener("click", () => this.remove(e.id));
    }
    if (e.duration > 0) {
      const n = setTimeout(() => {
        this.remove(e.id);
      }, e.duration);
      this.timers.set(e.id, n);
    }
  }
  /**
   * Removes a toast by ID.
   * @param {string} toastId
   */
  async remove(e) {
    const t = this.active.get(e);
    t && (this.timers.has(e) && (clearTimeout(this.timers.get(e)), this.timers.delete(e)), this.active.delete(e), await m(e), this._processQueue(t.position));
  }
  /**
   * Process the queue: show the next toast if there is space.
   * @param {string} position
   * @private
   */
  _processQueue(e) {
    if (this.queue.length === 0 || this._countActiveByPosition(e) >= this.visibleCount) return;
    const s = this.queue.findIndex((d) => d.position === e);
    if (s === -1) return;
    const n = this.queue.splice(s, 1)[0];
    this._showToast(n);
  }
  /**
   * Count active toasts for a given position.
   * @param {string} position
   * @returns {number}
   * @private
   */
  _countActiveByPosition(e) {
    let t = 0;
    return this.active.forEach((s) => {
      s.position === e && t++;
    }), t;
  }
  /**
   * Updates an existing toast.
   * @param {string} toastId
   * @param {object} newOptions
   */
  update(e, t) {
    const s = this.active.get(e);
    if (s) {
      if (t.message !== void 0 && (s.message = t.message), t.type !== void 0 && (s.type = t.type), t.dismissible !== void 0 && (s.dismissible = t.dismissible), T(e, s), s.dismissible) {
        const n = document.querySelector(`[data-jedify-id="${e}"]`);
        if (n) {
          const d = n.querySelector(".jedify-toast__close");
          d && d.addEventListener("click", () => this.remove(e));
        }
      }
      if (t.duration !== void 0 && (this.timers.has(e) && (clearTimeout(this.timers.get(e)), this.timers.delete(e)), t.duration > 0)) {
        s.duration = t.duration;
        const n = setTimeout(() => {
          this.remove(e);
        }, t.duration);
        this.timers.set(e, n);
      }
      this.active.set(e, s);
    }
  }
  /**
   * Sets the ordering mode.
   * @param {'newest'|'oldest'} order
   */
  setOrder(e) {
    (e === h.NEWEST || e === h.OLDEST) && (this.order = e);
  }
  /**
   * Sets the maximum visible toast count.
   * @param {number} count
   */
  setVisibleCount(e) {
    typeof e == "number" && e > 0 && (this.visibleCount = e);
  }
  /**
   * Clears all active toasts and the queue.
   */
  clearAll() {
    this.timers.forEach((e) => clearTimeout(e)), this.timers.clear(), this.active.forEach((e, t) => {
      m(t);
    }), this.active.clear(), this.queue = [];
  }
}
function u(i, e, t = {}) {
  return {
    message: i,
    type: e,
    ...t
  };
}
const l = {
  success: (i, e) => u(i, r.SUCCESS, e),
  error: (i, e) => u(i, r.ERROR, e),
  info: (i, e) => u(i, r.INFO, e),
  warning: (i, e) => u(i, r.WARNING, e),
  show: (i, e) => u(i, r.DEFAULT, e)
}, o = new E(), C = {
  /**
   * Show a success toast.
   * @param {string} message
   * @param {object} [options]
   * @returns {string} Toast ID
   */
  success(i, e) {
    return o.add(l.success(i, e));
  },
  /**
   * Show an error toast.
   * @param {string} message
   * @param {object} [options]
   * @returns {string} Toast ID
   */
  error(i, e) {
    return o.add(l.error(i, e));
  },
  /**
   * Show an info toast.
   * @param {string} message
   * @param {object} [options]
   * @returns {string} Toast ID
   */
  info(i, e) {
    return o.add(l.info(i, e));
  },
  /**
   * Show a warning toast.
   * @param {string} message
   * @param {object} [options]
   * @returns {string} Toast ID
   */
  warning(i, e) {
    return o.add(l.warning(i, e));
  },
  /**
   * Show a generic toast.
   * @param {string} message
   * @param {object} [options]
   * @returns {string} Toast ID
   */
  show(i, e) {
    return o.add(l.show(i, e));
  },
  /**
   * Update an existing toast.
   * @param {string} id - Toast ID
   * @param {object} options - New options (message, type, duration, dismissible)
   */
  update(i, e) {
    o.update(i, e);
  },
  /**
   * Dismiss a specific toast.
   * @param {string} id - Toast ID
   */
  dismiss(i) {
    o.remove(i);
  },
  /**
   * Clear all active toasts and the queue.
   */
  clearAll() {
    o.clearAll();
  },
  /**
   * Set the ordering of new toasts.
   * @param {'newest'|'oldest'} order
   */
  setOrder(i) {
    o.setOrder(i);
  },
  /**
   * Set the maximum visible toast count.
   * @param {number} count
   */
  setVisibleCount(i) {
    o.setVisibleCount(i);
  }
};
export {
  C as default,
  C as toast
};
