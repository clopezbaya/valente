/**
 * VENTIA PARFUMS — Lógica del catálogo y pedidos por WhatsApp
 */
(function () {
  const cfg = window.VENTIA_CONFIG || {};
  const perfumes = Array.isArray(window.VENTIA_PERFUMES) ? window.VENTIA_PERFUMES : [];

  const STORAGE_KEY = "ventia_parfums_bag_v1";
  let bag = loadBag();
  let selectedVariant = {}; // { perfumeId: variantId }
  let selectedDuoId = cfg.duo && cfg.duo.variants && cfg.duo.variants[1]
    ? cfg.duo.variants[1].id
    : (cfg.duo && cfg.duo.variants && cfg.duo.variants[0] ? cfg.duo.variants[0].id : null);
  let activeFilter = "all";

  // Preseleccionar la presentación Decant 10 ml (o la primera disponible)
  perfumes.forEach((p) => {
    if (p.variants && p.variants.length) {
      const def = p.variants.find((v) => v.id === "decant-10ml") || p.variants[0];
      selectedVariant[p.id] = def.id;
    }
  });

  // --- Utilidades ---
  function formatPrice(amount) {
    const val = Number(amount || 0).toLocaleString("es-BO", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
    const sym = cfg.currencySymbol || "Bs";
    return cfg.currencyPosition === "prefix" ? `${sym} ${val}` : `${val} ${sym}`;
  }

  function waUrl(message, customPhone) {
    const phone = String(customPhone || cfg.whatsappNumber || "").replace(/\D/g, "");
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  function openWaChooser(message) {
    const modal = document.getElementById("waChooserModal");
    const line1 = document.getElementById("waChooserLine1");
    const line2 = document.getElementById("waChooserLine2");
    const p1 = String(cfg.whatsappNumber || "59160750161").replace(/\D/g, "");
    const p2 = String(cfg.whatsappSecondary || "").replace(/\D/g, "");
    if (!modal || !line1 || !p2) {
      window.open(waUrl(message, p1), "_blank", "noopener");
      return;
    }
    line1.href = waUrl(message, p1);
    const l1Strong = line1.querySelector("strong");
    if (l1Strong) l1Strong.textContent = `+591 ${p1.replace(/^591/, "")}`;
    if (line2) {
      line2.href = waUrl(message, p2);
      const l2Strong = line2.querySelector("strong");
      if (l2Strong) l2Strong.textContent = `+591 ${p2.replace(/^591/, "")}`;
    }
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeWaChooser() {
    const modal = document.getElementById("waChooserModal");
    if (modal) modal.hidden = true;
    const detailOpen = document.getElementById("detailModal") && !document.getElementById("detailModal").hidden;
    const bagOpen = document.getElementById("bagDrawer") && document.getElementById("bagDrawer").classList.contains("open");
    if (!detailOpen && !bagOpen) document.body.style.overflow = "";
  }

  function loadBag() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveBag() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Sin almacenamiento disponible
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  let toastTimer = null;
  function showToast(text) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  // --- Aplicar configuración general ---
  function initConfigUI() {
    const annText = document.getElementById("announcementText");
    if (annText && cfg.announcement) annText.textContent = cfg.announcement;

    const footerWa = document.getElementById("footerWhatsapp");
    const footerWa2 = document.getElementById("footerWhatsapp2");
    const waMenuLine1 = document.getElementById("waMenuLine1");
    const waMenuLine2 = document.getElementById("waMenuLine2");
    const sendBtn1 = document.getElementById("sendWhatsappBtn");
    const sendBtn2 = document.getElementById("sendWhatsappBtn2");
    const annWa = document.getElementById("announcementWa");
    const navWa = document.getElementById("navContactWa");
    const greeting = `Hola ${cfg.brandName || "Ventia Parfums"}, quiero consultar por sus perfumes originales y decants.`;
    const primaryPhone = String(cfg.whatsappNumber || "").replace(/\D/g, "");
    const secondaryPhone = String(cfg.whatsappSecondary || "").replace(/\D/g, "");
    const waLink = waUrl(greeting, primaryPhone);
    const waLink2 = secondaryPhone ? waUrl(greeting, secondaryPhone) : "";
    if (footerWa) {
      footerWa.href = waLink;
      footerWa.textContent = `WhatsApp +591 ${primaryPhone.replace(/^591/, "")}`;
    }
    if (footerWa2) {
      if (secondaryPhone) {
        footerWa2.href = waLink2;
        footerWa2.textContent = `WhatsApp +591 ${secondaryPhone.replace(/^591/, "")}`;
      } else {
        footerWa2.style.display = "none";
      }
    }
    if (waMenuLine1) waMenuLine1.href = waLink;
    if (waMenuLine2) {
      if (secondaryPhone) {
        waMenuLine2.href = waLink2;
      } else {
        waMenuLine2.style.display = "none";
      }
    }
    if (sendBtn1 && primaryPhone) sendBtn1.textContent = `Enviar por WhatsApp (+591 ${primaryPhone.replace(/^591/, "")})`;
    if (sendBtn2) {
      if (secondaryPhone) {
        sendBtn2.textContent = `O enviar al +591 ${secondaryPhone.replace(/^591/, "")}`;
      } else {
        sendBtn2.style.display = "none";
      }
    }
    if (annWa) annWa.href = waLink;
    if (navWa) navWa.href = waLink;

    const footerIg = document.getElementById("footerInstagram");
    if (footerIg) {
      if (cfg.instagramHandle) {
        footerIg.href = `https://instagram.com/${cfg.instagramHandle.replace(/^@/, "")}`;
        footerIg.textContent = `@${cfg.instagramHandle.replace(/^@/, "")}`;
      } else {
        footerIg.style.display = "none";
      }
    }

    const locEl = document.getElementById("footerLocation");
    if (locEl && cfg.location) locEl.textContent = cfg.location;

    const faqDel = document.getElementById("faqDelivery");
    if (faqDel) {
      faqDel.textContent = "Realizamos entregas personales en Cochabamba y envíos a nivel nacional a toda Bolivia. Coordinamos el método y costo directamente por WhatsApp.";
    }
  }

  // --- Render banda "Próximamente / Variedad" ---
  function renderUpcoming() {
    const band = document.getElementById("upcomingBand");
    if (!band || !cfg.upcoming) return;
    const u = cfg.upcoming;
    const askMsg = `Hola ${cfg.brandName || "Ventia Parfums"}, quiero consultar qué otras fragancias llegan próximamente o hacer un encargo.`;

    band.innerHTML = `
      <div>
        <p class="eyebrow">${escapeHtml(u.eyebrow || "Próximamente")}</p>
        <h3>${escapeHtml(u.title || "Más fragancias en camino")}</h3>
        <p>${escapeHtml(u.description || "")}</p>
        <div class="upcoming-tags">
          ${(u.tags || []).map((t) => `<span class="upcoming-tag">${escapeHtml(t)}</span>`).join("")}
        </div>
      </div>
      <a href="${waUrl(askMsg)}" target="_blank" rel="noopener" class="btn btn-outline">
        Consultar / Encargar
      </a>
    `;
  }

  // --- Filtros (aparecen automáticamente si hay más de 2 perfumes) ---
  function renderFilters() {
    const bar = document.getElementById("filterBar");
    if (!bar) return;
    if (perfumes.length <= 2) {
      bar.hidden = true;
      return;
    }
    const cats = [{ id: "all", label: "Todos" }];
    perfumes.forEach((p) => {
      if (p.category && !cats.some((c) => c.id === p.category)) {
        cats.push({ id: p.category, label: p.categoryLabel || p.category });
      }
    });
    bar.hidden = false;
    bar.innerHTML = cats
      .map(
        (c) =>
          `<button type="button" class="filter-pill ${activeFilter === c.id ? "active" : ""}" data-filter="${escapeHtml(c.id)}">${escapeHtml(c.label)}</button>`
      )
      .join("");
    bar.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.filter;
        renderFilters();
        renderCatalog();
      });
    });
  }

  // --- Render del catálogo ---
  function renderCatalog() {
    const grid = document.getElementById("catalogGrid");
    if (!grid) return;

    const list =
      activeFilter === "all"
        ? perfumes
        : perfumes.filter((p) => p.category === activeFilter);

    grid.innerHTML = list
      .map((p) => {
        const currentVarId = selectedVariant[p.id] || p.variants[0].id;
        const activeVar = p.variants.find((v) => v.id === currentVarId) || p.variants[0];

        return `
          <article class="product-card" data-id="${escapeHtml(p.id)}">
            <div class="product-media">
              <div class="product-fallback" style="background: ${p.theme?.gradient || "#0F1B2D"}">
                <img src="assets/brand/monograma-vp-blanco-naranja.svg" alt="" class="fallback-monogram" />
                <span class="fallback-house">${escapeHtml(p.house)}</span>
                <div class="fallback-name">${escapeHtml(p.name)}</div>
                <span class="fallback-conc">${escapeHtml(p.concentration)}</span>
              </div>
              <img
                src="${escapeHtml(p.image)}"
                alt="${escapeHtml(p.house + " " + p.name)}"
                class="product-photo"
                loading="lazy"
                onerror="this.style.display='none'"
              />
              <span class="media-badge">${escapeHtml(p.categoryLabel || p.theme?.badgeText || "Original")}</span>
              ${
                p.inStock
                  ? `<span class="media-badge media-badge-stock"><i class="stock-dot"></i>${escapeHtml(p.stockLabel || "En stock")}</span>`
                  : `<span class="media-badge media-badge-stock" style="color:var(--gold-dark);">Próximamente</span>`
              }
            </div>

            <div class="product-body">
              <div class="product-meta">
                <span>${escapeHtml(p.house)} · ${escapeHtml(p.line || "")}</span>
                <span class="conc">${escapeHtml(p.concentration)}</span>
              </div>
              <h3 class="product-title">${escapeHtml(p.name)}</h3>
              <p class="product-desc">${escapeHtml(p.shortDesc)}</p>

              <!-- Pirámide olfativa visible en cada tarjeta -->
              <div class="notes-box" aria-label="Notas olfativas">
                <div class="notes-row">
                  <span class="notes-label">Salida</span>
                  <span class="notes-val">${escapeHtml((p.notes?.top || []).join(", "))}</span>
                </div>
                <div class="notes-row">
                  <span class="notes-label">Corazón</span>
                  <span class="notes-val">${escapeHtml((p.notes?.heart || []).join(", "))}</span>
                </div>
                <div class="notes-row">
                  <span class="notes-label">Fondo</span>
                  <span class="notes-val">${escapeHtml((p.notes?.base || []).join(", "))}</span>
                </div>
              </div>

              <div class="variant-selector" role="group" aria-label="Elegir presentación">
                ${p.variants
                  .map(
                    (v) => `
                    <button
                      type="button"
                      class="variant-btn ${v.id === activeVar.id ? "active" : ""}"
                      data-product="${escapeHtml(p.id)}"
                      data-variant="${escapeHtml(v.id)}"
                    >
                      <strong>${escapeHtml(v.shortLabel || v.label)}</strong>
                      <span>${formatPrice(v.price)}</span>
                    </button>`
                  )
                  .join("")}
              </div>

              <div class="price-row">
                <div class="price-value">${formatPrice(activeVar.price)}</div>
                <div class="price-note">${escapeHtml(activeVar.note || activeVar.label)}</div>
              </div>

              <div class="product-actions">
                <a
                  href="${waUrl(`Hola ${cfg.brandName || "Ventia Parfums"}, quiero pedir:\n• 1× ${p.house} ${p.name} — ${activeVar.label} (${formatPrice(activeVar.price)})\n\nEntrega/envío: (Cochabamba o envío nacional — indicar ciudad)\n¿Me confirman disponibilidad, pago y entrega?`)}"
                  target="_blank"
                  rel="noopener"
                  class="btn btn-primary"
                >
                  Pedir por WhatsApp
                </a>
                <div class="product-actions-sub">
                  <button type="button" class="btn btn-ghost" data-add="${escapeHtml(p.id)}">
                    + Agregar al pedido
                  </button>
                  <button type="button" class="btn btn-ghost" data-detail="${escapeHtml(p.id)}">
                    Más detalles
                  </button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    // Eventos de selector de tamaño
    grid.querySelectorAll(".variant-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedVariant[btn.dataset.product] = btn.dataset.variant;
        renderCatalog();
      });
    });

    // Eventos de agregar al pedido
    grid.querySelectorAll("[data-add]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = perfumes.find((item) => item.id === btn.dataset.add);
        if (!p) return;
        const v = p.variants.find((item) => item.id === selectedVariant[p.id]) || p.variants[0];
        addToBag({
          key: `${p.id}__${v.id}`,
          title: `${p.house} ${p.name}`,
          variant: v.label,
          price: Number(v.price),
          qty: 1,
        });
      });
    });

    // Eventos de ver detalle / notas
    grid.querySelectorAll("[data-detail]").forEach((btn) => {
      btn.addEventListener("click", () => openDetailModal(btn.dataset.detail));
    });
  }

  // --- Sección Dúo Día & Noche ---
  function renderDuo() {
    const box = document.getElementById("duoContent");
    if (!box || !cfg.duo || !cfg.duo.variants?.length) return;

    const duo = cfg.duo;
    const active = duo.variants.find((v) => v.id === selectedDuoId) || duo.variants[0];

    box.innerHTML = `
      <p class="eyebrow">Combo en stock</p>
      <h2>${escapeHtml(duo.title)}</h2>
      <p>${escapeHtml(duo.description)}</p>
      <div class="duo-options">
        ${duo.variants
          .map(
            (v) => `
            <button type="button" class="duo-option ${v.id === active.id ? "active" : ""}" data-duo="${escapeHtml(v.id)}">
              <div class="duo-opt-top">
                <strong>${escapeHtml(v.label)}</strong>
                ${v.badge ? `<span class="duo-badge">${escapeHtml(v.badge)}</span>` : ""}
              </div>
              <div class="duo-opt-price">
                <span>${formatPrice(v.price)}</span>
                ${v.comparePrice ? `<s>${formatPrice(v.comparePrice)}</s>` : ""}
              </div>
              <div class="duo-opt-detail">${escapeHtml(v.detail || "")}</div>
            </button>`
          )
          .join("")}
      </div>
      <div class="duo-actions">
        <a
          href="${waUrl(`Hola ${cfg.brandName || "Ventia Parfums"}, quiero pedir el combo:\n• ${duo.title} (Odyssey Aqua + Mandarin Sky) — ${active.label} (${formatPrice(active.price)}${active.comparePrice ? `, antes ${formatPrice(active.comparePrice)}` : ""})\n\nEntrega/envío: (Cochabamba o envío nacional — indicar ciudad)\n¿Me confirman disponibilidad, pago y entrega?`)}"
          target="_blank"
          rel="noopener"
          class="btn btn-accent"
        >
          Pedir por WhatsApp (${formatPrice(active.price)})
        </a>
        <button type="button" class="btn btn-duo-outline" id="addDuoBtn">
          + Agregar al pedido
        </button>
      </div>
    `;

    box.querySelectorAll("[data-duo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedDuoId = btn.dataset.duo;
        renderDuo();
      });
    });

    const addBtn = document.getElementById("addDuoBtn");
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        addToBag({
          key: `duo__${active.id}`,
          title: `${duo.title} (Aqua + Mandarin Sky)`,
          variant: `Combo ${active.label}`,
          price: Number(active.price),
          qty: 1,
        });
      });
    }
  }

  // --- Modal de detalle ---
  function openDetailModal(productId) {
    const p = perfumes.find((item) => item.id === productId);
    const modal = document.getElementById("detailModal");
    const body = document.getElementById("modalBody");
    if (!p || !modal || !body) return;

    const currentVar = p.variants.find((v) => v.id === selectedVariant[p.id]) || p.variants[0];

    body.innerHTML = `
      <p class="eyebrow">${escapeHtml(p.house)} · ${escapeHtml(p.line || "")}</p>
      <h3 class="modal-title" id="modalTitle">${escapeHtml(p.name)}</h3>
      <p class="modal-sub">${escapeHtml(p.concentration)} · ${escapeHtml(p.gender || "")}</p>
      <p style="font-size:0.93rem;color:var(--navy-soft);">${escapeHtml(p.shortDesc)}</p>

      <div class="pyramid">
        <div class="pyramid-row">
          <strong>Notas de salida</strong>
          <span>${escapeHtml((p.notes?.top || []).join(" · "))}</span>
        </div>
        <div class="pyramid-row">
          <strong>Notas de corazón</strong>
          <span>${escapeHtml((p.notes?.heart || []).join(" · "))}</span>
        </div>
        <div class="pyramid-row">
          <strong>Notas de fondo</strong>
          <span>${escapeHtml((p.notes?.base || []).join(" · "))}</span>
        </div>
      </div>

      <div class="perf-meters">
        <div>
          <div class="meter-head"><strong>Fijación</strong><span>${escapeHtml(p.performance?.longevityLabel || "")}</span></div>
          <div class="meter-track"><div class="meter-fill" style="width:${Number(p.performance?.longevity || 75)}%"></div></div>
        </div>
        <div>
          <div class="meter-head"><strong>Estela</strong><span>${escapeHtml(p.performance?.projectionLabel || "")}</span></div>
          <div class="meter-track"><div class="meter-fill" style="width:${Number(p.performance?.projection || 70)}%"></div></div>
        </div>
      </div>

      <div class="modal-meta-grid">
        <div><strong>Clima ideal</strong>${escapeHtml(p.season || "Versátil")}</div>
        <div><strong>Ocasión</strong>${escapeHtml(p.occasion || "Todo uso")}</div>
      </div>

      <div class="modal-actions">
        <a
          href="${waUrl(`Hola ${cfg.brandName || "Ventia Parfums"}, quiero pedir:\n• 1× ${p.house} ${p.name} — ${currentVar.label} (${formatPrice(currentVar.price)})\n\nEntrega/envío: (Cochabamba o envío nacional — indicar ciudad)\n¿Me confirman disponibilidad, pago y entrega?`)}"
          target="_blank"
          rel="noopener"
          class="btn btn-primary btn-full"
        >
          Pedir por WhatsApp — ${formatPrice(currentVar.price)}
        </a>
        <button type="button" class="btn btn-outline btn-full" id="modalAddBtn">
          + Agregar al pedido (${escapeHtml(currentVar.label)})
        </button>
      </div>
    `;

    document.getElementById("modalAddBtn").addEventListener("click", () => {
      addToBag({
        key: `${p.id}__${currentVar.id}`,
        title: `${p.house} ${p.name}`,
        variant: currentVar.label,
        price: Number(currentVar.price),
        qty: 1,
      });
      closeModal();
    });

    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    const modal = document.getElementById("detailModal");
    if (modal) modal.hidden = true;
    document.body.style.overflow = "";
  }

  // --- Drawer de pedido (WhatsApp) ---
  function calcBagTotals() {
    const subtotal = bag.reduce((sum, i) => sum + i.price * i.qty, 0);
    const decant10Qty = bag.reduce(
      (sum, i) => sum + (String(i.key || "").endsWith("__decant-10ml") ? i.qty : 0),
      0
    );
    const pairCount = Math.floor(decant10Qty / 2);
    const discount = pairCount * 10;
    return {
      subtotal,
      decant10Qty,
      pairCount,
      discount,
      total: Math.max(0, subtotal - discount),
    };
  }

  function addToBag(item) {
    const existing = bag.find((i) => i.key === item.key);
    if (existing) {
      existing.qty += item.qty || 1;
    } else {
      bag.push(item);
    }
    saveBag();
    renderBag();
    showToast(`Agregado: ${item.title} (${item.variant})`);
  }

  function renderBag() {
    const countEl = document.getElementById("bagCount");
    const itemsEl = document.getElementById("bagItems");
    const totalEl = document.getElementById("bagTotal");

    const totalQty = bag.reduce((sum, i) => sum + i.qty, 0);
    const totals = calcBagTotals();

    if (countEl) countEl.textContent = String(totalQty);
    if (totalEl) totalEl.textContent = formatPrice(totals.total);
    if (!itemsEl) return;

    if (!bag.length) {
      itemsEl.innerHTML = `
        <div class="bag-empty">
          <strong>Tu pedido está vacío</strong>
          Selecciona un frasco sellado o decant de 5 ml / 10 ml para armar tu mensaje por WhatsApp.<br />
          <small style="display:block;margin-top:8px;color:#EA580C;font-weight:600;">Promo: −10 Bs llevando 2 decants de 10 ml de cualquier aroma.</small>
        </div>
      `;
      return;
    }

    const promoHtml = totals.discount > 0
      ? `<div style="margin-top:12px;padding:10px 12px;border-radius:10px;background:#ECFDF5;border:1px solid #A7F3D0;color:#065F46;display:flex;justify-content:space-between;align-items:center;font-size:0.84rem;font-weight:600;">
          <span>Descuento combo 2×10 ml (${totals.pairCount})</span>
          <span>−${formatPrice(totals.discount)}</span>
        </div>`
      : (totals.decant10Qty % 2 === 1
          ? `<div style="margin-top:12px;padding:9px 12px;border-radius:10px;background:#FFF7ED;border:1px solid #FED7AA;color:#9A3412;font-size:0.8rem;font-weight:600;">
              Agrega 1 decant más de 10 ml y obtén −10 Bs en tu total.
            </div>`
          : "");

    itemsEl.innerHTML = bag
      .map(
        (i, idx) => `
        <div class="bag-item">
          <div>
            <div class="bag-item-title">${escapeHtml(i.title)}</div>
            <div class="bag-item-variant">${escapeHtml(i.variant)}</div>
            <div class="qty-controls">
              <button type="button" data-qty="-1" data-idx="${idx}" aria-label="Quitar uno">−</button>
              <span>${i.qty}</span>
              <button type="button" data-qty="1" data-idx="${idx}" aria-label="Sumar uno">+</button>
            </div>
          </div>
          <div>
            <div class="bag-item-price">${formatPrice(i.price * i.qty)}</div>
            <button type="button" class="remove-btn" data-remove="${idx}">Eliminar</button>
          </div>
        </div>`
      )
      .join("") + promoHtml;

    itemsEl.querySelectorAll("[data-qty]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.idx);
        const delta = Number(btn.dataset.qty);
        bag[idx].qty += delta;
        if (bag[idx].qty <= 0) bag.splice(idx, 1);
        saveBag();
        renderBag();
      });
    });

    itemsEl.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        bag.splice(Number(btn.dataset.remove), 1);
        saveBag();
        renderBag();
      });
    });
  }

  function openBag() {
    document.getElementById("bagBackdrop").hidden = false;
    const drawer = document.getElementById("bagDrawer");
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeBag() {
    document.getElementById("bagBackdrop").hidden = true;
    const drawer = document.getElementById("bagDrawer");
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function sendWhatsappOrder(customPhone) {
    if (!bag.length) {
      showToast("Agrega al menos un perfume o decant primero.");
      return;
    }
    const nameInput = document.getElementById("customerName");
    const customer = nameInput ? nameInput.value.trim() : "";
    const totals = calcBagTotals();

    const lines = [
      `Hola ${cfg.brandName || "Ventia Parfums"}`,
      customer ? `Soy ${customer}. Me gustaría hacer este pedido:` : "Me gustaría hacer este pedido:",
      "",
      ...bag.map((i) => `• ${i.qty}× ${i.title} — ${i.variant} (${formatPrice(i.price * i.qty)})`),
      "",
      ...(totals.discount > 0
        ? [
            `Subtotal: ${formatPrice(totals.subtotal)}`,
            `Descuento combo 2×10 ml (${totals.pairCount}): −${formatPrice(totals.discount)}`,
          ]
        : []),
      `Total estimado: ${formatPrice(totals.total)}`,
      "Entrega/envío: (Cochabamba o envío nacional — indicar ciudad)",
      "",
      "¿Me confirman disponibilidad, pago y entrega?",
    ].filter((l, i, arr) => l !== "" || (i > 0 && arr[i - 1] !== ""));

    window.open(waUrl(lines.join("\n"), customPhone), "_blank", "noopener");
  }

  // --- Eventos globales ---
  function bindEvents() {
    document.getElementById("openBagBtn")?.addEventListener("click", openBag);
    document.getElementById("closeBagBtn")?.addEventListener("click", closeBag);
    document.getElementById("bagBackdrop")?.addEventListener("click", closeBag);
    document.getElementById("sendWhatsappBtn")?.addEventListener("click", () => sendWhatsappOrder(cfg.whatsappNumber));
    document.getElementById("sendWhatsappBtn2")?.addEventListener("click", () => sendWhatsappOrder(cfg.whatsappSecondary));

    const waFloat = document.getElementById("waFloatBtn");
    const waMenu = document.getElementById("waMenu");
    waFloat?.addEventListener("click", () => {
      if (!waMenu) return;
      const isHidden = waMenu.hidden;
      waMenu.hidden = !isHidden;
      waFloat.setAttribute("aria-expanded", String(isHidden));
    });
    document.addEventListener("click", (e) => {
      if (waMenu && !waMenu.hidden && !e.target.closest("#waWidget")) {
        waMenu.hidden = true;
        waFloat?.setAttribute("aria-expanded", "false");
      }
    });

    document.getElementById("closeModalBtn")?.addEventListener("click", closeModal);
    document.getElementById("detailModal")?.addEventListener("click", (e) => {
      if (e.target.id === "detailModal") closeModal();
    });

    // Interceptar cualquier enlace wa.me dinámico para permitir elegir entre ambas líneas
    document.addEventListener("click", (e) => {
      const link = e.target.closest("a");
      if (!link) return;
      // Permitir clic directo en enlaces ya dentro del menú flotante, modal selector o footer
      if (link.closest("#waMenu") || link.closest("#waChooserModal") || link.id === "footerWhatsapp" || link.id === "footerWhatsapp2") {
        if (link.closest("#waChooserModal")) closeWaChooser();
        return;
      }
      const href = link.getAttribute("href") || "";
      if (href.startsWith("https://wa.me/") || link.id === "announcementWa" || link.id === "navContactWa") {
        e.preventDefault();
        let msg = `Hola ${cfg.brandName || "Ventia Parfums"}, quiero consultar por sus perfumes originales y decants.`;
        try {
          const parsed = new URL(href, window.location.href);
          const q = parsed.searchParams.get("text");
          if (q) msg = q;
        } catch {
          // Mantener saludo por defecto
        }
        openWaChooser(msg);
      }
    });

    document.getElementById("closeWaChooserBtn")?.addEventListener("click", closeWaChooser);
    document.getElementById("waChooserModal")?.addEventListener("click", (e) => {
      if (e.target.id === "waChooserModal") closeWaChooser();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeWaChooser();
        closeModal();
        closeBag();
        if (waMenu) {
          waMenu.hidden = true;
          waFloat?.setAttribute("aria-expanded", "false");
        }
      }
    });

    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");
    menuToggle?.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
    mainNav?.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mainNav.classList.remove("open");
        menuToggle?.setAttribute("aria-expanded", "false");
      });
    });

    const header = document.getElementById("siteHeader");
    window.addEventListener("scroll", () => {
      if (header) header.classList.toggle("scrolled", window.scrollY > 18);
    }, { passive: true });
  }

  // --- Nieve / pompas navideñas suaves (canvas ligero, se controla con config.holidaySnow) ---
  function initHolidaySnow() {
    const canvas = document.getElementById("snowCanvas");
    if (!canvas || cfg.holidaySnow === false) {
      if (canvas) canvas.style.display = "none";
      return;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      canvas.style.display = "none";
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let particles = [];
    let rafId = null;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Cantidad adaptada a pantalla (ligera en móvil)
      const count = w < 700 ? 34 : 58;
      particles = Array.from({ length: count }, () => createParticle(true));
    }

    function createParticle(randomY) {
      // Mezcla elegante: 70% copos suaves de nieve + 30% pompas translúcidas con brillo
      const isBubble = Math.random() < 0.30;
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -20,
        r: isBubble ? 5 + Math.random() * 9 : 1.6 + Math.random() * 3.2,
        speedY: isBubble ? 0.38 + Math.random() * 0.55 : 0.65 + Math.random() * 1.15,
        swayAmp: 0.3 + Math.random() * 0.9,
        swaySpeed: 0.008 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
        alpha: isBubble ? 0.16 + Math.random() * 0.16 : 0.42 + Math.random() * 0.38,
        isBubble,
        // Alterna blanco nieve y celeste hielo muy sutil para que se vea tanto sobre fondo claro como azul marino
        tint: Math.random() < 0.55 ? "255, 255, 255" : "180, 206, 232",
      };
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += p.swaySpeed;
        p.y += p.speedY;
        p.x += Math.sin(p.phase) * p.swayAmp;

        if (p.y - p.r > h) {
          particles[i] = createParticle(false);
          continue;
        }
        if (p.x < -p.r - 10) p.x = w + p.r;
        if (p.x > w + p.r + 10) p.x = -p.r;

        if (p.isBubble) {
          // Pompa/esfera translúcida con borde nítido + micro brillo
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.tint}, ${(p.alpha * 0.45).toFixed(3)})`;
          ctx.fill();
          ctx.lineWidth = 1;
          ctx.strokeStyle = `rgba(140, 174, 210, ${(p.alpha * 1.25).toFixed(3)})`;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.22, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${(p.alpha * 1.9).toFixed(3)})`;
          ctx.fill();
        } else {
          // Copo de nieve suave con leve contorno frío para legibilidad sobre fondo blanco y oscuro
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.tint}, ${p.alpha.toFixed(3)})`;
          ctx.fill();
          ctx.lineWidth = 0.6;
          ctx.strokeStyle = `rgba(15, 27, 45, 0.14)`;
          ctx.stroke();
        }
      }
      rafId = requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener("resize", () => {
      cancelAnimationFrame(rafId);
      resize();
      draw();
    }, { passive: true });
  }

  // --- Inicializar ---
  initConfigUI();
  renderFilters();
  renderCatalog();
  renderUpcoming();
  renderDuo();
  renderBag();
  bindEvents();
  initHolidaySnow();
})();
