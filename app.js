// Holmes G.Goods storefront: product grid, cart, and Antioch-area delivery check.
const $ = (s) => document.querySelector(s);
const money = (n) => `$${n.toFixed(2)}`;
const state = { products: [], area: null, cart: JSON.parse(localStorage.getItem("hgg-cart") || "{}"), zone: null, filter: "All" };

async function load() {
  const [products, area] = await Promise.all([
    fetch("data/products.json").then((r) => r.json()),
    fetch("data/area.json").then((r) => r.json()),
  ]);
  state.products = products;
  state.area = area;
  const savedZip = localStorage.getItem("hgg-zip");
  if (savedZip) { $("#zip").value = savedZip; checkZip(savedZip); }
  $("#areaList").textContent = area.deliveryZones.map((z) => z.area).join(", ");
  $("#year").textContent = new Date().getFullYear();
  renderFilters(); renderGrid(); renderCart();
}

function renderFilters() {
  const cats = ["All", ...new Set(state.products.map((p) => p.category))];
  $("#filters").innerHTML = cats.map((c) => `<button class="${c === state.filter ? "active" : ""}" data-cat="${c}">${c}</button>`).join("");
}

function renderGrid() {
  const list = state.products.filter((p) => state.filter === "All" || p.category === state.filter);
  $("#grid").innerHTML = list.map((p) => `
    <article class="card">
      <span class="cat">${p.category}</span>
      <h3>${p.name}</h3>
      <span class="price">${money(p.price)}</span>
      <button data-add="${p.id}">Add to cart</button>
    </article>`).join("");
}

function checkZip(zip) {
  const out = $("#zipResult");
  const zone = state.area.deliveryZones.find((z) => z.zip === zip.trim());
  state.zone = zone || null;
  if (zone) {
    localStorage.setItem("hgg-zip", zone.zip);
    const fee = zone.fee === 0 ? "free delivery" : `${money(zone.fee)} delivery (free over ${money(state.area.freeDeliveryOver)})`;
    out.textContent = `Yes, we deliver to ${zone.area}: ${fee}, ${zone.eta}.`;
    out.className = "zip-result ok";
  } else {
    out.textContent = `Sorry, we don't deliver to ${zip} yet. We cover ${state.area.city} and nearby East County towns.`;
    out.className = "zip-result no";
  }
  renderCart();
}

function totals() {
  const subtotal = Object.entries(state.cart).reduce((s, [id, q]) => {
    const p = state.products.find((x) => x.id === id);
    return p ? s + p.price * q : s;
  }, 0);
  let delivery = null;
  if (state.zone) delivery = subtotal >= state.area.freeDeliveryOver ? 0 : state.zone.fee;
  const tax = subtotal * state.area.salesTaxRate;
  return { subtotal, delivery, tax, total: subtotal + tax + (delivery || 0) };
}

function renderCart() {
  localStorage.setItem("hgg-cart", JSON.stringify(state.cart));
  const entries = Object.entries(state.cart).filter(([, q]) => q > 0);
  $("#cartCount").textContent = entries.reduce((n, [, q]) => n + q, 0);
  $("#cartItems").innerHTML = entries.length ? entries.map(([id, q]) => {
    const p = state.products.find((x) => x.id === id);
    if (!p) return "";
    return `<li><span>${p.name}<br><small>${money(p.price * q)}</small></span>
      <span class="qty"><button data-dec="${id}">−</button> ${q} <button data-inc="${id}">+</button></span></li>`;
  }).join("") : "<li>Your cart is empty.</li>";
  if (!state.area) return;
  const t = totals();
  $("#subtotal").textContent = money(t.subtotal);
  $("#delivery").textContent = t.delivery === null ? "Enter ZIP" : t.delivery === 0 ? "Free" : money(t.delivery);
  $("#tax").textContent = money(t.tax);
  $("#total").textContent = money(t.total);
  $("#checkout").disabled = !(entries.length && state.zone);
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.cat) { state.filter = b.dataset.cat; renderFilters(); renderGrid(); }
  if (b.dataset.add) { state.cart[b.dataset.add] = (state.cart[b.dataset.add] || 0) + 1; renderCart(); }
  if (b.dataset.inc) { state.cart[b.dataset.inc]++; renderCart(); }
  if (b.dataset.dec) { state.cart[b.dataset.dec] = Math.max(0, state.cart[b.dataset.dec] - 1); if (!state.cart[b.dataset.dec]) delete state.cart[b.dataset.dec]; renderCart(); }
});
$("#cartBtn").onclick = () => ($("#cart").hidden = false);
$("#closeCart").onclick = () => ($("#cart").hidden = true);
$("#zipForm").onsubmit = (e) => { e.preventDefault(); checkZip($("#zip").value); };
$("#checkout").onclick = () => alert("Checkout isn't wired up yet. Connect a payment provider (e.g. Stripe or Shopify Buy Button) to take orders.");

load();
