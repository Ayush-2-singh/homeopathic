/* ============================================================
   Order tracking — reads the orders saved by the storefront
   (localStorage "sh_orders") and shows where each one is.
   ============================================================ */
const $ = s => document.querySelector(s);
const fmt = n => "₹" + Number(n || 0).toLocaleString("en-IN");

const STEPS = ["Placed", "Confirmed", "Packed", "Out for delivery", "Delivered"];
const HOUR = 36e5, DAY = 864e5;

let orders = [];
try {
  const raw = JSON.parse(localStorage.getItem("sh_orders") || "[]");
  if (Array.isArray(raw)) {
    orders = raw.filter(o => o && o.id && Array.isArray(o.items) && o.items.length);
  }
} catch (e) { orders = []; }

/* A stored status (set by the clinic) wins. Otherwise the step is
   estimated from the order time, and the card says so. */
function statusOf(o) {
  const saved = STEPS.findIndex(s => s.toLowerCase() === String(o.status || "").toLowerCase());
  if (saved >= 0) return { step: saved, estimated: false };
  const at = new Date(o.at || 0).getTime();
  const age = Date.now() - at;
  if (!(age >= 0)) return { step: 0, estimated: false };
  if (age < 1 * HOUR) return { step: 0, estimated: true };
  if (age < 1 * DAY) return { step: 1, estimated: true };
  if (age < 2 * DAY) return { step: 2, estimated: true };
  if (age < 3 * DAY) return { step: 3, estimated: true };
  return { step: 4, estimated: true };
}

function productOf(i) {
  return (typeof M !== "undefined" && M[i.id]) ? M[i.id] : null;
}

function itemsHtml(o) {
  return o.items.map(i => {
    const p = productOf(i);
    const name = p ? p.n : (i.name || i.id);
    const price = p ? p.p : Number(i.p || 0);
    const variant = [i.pot, i.pk].filter(Boolean).join(" ");
    const icon = p ? `<span style="margin-right:6px">${p.em}</span>` : "";
    return `<div class="ord-item">
      <span>${icon}${name}${variant ? ` <small style="color:var(--muted)">(${variant})</small>` : ""} × ${i.q || 1}</span>
      <b>${fmt(price * (i.q || 1))}</b>
    </div>`;
  }).join("");
}

function when(o) {
  const d = new Date(o.at || Date.now());
  if (isNaN(d)) return "";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) +
    " · " + d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

function render() {
  const box = $("#ordersList");
  if (!orders.length) {
    box.innerHTML = `<div class="order-card" style="text-align:center;padding:56px 24px">
      <div style="font-size:54px;margin-bottom:14px">📦</div>
      <h3 style="font-size:22px;margin-bottom:8px">No orders yet</h3>
      <p style="color:var(--muted);margin-bottom:22px">Orders you place on this device show up here with their status.</p>
      <a class="btn btn-primary" href="index.html#shop">Browse medicines</a>
    </div>`;
    return;
  }

  box.innerHTML = orders.map(o => {
    const { step, estimated } = statusOf(o);
    const steps = STEPS.map((s, i) =>
      `<div class="tstep ${i < step ? "done" : ""} ${i === step ? "now" : ""}">${s}</div>`
    ).join("");
    const total = Number(o.total || o.items.reduce((a, i) => {
      const p = productOf(i);
      return a + (p ? p.p : 0) * (i.q || 1);
    }, 0));
    const address = [o.addr, o.city, o.pin].filter(Boolean).join(", ");
    return `<article class="order-card">
      <div class="order-top">
        <div><h3>Order ${o.id}</h3><div class="when">${when(o)}</div></div>
        <span class="order-status">${STEPS[step]}</span>
      </div>
      <div class="track-steps">${steps}</div>
      <div class="track-note">${estimated
        ? "Estimated from your order time — our team confirms each step on WhatsApp."
        : "Status updated by our team; you also get each step on WhatsApp."}</div>
      <div class="order-items">${itemsHtml(o)}</div>
      <div class="order-meta">
        <span>Total <b>${fmt(total)}</b></span>
        <span>Payment <b>${o.pay || "COD"}</b></span>
        ${o.delivery ? `<span>Delivery <b>${o.delivery}</b></span>` : ""}
        ${o.slot ? `<span>Slot <b>${o.slot}</b></span>` : ""}
        ${Number(o.sav) > 0 ? `<span>You saved <b style="color:var(--mint)">${fmt(o.sav)}</b></span>` : ""}
        ${address ? `<span>Delivering to <b>${address}</b></span>` : ""}
      </div>
      <div class="order-actions">
        <button class="btn btn-primary" data-reorder="${o.id}">↻ Order again</button>
        <button class="btn btn-ghost" data-refill="${o.id}">🔔 Refill reminder</button>
        <a class="btn btn-ghost" href="https://wa.me/${typeof SITE !== "undefined" ? SITE.wa : ""}?text=${encodeURIComponent("Hi! I have a question about order " + o.id)}" target="_blank" rel="noopener">💬 Ask about this order</a>
      </div>
    </article>`;
  }).join("");
}

$("#ordersList").addEventListener("click", e => {
  const r = e.target.closest("[data-refill]");
  if (r) {
    const o = orders.find(x => x.id === r.dataset.refill);
    const due = o && o.delivery ? o.delivery : "30 din baad";
    const msg = `🔔 *Refill reminder*\n\nOrder ${r.dataset.refill} ki medicines khatam ho rahi hain.\nDelivery ${due}. Please mera next refill ready karein.`;
    window.open(`https://wa.me/${typeof SITE !== "undefined" ? SITE.wa : ""}?text=${encodeURIComponent(msg)}`, "_blank");
    return;
  }
  const b = e.target.closest("[data-reorder]");
  if (!b) return;
  const o = orders.find(x => x.id === b.dataset.reorder);
  if (!o) return;
  const cart = o.items
    .filter(i => typeof M !== "undefined" && M[i.id])
    .map(i => ({ id: i.id, q: Math.max(1, i.q || 1), pot: i.pot || M[i.id].pot[0], pk: i.pk || M[i.id].pk[0] }));
  try { localStorage.setItem("sh_cart", JSON.stringify(cart)); } catch (err) {}
  location.href = "index.html#shop";
});

render();
