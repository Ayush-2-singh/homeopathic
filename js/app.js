/* ============================================================
   HELPERS
   ============================================================ */
const $ = s=>document.querySelector(s);
const fmt = n=>"₹"+n.toLocaleString("en-IN");
const FREE_MIN = 499;               // free-delivery threshold
let cart = [];
try {
  const raw = JSON.parse(localStorage.getItem("sh_cart")||"[]");
  if(Array.isArray(raw)) cart = raw
    .filter(i=>i && M[i.id] && i.q>0)
    .map(i=>({id:i.id, q:Math.max(1,i.q|0), pot:i.pot||M[i.id].pot[0], pk:i.pk||M[i.id].pk[0]}));
} catch(e){ cart = []; }

let wish = new Set();
try { const w = JSON.parse(localStorage.getItem("sh_wish")||"[]"); if(Array.isArray(w)) wish = new Set(w.filter(id=>M[id])); } catch(e){}
function saveWish(){ localStorage.setItem("sh_wish", JSON.stringify([...wish])); paintWishes(); }
function paintWishes(){
  document.querySelectorAll("[data-wish]").forEach(b=>{
    const on = wish.has(b.dataset.wish);
    b.classList.toggle("act", on);
    b.textContent = on ? "♥" : "♡";
  });
}

function waLink(msg){ return "https://wa.me/"+SITE.wa+"?text="+encodeURIComponent(msg); }

function toast(msg){
  $("#toastMsg").textContent = msg;
  $("#toast").classList.add("on");
  clearTimeout(toast._t);
  toast._t = setTimeout(()=>$("#toast").classList.remove("on"), 2600);
}

function stars(r){ return "★".repeat(Math.round(r)) + "☆".repeat(5-Math.round(r)); }

function prodCard(m, cls){
  const disc = Math.round((1-m.p/m.mrp)*100);
  return `<div class="prod tilt rv ${cls||""}" data-id="${m.id}" style="--mx:50%;--my:50%">
    <span class="badge off">${disc}% OFF</span>
    <button class="wish" onclick="event.stopPropagation();toggleWish('${m.id}')" data-wish="${m.id}">♡</button>
    <div class="pem">${m.em}</div>
    <div class="br">${m.b}</div>
    <h3>${m.n}</h3>
    <div class="comp">${m.c}</div>
    <div class="rate"><span class="stars">${stars(m.r)}</span>${m.r} · ${m.b}</div>
    <div class="prow">
      <div class="pr">${fmt(m.p)}<s>${fmt(m.mrp)}</s></div>
      <button class="add" onclick="event.stopPropagation();addToCart('${m.id}', this)" title="Add to cart">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14"/></svg>
      </button>
    </div>
  </div>`;
}

/* ============================================================
   BUILD UI
   ============================================================ */
// 3D hero carousel
(function(){
  const featured = [M["nux-vomica"],M["immunity-kit"],M["kali-phos"],M.passiflora,M["hair-kit"],M.echinacea,M.sulphur,M["pcod-tabs"]];
  $("#carousel").innerHTML = featured.map((m,i)=>`
    <div class="face" style="--a:${i*(360/featured.length)}deg" onclick="openModal('${m.id}')">
      <div class="em">${m.em}</div>
      <div class="nm">${m.n}</div>
      <div class="br">${m.b}</div>
      <div class="pr"><s>${fmt(m.mrp)}</s>${fmt(m.p)}</div>
    </div>`).join("");
})();

// marquee
(function(){
  const items = ["Flat 25% OFF on your first order — code FIRST25","Free delivery above ₹499 in Varanasi","3,000+ medicines from 5 trusted brands","Free first consultation with our homeopaths","Cash on Delivery available everywhere","Same-day delivery — order before 4 PM","Care kits for hair, immunity & female health"];
  const seq = items.map(i=>`<span>${i}<i class="dot">✦</i></span>`).join("");
  $("#marquee").innerHTML = seq+seq;
})();

// categories
$("#catGrid").innerHTML = CATS.map((c,i)=>`
  <div class="cat-card tilt rv d${i%4}" onclick="${c.f?`pickCat('${c.f}')`:"openRx()"}">
    <span class="cnt">${c.cnt}</span>
    <div class="ic" style="transform:translateZ(30px)">${c.em}</div>
    <h3 style="transform:translateZ(24px)">${c.n}</h3>
    <p style="transform:translateZ(20px)">${c.d}</p>
  </div>`).join("");

// brands
const BRAND_ICONS = {Schwabe:"",SBL:"", "Dr. Reckeweg":"", "B. Jain":""};
$("#brands").innerHTML = Object.keys(BRAND_ICONS).map((b,i)=>`
  <div class="brand-chip tilt rv d${i%3}"><span class="bic">${BRAND_ICONS[b]}</span> ${b}</div>`).join("");

// products + search / filters
const state = { q:"", cat:"all", brand:"all", price:"all", sort:"pop" };
const BRANDS = [...new Set(MEDS.map(m=>m.b))];

function matches(m){
  if(state.cat !== "all" && m.c !== state.cat) return false;
  if(state.brand !== "all" && m.b !== state.brand) return false;
  if(state.price === "under100" && m.p >= 100) return false;
  if(state.price === "100-200" && (m.p < 100 || m.p > 200)) return false;
  if(state.price === "over200" && m.p <= 200) return false;
  const q = state.q.trim().toLowerCase();
  if(!q) return true;
  return [m.n, m.b, m.c, ...m.ind, ...m.pot].join(" ").toLowerCase().includes(q);
}
function sortList(list){
  const arr = [...list];
  if(state.sort === "name") arr.sort((a,b)=>a.n.localeCompare(b.n));
  else if(state.sort === "price-asc") arr.sort((a,b)=>a.p-b.p);
  else if(state.sort === "price-desc") arr.sort((a,b)=>b.p-a.p);
  else if(state.sort === "disc") arr.sort((a,b)=>((1-b.p/b.mrp)-(1-a.p/a.mrp)));
  else arr.sort((a,b)=>b.r-a.r);
  return arr;
}
function renderProducts(){
  const list = sortList(MEDS.filter(matches));
  const grid = $("#prodGrid");
  grid.innerHTML = list.length
    ? list.map((m,i)=>prodCard(m,"d"+(i%4))).join("")
    : `<div class="no-res"><div class="big">🔍</div>No medicines match <b style="color:var(--gold)">“${state.q||state.cat}”</b>.<br><br><button class="btn btn-ghost" onclick="resetFilters()">Clear filters</button></div>`;
  grid.querySelectorAll(".rv").forEach(el=>el.classList.add("in"));
  paintWishes();
  $("#resMeta").innerHTML = list.length === MEDS.length
    ? `Showing <b>all ${MEDS.length}</b> medicines`
    : `Showing <b>${list.length}</b> of ${MEDS.length} medicines`;
}
function renderFilters(){
  const cats = [{n:"All",f:"all"}, ...CATS.filter(c=>c.f).map(c=>({n:c.n,f:c.f}))];
  $("#catFilter").innerHTML = cats.map(c=>`<button class="fchip ${state.cat===c.f?"on":""}" data-cat="${c.f}">${c.n}</button>`).join("");
  $("#brandFilter").innerHTML = [`<button class="fchip ${state.brand==="all"?"on":""}" data-brand="all">All brands</button>`, ...BRANDS.map(b=>`<button class="fchip ${state.brand===b?"on":""}" data-brand="${b}">${b}</button>`)].join("");
  const priceOpts = [{n:"All prices",f:"all"},{n:"Under ₹100",f:"under100"},{n:"₹100–₹200",f:"100-200"},{n:"Over ₹200",f:"over200"}];
  $("#priceFilter").innerHTML = priceOpts.map(p=>`<button class="fchip ${state.price===p.f?"on":""}" data-price="${p.f}">${p.n}</button>`).join("");
}
function setCat(f){ state.cat = f; renderFilters(); renderProducts(); }
function setBrand(b){ state.brand = b; renderFilters(); renderProducts(); }
function resetFilters(){ state.q=""; state.cat="all"; state.brand="all"; state.price="all"; state.sort="pop"; $("#q").value=""; $("#qClear").hidden=true; if($("#sortSel")) $("#sortSel").value="pop"; renderFilters(); renderProducts(); }
function pickCat(f){
  setCat(f);
  $("#prodGrid").scrollIntoView({behavior:"smooth", block:"start"});
}
$("#catFilter").addEventListener("click", e=>{ const b=e.target.closest("[data-cat]"); if(b) setCat(b.dataset.cat); });
$("#brandFilter").addEventListener("click", e=>{ const b=e.target.closest("[data-brand]"); if(b) setBrand(b.dataset.brand); });
$("#priceFilter").addEventListener("click", e=>{ const b=e.target.closest("[data-price]"); if(b){ state.price=b.dataset.price; renderFilters(); renderProducts(); } });
$("#sortSel").addEventListener("change", e=>{ state.sort=e.target.value; renderProducts(); });
$("#q").addEventListener("input", e=>{
  state.q = e.target.value;
  $("#qClear").hidden = !state.q;
  renderProducts();
});
$("#qClear").addEventListener("click", ()=>{
  state.q=""; $("#q").value=""; $("#qClear").hidden=true; renderProducts(); $("#q").focus();
});
$("#searchBtn").addEventListener("click", ()=>{
  $("#shop").scrollIntoView({behavior:"smooth"});
  setTimeout(()=>$("#q").focus({preventScroll:true}), 500);
});
renderFilters();
renderProducts();

// diseases
$("#disGrid").innerHTML = DISEASES.map((d,i)=>`
  <div class="flip rv d${i%4}">
    <div class="side front"><div class="em">${d.em}</div><h3>${d.n}</h3><p>Homeopathy for ${d.n.toLowerCase()} — remedies, tips & care</p></div>
    <div class="side back"><h4>Top remedies</h4><ul>${d.r.map(r=>`<li>${r.n} — ${fmt(r.p)}</li>`).join("")}</ul></div>
  </div>`).join("");

// symptom checker
let selSyms = {};
$("#symGroups").innerHTML = SYMS.map((g,gi)=>`
  <div class="sym-group"><h4>${g.g}</h4>
    <div class="chips">${g.chips.map((c,ci)=>`<button class="chip" data-g="${gi}" data-c="${ci}">${c.t}</button>`).join("")}</div>
  </div>`).join("");
$("#symGroups").addEventListener("click", e=>{
  const chip = e.target.closest(".chip"); if(!chip) return;
  chip.classList.toggle("sel");
  const g = SYMS[+chip.dataset.g];
  const c = g.chips[+chip.dataset.c];
  const key = g.g+"|"+c.t;
  if(chip.classList.contains("sel")) selSyms[key]=c.k; else delete selSyms[key];
  renderChecker();
});
function renderChecker(){
  const box = $("#checkerRes");
  if(!Object.keys(selSyms).length){
    box.innerHTML = `<div class="empty-hint rv in">👆 <b>Tap some symptoms</b> above — I'll match them to remedies instantly.</div>`;
    return;
  }
  const kws = Object.values(selSyms).flat();
  const scores = MEDS.map(m=>({m,s: m.sym.filter(s=>kws.includes(s)).length}))
    .filter(x=>x.s>0).sort((a,b)=>b.s-a.s).slice(0,6);
  box.innerHTML = scores.length ? scores.map((x,i)=>prodCard(x.m,"in d"+(i%3))).join("")
    : `<div class="empty-hint rv in">🤔 No exact match — <b>consult our doctor free</b> and we'll sort it out.</div>`;
}

// why us
$("#whyGrid").innerHTML = WHY.map((w,i)=>`
  <div class="why rv d${i%3}"><div class="wic">${w.em}</div><h3>${w.t}</h3><p>${w.d}</p></div>`).join("");

// doctors
$("#docGrid").innerHTML = [
  {ph:"<img src=\"images/doctor-female.jpg\" alt=\"Dr. Anjali Sharma\" class=\"med-img\">",n:"Dr. Anjali Sharma",deg:"B.H.M.S., M.D. (Homeopathy)",ex:"14+ years",f:"Skin, Hair & Female health",t:"Mon–Sat · 10 AM – 8 PM"},
  {ph:"<img src=\"images/doctor-male.jpg\" alt=\"Dr. Rakesh Verma\" class=\"med-img\">",n:"Dr. Rakesh Verma",deg:"B.H.M.S., CCH",ex:"9+ years",f:"Respiratory, Allergy & Child care",t:"Mon–Sat · 11 AM – 7 PM"}
].map((d,i)=>`
  <div class="doc rv d${i}">
    <div class="photo">${d.ph}</div>
    <div>
      <h3>${d.n}</h3>
      <div class="deg">${d.deg}</div>
      <div class="meta"><span>⏳ ${d.ex}</span><span>🎯 ${d.f}</span><span>🕙 ${d.t}</span></div>
      <div class="rate" style="margin:0"><span class="stars">★★★★★</span> 4.9 · 1,200+ patients</div>
    </div>
  </div>`).join("");

// slots
$("#cSlots").addEventListener("click",e=>{
  const s = e.target.closest(".slot"); if(!s) return;
  $("#cSlots").querySelectorAll(".slot").forEach(x=>x.classList.remove("sel"));
  s.classList.add("sel");
});

// flip cards tap-to-flip (touch devices)
$("#disGrid").addEventListener("click",e=>{
  const f=e.target.closest(".flip"); if(!f) return;
  f.classList.toggle("flipped");
  setTimeout(()=>f.classList.remove("flipped"),4000);
});

// consult form
$("#consultForm").addEventListener("submit",e=>{
  e.preventDefault();
  const name=$("#cName").value.trim(), ph=$("#cPhone").value.trim(), symp=$("#cSymp").value.trim();
  if(!name||!ph){ toast("⚠️ Please add your name & number"); return; }
  const slot = $("#cSlots .slot.sel").textContent;
  const msg = `🧑‍⚕️ *New Consultation Request*\n\n👤 Name: ${name}\n📞 Phone: ${ph}\n🕙 Slot: ${slot}\n\n📋 Symptoms:\n${symp||"(not specified)"}\n\nPlease call me back 🙏`;
  window.open(waLink(msg),"_blank");
  toast("📨 Sending to our doctor on WhatsApp…");
  e.target.reset();
});


// testimonials
$("#tWrap").innerHTML = REVIEWS.map((t,i)=>`
  <div class="t-slide ${i?"":"on"}">
    <div class="q">“${t.q}”</div>
    <div class="who"><div class="av">${t.em}</div><div><b>${t.n}</b><small>${t.c} · ${"★".repeat(t.r)}</small></div></div>
  </div>`).join("");
$("#tDots").innerHTML = REVIEWS.map((_,i)=>`<button class="${i?"":"on"}" data-i="${i}"></button>`).join("");
let tIdx=0;
function goSlide(i){
  tIdx=i;
  document.querySelectorAll(".t-slide").forEach((s,j)=>s.classList.toggle("on",j===i));
  document.querySelectorAll("#tDots button").forEach((b,j)=>b.classList.toggle("on",j===i));
}
setInterval(()=>goSlide((tIdx+1)%REVIEWS.length),5200);
$("#tDots").addEventListener("click",e=>{const b=e.target.closest("button"); if(b) goSlide(+b.dataset.i);});

/* ============================================================
   SHEET (shared modal for checkout, wishlist, uploads, policies)
   ============================================================ */
function openSheet(html, cls){
  const box = $("#modalBox");
  box.className = "modal-box" + (cls ? " " + cls : "");
  box.innerHTML = html;
  $("#pmodal").classList.add("on");
  document.body.style.overflow = "hidden";
}

/* ============================================================
   CART
   ============================================================ */
function saveCart(){ localStorage.setItem("sh_cart",JSON.stringify(cart)); renderCart(); }
function cartTotals(){
  let mrp=0, sp=0;
  cart.forEach(i=>{ const m=M[i.id]; if(!m) return; mrp+=m.mrp*i.q; sp+=m.p*i.q; });
  return { mrp, sp, sav:mrp-sp, count:cart.reduce((a,i)=>a+i.q,0) };
}
function renderCart(){
  const n = cart.reduce((a,i)=>a+i.q,0);
  $("#cartBadge").textContent = n;
  $("#cartBadge").classList.toggle("on",n>0);
  $("#cartCount").textContent = n? n+" items" : "0 items";
  const body = $("#cartBody"), foot = $("#cartFoot");
  if(!cart.length){
    body.innerHTML = `<div class="cart-empty"><div class="big">🛒</div>Your cart is empty.<br><br><a href="#shop" class="btn btn-ghost" onclick="toggleCart()">Browse medicines</a></div>`;
    foot.innerHTML=""; return;
  }
  body.innerHTML = cart.map((i,idx)=>{
    const m=M[i.id]; if(!m) return "";
    return `<div class="cart-item">
      <div class="em">${m.em}</div>
      <div class="info"><b>${m.n}</b><small>${m.b} · ${i.pot||""} ${i.pk||""}</small><span class="pr">${fmt(m.p*i.q)}</span></div>
      <div class="qty"><button onclick="cq(${idx},-1)">−</button><span>${i.q}</span><button onclick="cq(${idx},1)">+</button></div>
      <button class="rm" onclick="cq(${idx},-99)">✕</button>
    </div>`;
  }).join("");
  const {mrp, sp, sav} = cartTotals();
  const pay = payable();
  const pct = Math.min(100, Math.round(sp/FREE_MIN*100));
  foot.innerHTML = `
    <div class="free-bar">${sp>=FREE_MIN?"🎉 <b>Free delivery unlocked</b>":"Add <b>"+fmt(FREE_MIN-sp)+"</b> more for <b>FREE delivery</b>"}</div>
    <div class="free-track"><div class="free-fill" style="width:${pct}%"></div></div>
    <div class="pay-row"><span>Delivery${pay.city?" to "+pay.city:""}</span><b>${pay.fee?fmt(pay.fee):"FREE"}</b></div>
    <div class="pay-row small"><span>Arrives by</span>${pay.date?`<b>${pay.date}</b>`:`<button class="link-btn" onclick="openPin()">Check PIN</button>`}</div>
    <div class="pay-row"><span>Coupon</span>${coupon?`<b class="ok">${coupon} −${fmt(pay.cOff)}</b> <button class="link-btn" onclick="clearCoupon()">remove</button>`:`<button class="link-btn" onclick="openCoupon()">Apply code</button>`}</div>
    ${wallet>0?`<div class="pay-row"><span>Wallet ${fmt(wallet)}</span><label class="wcheck"><input type="checkbox" ${useWallet?"checked":""} onchange="toggleWallet(this.checked)"> use</label></div>`:""}
    <div class="cart-total"><span>Total</span><span>${fmt(pay.total)}<small>MRP ${fmt(mrp)} · You save ${fmt(sav+pay.cOff+pay.wUse)}</small></span></div>
    <div class="save-note">🔥 You're saving ${Math.round((sav+pay.cOff+pay.wUse)/(mrp||1)*100)}% on this order</div>
    <button class="btn btn-primary" style="width:100%;justify-content:center" onclick="openCheckout()">Proceed to Checkout →</button>
    <button class="btn btn-ghost" style="width:100%;justify-content:center;margin-top:10px" onclick="waOrder()">💬 Order on WhatsApp</button>`;
}
function cq(idx,d){
  const i = cart[idx]; if(!i) return;
  i.q += d;
  if(i.q <= 0) cart.splice(idx,1);
  saveCart();
}
function addToCart(id,btn,pot,pk){
  const m=M[id]; if(!m) return;
  const p = pot || m.pot[0], k = pk || m.pk[0];
  const ex = cart.find(x=>x.id===id && x.pot===p && x.pk===k);
  if(ex) ex.q++; else cart.push({id,q:1,pot:p,pk:k});
  saveCart();
  // fly animation
  if(btn){ const r=btn.getBoundingClientRect();
    const f=document.createElement("div"); f.className="cart-fly"; f.textContent=m.em;
    f.style.left=r.left+"px"; f.style.top=r.top+"px";
    document.body.appendChild(f);
    const cb=$("#cartBtn").getBoundingClientRect();
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      f.style.transform=`translate(${cb.left-r.left+8}px,${cb.top-r.top+8}px) scale(.3)`;
      f.style.opacity="0";
    }));
    setTimeout(()=>f.remove(),850);
  }
  toast("✅ "+m.n+" added to cart");
}
function toggleCart(){ $("#cart").classList.toggle("on"); $("#overlay").classList.toggle("on"); document.body.style.overflow=$("#cart").classList.contains("on")?"hidden":""; }
function waOrder(){
  if(!cart.length){toast("🛒 Cart is empty");return;}
  const msg="🛒 *New Order Request*\n\n"+cart.map(i=>`• ${M[i.id].n} (${i.pot||""} ${i.pk||""}) × ${i.q} = ${fmt(M[i.id].p*i.q)}`).join("\n")+"\n\n💰 Total: "+fmt(payable().total)+"\n\nPlease confirm availability 🙏";
  window.open(waLink(msg),"_blank");
}
$("#cartBtn").addEventListener("click",toggleCart);
$("#overlay").addEventListener("click",toggleCart);

/* ============================================================
   CHECKOUT
   ============================================================ */
function openCheckout(){
  if(!cart.length){ toast("🛒 Your cart is empty"); return; }
  const t = cartTotals(), pay = payable();
  openSheet(`
    <button class="modal-x" onclick="closeModal()">✕</button>
    <h2 class="sheet-h">Checkout</h2>
    <p class="sheet-sub">Cash on Delivery or UPI · ${pay.date?`delivery by <b style="color:var(--mint)">${pay.date}</b>`:`free delivery above ${fmt(FREE_MIN)}`}</p>
    <form id="coForm" novalidate>
      ${addrs.length?`<div class="f-field"><label>Saved addresses</label><div class="addr-chips">${addrs.map((a,i)=>`<button type="button" class="addr-chip" onclick="pickAddr(${i})">${a.name} · ${a.pin}</button>`).join("")}</div></div>`:""}
      <div class="form-2">
        <div class="f-field"><label>Full name</label><input id="coName" placeholder="Ramesh Kumar" autocomplete="name"></div>
        <div class="f-field"><label>WhatsApp number</label><input id="coPhone" inputmode="tel" placeholder="+91 98XXXXXXXX" autocomplete="tel"></div>
      </div>
      <div class="f-field"><label>Delivery address</label><textarea id="coAddr" placeholder="House / street / landmark"></textarea></div>
      <div class="form-2">
        <div class="f-field"><label>City</label><input id="coCity" value="${pay.city||"Varanasi"}"></div>
        <div class="f-field"><label>PIN code</label><input id="coPin" inputmode="numeric" maxlength="6" value="${PIN}" placeholder="221001"></div>
      </div>
      <div class="pin-res" id="coPinRes">${pay.date?`🚚 Delivering to <b>${pay.city}</b> by <b>${pay.date}</b>`:"Set a PIN code to see the delivery date"}</div>
      <div class="f-field" style="margin-top:12px"><label>Coupon</label>
        <div class="pay-row" style="padding:0"><span>${coupon?`<b class="ok">${coupon}</b> applied · you save ${fmt(pay.cOff)}`:"No coupon applied"}</span><button type="button" class="link-btn" onclick="openCoupon()">${coupon?"change":"apply code"}</button></div>
      </div>
      ${wallet>0?`<div class="f-field"><label>Wallet balance</label><label class="wcheck"><input type="checkbox" id="coWallet" ${useWallet?"checked":""}> Use ${fmt(wallet)} (max 20% of order)</label></div>`:""}
      <div class="f-field"><label>Payment</label>
        <div class="pay-opt" id="coPay">
          <button type="button" class="opt sel" data-pay="COD">💵 Cash on Delivery</button>
          <button type="button" class="opt" data-pay="UPI">📲 UPI on delivery</button>
        </div>
      </div>
      <div class="f-field"><label>Delivery slot</label>
        <div class="pay-opt" id="coSlot">
          ${SLOTS.map((s,i)=>`<button type="button" class="opt ${i===0?"sel":""}" data-slot="${s}">${s}</button>`).join("")}
        </div>
      </div>
      <div style="margin:18px 0 6px">
        ${cart.map(i=>`<div class="ord-item"><span>${M[i.id].n} <small style="color:var(--muted)">(${i.pot} ${i.pk}) × ${i.q}</small></span><b>${fmt(M[i.id].p*i.q)}</b></div>`).join("")}
        <div class="pay-row"><span>Delivery${pay.city?" to "+pay.city:""}</span><b>${pay.fee?fmt(pay.fee):"FREE"}</b></div>
        ${pay.cOff?`<div class="pay-row"><span>Coupon ${coupon}</span><b class="ok">−${fmt(pay.cOff)}</b></div>`:""}
        ${pay.wUse?`<div class="pay-row"><span>Wallet</span><b class="ok">−${fmt(pay.wUse)}</b></div>`:""}
        <div class="ord-total"><span>Total</span><span>${fmt(pay.total)}</span></div>
        ${t.sav+pay.cOff+pay.wUse>0?`<div class="save-note">🎉 You save ${fmt(t.sav+pay.cOff+pay.wUse)} vs MRP</div>`:""}
        ${t.sp<FREE_MIN?`<div class="free-bar" style="margin-top:8px">Add <b>${fmt(FREE_MIN-t.sp)}</b> more for free delivery</div>`:""}
      </div>
      <button type="submit" class="btn btn-primary" style="width:100%;justify-content:center"><span class="shine"></span>Place Order on WhatsApp</button>
      <p style="font-size:12px;color:var(--muted);text-align:center;margin-top:12px">We confirm every order on WhatsApp before dispatch.</p>
    </form>`, "single");
  $("#coPay").addEventListener("click", e=>{
    const b = e.target.closest("[data-pay]"); if(!b) return;
    $("#coPay").querySelectorAll(".opt").forEach(x=>x.classList.remove("sel"));
    b.classList.add("sel");
  });
  $("#coForm").addEventListener("submit", e=>{ e.preventDefault(); placeOrder(); });
  $("#coPin").addEventListener("input", e=>{
    const v = e.target.value.replace(/[^0-9]/g,"");
    const est = deliveryEstimate(v);
    const box = $("#coPinRes");
    if(box) box.innerHTML = est ? `🚚 Delivering to <b>${est.city}</b> by <b>${est.date}</b>` : "Type all 6 digits to see the delivery date";
  });
  const cw = $("#coWallet");
  if(cw) cw.addEventListener("change", e=>{ useWallet = e.target.checked; openCheckout(); });
  $("#coSlot").addEventListener("click", e=>{
    const b = e.target.closest("[data-slot]"); if(!b) return;
    $("#coSlot").querySelectorAll(".opt").forEach(x=>x.classList.remove("sel"));
    b.classList.add("sel");
  });
}
function placeOrder(){
  const name = $("#coName").value.trim();
  const phone = $("#coPhone").value.trim().replace(/[^\d+]/g,"");
  const addr = $("#coAddr").value.trim();
  const city = $("#coCity").value.trim();
  const pin = $("#coPin").value.trim();
  const pay = $("#coPay .opt.sel").dataset.pay;
  const slotEl = $("#coSlot .opt.sel");
  const slot = slotEl ? slotEl.dataset.slot : "Any time";
  if(name.length < 2){ toast("⚠️ Please enter your name"); return; }
  if(phone.replace(/\D/g,"").length < 10){ toast("⚠️ Enter a valid 10-digit number"); return; }
  if(addr.length < 6){ toast("⚠️ Please enter your full address"); return; }
  if(!pinZone(pin)){ toast("⚠️ Enter a valid 6-digit PIN code"); return; }
  const t = cartTotals(), p = payable();
  const est = deliveryEstimate(pin);
  const id = "SH-" + Date.now().toString(36).toUpperCase().slice(-6);
  const cashback = Math.round(p.total * 0.02);
  const order = { id, name, phone, addr, city: city || (est ? est.city : ""), pin, pay, slot, items: cart.map(i=>({...i})), subtotal: t.sp, fee: p.fee, coupon: coupon || "", off: p.cOff, wallet: p.wUse, total: p.total, cashback, delivery: est ? est.date : "", sav: t.sav + p.cOff + p.wUse, at: new Date().toISOString() };
  try {
    const all = JSON.parse(localStorage.getItem("sh_orders")||"[]");
    all.unshift(order);
    localStorage.setItem("sh_orders", JSON.stringify(all.slice(0,20)));
  } catch(e){}
  const msg = `🧾 *New Order ${id}*\n\n` +
    order.items.map(i=>`• ${M[i.id].n} (${i.pot} ${i.pk}) × ${i.q} = ${fmt(M[i.id].p*i.q)}`).join("\n") +
    `\n\nSubtotal: ${fmt(t.sp)}` +
    `\nDelivery: ${p.fee ? fmt(p.fee) : "FREE"}` +
    (p.cOff ? `\nCoupon ${coupon}: -${fmt(p.cOff)}` : "") +
    (p.wUse ? `\nWallet: -${fmt(p.wUse)}` : "") +
    `\n💰 Total: ${fmt(p.total)}\n💳 Payment: ${pay}` +
    (est ? `\n🚚 Delivery by: ${est.date}` : "") +
    `\n🕙 Slot: ${slot}` +
    `\n\n👤 ${name}\n📞 ${phone}\n📍 ${addr}, ${city || order.city} – ${pin}\n\nPlease confirm my order 🙏`;
  saveAddr({name, phone, addr, city: city || order.city, pin});
  creditWallet(cashback);
  cart = []; coupon = null; useWallet = false;
  try { localStorage.removeItem("sh_coupon"); } catch(e){}
  saveCart();
  window.open(waLink(msg),"_blank");
  openSheet(`
    <button class="modal-x" onclick="closeModal()">✕</button>
    <div style="text-align:center;padding:10px 0">
      <div class="success-ic">✓</div>
      <h2 class="sheet-h">Order ${id} placed</h2>
      <p class="sheet-sub" style="margin-bottom:4px">Our team will confirm on WhatsApp within the hour.</p>
      <div style="background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px;text-align:left;margin:18px 0">
        ${order.items.map(i=>`<div class="ord-item"><span>${M[i.id].n} × ${i.q}</span><b>${fmt(M[i.id].p*i.q)}</b></div>`).join("")}
        <div class="ord-total"><span>Total (${pay})</span><span>${fmt(order.total)}</span></div>
      </div>
      <p style="font-size:13px;color:var(--muted);margin-bottom:16px">Delivering to ${order.addr}, ${order.city} – ${order.pin}${order.delivery?` · by <b style="color:var(--mint)">${order.delivery}</b>`:""}</p>
      ${order.cashback?`<p style="font-size:13px;color:var(--mint);margin-bottom:16px">🎁 ${fmt(order.cashback)} cashback added to your wallet</p>`:""}
      <a class="btn btn-primary" style="width:100%;justify-content:center" href="orders.html"><span class="shine"></span>📦 Track this order</a>
      <button class="btn btn-ghost" style="width:100%;justify-content:center;margin-top:10px" onclick="closeModal()">Continue shopping</button>
    </div>`, "single");
  toast("✅ Order "+id+" sent on WhatsApp");
}

/* ============================================================
   WISHLIST
   ============================================================ */
function toggleWish(id){
  if(wish.has(id)) wish.delete(id); else wish.add(id);
  saveWish();
  toast(wish.has(id) ? "❤️ Saved to wishlist" : "Removed from wishlist");
  if($("#pmodal").classList.contains("on") && $("#modalBox").querySelector("#wishGrid")) openWishlist();
}
function openWishlist(){
  const ids = [...wish].filter(id=>M[id]);
  const body = ids.length ? `
    <button class="modal-x" onclick="closeModal()">✕</button>
    <h2 class="sheet-h">❤️ Wishlist</h2>
    <p class="sheet-sub">${ids.length} saved ${ids.length===1?"remedy":"remedies"} · kept on this device</p>
    <div class="prod-grid" id="wishGrid" style="grid-template-columns:repeat(2,1fr)">${ids.map((id,i)=>prodCard(M[id],"in d"+(i%2))).join("")}</div>` : `
    <button class="modal-x" onclick="closeModal()">✕</button>
    <div style="text-align:center;padding:26px 0">
      <div style="font-size:52px;margin-bottom:12px">🤍</div>
      <h2 class="sheet-h">Your wishlist is empty</h2>
      <p class="sheet-sub">Tap the heart on any medicine to keep it here.</p>
      <button class="btn btn-primary" onclick="closeModal();document.querySelector('#shop').scrollIntoView({behavior:'smooth'})">Browse medicines</button>
    </div>`;
  openSheet(body, "single wide");
  paintWishes();
}

/* ============================================================
   PRESCRIPTION UPLOAD
   ============================================================ */
let rxFiles = [];
function openRx(){
  rxFiles = [];
  openSheet(`
    <button class="modal-x" onclick="closeModal()">✕</button>
    <h2 class="sheet-h">📄 Prescription upload</h2>
    <p class="sheet-sub">Have a doctor's prescription? Our pharmacist verifies it and packs your medicines.</p>
    <label class="rx-drop" for="rxFile">
      <div style="font-size:38px;margin-bottom:8px">📎</div>
      <b>Tap to choose photos or a PDF</b>
      <div style="font-size:12.5px;color:var(--muted);margin-top:4px">JPG, PNG or PDF · up to 5 files</div>
      <input id="rxFile" type="file" accept="image/*,application/pdf" multiple hidden>
    </label>
    <div class="rx-list" id="rxList"></div>
    <div class="f-field" style="margin-top:16px"><label>Anything we should know?</label><textarea id="rxNote" placeholder="e.g. please send 30C potency, monthly refill"></textarea></div>
    <button class="btn btn-primary" style="width:100%;justify-content:center" onclick="sendRx()">💬 Send prescription on WhatsApp</button>
    <p style="font-size:12px;color:var(--muted);text-align:center;margin-top:12px">WhatsApp opens with your details — attach the photo there.</p>`, "single");
  $("#rxFile").addEventListener("change", e=>{
    rxFiles = [...e.target.files].slice(0,5);
    $("#rxList").innerHTML = rxFiles.map(f=>`<span>📄 ${f.name}</span>`).join("");
  });
}
function sendRx(){
  const note = $("#rxNote").value.trim();
  const msg = `📄 *Prescription Upload*\n\nFiles: ${rxFiles.length ? rxFiles.map(f=>f.name).join(", ") : "(attaching in chat)"}\n${note ? "Notes: " + note + "\n" : ""}\nPlease confirm my medicines and price 🙏`;
  window.open(waLink(msg),"_blank");
  toast("📨 Opening WhatsApp — attach your prescription there");
}

/* ============================================================
   PLAN ENQUIRY + POLICIES
   ============================================================ */
function choosePlan(name){
  window.open(waLink(`💎 Hi! I'm interested in the *${name}* store plan. Please share the details.`),"_blank");
}
const POLICY = {
  about:{ t:"About Sanjeevani Homeo", h:`
    <p>Sanjeevani Homeo is a family-run homeopathic pharmacy in Varanasi, serving patients across Uttar Pradesh since 2016. We stock over 3,000 remedies from Schwabe, SBL, Dr. Reckeweg and B. Jain.</p>
    <h3>What we do</h3>
    <ul><li>Genuine, batch-verified homeopathic medicines</li><li>Free first consultation with registered homeopaths</li><li>Same-day delivery in Varanasi, courier across India</li><li>Prescription verification before every dispatch</li></ul>
    <h3>Our team</h3>
    <p>Dr. Anjali Sharma (B.H.M.S., M.D. Homeopathy) and Dr. Rakesh Verma (B.H.M.S., CCH) see patients six days a week, in clinic and on WhatsApp.</p>` },
  shipping:{ t:"Shipping & Delivery", h:`
    <p><b>Varanasi:</b> same-day delivery for orders placed before 4 PM, free above ₹499 (₹40 below).</p>
    <p><b>Rest of India:</b> 2–5 working days by courier, ₹60 flat, free above ₹999.</p>
    <h3>What happens after you order</h3>
    <ul><li>We confirm stock and price on WhatsApp.</li><li>Prescription medicines are checked by our pharmacist.</li><li>You get a tracking link when the parcel leaves the store.</li></ul>
    <p>Cash on Delivery is available everywhere we ship; UPI on delivery is available in Varanasi.</p>` },
  refund:{ t:"Returns & Refund Policy", h:`
    <p>Medicines are perishable and regulated, so returns are limited to damaged, leaked or wrongly sent items.</p>
    <h3>Eligible for replacement or refund</h3>
    <ul><li>Seal broken or bottle leaked on arrival</li><li>Wrong medicine, potency or pack size sent</li><li>Expired stock received</li></ul>
    <p>Report within 48 hours on WhatsApp with a photo of the item and the invoice. We arrange a pickup or refund the full amount within 5 working days.</p>
    <p><b>Not eligible:</b> opened or used medicines, items stored incorrectly, and prescription medicines once dispensed.</p>` },
  privacy:{ t:"Privacy Policy", h:`
    <p>We collect only what an order or consultation needs: your name, phone number, delivery address and the symptoms you choose to share.</p>
    <ul><li>Your details are used to fulfil orders and answer consultations.</li><li>Prescriptions and health notes are seen only by our pharmacists and doctors.</li><li>We never sell or rent your data.</li><li>Order details are kept in your browser on this device; clearing site data removes them.</li></ul>
    <p>Write to care@sanjeevanihomeo.in to see, correct or delete your data.</p>` },
  contact:{ t:"Contact Us", h:`
    <p><b>Store:</b> Shop 12, Golghar Main Road, Varanasi, Uttar Pradesh 221001</p>
    <p><b>WhatsApp &amp; phone:</b> +91 83814 65090</p>
    <p><b>Email:</b> care@sanjeevanihomeo.in</p>
    <p><b>Timings:</b> Monday–Saturday, 10 AM – 8 PM. Sunday: WhatsApp orders only.</p>
    <p>For an urgent medical problem call your doctor or emergency services — do not wait for a WhatsApp reply.</p>` }
};
function openPolicy(key){
  const p = POLICY[key]; if(!p) return;
  openSheet(`<button class="modal-x" onclick="closeModal()">✕</button><div class="policy"><h2 class="sheet-h">${p.t}</h2>${p.h}</div>`, "single");
}

/* ============================================================
   PRODUCT MODAL
   ============================================================ */
let mPot="", mPk="";
function openModal(id){
  const m=M[id]; if(!m) return;
  mPot=m.pot[1]||m.pot[0]; mPk=m.pk[0];
  const disc=Math.round((1-m.p/m.mrp)*100);
  const est = deliveryEstimate(PIN);
  const sims = MEDS.filter(x=>x.id!==m.id && x.sym.some(s=>m.sym.includes(s))).sort((a,b)=>a.p-b.p).slice(0,2);
  markViewed(m.id);
  $("#modalBox").innerHTML = `
    <button class="modal-x" onclick="closeModal()">✕</button>
    <div class="modal-img"><div class="halo"></div>${m.em}</div>
    <div class="modal-info">
      <span class="br">${m.b} · ${m.c}</span>
      <h2>${m.n}</h2>
      <div class="rate"><span class="stars">${stars(m.r)}</span>${m.r} · ${Math.round(m.r*137)} ratings</div>
      <div class="modal-price"><span class="now">${fmt(m.p)}</span><s>${fmt(m.mrp)}</s><span class="save">Save ${disc}%</span></div>
      <p class="ind">${m.ind.join(" · ")}</p>
      <ul class="ind-list">${m.ind.map(i=>`<li>${i}</li>`).join("")}</ul>
      <div class="sel-row"><label>POTENCY</label>
        ${m.pot.map(p=>`<button class="opt ${p===mPot?"sel":""}" onclick="setPot('${p}')">${p}</button>`).join("")}
      </div>
      <div class="sel-row"><label>PACK SIZE</label>
        ${m.pk.map(p=>`<button class="opt ${p===mPk?"sel":""}" onclick="setPk('${p}')">${p}</button>`).join("")}
      </div>
      <div class="sim" style="margin-top:16px;padding-top:14px">
        <div class="sim-t">Reviews${revCount(m.id)?` · ${revCount(m.id)}`:''}</div>
        ${reviewsHtml(m.id)}
        <div class="rev-form">
          <div class="form-2">
            <input id="rvName" placeholder="Your name" maxlength="30">
            <select id="rvStars">
              <option value="5">★★★★★</option><option value="4">★★★★☆</option>
              <option value="3">★★★☆☆</option><option value="2">★★☆☆☆</option><option value="1">★☆☆☆☆</option>
            </select>
          </div>
          <textarea id="rvText" placeholder="Kaise kaam kiya? (optional)" maxlength="240"></textarea>
          <button class="btn btn-ghost" onclick="saveReview('${m.id}')">Post review</button>
        </div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-primary" onclick="addToCart('${m.id}',null,mPot,mPk);closeModal()"><span class="shine"></span>Add to Cart</button>
        <button class="btn btn-gold" onclick="open('${waLink("Hi! I want to order *"+m.n+"* ("+mPot+" "+mPk+")")}','_blank')">💬 WhatsApp</button>
      </div>
      <div class="mdeliv">${est?`🚚 Delivery by <b style="color:var(--mint)">${est.date}</b> to ${est.city}`:`<button class="link-btn" onclick="openPin()">Check delivery date</button>`} · 💵 COD</div>
      ${sims.length?`<div class="sim"><div class="sim-t">You may also need</div><div class="sim-row">${sims.map(x=>`<div class="sim-card" onclick="event.stopPropagation();openModal('${x.id}')"><span class="em">${x.em}</span><span><span class="nm">${x.n}</span><br><span class="pr">${fmt(x.p)}</span></span></div>`).join("")}</div></div>`:""}
      <p style="font-size:12.5px;color:var(--muted);margin-top:16px">🚚 Free delivery above ₹499 · 💵 COD available · 🔒 100% genuine</p>
    </div>`;
  $("#modalBox").className = "modal-box";
  $("#pmodal").classList.add("on");
  document.body.style.overflow="hidden";
}
function setPot(p){ mPot=p; document.querySelectorAll("#modalBox .opt").forEach(o=>o.classList.toggle("sel",o.textContent===p)); }
function setPk(p){ mPk=p; document.querySelectorAll("#modalBox .opt").forEach(o=>o.classList.toggle("sel",o.textContent===p)); }
function closeModal(){ $("#pmodal").classList.remove("on"); document.body.style.overflow=""; }
$("#pmodal").addEventListener("click",e=>{ if(e.target.id==="pmodal") closeModal(); });
document.addEventListener("keydown",e=>{ if(e.key==="Escape"){closeModal();toggleCartOff();} });
function toggleCartOff(){ $("#cart").classList.remove("on"); $("#overlay").classList.remove("on"); document.body.style.overflow=""; }

// open modal on card click
document.addEventListener("click",e=>{
  const card=e.target.closest(".prod"); if(card) openModal(card.dataset.id);
});

/* ============================================================
   TILT + GLOW + REVEAL + COUNTERS
   ============================================================ */
document.querySelectorAll(".tilt").forEach(el=>{
  el.addEventListener("mousemove",e=>{
    const r=el.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
    el.style.transform=`perspective(900px) rotateY(${(x-.5)*10}deg) rotateX(${(.5-y)*10}deg) translateY(-6px)`;
    el.style.setProperty("--mx",(x*100)+"%");
    el.style.setProperty("--my",(y*100)+"%");
  });
  el.addEventListener("mouseleave",()=>{ el.style.transform=""; });
});

const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target);} }),{threshold:.12});
document.querySelectorAll(".rv").forEach(el=>io.observe(el));

// counters
const cio=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting) return; cio.unobserve(e.target);
  const el=e.target, to=+el.dataset.to, suf=el.dataset.suffix||"", t0=performance.now(), dur=1600;
  (function tick(t){
    const k=Math.min(1,(t-t0)/dur), v=Math.floor(to*(1-Math.pow(1-k,3)));
    el.textContent=v.toLocaleString("en-IN")+suf;
    if(k<1) requestAnimationFrame(tick);
  })(t0);
}),{threshold:.6});
document.querySelectorAll(".count").forEach(el=>cio.observe(el));

/* scroll effects */
const nav=$("#nav");
addEventListener("scroll",()=>{
  const y=scrollY, h=document.documentElement.scrollHeight-innerHeight;
  $("#progress").style.width=(y/h*100)+"%";
  nav.classList.toggle("scrolled",y>30);
}, {passive:true});

// hero parallax
addEventListener("scroll",()=>{
  const y=scrollY;
  if(y<innerHeight){
    $(".hero-copy").style.transform=`translateY(${y*.18}px)`;
    $(".hero-3d").style.transform=`translateY(${y*-.12}px) scale(${1-y*.0006})`;
  }
},{passive:true});

/* cursor glow */
const cur=$("#cursor");
addEventListener("mousemove",e=>{ cur.style.left=e.clientX+"px"; cur.style.top=e.clientY+"px"; });

/* nav / menu */
$("#ham").addEventListener("click",()=>{ $("#ham").classList.toggle("open"); $("#mMenu").classList.toggle("open"); });
$("#mMenu").addEventListener("click",()=>{ $("#ham").classList.remove("open"); $("#mMenu").classList.remove("open"); });
$("#waCta").href = waLink("Hi Sanjeevani Homeo! I want to know more 💚");

/* particles — floating leaves in hero */
(function(){
  const c=document.createElement("canvas"); c.style.cssText="position:absolute;inset:0;pointer-events:none;z-index:1;width:100%;height:100%";
  $(".hero-3d").appendChild(c);
  const ctx=c.getContext("2d"); let W,H,ps=[];
  const em=["✦","·","·","·","✦"];
  function size(){ W=c.width=c.offsetWidth; H=c.height=c.offsetHeight;
    ps=Array.from({length:18},()=>({x:Math.random()*W,y:Math.random()*H,r:10+Math.random()*16,s:.3+Math.random()*.8,sw:Math.random()<.5?-1:1,a:Math.random()*6.28,o:em[Math.random()*em.length|0]})); }
  size(); addEventListener("resize",size);
  (function draw(){
    ctx.clearRect(0,0,W,H);
    ps.forEach(p=>{
      p.y-=p.s*.35; p.x+=Math.sin(p.a+=.02)*.6; p.a+=.01;
      if(p.y<-30){p.y=H+20;p.x=Math.random()*W;}
      ctx.save(); ctx.globalAlpha=.5+Math.sin(p.a)*.2; ctx.font=p.r+"px serif"; ctx.translate(p.x,p.y); ctx.rotate(Math.sin(p.a)*.5); ctx.fillText(p.o,0,0); ctx.restore();
    });
    requestAnimationFrame(draw);
  })();
})();

/* preloader + init */
addEventListener("load",()=>setTimeout(()=>$("#preloader").classList.add("done"),200));

/* ============================================================
   DELIVERY PIN + DATE PROMISE
   ============================================================ */
const PIN_CITIES = {
  "110":"Delhi","122":"Gurugram","201":"Noida","160":"Chandigarh","141":"Ludhiana","144":"Jalandhar","180":"Jammu","190":"Srinagar","248":"Dehradun",
  "221":"Varanasi","226":"Lucknow","211":"Prayagraj","208":"Kanpur","282":"Agra","273":"Gorakhpur",
  "302":"Jaipur","313":"Udaipur","342":"Jodhpur","380":"Ahmedabad","390":"Vadodara","395":"Surat",
  "400":"Mumbai","411":"Pune","440":"Nagpur","452":"Indore","462":"Bhopal",
  "500":"Hyderabad","520":"Vijayawada","530":"Visakhapatnam","560":"Bengaluru","570":"Mysuru",
  "600":"Chennai","620":"Tiruchirappalli","641":"Coimbatore","682":"Kochi","695":"Thiruvananthapuram",
  "700":"Kolkata","751":"Bhubaneswar","781":"Guwahati","800":"Patna","834":"Ranchi"
};
const PIN_METRO = ["110","122","201","400","411","500","560","600","700","302","380","160"];
let PIN = "";
try { PIN = localStorage.getItem("sh_pin") || ""; } catch(e){ PIN = ""; }

function pinZone(raw){
  const p = String(raw||"").replace(/[^0-9]/g,"").slice(0,6);
  if(p.length !== 6) return null;
  const city = PIN_CITIES[p.slice(0,3)] || "";
  const local = p.indexOf("221") === 0;
  const metro = PIN_METRO.indexOf(p.slice(0,3)) > -1;
  return { pin:p, city: city || ("PIN " + p), local, metro, days: local ? 0 : (metro ? 1 : 3) };
}
function dayLabel(d){
  return d.toLocaleDateString("en-IN",{weekday:"short", day:"numeric", month:"short"});
}
function deliveryEstimate(raw){
  const z = pinZone(raw);
  if(!z) return null;
  const now = new Date();
  const d = new Date(now.getTime());
  if(z.local){
    if(now.getHours() >= 16) d.setDate(d.getDate()+1);
  } else {
    d.setDate(d.getDate() + z.days);
  }
  if(d.getDay() === 0) d.setDate(d.getDate()+1);
  return { pin:z.pin, city:z.city, local:z.local, date:dayLabel(d) };
}
function paintPin(){
  const el = document.getElementById("pinLabel");
  if(!el) return;
  const e = deliveryEstimate(PIN);
  el.innerHTML = e ? "<b>" + e.city + "</b> <span class=\"p\">" + e.pin + "</span>" : "Set delivery PIN";
}
function openPin(){
  const e = deliveryEstimate(PIN);
  openSheet(`
    <button class="modal-x" onclick="closeModal()">✕</button>
    <h2 class="sheet-h">📍 Delivery check</h2>
    <p class="sheet-sub">Enter your PIN code — we deliver to 19,000+ PIN codes across India.</p>
    <div class="f-field"><label>PIN code</label><input id="pinInput" inputmode="numeric" maxlength="6" value="${e?e.pin:""}" placeholder="221001"></div>
    <div class="pin-res" id="pinRes"></div>
    <button class="btn btn-primary" style="width:100%;justify-content:center;margin-top:14px" onclick="applyPin()">Save PIN</button>`, "single");
  const inp = document.getElementById("pinInput");
  inp.addEventListener("input", previewPin);
  inp.addEventListener("keydown", ev=>{ if(ev.key === "Enter"){ ev.preventDefault(); applyPin(); } });
  previewPin();
  inp.focus();
}
function previewPin(){
  const inp = document.getElementById("pinInput");
  const box = document.getElementById("pinRes");
  if(!inp || !box) return;
  const e = deliveryEstimate(inp.value);
  box.innerHTML = e
    ? "✅ Delivering to <b>" + e.city + "</b> · by <b>" + e.date + "</b>" + (e.local ? " (same-day before 4 PM)" : " by courier")
    : "Type all 6 digits to check your delivery date.";
}
function applyPin(){
  const e = deliveryEstimate(document.getElementById("pinInput").value);
  if(!e){ toast("⚠️ Enter a valid 6-digit PIN code"); return; }
  PIN = e.pin;
  try { localStorage.setItem("sh_pin", PIN); } catch(err){}
  paintPin(); closeModal(); renderCart();
  toast("📍 Delivering to " + e.city + " · by " + e.date);
}

/* ============================================================
   COUPONS + WALLET
   ============================================================ */
let coupon = null;
try {
  const c = JSON.parse(localStorage.getItem("sh_coupon") || "null");
  if(typeof c === "string" && COUPONS[c]) coupon = c;
} catch(e){ coupon = null; }
let wallet = 0;
try { wallet = Math.max(0, Math.round(Number(localStorage.getItem("sh_wallet")) || 0)); } catch(e){ wallet = 0; }
let useWallet = false;

function couponOff(sp){
  if(!coupon || !COUPONS[coupon]) return 0;
  const c = COUPONS[coupon];
  if(sp < c.min) return 0;
  const off = c.type === "pct" ? Math.min(c.max || 1e9, Math.round(sp * c.val / 100)) : c.val;
  return Math.min(off, sp);
}
function payable(){
  const sp = cartTotals().sp;
  const e = deliveryEstimate(PIN);
  const fee = sp >= FREE_MIN ? 0 : (e && e.local ? 40 : 60);
  const cOff = couponOff(sp);
  const sub = Math.max(0, sp + fee - cOff);
  const wUse = useWallet ? Math.min(wallet, Math.round(sub * 0.2)) : 0;
  return { sp, fee, cOff, wUse, total: Math.max(0, sub - wUse), city: e ? e.city : "", date: e ? e.date : "" };
}
function applyCoupon(code){
  const key = String(code||"").trim().toUpperCase();
  const c = COUPONS[key];
  if(!c){ toast("⚠️ That code doesn't exist"); return false; }
  if(cartTotals().sp < c.min){ toast("⚠️ " + c.code + " needs a minimum order of " + fmt(c.min)); return false; }
  coupon = key;
  try { localStorage.setItem("sh_coupon", JSON.stringify(key)); } catch(e){}
  closeModal(); renderCart();
  if(!$("#cart").classList.contains("on")) toggleCart();
  toast("🎟️ " + key + " applied · " + c.label);
  return true;
}
function clearCoupon(){
  coupon = null;
  try { localStorage.removeItem("sh_coupon"); } catch(e){}
  renderCart(); toast("Coupon removed");
}
function toggleWallet(on){ useWallet = !!on; renderCart(); }
function creditWallet(n){
  const v = Math.round(n);
  if(v <= 0) return;
  wallet += v;
  try { localStorage.setItem("sh_wallet", String(wallet)); } catch(e){}
}
function openCoupon(){
  openSheet(`
    <button class="modal-x" onclick="closeModal()">✕</button>
    <h2 class="sheet-h">🎟️ Apply coupon</h2>
    <p class="sheet-sub">One code per order. Wallet cashback stacks on top.</p>
    <div class="coupon-box">
      <input id="cpInput" placeholder="FIRST25" autocomplete="off" maxlength="12">
      <button class="btn btn-primary" style="padding:11px 18px" onclick="applyCoupon(document.getElementById('cpInput').value)">Apply</button>
    </div>
    <div class="sq-chips" style="padding:14px 0 0">
      ${Object.keys(COUPONS).map(k=>`<button onclick="document.getElementById('cpInput').value='${k}';document.getElementById('cpInput').focus()">${k} · ${COUPONS[k].label}</button>`).join("")}
    </div>
    <p style="font-size:12px;color:var(--muted);margin-top:14px">Codes are checked on this device; the final discount is confirmed on WhatsApp.</p>`, "single");
  const i = document.getElementById("cpInput");
  i.addEventListener("keydown", ev=>{ if(ev.key === "Enter"){ ev.preventDefault(); applyCoupon(i.value); } });
  i.focus();
}

/* ============================================================
   SEARCH SUGGESTIONS + RECENT
   ============================================================ */
let recent = [];
try {
  const r = JSON.parse(localStorage.getItem("sh_recent") || "[]");
  if(Array.isArray(r)) recent = r.filter(id => M[id]).slice(0,5);
} catch(e){ recent = []; }

function sqHide(){ const b = document.getElementById("sqList"); if(b){ b.hidden = true; b.innerHTML = ""; } }
function sqPick(id){
  recent = [id, ...recent.filter(x=>x !== id)].slice(0,5);
  try { localStorage.setItem("sh_recent", JSON.stringify(recent)); } catch(e){}
  sqHide(); openModal(id);
}
function sqRender(){
  const box = document.getElementById("sqList"), input = document.getElementById("q");
  if(!box || !input) return;
  const q = input.value.trim().toLowerCase();
  if(!q){
    if(!recent.length){ sqHide(); return; }
    box.hidden = false;
    box.innerHTML = `<div class="sq-h">Recent searches</div><div class="sq-chips">${recent.map(id=>`<button onclick="sqPick('${id}')">${M[id].n}</button>`).join("")}</div>`;
    return;
  }
  const list = MEDS.filter(m => [m.n, m.b, m.c, ...m.ind, ...m.sym].join(" ").toLowerCase().indexOf(q) > -1).slice(0,6);
  box.hidden = false;
  box.innerHTML = list.length
    ? `<div class="sq-h">${list.length} match${list.length>1?"es":""}</div>` + list.map(m=>`
        <div class="sq-row" onclick="sqPick('${m.id}')">
          <span class="em">${m.em}</span>
          <span class="nm">${m.n}<small>${m.b} · ${m.c}</small></span>
          <span class="pr">${fmt(m.p)}</span>
        </div>`).join("")
    : `<div class="sq-empty">No match for “${q}” — <b style="color:var(--mint)">ask us on WhatsApp</b> and we'll source it.</div>`;
}
(function(){
  const el = document.getElementById("q");
  if(!el) return;
  el.addEventListener("input", sqRender);
  el.addEventListener("focus", sqRender);
  el.addEventListener("keydown", e=>{
    if(e.key === "Enter"){
      const first = document.querySelector("#sqList .sq-row");
      if(first){ e.preventDefault(); first.click(); }
    }
    if(e.key === "Escape") sqHide();
  });
  document.addEventListener("click", e=>{ if(!e.target.closest(".search-wrap")) sqHide(); });
})();

/* init extras */
paintPin();
renderCart();

/* ============================================================
   SAVED ADDRESSES + DELIVERY SLOT
   ============================================================ */
let addrs = [];
try {
  const a = JSON.parse(localStorage.getItem("sh_addrs") || "[]");
  if(Array.isArray(a)) addrs = a.filter(x=>x && x.name && x.pin).slice(0,5);
} catch(e){ addrs = []; }

function saveAddr(o){
  if(!o || !o.name || !o.pin) return;
  addrs = [o, ...addrs.filter(a=>!(a.phone === o.phone && a.pin === o.pin))].slice(0,5);
  try { localStorage.setItem("sh_addrs", JSON.stringify(addrs)); } catch(e){}
}
function pickAddr(i){
  const a = addrs[i]; if(!a) return;
  const set = (id,v)=>{ const el = document.getElementById(id); if(el) el.value = v || ""; };
  set("coName", a.name); set("coPhone", a.phone); set("coAddr", a.addr); set("coCity", a.city); set("coPin", a.pin);
  const est = deliveryEstimate(a.pin), box = document.getElementById("coPinRes");
  if(box && est) box.innerHTML = `🚚 Delivering to <b>${est.city}</b> by <b>${est.date}</b>`;
  toast("📍 Address filled");
}

/* ============================================================
   REVIEWS (per product, stored on this device)
   ============================================================ */
const SEED_REVIEWS = {
  "nux-vomica":[{n:"Priya S.", r:5, t:"Acidity 3 din me kaafi better. 30C liya, koi side effect nahi."}],
  "hair-kit":[{n:"Sneha T.", r:5, t:"2 mahine me hair fall aadha ho gaya. Dandruff bhi gaya."}],
  "immunity-kit":[{n:"Rahul M.", r:4, t:"Bachhon ke liye badhiya. Taste theek hai, cold season me kaam aaya."}],
  "kali-phos":[{n:"Mohit G.", r:5, t:"Exam ke time stress aur neend dono better hue."}]
};
let myReviews = {};
try { myReviews = JSON.parse(localStorage.getItem("sh_reviews") || "{}") || {}; } catch(e){ myReviews = {}; }

function allReviews(id){
  return [...(SEED_REVIEWS[id] || []), ...((myReviews[id]) || [])];
}
function revCount(id){ return allReviews(id).length; }
function reviewsHtml(id){
  const list = allReviews(id);
  if(!list.length) return `<div class="rev-empty">No reviews yet — pehla review aapka ho sakta hai.</div>`;
  return `<div class="rev-list">${list.slice(0,4).map(r=>`<div class="rev-item"><b>${r.n}</b><span class="stars">${"★".repeat(r.r)}</span><p>${r.t || "—"}</p></div>`).join("")}</div>`;
}
function saveReview(id){
  const nEl = document.getElementById("rvName"), rEl = document.getElementById("rvStars"), tEl = document.getElementById("rvText");
  const n = ((nEl && nEl.value) || "").trim().slice(0,30) || "Customer";
  const r = Math.max(1, Math.min(5, Number((rEl && rEl.value) || 5)));
  const t = ((tEl && tEl.value) || "").trim().slice(0,240);
  (myReviews[id] = myReviews[id] || []).unshift({ n, r, t, at: Date.now() });
  try { localStorage.setItem("sh_reviews", JSON.stringify(myReviews)); } catch(e){}
  openModal(id);
  toast("⭐ Review posted on this device");
}

/* ============================================================
   RECENTLY VIEWED
   ============================================================ */
let viewed = [];
try {
  const v = JSON.parse(localStorage.getItem("sh_viewed") || "[]");
  if(Array.isArray(v)) viewed = v.filter(id=>M[id]).slice(0,8);
} catch(e){ viewed = []; }

function markViewed(id){
  viewed = [id, ...viewed.filter(x=>x !== id)].slice(0,8);
  try { localStorage.setItem("sh_viewed", JSON.stringify(viewed)); } catch(e){}
  renderRecent();
}
function renderRecent(){
  const wrap = document.getElementById("recentWrap"); if(!wrap) return;
  const list = viewed.filter(id=>M[id]);
  if(list.length < 2){ wrap.innerHTML = ""; return; }
  wrap.innerHTML = `<div class="recent-head"><h3>🕘 Recently viewed</h3><button class="link-btn" onclick="clearViewed()">clear</button></div>
    <div class="recent-row">${list.map(id=>`<div class="recent-card" onclick="openModal('${id}')"><span class="em">${M[id].em}</span><span><span class="nm">${M[id].n}</span><br><span class="pr">${fmt(M[id].p)}</span></span></div>`).join("")}</div>`;
}
function clearViewed(){ viewed = []; try { localStorage.removeItem("sh_viewed"); } catch(e){} renderRecent(); }

renderRecent();

/* ============================================================
   PRODUCT SCHEMA (SEO)
   ============================================================ */
(function(){
  const items = MEDS.slice(0, 12).map((m, i) => ({
    "@type": "Product",
    "name": m.n + " " + (m.pot && m.pot[0] ? m.pot[0] : ""),
    "brand": { "@type": "Brand", "name": m.b },
    "category": m.c,
    "image": "https://homeo-prototype.vercel.app/img/" + m.id + ".jpg",
    "offers": {
      "@type": "Offer",
      "priceCurrency": "INR",
      "price": m.p,
      "availability": "https://schema.org/InStock",
      "url": "https://homeo-prototype.vercel.app/#shop"
    },
    "aggregateRating": { "@type": "AggregateRating", "ratingValue": m.r, "reviewCount": Math.round(m.r * 137) }
  }));
  const ld = document.createElement("script");
  ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "ItemList", "itemListElement": items.map((it, i) => ({ "@type": "ListItem", "position": i + 1, "item": it })) });
  document.head.appendChild(ld);
})();
