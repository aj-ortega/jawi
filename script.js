// ==========================================================================
// JAWI — Motor Interactivo Condensado (Portafolio Real + Pedido por WhatsApp)
// Añade aquí el número de WhatsApp de Jawi con código de país y sin símbolos.
// Ejemplo: const WHATSAPP_NUMBER = "5215512345678";
// ==========================================================================

const WHATSAPP_NUMBER = "";

function buildWhatsAppUrl(text) {
  const encoded = encodeURIComponent(text);
  return WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const works = typeof JAWI_WORKS !== "undefined" ? JAWI_WORKS : [];
  const featuredOrder = typeof JAWI_FEATURED_ORDER !== "undefined" ? JAWI_FEATURED_ORDER : [];

  function syncStaticWhatsAppLinks() {
    document.querySelectorAll(".whatsapp-link").forEach((link) => {
      const message = link.dataset.message || "Hola Jawi, quiero cotizar una prenda a medida.";
      link.href = buildWhatsAppUrl(message);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    });
  }
  syncStaticWhatsAppLinks();

  function resolveWorkSrc(item, useSmall = false) {
    if (useSmall && item.small) {
      return `public/images/${item.universe}/${item.small}`;
    }
    return `public/images/${item.universe}/${item.file}`;
  }

  function createWorkImg(item, sizes, eager = false) {
    const img = document.createElement("img");
    img.alt = item.alt || item.title;
    img.width = item.width;
    img.height = item.height;
    img.loading = eager ? "eager" : "lazy";
    img.decoding = "async";
    const fullUrl = resolveWorkSrc(item, false);
    const smallUrl = resolveWorkSrc(item, true);
    if (item.small && item.smallWidth) {
      img.sizes = sizes;
      img.srcset = `${smallUrl} ${item.smallWidth}w, ${fullUrl} ${item.width}w`;
    }
    img.src = fullUrl;
    return img;
  }

  function universeLabel(universe) {
    return universe === "vestidos" ? "Vestidos" : "Fantasía";
  }

  // ========================================================================
  // MENÚ MÓVIL Y NAVEGACIÓN SUPERIOR
  // ========================================================================

  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const navFilterLinks = Array.from(document.querySelectorAll("[data-nav-filter]"));
  const navProcessLink = document.querySelector('[data-nav-section="proceso"]');
  const processSection = document.getElementById("proceso");
  const floatingWa = document.getElementById("floating-wa");
  const phoneFrameEl = document.querySelector(".phone-frame");

  function closeMobileDrawer() {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute("aria-expanded", "false");
    mobileDrawer.hidden = true;
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileDrawer.hidden = expanded;
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileDrawer);
    });

    document.addEventListener("click", (event) => {
      if (!mobileDrawer.hidden && header && !header.contains(event.target)) {
        closeMobileDrawer();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !mobileDrawer.hidden) {
        closeMobileDrawer();
        menuToggle.focus();
      }
    });
  }

  // ========================================================================
  // LIGHTBOX A PANTALLA COMPLETA
  // ========================================================================

  const lightbox = document.getElementById("atelier-lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbStage = document.getElementById("lightbox-stage");
  const lbTag = document.getElementById("lightbox-universe-tag");
  const lbCategory = document.getElementById("lightbox-category");
  const lbTitle = document.getElementById("lightbox-title");
  const lbDetail = document.getElementById("lightbox-detail");
  const lbCta = document.getElementById("lightbox-cta");
  const lbPrev = document.getElementById("lightbox-prev");
  const lbNext = document.getElementById("lightbox-next");
  const lbClose = document.getElementById("lightbox-close");

  let lbItems = [];
  let lbIndex = 0;
  let lbOpener = null;
  let lbSwapTimer = null;

  function renderLightbox(index, animate = false) {
    if (!lbItems.length || !lightbox) return;
    lbIndex = (index + lbItems.length) % lbItems.length;
    const item = lbItems[lbIndex];

    const apply = () => {
      lbImg.src = resolveWorkSrc(item, false);
      lbImg.alt = item.alt || item.title;
      lbTag.textContent = universeLabel(item.universe);
      lbCategory.textContent = item.group || "";
      lbTitle.textContent = item.title;
      lbDetail.textContent = item.detail || "";
      lbCta.href = buildWhatsAppUrl(
        `Hola Jawi, vi en su portafolio "${item.title}" y me gustaría cotizar una confección similar a medida.`
      );
      lbImg.classList.remove("is-changing");
    };

    window.clearTimeout(lbSwapTimer);
    if (animate && !reducedMotion.matches) {
      lbImg.classList.add("is-changing");
      lbSwapTimer = window.setTimeout(apply, 140);
    } else {
      apply();
    }
  }

  function openLightbox(itemsList, startIndex, openerEl) {
    if (!lightbox || !itemsList.length) return;
    lbItems = itemsList;
    lbOpener = openerEl;
    const multi = itemsList.length > 1;
    if (lbPrev) lbPrev.hidden = !multi;
    if (lbNext) lbNext.hidden = !multi;
    renderLightbox(startIndex, false);
    lightbox.showModal();
  }

  if (lightbox) {
    lbPrev?.addEventListener("click", () => renderLightbox(lbIndex - 1, true));
    lbNext?.addEventListener("click", () => renderLightbox(lbIndex + 1, true));
    lbClose?.addEventListener("click", () => lightbox.close());

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener("close", () => {
      lbOpener?.focus({ preventScroll: true });
    });

    lightbox.addEventListener("keydown", (event) => {
      if (lbItems.length < 2) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        renderLightbox(lbIndex - 1, true);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        renderLightbox(lbIndex + 1, true);
      }
    });

    let startX = null;
    lbStage?.addEventListener("pointerdown", (e) => {
      startX = e.clientX;
    });
    lbStage?.addEventListener("pointerup", (e) => {
      if (startX === null || lbItems.length < 2) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) {
        renderLightbox(lbIndex + (dx < 0 ? 1 : -1), true);
      }
    });
  }

  // ========================================================================
  // PORTAFOLIO INTERACTIVO EN PRIMER PLANO
  // ========================================================================

  const wall = document.querySelector("[data-portfolio-wall]");
  const subfiltersEl = document.querySelector("[data-subfilters]");
  const universeTabs = Array.from(document.querySelectorAll("[data-filter-universe]"));

  let activeUniverse = "all";
  let activeGroup = "all";
  let syncChatUniverse = null;

  // Actualizar contadores reales desde los datos
  const countMap = {
    all: works.length,
    vestidos: works.filter((w) => w.universe === "vestidos").length,
    fantasia: works.filter((w) => w.universe === "fantasia").length,
  };
  Object.entries(countMap).forEach(([key, val]) => {
    const el = document.querySelector(`[data-count="${key}"]`);
    if (el) el.textContent = String(val);
  });

  const orderIndex = new Map(featuredOrder.map((id, i) => [id, i]));
  const orderedAllWorks = [...works].sort((a, b) => {
    const ia = orderIndex.has(a.id) ? orderIndex.get(a.id) : 999;
    const ib = orderIndex.has(b.id) ? orderIndex.get(b.id) : 999;
    return ia - ib;
  });

  function updateHeaderActiveState(inProcessSection = false) {
    navFilterLinks.forEach((link) => {
      const match = !inProcessSection && link.dataset.navFilter === activeUniverse;
      if (match) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
    if (navProcessLink) {
      if (inProcessSection) {
        navProcessLink.setAttribute("aria-current", "true");
      } else {
        navProcessLink.removeAttribute("aria-current");
      }
    }
  }

  function renderOccasionChips() {
    if (!subfiltersEl) return;
    const pool =
      activeUniverse === "all"
        ? orderedAllWorks
        : works.filter((w) => w.universe === activeUniverse);

    const groups = Array.from(new Set(pool.map((w) => w.group).filter(Boolean)));
    if (groups.length <= 1) {
      subfiltersEl.hidden = true;
      subfiltersEl.replaceChildren();
      return;
    }

    subfiltersEl.hidden = false;
    const buttons = ["all", ...groups].map((grp) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "occasion-chip";
      const selected = grp === activeGroup;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-pressed", String(selected));
      btn.textContent = grp === "all" ? "Todas" : grp;
      btn.addEventListener("click", () => {
        if (activeGroup === grp) return;
        activeGroup = grp;
        renderOccasionChips();
        renderPortfolioWall();
      });
      return btn;
    });

    subfiltersEl.replaceChildren(...buttons);
  }

  function renderPortfolioWall() {
    if (!wall) return;
    const baseList = activeUniverse === "all" ? orderedAllWorks : works;
    const filtered = baseList.filter((w) => {
      const uOk = activeUniverse === "all" || w.universe === activeUniverse;
      const gOk = activeGroup === "all" || w.group === activeGroup;
      return uOk && gOk;
    });

    if (filtered.length <= 2) {
      wall.dataset.layout = "pair";
    } else if (filtered.length <= 6) {
      wall.dataset.layout = "compact";
    } else {
      delete wall.dataset.layout;
    }

    const cards = filtered.map((item, idx) => {
      const card = document.createElement("figure");
      card.className = "work-card";
      card.style.animationDelay = `${Math.min(idx, 7) * 28}ms`;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "work-photo-btn";
      btn.setAttribute("aria-label", `Ampliar fotografía: ${item.title}`);
      btn.setAttribute("aria-haspopup", "dialog");

      btn.append(
        createWorkImg(
          item,
          "(max-width: 680px) 47vw, (max-width: 1040px) 31vw, 23vw",
          idx < 4
        )
      );

      const pill = document.createElement("span");
      pill.className = "work-pill";
      pill.dataset.universe = item.universe;
      pill.textContent = activeUniverse === "all" ? universeLabel(item.universe) : item.group;
      btn.append(pill);

      btn.addEventListener("click", () => {
        openLightbox(filtered, idx, btn);
      });

      const caption = document.createElement("figcaption");
      caption.className = "work-caption";

      const h2 = document.createElement("h2");
      h2.textContent = item.title;

      const meta = document.createElement("span");
      meta.textContent =
        activeUniverse === "all"
          ? `${universeLabel(item.universe)} · ${item.group}`
          : item.group;

      caption.append(h2, meta);
      card.append(btn, caption);
      return card;
    });

    wall.replaceChildren(...cards);
  }

  function setPortfolioFilter(nextUniverse) {
    const valid =
      nextUniverse === "vestidos" || nextUniverse === "fantasia" ? nextUniverse : "all";
    activeUniverse = valid;
    activeGroup = "all";

    universeTabs.forEach((tab) => {
      const selected = tab.dataset.filterUniverse === valid;
      tab.classList.toggle("is-selected", selected);
      tab.setAttribute("aria-pressed", String(selected));
    });

    updateHeaderActiveState(false);
    renderOccasionChips();
    renderPortfolioWall();

    if ((valid === "vestidos" || valid === "fantasia") && syncChatUniverse) {
      syncChatUniverse(valid);
    }
  }

  universeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setPortfolioFilter(tab.dataset.filterUniverse || "all");
    });
  });

  navFilterLinks.forEach((link) => {
    link.addEventListener("click", () => {
      setPortfolioFilter(link.dataset.navFilter || "all");
    });
  });

  document.querySelectorAll("[data-filter-trigger]").forEach((el) => {
    el.addEventListener("click", () => {
      setPortfolioFilter(el.dataset.filterTrigger || "all");
    });
  });

  // ========================================================================
  // SIMULADOR COMPACTO DE WHATSAPP (#proceso) CON TRABAJO REAL
  // ========================================================================

  function mountServiceChat(section) {
    const viewport = section.querySelector("[data-chat-viewport]");
    const messagesList = section.querySelector("[data-chat-messages]");
    const stepButtons = Array.from(section.querySelectorAll("[data-step-btn]"));
    const exampleButtons = Array.from(section.querySelectorAll("[data-example]"));
    const measureButtons = Array.from(section.querySelectorAll("[data-measure]"));
    const measureDesc = section.querySelector("[data-step-measure-desc]");
    const prevBtn = section.querySelector("[data-chat-prev]");
    const nextBtn = section.querySelector("[data-chat-next]");
    const dynamicWaLinks = document.querySelectorAll("[data-contact-whatsapp]");

    const totalSteps = stepButtons.length;
    let currentUniverse = "vestidos";
    let currentMeasure = "taller";
    let currentStep = 1; // Muestra desde el inicio la idea + foto real + respuesta de diseño
    let bubbles = [];

    function syncStepUI() {
      stepButtons.forEach((btn, idx) => {
        const active = idx === currentStep;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      if (prevBtn) prevBtn.disabled = currentStep === 0;
      if (nextBtn) nextBtn.disabled = currentStep >= totalSteps - 1;

      bubbles.forEach((b) => {
        b.hidden = Number(b.dataset.step) > currentStep;
      });

      if (viewport) {
        viewport.scrollTo({
          top: viewport.scrollHeight,
          behavior: reducedMotion.matches ? "instant" : "smooth",
        });
      }
    }

    function buildChat(universe, measureMode, keepStep = false) {
      currentUniverse = universe;
      currentMeasure = measureMode;
      section.dataset.universe = universe;

      const data = JAWI_CONTACT[universe];
      if (!data) return;

      exampleButtons.forEach((btn) => {
        const selected = btn.dataset.example === universe;
        btn.classList.toggle("is-selected", selected);
        btn.setAttribute("aria-pressed", String(selected));
      });

      measureButtons.forEach((btn) => {
        const selected = btn.dataset.measure === measureMode;
        btn.classList.toggle("is-selected", selected);
        btn.setAttribute("aria-pressed", String(selected));
      });

      const atWorkshop = measureMode === "taller";
      if (measureDesc) {
        measureDesc.textContent = atWorkshop
          ? "Agendamos cita en nuestro taller."
          : "Coordinamos visita privada a tu hogar.";
      }

      const suffix = atWorkshop
        ? "Me gustaría agendar cita en el taller para la toma de medidas."
        : "Quisiera consultar disponibilidad para toma de medidas a domicilio.";
      const composed = `${data.message} ${suffix}`;
      dynamicWaLinks.forEach((link) => {
        link.href = buildWhatsAppUrl(composed);
      });

      const refWork =
        works.find((w) => w.id === data.reference) ||
        works.find((w) => w.universe === universe);

      const script = [
        { step: 0, speaker: "Cliente", text: data.idea },
        ...(refWork
          ? [{ step: 0, speaker: "Cliente", text: data.photo, work: refWork }]
          : []),
        { step: 1, speaker: "Jawi", text: data.design },
        {
          step: 1,
          speaker: "Jawi",
          text: atWorkshop
            ? "Te esperamos con cita previa en nuestro taller sin costo adicional."
            : "Compártenos tu zona o colonia para agendar la visita a domicilio.",
        },
        { step: 2, speaker: "Jawi", text: data.quote },
        { step: 3, speaker: "Jawi", text: data.delivery },
      ];

      bubbles = script.map((entry) => {
        const box = document.createElement("div");
        box.className = "chat-bubble";
        box.dataset.speaker = entry.speaker;
        box.dataset.step = String(entry.step);

        const head = document.createElement("span");
        head.className = "chat-bubble-head";
        head.textContent = entry.speaker === "Jawi" ? "Taller Jawi" : "Tú";

        const body = document.createElement("p");
        body.textContent = entry.text;
        box.append(head, body);

        if (entry.work) {
          const mediaWrap = document.createElement("div");
          mediaWrap.className = "chat-bubble-photo";
          mediaWrap.append(createWorkImg(entry.work, "150px", false));
          box.append(mediaWrap);
        }

        return box;
      });

      messagesList.replaceChildren(...bubbles);
      if (!keepStep) currentStep = 1;
      syncStepUI();
    }

    stepButtons.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        currentStep = idx;
        syncStepUI();
      });
    });

    exampleButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.example === currentUniverse) return;
        buildChat(btn.dataset.example, currentMeasure, false);
      });
    });

    measureButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.measure === currentMeasure) return;
        currentStep = Math.max(currentStep, 1);
        buildChat(currentUniverse, btn.dataset.measure, true);
      });
    });

    prevBtn?.addEventListener("click", () => {
      currentStep = Math.max(0, currentStep - 1);
      syncStepUI();
    });

    nextBtn?.addEventListener("click", () => {
      currentStep = Math.min(totalSteps - 1, currentStep + 1);
      syncStepUI();
    });

    syncChatUniverse = (universe) => {
      if (universe !== currentUniverse && JAWI_CONTACT[universe]) {
        buildChat(universe, currentMeasure, true);
      }
    };

    buildChat("vestidos", "taller", false);
  }

  if (processSection) mountServiceChat(processSection);

  // ========================================================================
  // ESTADO INICIAL SEGÚN URL (?universo= o #vestidos / #fantasia) Y SCROLL
  // ========================================================================

  function applyUrlFilter() {
    const paramUniverse = new URLSearchParams(location.search).get("universo");
    const hash = location.hash.toLowerCase();
    if (paramUniverse === "vestidos" || hash === "#vestidos") {
      setPortfolioFilter("vestidos");
    } else if (paramUniverse === "fantasia" || hash === "#fantasia") {
      setPortfolioFilter("fantasia");
    } else {
      setPortfolioFilter("all");
    }
  }
  applyUrlFilter();

  window.addEventListener("hashchange", () => {
    const hash = location.hash.toLowerCase();
    if (hash === "#vestidos") setPortfolioFilter("vestidos");
    else if (hash === "#fantasia") setPortfolioFilter("fantasia");
  });

  let rafId = null;
  function onScroll() {
    rafId = null;
    const scrollY = window.scrollY || window.pageYOffset;

    if (processSection) {
      const rect = processSection.getBoundingClientRect();
      updateHeaderActiveState(rect.top <= window.innerHeight * 0.42);
    }

    if (floatingWa) {
      const showBase = scrollY > 260;
      const phoneRect = phoneFrameEl ? phoneFrameEl.getBoundingClientRect() : null;
      const phoneVisible = phoneRect
        ? phoneRect.top < window.innerHeight * 0.88 && phoneRect.bottom > window.innerHeight * 0.12
        : false;
      floatingWa.classList.toggle("is-visible", showBase && !phoneVisible);
    }
  }

  window.addEventListener(
    "scroll",
    () => {
      if (rafId === null) rafId = window.requestAnimationFrame(onScroll);
    },
    { passive: true }
  );
  onScroll();
})();
