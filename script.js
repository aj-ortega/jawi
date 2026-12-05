// ==========================================================================
// JAWI — Motor Interactivo Single-Page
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
  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  root.classList.add("tone-sync");
  if ("IntersectionObserver" in window) {
    root.classList.add("has-motion");
  }

  // Inicializar enlaces de WhatsApp
  function syncStaticWhatsAppLinks() {
    document.querySelectorAll(".whatsapp-link").forEach((link) => {
      const message = link.dataset.message || "Hola Jawi, quiero más información.";
      link.href = buildWhatsAppUrl(message);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    });
  }
  syncStaticWhatsAppLinks();

  // Resolver URLs de fotografías del portafolio
  function resolvePhotoSrc(universe, photo, useSmall = false) {
    if (useSmall) {
      if (photo.smallSrc) return photo.smallSrc;
      if (photo.small) return `public/images/${universe}/${photo.small}`;
    }
    if (photo.src) return photo.src;
    return `public/images/${universe}/${photo.file}`;
  }

  function createPortfolioImg(universe, photo, sizes) {
    const img = document.createElement("img");
    img.alt = photo.alt || "";
    img.width = photo.width;
    img.height = photo.height;
    img.loading = "lazy";
    img.decoding = "async";
    if (photo.position) {
      img.style.objectPosition = photo.position;
    }
    const fullUrl = resolvePhotoSrc(universe, photo, false);
    const smallUrl = resolvePhotoSrc(universe, photo, true);
    if ((photo.small || photo.smallSrc) && photo.smallWidth) {
      img.sizes = sizes;
      img.srcset = `${smallUrl} ${photo.smallWidth}w, ${fullUrl} ${photo.width}w`;
    }
    img.src = fullUrl;
    return img;
  }

  // ========================================================================
  // NAVEGACIÓN FLOTANTE, GLIDER ACTIVO, TONOS Y BARRA DE PROGRESO
  // ========================================================================

  const header = document.getElementById("site-header");
  const nav = document.getElementById("site-nav");
  const navGlider = document.getElementById("nav-glider");
  const scrollBar = document.getElementById("scroll-thread-bar");
  const floatingWa = document.getElementById("floating-wa");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const phoneFrameEl = document.querySelector(".phone-frame");

  const TONE_HEX = {
    marfil: "#FAF7F2",
    ceremonia: "#F3EEE6",
    fantasia: "#0F2A4A",
    atelier: "#FAF7F2",
    jawi: "#C2E1FD",
    perla: "#E9E2D6",
  };

  const navItems = nav
    ? Array.from(nav.querySelectorAll("[data-nav-link]"))
        .map((link) => ({
          link,
          section: document.getElementById(link.hash.slice(1)),
        }))
        .filter((item) => item.section)
    : [];

  const toneSections = Array.from(
    document.querySelectorAll("[data-tone]")
  ).filter((el) => el.matches(".hero-section, .chapter, .site-footer"));

  let activeNavLink = navItems[0]?.link || null;
  let scrollRaf = null;

  function moveNavGlider(targetLink) {
    if (!nav || !navGlider || !targetLink) return;
    const navRect = nav.getBoundingClientRect();
    const linkRect = targetLink.getBoundingClientRect();
    if (navRect.width === 0 || linkRect.width === 0) return;
    const offsetLeft = linkRect.left - navRect.left;
    navGlider.style.width = `${linkRect.width}px`;
    navGlider.style.transform = `translate3d(${offsetLeft}px, 0, 0)`;
    nav.classList.add("has-glider");
  }

  function updateScrollState() {
    scrollRaf = null;
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

    if (scrollBar) {
      scrollBar.style.transform = `scaleX(${progress.toFixed(4)})`;
    }

    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 24);
    }

    // Sincronizar tono cromático según la sección dominante en pantalla
    const probeLine = window.innerHeight * 0.52;
    let nextTone = "marfil";
    for (const section of toneSections) {
      if (section.getBoundingClientRect().top > probeLine) break;
      nextTone = section.dataset.tone || nextTone;
    }
    if (root.dataset.tone !== nextTone) {
      root.dataset.tone = nextTone;
      if (themeMeta && TONE_HEX[nextTone]) {
        themeMeta.setAttribute("content", TONE_HEX[nextTone]);
      }
    }

    // Actualizar enlace activo del menú single-page
    const navProbe = window.innerHeight * 0.38;
    let nextLink = navItems[0]?.link || null;
    for (const { link, section } of navItems) {
      if (section.getBoundingClientRect().top <= navProbe) {
        nextLink = link;
      } else {
        break;
      }
    }

    if (nextLink && nextLink !== activeNavLink) {
      activeNavLink?.removeAttribute("aria-current");
      nextLink.setAttribute("aria-current", "location");
      activeNavLink = nextLink;
      moveNavGlider(nextLink);
    }

    // Mostrar u ocultar botón flotante de WhatsApp inteligentemente
    if (floatingWa) {
      const pastHero = scrollY > 440;
      const phoneRect = phoneFrameEl ? phoneFrameEl.getBoundingClientRect() : null;
      const phoneWhatsappVisible = phoneRect
        ? phoneRect.top < window.innerHeight * 0.85 && phoneRect.bottom > window.innerHeight * 0.15
        : false;
      floatingWa.classList.toggle("is-visible", pastHero && !phoneWhatsappVisible);
    }
  }

  function queueScrollUpdate() {
    if (scrollRaf === null) {
      scrollRaf = window.requestAnimationFrame(updateScrollState);
    }
  }

  window.addEventListener("scroll", queueScrollUpdate, { passive: true });
  window.addEventListener("resize", () => {
    queueScrollUpdate();
    if (activeNavLink) moveNavGlider(activeNavLink);
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (activeNavLink) moveNavGlider(activeNavLink);
    });
  }

  // Menú móvil desplegable
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");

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
      if (!mobileDrawer.hidden && !header.contains(event.target)) {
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
  // SISTEMA DE REVELADO AL HACER SCROLL (INTERSECTION OBSERVER)
  // ========================================================================

  const revealObserver =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              entry.target.classList.add("is-in-view");
              revealObserver.unobserve(entry.target);
            });
          },
          { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
        )
      : null;

  function observeReveals(scope = document) {
    if (!revealObserver) return;
    scope.querySelectorAll("[data-reveal]:not(.is-in-view)").forEach((el) => {
      revealObserver.observe(el);
    });
  }

  // ========================================================================
  // GALERÍAS LOOKBOOK (SIN MODAL)
  // ========================================================================

  function mountCollectionGallery(section) {
    const universe = section.dataset.universe;
    const works = JAWI_PORTFOLIO[universe] || [];
    const grid = section.querySelector("[data-work-grid]");
    if (!grid) return;

    const frames = works.flatMap((work) =>
      work.photos.map((photo) => ({ universe, work, photo }))
    );

    if (!frames.length) {
      const empty = document.createElement("p");
      empty.textContent = "Próximamente nuevas piezas en esta colección.";
      grid.append(empty);
      return;
    }

    frames.forEach((frame, index) => {
      const card = document.createElement("figure");
      card.className = "lookbook-card";
      card.dataset.reveal = "card";
      card.style.transitionDelay = `${(index % 3) * 70}ms`;

      const displayTitle = frame.photo.caption || frame.work.title;

      const mediaWrap = document.createElement("div");
      mediaWrap.className = "lookbook-media";
      mediaWrap.dataset.fit = frame.photo.fit || "cover";
      if (frame.photo.aspect) {
        mediaWrap.dataset.aspect = frame.photo.aspect;
      }

      mediaWrap.append(
        createPortfolioImg(universe, frame.photo, "(max-width: 780px) 92vw, 52vw")
      );

      const caption = document.createElement("figcaption");
      caption.className = "lookbook-caption";

      const meta = document.createElement("div");
      meta.className = "lookbook-meta";
      const h3 = document.createElement("h3");
      h3.textContent = displayTitle;
      meta.append(h3);

      if (frame.photo.detail) {
        const detail = document.createElement("p");
        detail.textContent = frame.photo.detail;
        meta.append(detail);
      }

      const tag = document.createElement("span");
      tag.className = "lookbook-tag";
      tag.textContent = frame.work.category;

      caption.append(meta, tag);
      card.append(mediaWrap, caption);
      grid.append(card);
    });
  }

  document.querySelectorAll("[data-work-gallery]").forEach(mountCollectionGallery);

  // ========================================================================
  // ARCHIVO REAL DEL TALLER: TRABAJO HECHO POR NOSOTROS (#nuestro-trabajo)
  // ========================================================================

  function mountOurWorkSection(section) {
    const grid = section.querySelector("[data-craft-grid]");
    const subfiltersEl = section.querySelector("[data-craft-subfilters]");
    const primaryTabs = Array.from(section.querySelectorAll("[data-craft-universe]"));
    const items = typeof JAWI_OUR_WORK !== "undefined" ? JAWI_OUR_WORK : [];
    if (!grid || !items.length) return;

    let activeUniverse = "all";
    let activeGroup = "all";

    function universeLabel(universe) {
      return universe === "vestidos" ? "Vestidos" : "Fantasía";
    }

    function renderSubfilters() {
      if (!subfiltersEl) return;
      const scopeItems =
        activeUniverse === "all"
          ? items
          : items.filter((it) => it.universe === activeUniverse);

      const groups = Array.from(new Set(scopeItems.map((it) => it.group).filter(Boolean)));
      if (groups.length <= 1) {
        subfiltersEl.hidden = true;
        subfiltersEl.replaceChildren();
        return;
      }

      subfiltersEl.hidden = false;
      const chips = ["all", ...groups].map((grp) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "craft-chip";
        const selected = grp === activeGroup;
        btn.classList.toggle("is-selected", selected);
        btn.setAttribute("aria-pressed", String(selected));
        btn.textContent = grp === "all" ? "Todas las ocasiones" : grp;
        btn.addEventListener("click", () => {
          if (activeGroup === grp) return;
          activeGroup = grp;
          renderSubfilters();
          renderCards();
        });
        return btn;
      });

      subfiltersEl.replaceChildren(...chips);
    }

    function renderCards() {
      const filtered = items.filter((it) => {
        const matchUniverse = activeUniverse === "all" || it.universe === activeUniverse;
        const matchGroup = activeGroup === "all" || it.group === activeGroup;
        return matchUniverse && matchGroup;
      });

      if (filtered.length <= 2) {
        grid.dataset.layout = "pair";
      } else if (filtered.length <= 6) {
        grid.dataset.layout = "compact";
      } else {
        delete grid.dataset.layout;
      }

      const cards = filtered.map((it, idx) => {
        const card = document.createElement("figure");
        card.className = "craft-card";
        card.style.animationDelay = `${Math.min(idx, 8) * 35}ms`;

        const mediaWrap = document.createElement("div");
        mediaWrap.className = "craft-print-btn";

        mediaWrap.append(
          createPortfolioImg(
            it.universe,
            it,
            "(max-width: 640px) 92vw, (max-width: 980px) 46vw, 31vw"
          )
        );

        const badge = document.createElement("span");
        badge.className = "craft-universe-pill";
        badge.dataset.universe = it.universe;
        badge.textContent = universeLabel(it.universe);

        mediaWrap.append(badge);

        const caption = document.createElement("figcaption");
        caption.className = "craft-caption";

        const top = document.createElement("div");
        top.className = "craft-caption-top";

        const h3 = document.createElement("h3");
        h3.textContent = it.title;

        const grp = document.createElement("span");
        grp.className = "craft-group-label";
        grp.textContent = it.group;

        top.append(h3, grp);
        caption.append(top);

        if (it.detail) {
          const desc = document.createElement("p");
          desc.textContent = it.detail;
          caption.append(desc);
        }

        card.append(mediaWrap, caption);
        return card;
      });

      grid.replaceChildren(...cards);
      queueScrollUpdate();
    }

    function setUniverseFilter(nextUniverse) {
      activeUniverse = nextUniverse;
      activeGroup = "all";
      primaryTabs.forEach((tab) => {
        const selected = tab.dataset.craftUniverse === nextUniverse;
        tab.classList.toggle("is-selected", selected);
        tab.setAttribute("aria-pressed", String(selected));
      });
      renderSubfilters();
      renderCards();
    }

    primaryTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.craftUniverse || "all";
        if (target === activeUniverse && activeGroup === "all") return;
        setUniverseFilter(target);
      });
    });

    document.querySelectorAll("[data-jump-work]").forEach((link) => {
      link.addEventListener("click", () => {
        const targetUniverse = link.dataset.jumpWork;
        if (targetUniverse) {
          setUniverseFilter(targetUniverse);
        }
      });
    });

    setUniverseFilter("all");
  }

  const ourWorkSection = document.querySelector("[data-our-work]");
  if (ourWorkSection) mountOurWorkSection(ourWorkSection);

  observeReveals(document);

  // ========================================================================
  // SIMULADOR DE CHAT INTERACTIVO (#proceso)
  // ========================================================================

  function mountProcessChat(section) {
    const introEl = section.querySelector("[data-chat-intro]");
    const viewport = section.querySelector("[data-chat-viewport]");
    const messagesList = section.querySelector("[data-chat-messages]");
    const typingEl = section.querySelector("[data-chat-typing]");
    const stepButtons = Array.from(section.querySelectorAll("[data-step-btn]"));
    const exampleButtons = Array.from(section.querySelectorAll("[data-example]"));
    const measureButtons = Array.from(section.querySelectorAll("[data-measure]"));
    const measureDesc = section.querySelector("[data-step-measure-desc]");
    const prevBtn = section.querySelector("[data-chat-prev]");
    const nextBtn = section.querySelector("[data-chat-next]");
    const replayBtn = section.querySelector("[data-chat-replay]");
    const dynamicWaLinks = document.querySelectorAll("[data-contact-whatsapp]");

    const totalSteps = stepButtons.length;
    let currentUniverse = "vestidos";
    let currentMeasure = "taller";
    let currentStep = 0;
    let bubbles = [];
    let visibleCount = 1;
    let animTimer = null;
    let autoPlayTimer = null;
    let hasAutoStarted = false;

    function clearTimers() {
      window.clearTimeout(animTimer);
      window.clearTimeout(autoPlayTimer);
      typingEl.hidden = true;
    }

    function syncStepControlsUI() {
      stepButtons.forEach((btn, idx) => {
        const active = idx === currentStep;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      if (prevBtn) prevBtn.disabled = currentStep === 0;
      const atEnd = currentStep >= totalSteps - 1;
      if (nextBtn) nextBtn.hidden = atEnd;
      if (replayBtn) replayBtn.hidden = !atEnd;
    }

    function goalBubbleCountForStep(stepIndex) {
      let goal = 1;
      bubbles.forEach((bubble, idx) => {
        if (Number(bubble.dataset.step) <= stepIndex) {
          goal = idx + 1;
        }
      });
      return goal;
    }

    function scrollChatToBottom(smooth = true) {
      if (!viewport) return;
      viewport.scrollTo({
        top: viewport.scrollHeight,
        behavior: smooth && !reducedMotion.matches ? "smooth" : "instant",
      });
    }

    function animateTowardsStep(stepIndex) {
      window.clearTimeout(animTimer);
      typingEl.hidden = true;
      const goal = goalBubbleCountForStep(stepIndex);

      if (reducedMotion.matches || goal <= visibleCount) {
        bubbles.forEach((b, idx) => {
          b.hidden = idx >= goal;
        });
        visibleCount = goal;
        scrollChatToBottom(false);
        return;
      }

      function revealNext() {
        if (visibleCount >= goal) return;
        const nextBubble = bubbles[visibleCount];
        typingEl.dataset.speaker = nextBubble.dataset.speaker;
        typingEl.hidden = false;
        scrollChatToBottom(true);

        animTimer = window.setTimeout(() => {
          typingEl.hidden = true;
          nextBubble.hidden = false;
          visibleCount += 1;
          scrollChatToBottom(true);
          if (visibleCount < goal) {
            animTimer = window.setTimeout(revealNext, 300);
          }
        }, 460);
      }

      revealNext();
    }

    function goToStep(stepIndex, stopAuto = true) {
      if (stopAuto) window.clearTimeout(autoPlayTimer);
      currentStep = Math.max(0, Math.min(totalSteps - 1, stepIndex));
      syncStepControlsUI();
      animateTowardsStep(currentStep);
    }

    function buildConversation(universe, measureMode) {
      clearTimers();
      currentUniverse = universe;
      currentMeasure = measureMode;
      section.dataset.universe = universe;

      const data = JAWI_CONTACT[universe];
      if (introEl && data) introEl.textContent = data.intro;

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
          ? "Te recibimos con cita previa en nuestro taller para tomar tus medidas."
          : "Coordinamos una visita privada a tu domicilio según tu ubicación.";
      }

      const measureSuffix = atWorkshop
        ? "Me gustaría agendar cita en el taller para la toma de medidas."
        : "Quisiera consultar disponibilidad y costo adicional para toma de medidas a domicilio.";
      const composedMessage = `${data.message} ${measureSuffix}`;

      dynamicWaLinks.forEach((link) => {
        link.href = buildWhatsAppUrl(composedMessage);
      });

      const works = JAWI_PORTFOLIO[universe] || [];
      const refPhoto =
        works.find((w) => w.id === data.reference)?.photos[0] ||
        works.find((w) => w.photos.length)?.photos[0];

      const script = [
        { step: 0, speaker: "Cliente", text: data.idea },
        ...(refPhoto
          ? [{ step: 1, speaker: "Cliente", text: data.photo, photo: refPhoto }]
          : []),
        { step: 2, speaker: "Jawi", text: data.design },
        {
          step: 2,
          speaker: "Cliente",
          text: atWorkshop
            ? "¿Puedo pasar al taller esta semana para la toma de medidas?"
            : "¿Pueden venir a mi domicilio para tomarme las medidas?",
        },
        {
          step: 2,
          speaker: "Jawi",
          text: atWorkshop
            ? "¡Claro que sí! Dinos qué horario te acomoda y reservamos tu cita sin costo adicional."
            : "¡Por supuesto! Compártenos tu colonia o zona para confirmar cobertura y el costo de visita.",
        },
        { step: 3, speaker: "Jawi", text: data.quote },
        { step: 4, speaker: "Jawi", text: data.sewing },
        { step: 5, speaker: "Jawi", text: data.delivery },
      ];

      bubbles = script.map((entry, idx) => {
        const box = document.createElement("div");
        box.className = "chat-bubble";
        box.dataset.speaker = entry.speaker;
        box.dataset.step = String(entry.step);
        box.hidden = !reducedMotion.matches && idx > 0;

        const head = document.createElement("span");
        head.className = "chat-bubble-head";
        head.textContent = entry.speaker === "Jawi" ? "Taller Jawi" : "Tú";

        const body = document.createElement("p");
        body.textContent = entry.text;

        box.append(head, body);

        if (entry.photo) {
          const mediaWrap = document.createElement("div");
          mediaWrap.className = "chat-bubble-photo";
          mediaWrap.append(createPortfolioImg(universe, entry.photo, "180px"));
          box.append(mediaWrap);
        }

        const meta = document.createElement("span");
        meta.className = "chat-bubble-meta";
        meta.setAttribute("aria-hidden", "true");
        meta.innerHTML = `<span class="chat-checks">✓✓</span>`;
        box.append(meta);

        return box;
      });

      messagesList.replaceChildren(...bubbles);
      visibleCount = reducedMotion.matches ? bubbles.length : 1;
      currentStep = reducedMotion.matches ? totalSteps - 1 : 0;
      syncStepControlsUI();
      viewport?.scrollTo({ top: 0, behavior: "instant" });
    }

    function startGentleTour() {
      if (reducedMotion.matches) {
        goToStep(totalSteps - 1, true);
        return;
      }
      buildConversation(currentUniverse, currentMeasure);

      function advanceAuto() {
        if (currentStep >= totalSteps - 1) return;
        goToStep(currentStep + 1, false);
        const waitMs = currentStep === 2 ? 2700 : 1950;
        autoPlayTimer = window.setTimeout(advanceAuto, waitMs);
      }

      autoPlayTimer = window.setTimeout(advanceAuto, 1100);
    }

    stepButtons.forEach((btn, idx) => {
      btn.addEventListener("click", () => goToStep(idx, true));
    });

    exampleButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.example === currentUniverse) return;
        buildConversation(btn.dataset.example, currentMeasure);
        goToStep(1, true);
      });
    });

    measureButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.measure === currentMeasure) return;
        buildConversation(currentUniverse, btn.dataset.measure);
        goToStep(2, true);
      });
    });

    prevBtn?.addEventListener("click", () => goToStep(currentStep - 1, true));
    nextBtn?.addEventListener("click", () => goToStep(currentStep + 1, true));
    replayBtn?.addEventListener("click", () => startGentleTour());

    document.querySelectorAll("[data-contact-choice]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const chosen = trigger.dataset.contactChoice;
        if (chosen && JAWI_CONTACT[chosen] && chosen !== currentUniverse) {
          buildConversation(chosen, currentMeasure);
        }
      });
    });

    const urlUniverse = new URLSearchParams(location.search).get("universo");
    const hashUniverse = location.hash.includes("fantasia")
      ? "fantasia"
      : location.hash.includes("vestidos")
        ? "vestidos"
        : null;
    const initialUniverse =
      (urlUniverse && JAWI_CONTACT[urlUniverse] && urlUniverse) ||
      hashUniverse ||
      "vestidos";

    buildConversation(initialUniverse, "taller");

    if ("IntersectionObserver" in window && viewport) {
      const phoneObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && !hasAutoStarted) {
            hasAutoStarted = true;
            startGentleTour();
            phoneObserver.disconnect();
          }
        },
        { threshold: 0.45 }
      );
      phoneObserver.observe(viewport);
    }
  }

  const processSection = document.querySelector("[data-work-contact]");
  if (processSection) mountProcessChat(processSection);

  // Estado inicial de cabecera y revelados visibles al cargar
  updateScrollState();
  if (activeNavLink) moveNavGlider(activeNavLink);
})();
