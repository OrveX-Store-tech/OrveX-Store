(() => {
  "use strict";
  const products = window.ORVEX_PRODUCTS || [];
  const byId = new Map(products.map(p => [p.id, p]));
  const app = document.getElementById("app");
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const norm = value => String(value).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const img = p => 'assets/' + (p.type === "perfumes" ? 'perfumes/' : 'apple/') + p.id.slice(1) + '.webp';
  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
  const featuredIds = ["p7","p81","p63","p3","a2026","a2061","a1654","a9001"];
  const config = window.ORVEX_CONFIG || {};
  const phone = String(config.whatsapp || "").replace(/\D/g,"");
  const waLink = message => "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
  let cart = {};
  try {
    const saved = JSON.parse(localStorage.getItem("orvex-cart") || "{}");
    for (const [id, qty] of Object.entries(saved)) {
      if (byId.has(id) && Number.isInteger(qty) && qty > 0) cart[id] = Math.min(qty,99);
    }
  } catch {}
  const cartCount = () => Object.values(cart).reduce((a,b) => a+b,0);
  function saveCart() {
    try { localStorage.setItem("orvex-cart",JSON.stringify(cart)); } catch {}
    document.getElementById("cart-count").textContent = cartCount();
  }
  let toastTimer;
  function toast(text) {
    const el = document.getElementById("toast");
    el.textContent = text; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"),2200);
  }
  function changeCart(id,delta) {
    if (!byId.has(id)) return;
    const qty = Math.min(99,(cart[id] || 0)+delta);
    if (qty > 0) cart[id] = qty; else delete cart[id];
    saveCart();
  }
  const direct = document.getElementById("whatsapp-direct");
  if (phone) direct.href = waLink("Hola, quisiera información sobre ORVEX STORE.");
  else direct.hidden = true;
  const social = document.getElementById("social-links");
  for (const [key,label] of [["instagram","Instagram"],["facebook","Facebook"],["tiktok","TikTok"]]) {
    const url = String(config[key] || "").trim();
    const enabled = /^https:\/\//i.test(url);
    const link = document.createElement(enabled ? "a" : "span");
    link.className = "social-pill" + (enabled ? "" : " pending");
    link.textContent = label + (enabled ? " ↗" : " · Pronto");
    if (enabled) { link.href = url; link.target = "_blank"; link.rel = "noopener"; }
    social.appendChild(link);
  }
  saveCart();
  let lastList = "#/";
  let limit = 24;
  function card(p) {
    return '<article class="product-card '+p.type+'"><a class="product-link" href="#/producto/'+p.id+'">' +
      '<div class="product-stage"><img loading="lazy" src="'+img(p)+'" alt="'+esc(p.name)+'"></div>' +
      '<div class="product-info"><span class="tag">'+esc(p.type === "perfumes" ? p.brand : p.group)+'</span>' +
      '<h3>'+esc(p.name)+'</h3><span class="more">Ver producto →</span></div></a>' +
      '<button type="button" class="card-add" data-add="'+p.id+'" aria-label="Agregar '+esc(p.name)+' al carrito">+ Agregar al carrito</button></article>';
  }
  function category(type, title, subtitle, description, product) {
    return '<a class="category-card '+type+'" href="#/'+type+'"><div class="category-copy">' +
      '<span class="eyebrow">'+subtitle+'</span><h3>'+title+'</h3><p>'+description+'</p>' +
      '<span class="more">Explorar colección '+arrow+'</span></div>' +
      '<img class="category-image" src="'+img(product)+'" alt=""></a>';
  }
  function home() {
    const featured = featuredIds.map(id => byId.get(id)).filter(Boolean);
    app.innerHTML = '<section class="hero">' +
      '<div class="hero-copy"><span class="eyebrow">ORVEX STORE</span>' +
      '<h1>Perfumes y tecnología</h1>' +
      '<p>Explora las colecciones de perfumes y tecnología de ORVEX STORE.</p>' +
      '<div class="actions"><a class="btn primary" href="#/perfumes">Ver perfumes</a>' +
      '<a class="btn secondary" href="#/apple">Ver tecnología</a></div></div>' +
      '<div class="hero-art"><img src="assets/logo.webp" alt="Logo de ORVEX STORE"></div></section>' +
      '<section class="section"><div class="section-head"><div><h2>Explora las colecciones</h2>' +
      '<p>Elige una categoría para ver todos sus productos.</p></div></div>' +
      '<div class="category-grid">' +
      category("perfumes","Perfumes","Perfumería","200 fragancias por marca.",byId.get("p7")) +
      category("apple","Tecnología","Colección","35 productos de tecnología.",byId.get("a9001")) +
      '</div></section><section class="section"><div class="section-head"><div><h2>Productos destacados</h2>' +
      '<p>Una selección para empezar a explorar.</p></div></div><div class="product-grid">'+
      featured.map(card).join("")+'</div></section>';
  }
  function list(type, query = "") {
    const search = type === "buscar";
    const items = search ? products : products.filter(p => p.type === type).sort((a,b) => (b.id === "a9001") - (a.id === "a9001"));
    const groups = [...new Set(items.map(p => p.group))].sort((a,b) => a.localeCompare(b,"es"));
    const title = search ? "Resultados de búsqueda" : type === "perfumes" ? "Perfumes" : "Tecnología";
    const description = search ? "Busca entre ambas colecciones." : type === "perfumes" ?
      "Explora las fragancias por marca." : "Explora audífonos, cargadores y otros productos de tecnología.";
    app.innerHTML = '<section class="page"><a class="crumb" href="#/">← Inicio</a>' +
      '<h1 class="page-title">'+title+'</h1><p class="subtext">'+description+'</p>' +
      '<div class="filters"><label class="sr-only" for="filter-query">Filtrar productos</label>' +
      '<input id="filter-query" type="search" placeholder="Buscar por nombre o marca" value="'+esc(query)+'">' +
      '<label class="sr-only" for="filter-group">Filtrar categoría</label><select id="filter-group">' +
      '<option value="">Todas las categorías</option>'+groups.map(g => '<option value="'+esc(g)+'">'+esc(g)+'</option>').join("") +
      '</select></div><p class="result-count" id="count" aria-live="polite"></p>' +
      '<div class="product-grid" id="results"></div><button class="btn secondary load-more" id="load-more">Ver más productos</button></section>';
    const input = document.getElementById("filter-query"), group = document.getElementById("filter-group");
    const results = document.getElementById("results"), count = document.getElementById("count");
    const more = document.getElementById("load-more");
    function update() {
      const q = norm(input.value.trim());
      const filtered = items.filter(p => (!group.value || p.group === group.value) &&
        (!q || norm(p.name+" "+p.brand+" "+p.group).includes(q)));
      count.textContent = filtered.length + (filtered.length === 1 ? " producto" : " productos");
      results.innerHTML = filtered.length ? filtered.slice(0,limit).map(card).join("") :
        '<div class="empty">No encontramos productos con esos filtros.</div>';
      more.hidden = filtered.length <= limit;
      more.style.display = filtered.length <= limit ? "none" : "flex";
    }
    input.addEventListener("input", () => { limit = 24; update(); });
    group.addEventListener("change", () => { limit = 24; update(); });
    more.addEventListener("click", () => { limit += 24; update(); });
    update();
  }
  function detail(p) {
    if (!p) { app.innerHTML = '<section class="page"><p>Producto no encontrado.</p><a class="crumb" href="#/">Volver al inicio</a></section>'; return; }
    const fallback = p.type === "perfumes" ? "#/perfumes" : "#/apple";
    const back = lastList.startsWith("#/producto/") ? fallback : lastList;
    const message = "Hola, quisiera consultar el precio y la disponibilidad de " + p.name +
      (p.brand ? " de " + p.brand : "") + " en ORVEX STORE.";
    const action = phone ? '<a class="btn secondary" target="_blank" rel="noopener" href="'+waLink(message)+'">Consultar por WhatsApp</a>' : '';
    app.innerHTML = '<section class="page"><a class="crumb" href="'+esc(back)+'">← Volver al catálogo</a>' +
      '<div class="detail"><div class="product-stage '+p.type+'" style="background:'+(p.type === "apple" ? "#e3e9f2" : "")+'">' +
      '<img src="'+img(p)+'" alt="'+esc(p.name)+'"></div><div class="detail-copy">' +
      '<span class="tag">'+esc(p.type === "perfumes" ? p.brand : p.group)+'</span><h1>'+esc(p.name)+'</h1>' +
      '<p class="subtext">ORVEX STORE</p><div class="actions"><button class="btn primary" data-add="'+p.id+'">Agregar al carrito</button>'+action+'</div>' +
      '<p class="notice">'+(p.type === "apple" ? (p.id === "a9001" ? "Imagen referencial del Apple Watch Series 11 con caja. Confirma la disponibilidad." : "Foto referencial. Confirma el modelo y la compatibilidad al consultar.") : "Consulta precio y disponibilidad de esta fragancia.")+'</p>' +
      '<p class="notice" id="copy-status" role="status"></p></div></div></section>';
  }
  function orderText(entries) {
    return "Hola, quisiera consultar precio y disponibilidad de estos productos de ORVEX STORE:\n" +
      entries.map(([id,qty]) => {
        const p = byId.get(id); return qty + " x " + p.name + (p.brand ? " ("+p.brand+")" : "");
      }).join("\n");
  }
  function loadOrderImage(p) {
    return new Promise((resolve,reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("No se pudo cargar una foto"));
      image.src = img(p);
    });
  }
  function orderLines(ctx, text, width) {
    const lines = []; let line = "";
    for (const word of String(text).split(/\s+/)) {
      const next = line ? line + " " + word : word;
      if (line && ctx.measureText(next).width > width) { lines.push(line); line = word; }
      else line = next;
    }
    if (line) lines.push(line);
    return lines;
  }
  async function makeOrderImage(entries) {
    const columns = entries.length > 80 ? 3 : entries.length > 16 ? 2 : 1;
    const canvas = document.createElement("canvas");
    canvas.width = columns === 1 ? 1080 : columns === 2 ? 1800 : 2400;
    const rowHeight = 180, rows = Math.ceil(entries.length/columns);
    canvas.height = 130 + rows*rowHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No se pudo preparar la imagen");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = "#153761"; ctx.fillRect(0,0,canvas.width,100);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 38px sans-serif";
    ctx.fillText("ORVEX STORE · Pedido",35,64);
    const cellWidth = (canvas.width-40)/columns;
    for (let start=0; start<entries.length; start+=8) {
      const batch = entries.slice(start,start+8);
      const images = await Promise.all(batch.map(([id]) => loadOrderImage(byId.get(id))));
      batch.forEach(([id,qty],j) => {
        const i = start+j, p = byId.get(id), image = images[j];
        const x = 20+(i%columns)*cellWidth, y = 115+Math.floor(i/columns)*rowHeight;
        ctx.fillStyle = "#e6edf6"; ctx.fillRect(x,y,cellWidth-10,rowHeight-10);
        const ratio = Math.min(135/image.naturalWidth,135/image.naturalHeight);
        const w = image.naturalWidth*ratio, h = image.naturalHeight*ratio;
        ctx.drawImage(image,x+12+(135-w)/2,y+16+(135-h)/2,w,h);
        ctx.fillStyle = "#153761"; ctx.font = "bold 26px sans-serif";
        const lines = orderLines(ctx,p.name,cellWidth-185);
        lines.slice(0,3).forEach((line,k) => ctx.fillText(line,x+160,y+35+k*29,cellWidth-185));
        ctx.fillStyle = "#34465b"; ctx.font = "21px sans-serif";
        ctx.fillText("Cantidad: "+qty+(p.brand ? " · "+p.brand : ""),x+160,y+Math.min(151,48+lines.slice(0,3).length*29),cellWidth-185);
      });
    }
    return new Promise((resolve,reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Imagen no disponible")),"image/png"));
  }
  function setupOrderButton(entries, message) {
    const button = document.getElementById("send-order"), status = document.getElementById("order-status");
    if (!button || !status) return;
    let photo = null;
    status.textContent = "Preparando la imagen del pedido…";
    makeOrderImage(entries).then(blob => {
      if (!button.isConnected) return;
      photo = blob; button.disabled = false;
      status.textContent = "El botón copia la imagen y abre WhatsApp. Pégala en el chat antes de enviar. Si no se puede copiar, se descargará para adjuntarla.";
    }).catch(() => {
      if (!button.isConnected) return;
      button.disabled = false;
      status.textContent = "No se pudo preparar la imagen. Puedes enviar el texto y adjuntar la foto manualmente.";
    });
    button.addEventListener("click", async () => {
      button.disabled = true;
      if (photo) {
        try {
          if (!navigator.clipboard || !navigator.clipboard.write || typeof ClipboardItem === "undefined") throw new Error("Sin copia de imagen");
          await navigator.clipboard.write([new ClipboardItem({"image/png":photo})]);
        } catch {
          const url = URL.createObjectURL(photo), download = document.createElement("a");
          download.href = url; download.download = "ORVEX-pedido.png";
          document.body.appendChild(download); download.click(); download.remove();
          setTimeout(() => URL.revokeObjectURL(url),60000);
        }
      }
      window.location.href = waLink(message);
      button.disabled = false;
    });
  }
  function cartPage() {
    const entries = Object.entries(cart).filter(([id]) => byId.has(id));
    const message = orderText(entries);
    app.innerHTML = '<section class="page cart-page"><a class="crumb" href="#/">← Inicio</a>' +
      '<h1 class="page-title">Tu carrito</h1><p class="subtext">Reúne tus productos y consulta el pedido por WhatsApp.</p>' +
      (entries.length ? '<div class="cart-items">' + entries.map(([id,qty]) => {
        const p = byId.get(id);
        return '<div class="cart-row"><img src="'+img(p)+'" alt=""><div class="cart-name"><a href="#/producto/'+id+'">'+esc(p.name)+'</a>' +
          '<small>'+esc(p.brand || p.group)+'</small></div><div class="quantity">' +
          '<button data-change="'+id+'" data-delta="-1" aria-label="Reducir cantidad">−</button><span>'+qty+'</span>' +
          '<button data-change="'+id+'" data-delta="1" aria-label="Aumentar cantidad">+</button></div>' +
          '<button class="remove" data-remove="'+id+'">Quitar</button></div>';
      }).join("") + '</div><div class="actions">' +
      (phone ? '<button type="button" class="btn primary" id="send-order" disabled>Enviar pedido por WhatsApp</button>' : '') +
      '</div>' + (phone ? '<p class="notice" id="order-status" role="status"></p>' : '') :
      '<div class="empty cart-empty">Tu carrito está vacío. <a class="text-link" href="#/perfumes">Explorar perfumes</a> · <a class="text-link" href="#/apple">Explorar tecnología</a></div>') + '</section>';
    if (entries.length && phone) setupOrderButton(entries,message);
  }
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-add],[data-change],[data-remove]");
    if (!button) return;
    if (button.dataset.add) { changeCart(button.dataset.add,1); toast("Producto agregado al carrito"); }
    else if (button.dataset.change) {
      changeCart(button.dataset.change,Number(button.dataset.delta)); cartPage();
    } else if (button.dataset.remove) { delete cart[button.dataset.remove]; saveCart(); cartPage(); }
  });
  function route() {
    const hash = location.hash || "#/";
    const routePart = hash.slice(2).split("?")[0];
    const nav = routePart === "" ? "home" : routePart;
    document.querySelectorAll("[data-nav]").forEach(a => {
      if (a.dataset.nav === nav) a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    });
    limit = 24;
    if (routePart === "carrito") cartPage();
    else if (routePart.startsWith("producto/")) detail(byId.get(routePart.split("/")[1]));
    else {
      lastList = hash;
      if (routePart === "perfumes" || routePart === "apple") list(routePart);
      else if (routePart === "buscar") list("buscar",new URLSearchParams(hash.split("?")[1] || "").get("q") || "");
      else home();
    }
    window.scrollTo(0,0);
    document.title = (routePart === "perfumes" ? "Perfumes" : routePart === "apple" ? "Tecnología" : "ORVEX STORE") +
      (routePart === "perfumes" || routePart === "apple" ? " | ORVEX STORE" : " | Perfumería y tecnología");
  }
  document.getElementById("global-search").addEventListener("submit", event => {
    event.preventDefault();
    const q = document.getElementById("global-query").value.trim();
    if (q) location.hash = "#/buscar?q="+encodeURIComponent(q);
  });
  window.addEventListener("hashchange",route);
  route();
})();


