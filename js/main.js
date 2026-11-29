document.addEventListener('DOMContentLoaded', () => {
  initFullScreenMenu();
  initWhatsAppWidget();
  initManifestoReveal();
  initServicesWheel();
});

/* ================= 1. MENÚ PANTALLA COMPLETA ================= */
function initFullScreenMenu() {
  const menuToggle = document.getElementById('menuToggle');
  const fullScreenMenu = document.getElementById('fullScreenMenu');
  const navbar = document.getElementById('navbar');
  const menuLinks = document.querySelectorAll('.menu-link');

  if (!menuToggle || !fullScreenMenu || !navbar) return;

  function setMenuState(isOpen) {
    fullScreenMenu.classList.toggle('is-open', isOpen);
    navbar.classList.toggle('menu-open', isOpen);
    document.body.classList.toggle('no-scroll', isOpen);

    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');

    if (isOpen) {
      fullScreenMenu.removeAttribute('inert');
    } else {
      if (fullScreenMenu.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      fullScreenMenu.setAttribute('inert', '');
    }
  }

  menuToggle.addEventListener('click', () => {
    const willOpen = !fullScreenMenu.classList.contains('is-open');
    setMenuState(willOpen);
  });

  menuLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (fullScreenMenu.classList.contains('is-open')) {
        setMenuState(false);
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && fullScreenMenu.classList.contains('is-open')) {
      setMenuState(false);
      menuToggle.focus();
    }
  });
}

/* ================= 2. POPUP DE WHATSAPP ================= */
function initWhatsAppWidget() {
  const widget = document.getElementById('waWidget');
  const panel = document.getElementById('waPanel');
  const launcher = document.getElementById('waLauncher');
  const closeBtn = document.getElementById('waCloseBtn');
  const statusEl = document.getElementById('waStatus');
  const typingRow = document.getElementById('waTypingRow');
  const welcomeGroup = document.getElementById('waWelcomeGroup');
  const welcomeTimeEl = document.getElementById('waWelcomeTime');
  const sentList = document.getElementById('waSentList');
  const waBody = document.getElementById('waBody');
  const form = document.getElementById('waForm');
  const input = document.getElementById('waInput');
  const emojiBtn = document.getElementById('waEmojiBtn');
  const badge = document.getElementById('waBadge');
  const serviceButtons = widget ? widget.querySelectorAll('.wa-service-btn') : [];

  if (!widget || !panel || !launcher || !closeBtn || !form || !input) return;

  const phoneNumber = (widget.dataset.phone || '').replace(/\D/g, '');
  let hasWelcomed = false;
  let typingTimer = null;

  function formatTime(date = new Date()) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function scrollToBottom() {
    if (!waBody) return;
    requestAnimationFrame(() => {
      waBody.scrollTop = waBody.scrollHeight;
    });
  }

  function buildWhatsAppUrl(text) {
    const encoded = encodeURIComponent(text.trim());
    return phoneNumber
      ? `https://wa.me/${phoneNumber}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
  }

  function appendOutgoingBubble(text) {
    if (!sentList) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'wa-bubble wa-bubble--outgoing';

    const textEl = document.createElement('span');
    textEl.className = 'wa-outgoing-text';
    textEl.textContent = text;

    const metaEl = document.createElement('span');
    metaEl.className = 'wa-meta';
    metaEl.innerHTML = `${formatTime()} <span class="wa-ticks" aria-hidden="true">✓✓</span>`;

    wrapper.appendChild(textEl);
    wrapper.appendChild(metaEl);
    sentList.appendChild(wrapper);
    scrollToBottom();
  }

  function sendToWhatsApp(messageText) {
    const trimmed = messageText.trim();
    if (!trimmed) return;

    appendOutgoingBubble(trimmed);
    window.open(buildWhatsAppUrl(trimmed), '_blank', 'noopener,noreferrer');
  }

  function startWelcomeSequence() {
    if (!statusEl || !typingRow || !welcomeGroup) return;

    if (hasWelcomed) {
      statusEl.textContent = 'online';
      typingRow.classList.add('is-hidden');
      welcomeGroup.classList.remove('is-hidden');
      scrollToBottom();
      return;
    }

    statusEl.textContent = 'typing...';
    typingRow.classList.remove('is-hidden');
    welcomeGroup.classList.add('is-hidden');
    if (welcomeTimeEl) welcomeTimeEl.textContent = formatTime();

    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => {
      typingRow.classList.add('is-hidden');
      welcomeGroup.classList.remove('is-hidden');
      statusEl.textContent = 'online';
      hasWelcomed = true;
      scrollToBottom();
    }, 1400);
  }

  function setPanelOpen(isOpen) {
    panel.classList.toggle('is-open', isOpen);
    launcher.classList.toggle('is-open', isOpen);
    launcher.setAttribute('aria-expanded', String(isOpen));
    launcher.setAttribute(
      'aria-label',
      isOpen ? 'Cerrar chat de WhatsApp' : 'Abrir chat de WhatsApp'
    );

    if (isOpen) {
      panel.removeAttribute('inert');
      if (badge) badge.classList.add('is-hidden');
      startWelcomeSequence();
      setTimeout(() => {
        input.focus({ preventScroll: true });
      }, 260);
    } else {
      if (panel.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      panel.setAttribute('inert', '');
    }
  }

  launcher.addEventListener('click', () => {
    setPanelOpen(!panel.classList.contains('is-open'));
  });

  closeBtn.addEventListener('click', () => {
    setPanelOpen(false);
    launcher.focus();
  });

  serviceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const serviceName = btn.dataset.service || 'nuestros servicios';
      sendToWhatsApp(`Hola, me gustaría consultar por el servicio de ${serviceName}.`);
    });
  });

  if (emojiBtn) {
    emojiBtn.addEventListener('click', () => {
      input.value = `${input.value} 👋`.trimStart();
      input.focus();
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    sendToWhatsApp(text);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && panel.classList.contains('is-open')) {
      setPanelOpen(false);
      launcher.focus();
    }
  });
}

/* ================= 3. MANIFIESTO (REVELADO POR SCROLL) ================= */
function initManifestoReveal() {
  const container = document.getElementById('manifestoCopy');
  if (!container) return;

  const paragraphs = Array.from(container.querySelectorAll('.manifesto-paragraph'));
  const originalHTML = paragraphs.map((p) => p.innerHTML);
  let lineElements = [];

  function wrapWords(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const tokens = node.textContent.split(/(\s+)/);
      const frag = document.createDocumentFragment();
      tokens.forEach((token) => {
        if (!token) return;
        if (/^\s+$/.test(token)) {
          frag.appendChild(document.createTextNode(token));
        } else {
          const span = document.createElement('span');
          span.className = 'manifesto-word-probe';
          span.textContent = token;
          frag.appendChild(span);
        }
      });
      node.parentNode.replaceChild(frag, node);
    } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'SUP') {
      Array.from(node.childNodes).forEach(wrapWords);
    }
  }

  function buildVisualLines() {
    lineElements = [];

    paragraphs.forEach((p, idx) => {
      p.innerHTML = originalHTML[idx];
      wrapWords(p);

      const probes = Array.from(p.querySelectorAll('.manifesto-word-probe'));
      if (!probes.length) return;

      const lines = [];
      let currentLine = [];
      let lastTop = null;

      probes.forEach((word) => {
        const top = Math.round(word.getBoundingClientRect().top);
        if (lastTop === null || Math.abs(top - lastTop) <= 6) {
          currentLine.push(word);
        } else {
          lines.push(currentLine);
          currentLine = [word];
        }
        lastTop = top;
      });
      if (currentLine.length) lines.push(currentLine);

      const frag = document.createDocumentFragment();
      lines.forEach((wordsInLine, lineIdx) => {
        const lineSpan = document.createElement('span');
        lineSpan.className = 'manifesto-line';
        lineSpan.style.setProperty('--reveal', '0%');

        wordsInLine.forEach((w, wIdx) => {
          lineSpan.appendChild(document.createTextNode(w.textContent));
          if (wIdx < wordsInLine.length - 1) {
            lineSpan.appendChild(document.createTextNode(' '));
          }
        });

        frag.appendChild(lineSpan);
        if (lineIdx < lines.length - 1) {
          frag.appendChild(document.createTextNode(' '));
        }
        lineElements.push(lineSpan);
      });

      p.innerHTML = '';
      p.appendChild(frag);
    });

    updateScrollReveal();
  }

  function updateScrollReveal() {
    const vh = window.innerHeight;
    const startTrigger = vh * 0.82;
    const endTrigger = vh * 0.42;

    lineElements.forEach((line) => {
      const rect = line.getBoundingClientRect();
      const lineCenter = rect.top + rect.height * 0.5;
      const rawProgress = (startTrigger - lineCenter) / (startTrigger - endTrigger);
      const clamped = Math.max(0, Math.min(1, rawProgress));
      line.style.setProperty('--reveal', `${(clamped * 100).toFixed(1)}%`);
    });
  }

  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          updateScrollReveal();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(buildVisualLines, 150);
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(buildVisualLines);
  } else {
    window.addEventListener('load', buildVisualLines);
  }
}



/* ================= 4. SERVICIOS: RUEDA VERTICAL 3D (GIRA CON EL SCROLL) ================= */
function initServicesWheel() {
  const pin = document.getElementById('svPin');
  const inner = document.getElementById('svPinInner');
  const stage = document.getElementById('svStage');
  if (!pin || !inner || !stage) return;

  const cards = Array.from(stage.querySelectorAll('.sv-card'));
  const N = cards.length;
  if (!N) return;

  const STEP = 80;          // grados entre una tarjeta y la siguiente
  const PEEK = 0.15;        // cuánto asoman las tarjetas vecinas (fracción del alto)
  const SCROLL_PER_CARD = 0.75; // scroll necesario por tarjeta (en alturas de pantalla)
  const DWELL = 0.3;        // parte del recorrido en que cada tarjeta queda quieta y plana
  const SMOOTH = 0.14;      // suavizado del movimiento (0.05 = lento, 0.3 = rápido)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let H = 0;
  let stickyTop = 100;
  let pos = 0;              // posición animada de la rueda
  let target = 0;           // posición según el scroll
  let rafId = null;
  let isVisible = true;
  let activeIdx = -1;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  /* ---------- Geometría ---------- */
  function layout() {
    cards.forEach((c) => { c.style.height = ''; });
    H = Math.max(...cards.map((c) => c.offsetHeight));
    cards.forEach((c) => { c.style.height = `${H}px`; });

    const rad = (STEP * Math.PI) / 180;
    const R = ((H / 2) * (1 + Math.cos(rad)) + H * 0.03) / Math.sin(rad);
    const P = H * 3;

    // El escenario recorta la rueda: solo asoma una franja de la tarjeta anterior y la siguiente
    const peek = Math.round(H * PEEK);
    const stageH = H + peek * 2;
    stage.style.height = `${stageH}px`;
    stage.style.perspective = `${Math.round(P)}px`;
    cards.forEach((c) => { c.style.top = `${peek}px`; });
    stage.dataset.radius = String(R);

    // Zona fija: el escenario queda centrado en pantalla (debajo del menú)
    const navbar = document.getElementById('navbar');
    const navH = navbar ? navbar.offsetHeight : 80;
    stickyTop = Math.max(navH + 8, Math.round((window.innerHeight - stageH) / 2));
    inner.style.top = `${stickyTop}px`;

    // Altura del contenedor = escenario + recorrido de scroll
    const travel = Math.round(window.innerHeight * SCROLL_PER_CARD * (N - 1));
    pin.style.height = `${stageH + travel}px`;

    computeTarget();
    pos = target;
    render();
    syncMedia();
  }

  function render() {
    const R = parseFloat(stage.dataset.radius || '0');

    cards.forEach((card, i) => {
      let d = i - pos;
      const abs = Math.abs(d);

      card.style.transform =
        `translateZ(${R.toFixed(1)}px) rotateX(${(d * STEP).toFixed(2)}deg) translateZ(${(-R).toFixed(1)}px)`;
      card.style.zIndex = String(100 - Math.round(abs * 10));
      card.style.visibility = abs > 1.3 ? 'hidden' : 'visible';
    });
  }

  /* ---------- Scroll → posición de la rueda ---------- */
  function computeTarget() {
    const rect = pin.getBoundingClientRect();
    const range = Math.max(1, pin.offsetHeight - inner.offsetHeight);
    const progress = clamp((stickyTop - rect.top) / range, 0, 1);

    const x = progress * (N - 1);
    const i = Math.min(N - 2, Math.floor(x));
    const frac = x - i;

    // Cada tarjeta queda quieta un rato y gira en el tramo del medio
    const f = ease(clamp((frac - DWELL) / (1 - DWELL * 2), 0, 1));
    target = N > 1 ? i + f : 0;
  }

  /* ---------- Videos: solo se reproduce el de la tarjeta activa ---------- */
  function loadVideo(video) {
    if (video.dataset.loaded === 'true') return;
    video.src = video.dataset.src;
    video.dataset.loaded = 'true';
  }

  function syncMedia() {
    const idx = clamp(Math.round(pos), 0, N - 1);

    cards.forEach((card, i) => {
      const video = card.querySelector('.sv-video');
      const isActive = i === idx;

      card.style.pointerEvents = isActive ? 'auto' : 'none';
      card.setAttribute('aria-hidden', String(!isActive));
      const link = card.querySelector('.sv-card-arrow');
      if (link) link.tabIndex = isActive ? 0 : -1;

      if (!video) return;

      if (isActive && isVisible) {
        loadVideo(video);
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } else {
        video.pause();
        if (isVisible && Math.abs(i - idx) === 1) loadVideo(video); // precarga vecinas
      }
    });

    activeIdx = idx;
  }

  /* ---------- Animación suavizada ---------- */
  function tick() {
    rafId = null;
    const diff = target - pos;

    if (reduceMotion || Math.abs(diff) < 0.0008) {
      pos = target;
    } else {
      pos += diff * SMOOTH;
      rafId = requestAnimationFrame(tick);
    }

    render();
    if (clamp(Math.round(pos), 0, N - 1) !== activeIdx) syncMedia();
  }

  function requestTick() {
    if (rafId === null) rafId = requestAnimationFrame(tick);
  }

  function onScroll() {
    computeTarget();
    requestTick();
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layout, 120);
  });

  /* Pausar videos cuando la sección no se ve */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        isVisible = entries[0].isIntersecting;
        syncMedia();
      },
      { threshold: 0.1 }
    ).observe(stage);
  }

  layout();
}

/* ================= 5. GALERÍA CURVA INFINITA ================= */
document.addEventListener('DOMContentLoaded', () => {
  initCurvedGallery();
});

function initCurvedGallery() {
  const track = document.getElementById('galleryTrack');
  if (!track) return;

  // Duplicar elementos para lograr desplazamiento infinito sin cortes
  const originalItems = Array.from(track.children);
  originalItems.forEach((item) => {
    const clone = item.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.appendChild(clone);
  });

  let isDragging = false;
  let startX = 0;
  let currentX = 0;
  let targetX = 0;
  const autoSpeed = 0.9; // Velocidad del movimiento automático

  function getHalfWidth() {
    return track.scrollWidth / 2;
  }

  track.addEventListener('pointerdown', (e) => {
    isDragging = true;
    startX = e.clientX - targetX;
    track.setPointerCapture(e.pointerId);
  });

  track.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    targetX = e.clientX - startX;
  });

  const stopDrag = () => {
    isDragging = false;
  };

  track.addEventListener('pointerup', stopDrag);
  track.addEventListener('pointercancel', stopDrag);

  function animate() {
    if (!isDragging) {
      targetX -= autoSpeed;
    }

    currentX += (targetX - currentX) * 0.1;

    const halfWidth = getHalfWidth();
    if (halfWidth > 0) {
      if (currentX <= -halfWidth) {
        currentX += halfWidth;
        targetX += halfWidth;
      } else if (currentX > 0) {
        currentX -= halfWidth;
        targetX -= halfWidth;
      }
    }

    track.style.transform = `translate3d(${currentX}px, 0, 0)`;
    requestAnimationFrame(animate);
  }

  animate();
}




function initCylinderShowcase() {
  const viewport = document.getElementById('cylinderViewport');
  const ring = document.getElementById('cylinderRing');
  if (!viewport || !ring) return;

  const initialCards = Array.from(ring.children);
  if (initialCards.length > 0 && initialCards.length < 8) {
    initialCards.forEach((card) => {
      const clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      ring.appendChild(clone);
    });
  }


}





/* ================= CARRUSEL CIRCULAR 3D LIMPIO ================= */
document.addEventListener('DOMContentLoaded', () => {
  initArc3DGallery();
});

function initArc3DGallery() {
  const stage = document.getElementById('arc3dStage');
  const wheel = document.getElementById('arc3dWheel');
  if (!stage || !wheel) return;

  const SLICES = 10;

  function hydrateCurvedCard(card) {
    if (card.dataset.hydrated === 'true') return;
    const imgSrc = card.dataset.img || '';
    const altText = card.dataset.alt || 'Proyecto';

    const curveBox = document.createElement('div');
    curveBox.className = 'arc3d-curve';

    for (let i = 0; i < SLICES; i++) {
      const slice = document.createElement('div');
      slice.className = 'arc3d-slice';
      slice.dataset.sliceIndex = String(i);

      const img = document.createElement('img');
      img.src = imgSrc;
      img.alt = i === 0 ? altText : '';
      img.draggable = false;
      img.setAttribute('aria-hidden', i === 0 ? 'false' : 'true');

      slice.appendChild(img);
      curveBox.appendChild(slice);
    }

    card.innerHTML = '';
    card.appendChild(curveBox);
    card.dataset.hydrated = 'true';
  }

  const initialCards = Array.from(wheel.children);
  initialCards.forEach(hydrateCurvedCard);

  // Mantenemos al menos 6 tarjetas para que haya buena separación en el círculo
  if (initialCards.length > 0 && initialCards.length < 6) {
    for (let i = 0; initialCards.length + i < 6; i++) {
      const sourceCard = initialCards[i % initialCards.length];
      const clone = sourceCard.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      wheel.appendChild(clone);
    }
  }

  const cards = Array.from(wheel.children);
  const count = cards.length;
  if (!count) return;

  let radius = 440;
  let currentAngle = 0;
  let targetAngle = 0;
  let isDragging = false;
  let startX = 0;
  let startAngle = 0;
  const autoSpeed = -0.15;

  function layoutGeometry() {
    const cardWidth = cards[0].getBoundingClientRect().width || 280;
    const cardHeight = cards[0].getBoundingClientRect().height || 175;
    const stepDeg = 360 / count;
    const stepRad = (stepDeg * Math.PI) / 180;

    // Mayor separación entre tarjetas para que no se vean amontonadas
    const spacingFactor = window.innerWidth <= 560 ? 1.32 : window.innerWidth <= 900 ? 1.42 : 1.52;
    radius = Math.max(220, ((cardWidth * spacingFactor) / 2) / Math.tan(stepRad / 2));

    const sliceWidth = cardWidth / SLICES;
    const totalBendDeg = window.innerWidth <= 560 ? 18 : 24;
    const bendRad = (totalBendDeg * Math.PI) / 180;
    const curveRadius = cardWidth / (2 * Math.sin(bendRad / 2));

    cards.forEach((card, index) => {
      const theta = index * stepDeg;
      card.style.transform = `
        translate(-50%, -50%)
        rotateY(${theta}deg)
        translateZ(${radius.toFixed(1)}px)
      `;

      const slices = card.querySelectorAll('.arc3d-slice');
      slices.forEach((slice) => {
        const sIdx = Number(slice.dataset.sliceIndex || 0);
        const normPos = (sIdx + 0.5) / SLICES - 0.5;
        const sliceAngle = normPos * totalBendDeg;
        const sliceRad = (sliceAngle * Math.PI) / 180;

        const xOffset = cardWidth / 2 + Math.sin(sliceRad) * curveRadius - sliceWidth / 2;
        const zOffset = (1 - Math.cos(sliceRad)) * curveRadius * -0.55;

        slice.style.width = `${(sliceWidth + 1).toFixed(2)}px`;
        slice.style.left = `${xOffset.toFixed(2)}px`;
        slice.style.transform = `
          translate3d(0px, 0px, ${zOffset.toFixed(2)}px)
          rotateY(${sliceAngle.toFixed(2)}deg)
        `;

        const img = slice.querySelector('img');
        if (img) {
          img.style.width = `${cardWidth.toFixed(1)}px`;
          img.style.height = `${cardHeight.toFixed(1)}px`;
          img.style.transform = `translate3d(${(-sIdx * sliceWidth).toFixed(2)}px, 0px, 0px)`;
        }
      });
    });
  }

  stage.addEventListener('pointerdown', (e) => {
    isDragging = true;
    startX = e.clientX;
    startAngle = targetAngle;
    stage.setPointerCapture(e.pointerId);
  });

  stage.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - startX;
    const sensitivity = window.innerWidth <= 560 ? 0.26 : 0.18;
    targetAngle = startAngle + deltaX * sensitivity;
  });

  const stopDrag = () => {
    isDragging = false;
  };

  stage.addEventListener('pointerup', stopDrag);
  stage.addEventListener('pointercancel', stopDrag);

  function animate() {
    if (!isDragging) {
      targetAngle += autoSpeed;
    }

    currentAngle += (targetAngle - currentAngle) * 0.08;
    wheel.style.transform = `translateZ(${(-radius * 0.65).toFixed(1)}px) rotateY(${currentAngle.toFixed(3)}deg)`;

    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', layoutGeometry);
  layoutGeometry();
  animate();
}




/* ================= SECCIÓN TESTIMONIOS ================= */
document.addEventListener('DOMContentLoaded', () => {
  initTestimonialsCarousel();
});

function initTestimonialsCarousel() {
  const stage = document.getElementById('testimonialsStage');
  const track = document.getElementById('testimonialsTrack');
  const prevBtn = document.getElementById('testimonialPrev');
  const nextBtn = document.getElementById('testimonialNext');
  const counterEl = document.getElementById('testimonialsCounter');
  const progressBar = document.getElementById('testimonialsProgressBar');

  if (!stage || !track) return;

  const cards = Array.from(track.children);
  const total = cards.length;
  if (!total) return;

  let activeIndex = 1; // Comienza destacando la segunda tarjeta como en el video
  let isDragging = false;
  let startX = 0;
  let dragDelta = 0;

  function formatNum(num) {
    return String(num + 1).padStart(2, '0');
  }

  function updateUI() {
    const stageWidth = stage.clientWidth || window.innerWidth;
    const activeCard = cards[activeIndex];
    if (!activeCard) return;

    const cardRect = activeCard.getBoundingClientRect();
    const cardWidth = cardRect.width;
    const cardOffsetLeft = activeCard.offsetLeft;
    const centerTranslate = stageWidth / 2 - (cardOffsetLeft + cardWidth / 2) + dragDelta;

    track.style.transition = isDragging ? 'none' : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
    track.style.transform = `translate3d(${centerTranslate.toFixed(1)}px, 0, 0)`;

    const isMobile = window.innerWidth <= 560;

    cards.forEach((card, idx) => {
      const diff = idx - activeIndex;
      const isCurrent = idx === activeIndex;
      card.classList.toggle('is-active', isCurrent);

      let rotateDeg = 0;
      let yShift = 0;
      let scale = 1;
      let opacity = 1;

      if (diff === -1) {
        rotateDeg = isMobile ? -2.5 : -4.5;
        yShift = isMobile ? 6 : 12;
        scale = 0.96;
        opacity = 0.88;
      } else if (diff === 1) {
        rotateDeg = isMobile ? 2.5 : 4.5;
        yShift = isMobile ? 6 : 12;
        scale = 0.96;
        opacity = 0.88;
      } else if (Math.abs(diff) > 1) {
        rotateDeg = diff < 0 ? -6 : 6;
        yShift = 18;
        scale = 0.92;
        opacity = 0.72;
      }

      card.style.transform = `translate3d(0, ${yShift}px, 0) rotate(${rotateDeg}deg) scale(${scale})`;
      card.style.opacity = String(opacity);
      card.style.zIndex = isCurrent ? '3' : '1';
    });

    if (counterEl) {
      counterEl.textContent = `${formatNum(activeIndex)} / ${formatNum(total - 1)}`;
    }

    if (progressBar) {
      const ratio = 1 / total;
      progressBar.style.width = `${(ratio * 100).toFixed(1)}%`;
      progressBar.style.transform = `translateX(${(activeIndex * 100).toFixed(1)}%)`;
    }
  }

  function goTo(index) {
    activeIndex = Math.max(0, Math.min(total - 1, index));
    updateUI();
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      goTo(activeIndex > 0 ? activeIndex - 1 : total - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      goTo(activeIndex < total - 1 ? activeIndex + 1 : 0);
    });
  }

  cards.forEach((card, idx) => {
    card.addEventListener('click', () => {
      if (Math.abs(dragDelta) < 6 && idx !== activeIndex) {
        goTo(idx);
      }
    });
  });

  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.testimonials-btn')) return;
    isDragging = true;
    startX = e.clientX;
    dragDelta = 0;
    stage.setPointerCapture(e.pointerId);
  });

  stage.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    dragDelta = e.clientX - startX;
    updateUI();
  });

  const finishDrag = () => {
    if (!isDragging) return;
    isDragging = false;
    const threshold = 55;

    if (dragDelta < -threshold && activeIndex < total - 1) {
      activeIndex += 1;
    } else if (dragDelta > threshold && activeIndex > 0) {
      activeIndex -= 1;
    }

    dragDelta = 0;
    updateUI();
  };

  stage.addEventListener('pointerup', finishDrag);
  stage.addEventListener('pointercancel', finishDrag);

  window.addEventListener('resize', updateUI);
  requestAnimationFrame(updateUI);
}


/* ================= SECCIÓN CARRUSEL CIRCULAR DE VIDEOS (YOUTUBE) ================= */
document.addEventListener('DOMContentLoaded', () => {
  initVideoGallery();
});

/* Carga la API de YouTube una sola vez */
let ytApiPromise = null;
function loadYouTubeAPI() {
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve, reject) => {
    if (window.YT && window.YT.Player) {
      resolve(window.YT);
      return;
    }

    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previous === 'function') previous();
      resolve(window.YT);
    };

    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = () => {
      ytApiPromise = null;
      reject(new Error('No se pudo cargar la API de YouTube'));
    };
    document.head.appendChild(script);
  });

  return ytApiPromise;
}

/* Acepta un ID o cualquier enlace de YouTube (shorts, watch, youtu.be, embed) */
function parseYouTubeId(value) {
  if (!value) return '';
  const input = value.trim();
  if (/^[\w-]{11}$/.test(input)) return input;

  const match = input.match(/(?:shorts\/|embed\/|youtu\.be\/|[?&]v=)([\w-]{11})/);
  return match ? match[1] : '';
}

function initVideoGallery() {
  const viewport = document.getElementById('videoGallery');
  const track = document.getElementById('videoGalleryTrack');
  const prevBtn = document.getElementById('videoPrev');
  const nextBtn = document.getElementById('videoNext');
  if (!viewport || !track) return;

  const cards = Array.from(track.children);
  const N = cards.length;
  if (!N) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Construcción de las tarjetas ---------- */
  const states = new Map();

  cards.forEach((card) => {
    const videoId = parseYouTubeId(card.dataset.video);
    const title = card.dataset.title || 'Video';
    if (!videoId) return;

    const poster = card.dataset.poster || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

    card.innerHTML = `
      <img class="vg-poster" src="${poster}" alt="" draggable="false" loading="lazy" />
      <div class="vg-player"><div class="vg-player-slot"></div></div>
      <button type="button" class="vg-btn" aria-label="Reproducir ${title}" tabindex="-1">
        <svg class="vg-icon-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.05-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z"/></svg>
        <svg class="vg-icon-pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4.5" width="4.2" height="15" rx="1.2"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2"/></svg>
      </button>
    `;

    states.set(card, {
      card,
      videoId,
      title,
      player: null,
      playing: false,
      btn: card.querySelector('.vg-btn')
    });
  });

  /* ---------- Reproducción (YouTube IFrame API) ---------- */
  function setPlayingUI(state, isPlaying) {
    state.playing = isPlaying;
    state.card.classList.toggle('is-playing', isPlaying);
    state.btn.setAttribute('aria-label', `${isPlaying ? 'Pausar' : 'Reproducir'} ${state.title}`);
  }

  function pauseOthers(exceptCard) {
    states.forEach((s, card) => {
      if (card !== exceptCard && s.player && s.playing && typeof s.player.pauseVideo === 'function') {
        s.player.pauseVideo();
      }
    });
  }

  function openOnYouTube(state) {
    window.open(`https://www.youtube.com/watch?v=${state.videoId}`, '_blank', 'noopener,noreferrer');
  }

  function createPlayer(state) {
    const slot = state.card.querySelector('.vg-player-slot');

    state.player = new window.YT.Player(slot, {
      videoId: state.videoId,
      playerVars: {
        autoplay: 1,
        controls: 0,
        disablekb: 1,
        fs: 0,
        iv_load_policy: 3,
        loop: 1,
        playlist: state.videoId, // necesario para que funcione el loop
        modestbranding: 1,
        playsinline: 1,
        rel: 0
      },
      events: {
        onReady: (e) => {
          pauseOthers(state.card);
          // Si mientras cargaba el usuario cambió de video, no arrancar
          if (state.card === cards[activeIndex()]) e.target.playVideo();
          else state.card.classList.remove('is-loading');
        },
        onStateChange: (e) => {
          const S = window.YT.PlayerState;
          if (e.data === S.PLAYING) {
            pauseOthers(state.card);
            state.card.classList.add('is-started');
            state.card.classList.remove('is-loading');
            setPlayingUI(state, true);
          } else if (e.data === S.PAUSED || e.data === S.ENDED) {
            state.card.classList.remove('is-loading');
            setPlayingUI(state, false);
          }
        },
        onError: () => {
          state.card.classList.remove('is-loading');
          setPlayingUI(state, false);
          openOnYouTube(state);
        }
      }
    });
  }

  async function togglePlayback(card) {
    const state = states.get(card);
    if (!state) return;

    if (!state.player) {
      state.card.classList.add('is-loading');
      try {
        await loadYouTubeAPI();
        createPlayer(state);
      } catch (err) {
        state.card.classList.remove('is-loading');
        openOnYouTube(state);
      }
      return;
    }

    if (typeof state.player.playVideo !== 'function') return; // aún no está listo

    if (state.playing) {
      state.player.pauseVideo();
    } else {
      pauseOthers(card);
      state.player.playVideo();
    }
  }

  /* ---------- Posición circular ---------- */
  const STEP_DEG = 14;          // inclinación entre una tarjeta y la siguiente
  const VISIBLE = 3.5;          // cuántas tarjetas a cada lado se ven
  const SPACING_PX = () => cards[0].offsetWidth * 1.09;

  let pos = 0;      // posición animada (decimal)
  let target = 0;   // posición objetivo
  let rafId = null;
  let lastActive = -1;

  function activeIndex() {
    return ((Math.round(target) % N) + N) % N;
  }

  function render() {
    const w = cards[0].offsetWidth || 280;
    const R = w * 4.5;

    cards.forEach((card, i) => {
      let d = (i - pos) % N;
      if (d < -N / 2) d += N;
      if (d > N / 2) d -= N;

      const deg = d * STEP_DEG;
      const rad = (deg * Math.PI) / 180;
      const x = R * Math.sin(rad);
      const y = R * (1 - Math.cos(rad));
      const abs = Math.abs(d);

      card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${deg.toFixed(2)}deg)`;
      card.style.opacity = String(Math.max(0, Math.min(1, (VISIBLE + 0.4 - abs) / 0.5)));
      card.style.zIndex = String(100 - Math.round(abs * 10));
      card.style.visibility = abs > VISIBLE + 0.4 ? 'hidden' : 'visible';
    });
  }

  function updateActive() {
    const idx = activeIndex();
    if (idx === lastActive) return;
    lastActive = idx;

    cards.forEach((card, i) => {
      const isActive = i === idx;
      card.classList.toggle('is-active', isActive);
      const s = states.get(card);
      if (s) {
        s.btn.tabIndex = isActive ? 0 : -1;
        if (!isActive && s.player && s.playing && typeof s.player.pauseVideo === 'function') {
          s.player.pauseVideo(); // al salir del centro, el video se pausa
        }
      }
    });
  }

  /* Ajusta la altura del escenario para que ninguna tarjeta visible quede cortada */
  const controls = viewport.querySelector('.vg-controls');

  function fitHeight() {
    const w = cards[0].offsetWidth;
    const h = cards[0].offsetHeight;
    const top = cards[0].offsetTop;
    if (!w || !h) return;

    const R = w * 4.5;
    const halfScreen = viewport.clientWidth / 2;
    let bottom = top + h;

    for (let d = 0; d <= VISIBLE + 0.4; d += 0.1) {
      const rad = (d * STEP_DEG * Math.PI) / 180;
      const x = R * Math.sin(rad);
      const y = R * (1 - Math.cos(rad));
      const boxW = w * Math.cos(rad) + h * Math.sin(rad); // ancho de la tarjeta rotada
      const boxH = h * Math.cos(rad) + w * Math.sin(rad); // alto de la tarjeta rotada

      if (x - boxW / 2 > halfScreen) break; // ya está fuera de pantalla
      bottom = Math.max(bottom, top + h / 2 + y + boxH / 2);
    }

    viewport.style.height = `${Math.ceil(bottom + 30)}px`;
    if (controls) controls.style.top = `${Math.round(top + h + 44)}px`;
  }

  function tick() {
    rafId = null;
    const diff = target - pos;

    if (reduceMotion || Math.abs(diff) < 0.0008) {
      pos = target;
      render();
      return;
    }

    pos += diff * 0.14;
    render();
    rafId = requestAnimationFrame(tick);
  }

  function requestTick() {
    if (rafId === null) rafId = requestAnimationFrame(tick);
  }

  function goTo(newTarget) {
    target = newTarget;
    updateActive();
    requestTick();
  }

  function step(dir) {
    goTo(Math.round(target) + dir);
  }

  /* ---------- Botones y teclado ---------- */
  if (prevBtn) prevBtn.addEventListener('click', () => step(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => step(1));

  viewport.addEventListener('keydown', (e) => {
    if (e.target !== viewport) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });

  /* ---------- Arrastre ---------- */
  let isPointerDown = false;
  let isDragging = false;
  let didDrag = false;
  let startX = 0;
  let startTarget = 0;
  const DRAG_THRESHOLD = 6;

  viewport.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.vg-nav')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    isPointerDown = true;
    isDragging = false;
    didDrag = false;
    startX = e.clientX;
    startTarget = target;
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!isPointerDown) return;
    const delta = e.clientX - startX;

    if (!isDragging && Math.abs(delta) > DRAG_THRESHOLD) {
      isDragging = true;
      didDrag = true;
      viewport.classList.add('is-dragging');
      try { viewport.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
    }

    if (isDragging) {
      target = startTarget - delta / SPACING_PX();
      updateActive();
      requestTick();
    }
  });

  function endPointer() {
    if (isDragging) {
      goTo(Math.round(target)); // se acomoda en la tarjeta más cercana
    }
    isPointerDown = false;
    isDragging = false;
    viewport.classList.remove('is-dragging');
  }

  viewport.addEventListener('pointerup', endPointer);
  viewport.addEventListener('pointercancel', endPointer);

  /* ---------- Clic en tarjetas ---------- */
  track.addEventListener('click', (e) => {
    if (didDrag) {
      didDrag = false;
      return;
    }

    const card = e.target.closest('.vg-card');
    if (!card) return;

    const i = cards.indexOf(card);
    const active = activeIndex();

    if (i === active) {
      togglePlayback(card);
    } else {
      // Lleva la tarjeta tocada al centro por el camino más corto
      let delta = i - active;
      if (delta > N / 2) delta -= N;
      if (delta < -N / 2) delta += N;
      step(delta);
    }
  });

  viewport.addEventListener('dragstart', (e) => e.preventDefault());

  window.addEventListener('resize', () => {
    fitHeight();
    requestTick();
  });

  fitHeight();
  updateActive();
  render();
}
