(() => {
  'use strict';

  const doc = document;
  const htmlEl = doc.documentElement;
  const body = doc.body;

  const header = doc.getElementById('siteHeader');
  const hero = doc.querySelector('.hero');
  const menuToggle = doc.getElementById('menuToggle');
  const mobileMenu = doc.getElementById('mobileMenu');
  const waFloat = doc.getElementById('waFloat');
  const waMenu = doc.getElementById('waMenu');
  const mobileBar = doc.getElementById('mobileBar');
  const lightbox = doc.getElementById('lightbox');
  const visitModal = doc.getElementById('visitModal');
  const cards = Array.from(doc.querySelectorAll('.project-card'));

  /* ---------- Scroll lock (iOS-safe) ---------- */
  let savedScroll = 0;
  function lockScroll(lock) {
    if (lock) {
      if (body.classList.contains('scroll-locked')) return;
      savedScroll = window.scrollY || window.pageYOffset || 0;
      body.style.top = -savedScroll + 'px';
      body.classList.add('scroll-locked');
      htmlEl.classList.add('scroll-locked');
    } else {
      if (!body.classList.contains('scroll-locked')) return;
      body.classList.remove('scroll-locked');
      htmlEl.classList.remove('scroll-locked');
      body.style.top = '';
      window.scrollTo(0, savedScroll);
    }
  }

  /* ---------- Focus trap ---------- */
  function getFocusable(container) {
    return Array.from(container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(el => el.offsetParent !== null || el === doc.activeElement);
  }
  function trapTab(container, e) {
    if (e.key !== 'Tab') return;
    const f = getFocusable(container);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- Scroll: header, floating WA, mobile bar ---------- */
  let ticking = false;
  function onScroll() {
    const y = window.scrollY || window.pageYOffset || 0;
    header.classList.toggle('is-scrolled', y > 36);
    const show = y > window.innerHeight * 0.55;
    waFloat.classList.toggle('is-visible', show);
    if (mobileBar) mobileBar.classList.toggle('is-visible', y > window.innerHeight * 0.35);
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------- Hero intro ---------- */
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (hero) hero.classList.add('is-loaded');
  }));

  /* ---------- Live "Open now" badge ----------
     Hours from Google Maps listing:
     Mon–Sat: 10:00 – 19:00
     Sunday: Closed
  -------------------------------------------- */
  function updateOpenBadge() {
    const badge = doc.getElementById('openBadge');
    const text = doc.getElementById('openText');
    if (!badge || !text) return;

    const now = new Date();
    const day = now.getDay(); // 0 = Sunday, 1 = Monday … 6 = Saturday
    const h = now.getHours() + now.getMinutes() / 60;

    const openDay = day >= 1 && day <= 6;   // Mon–Sat
    const openHours = h >= 10 && h < 19;     // 10:00–19:00
    const open = openDay && openHours;

    badge.classList.toggle('closed', !open);

    if (open) {
      text.textContent = 'Open now';
    } else if (openDay && h < 10) {
      text.textContent = 'Opens 10 AM';
    } else if (openDay && h >= 19) {
      text.textContent = 'Opens tomorrow · 10 AM';
    } else {
      // Sunday
      text.textContent = 'Opens Monday · 10 AM';
    }
  }
  updateOpenBadge();
  setInterval(updateOpenBadge, 60000);

  /* ---------- Mobile menu ---------- */
  let menuOpen = false;

  function openMenu() {
    menuOpen = true;
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close menu');
    body.classList.add('menu-open');
    lockScroll(true);
    const first = mobileMenu.querySelector('a, button');
    if (first) setTimeout(() => first.focus(), 80);
  }

  function closeMenu(returnFocus = true) {
    if (!menuOpen) return;
    menuOpen = false;
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    body.classList.remove('menu-open');
    lockScroll(false);
    if (returnFocus) menuToggle.focus();
  }

  menuToggle.addEventListener('click', () => { menuOpen ? closeMenu() : openMenu(); });
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => closeMenu(false));
  });
  doc.addEventListener('keydown', e => {
    if (menuOpen) trapTab(mobileMenu, e);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 900 && menuOpen) closeMenu(false);
  });

  /* ---------- Reveal on scroll ---------- */
  const revealEls = doc.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- Stagger delays ---------- */
  doc.querySelectorAll('[data-stagger]').forEach(group => {
    Array.from(group.children).forEach((child, i) => {
      if (child.classList.contains('reveal')) {
        child.style.setProperty('--d', (i * 0.09).toFixed(2) + 's');
      }
    });
  });

  /* ---------- Active nav link ---------- */
  const navLinks = Array.from(doc.querySelectorAll('.main-nav a'));
  const sections = navLinks.map(a => doc.querySelector(a.getAttribute('href'))).filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const navIo = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          navLinks.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === '#' + e.target.id));
        }
      });
    }, { rootMargin: '-42% 0px -52% 0px' });
    sections.forEach(sec => navIo.observe(sec));
  }

  /* ---------- Project filters ---------- */
  const filterBtns = Array.from(doc.querySelectorAll('.filter'));
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      const f = btn.dataset.filter;
      cards.forEach(card => {
        const show = (f === 'all') || (card.dataset.category === f);
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ---------- Before / After sliders ---------- */
  function initBA(el) {
    let p = 50;
    const set = v => {
      p = Math.max(0, Math.min(100, v));
      el.style.setProperty('--p', p + '%');
      el.setAttribute('aria-valuenow', String(Math.round(p)));
      el.setAttribute('aria-valuetext', Math.round(p) + '% before');
    };
    const fromEvent = e => {
      const r = el.getBoundingClientRect();
      const clientX = (e.touches && e.touches[0]) ? e.touches[0].clientX : e.clientX;
      set(((clientX - r.left) / r.width) * 100);
    };
    let dragging = false;
    el.addEventListener('pointerdown', e => {
      dragging = true;
      if (el.setPointerCapture) { try { el.setPointerCapture(e.pointerId); } catch (_) {} }
      fromEvent(e);
    });
    el.addEventListener('pointermove', e => { if (dragging) fromEvent(e); });
    const end = () => { dragging = false; };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
    el.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { set(p - 4); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { set(p + 4); e.preventDefault(); }
      else if (e.key === 'Home') { set(0); e.preventDefault(); }
      else if (e.key === 'End') { set(100); e.preventDefault(); }
    });
    set(50);
  }
  doc.querySelectorAll('.ba').forEach(initBA);

  /* ---------- Lightbox ---------- */
  const lbImage = doc.getElementById('lbImage');
  const lbTitle = doc.getElementById('lbTitle');
  const lbCat = doc.getElementById('lbCat');
  const lbDesc = doc.getElementById('lbDesc');
  const lbWa = doc.getElementById('lbWa');
  const lbCloseBtn = doc.querySelector('.lb-close');

  let visibleCards = cards.slice();
  let currentIndex = 0;
  let lastFocus = null;
  let lbOpen = false;

  function refreshVisible() {
    visibleCards = cards.filter(c => !c.classList.contains('is-hidden'));
  }

  function fillLightbox(card) {
    const d = card.dataset;
    const img = card.querySelector('img');
    const full = d.full || (img ? img.src : '');
    lbImage.classList.remove('is-loaded');
    lbImage.src = full;
    lbImage.alt = d.alt || d.title || 'Project image';
    lbTitle.textContent = d.title || '';
    lbCat.textContent = d.label || d.category || '';
    lbDesc.textContent = d.desc || '';

    const msg = 'Hello HAmLei Home Interio, I loved the "' + (d.title || '') + '" project. Can we discuss something similar?';
    lbWa.href = 'https://wa.me/917002530872?text=' + encodeURIComponent(msg);

    if (lbImage.complete) lbImage.classList.add('is-loaded');

    if (visibleCards.length > 1) {
      const nextCard = visibleCards[(currentIndex + 1) % visibleCards.length];
      const prevCard = visibleCards[(currentIndex - 1 + visibleCards.length) % visibleCards.length];
      [nextCard, prevCard].forEach(c => {
        const u = c.dataset.full || (c.querySelector('img') && c.querySelector('img').src);
        if (u) { const pre = new Image(); pre.src = u; }
      });
    }
  }

  lbImage.addEventListener('load', () => lbImage.classList.add('is-loaded'));
  lbImage.addEventListener('error', () => lbImage.classList.add('is-loaded'));

  function openLightbox(card) {
    refreshVisible();
    currentIndex = visibleCards.indexOf(card);
    if (currentIndex === -1) {
      visibleCards = cards.slice();
      currentIndex = cards.indexOf(card);
    }
    lastFocus = card;
    fillLightbox(card);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    body.classList.add('lb-open');
    lockScroll(true);
    lbOpen = true;
    setTimeout(() => lbCloseBtn.focus(), 60);
  }

  function closeLightbox() {
    if (!lbOpen) return;
    lbOpen = false;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    body.classList.remove('lb-open');
    lockScroll(false);
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  function stepLightbox(dir) {
    if (!visibleCards.length) return;
    currentIndex = (currentIndex + dir + visibleCards.length) % visibleCards.length;
    fillLightbox(visibleCards[currentIndex]);
  }

  cards.forEach(card => card.addEventListener('click', () => openLightbox(card)));
  lbCloseBtn.addEventListener('click', closeLightbox);
  doc.querySelector('.lb-prev').addEventListener('click', () => stepLightbox(-1));
  doc.querySelector('.lb-next').addEventListener('click', () => stepLightbox(1));
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

  doc.addEventListener('keydown', e => {
    if (lbOpen) {
      trapTab(lightbox, e);
      if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
      else if (e.key === 'ArrowRight') stepLightbox(1);
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
    } else if (e.key === 'Escape') {
      if (menuOpen) closeMenu();
      if (visitOpen) closeVisit();
      if (waMenu.classList.contains('is-open')) closeWaMenu();
    }
  });

  /* ---------- Budget estimator ---------- */
  const estProp = doc.getElementById('estProperty');
  const estScope = doc.getElementById('estScope');
  const estFinish = doc.getElementById('estFinish');
  const estRange = doc.getElementById('estRange');
  const estNote = doc.getElementById('estNote');
  const estWa = doc.getElementById('estWa');

  const EST = {
    property: { '1bhk': 350000, '2bhk': 550000, '3bhk': 850000, 'villa': 1400000, 'commercial': 700000 },
    propLabel: { '1bhk': '1 BHK Apartment', '2bhk': '2 BHK Apartment', '3bhk': '3 BHK Apartment', 'villa': 'Villa / Independent House', 'commercial': 'Commercial Space' },
    scope: { interior: 1, exterior: 0.55, kitchen: 0.35, turnkey: 1.35 },
    scopeLabel: { interior: 'Interior Design', exterior: 'Exterior Design', kitchen: 'Modular Kitchen', turnkey: 'Full Home Turnkey' },
    finish: { essential: 0.8, premium: 1, luxury: 1.4 },
    finishLabel: { essential: 'Essential', premium: 'Premium', luxury: 'Luxury' }
  };

  function inr(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }
  function round5k(n) { return Math.round(n / 5000) * 5000; }

  function updateEstimate() {
    if (!estProp || !estScope || !estFinish) return;
    const base = EST.property[estProp.value] * EST.scope[estScope.value] * EST.finish[estFinish.value];
    const low = round5k(base * 0.85);
    const high = round5k(base * 1.3);
    const note = EST.scopeLabel[estScope.value] + ' · ' + EST.propLabel[estProp.value] + ' · ' + EST.finishLabel[estFinish.value] + ' finish';
    estRange.textContent = inr(low) + ' – ' + inr(high);
    estNote.textContent = note;

    const msg = 'Hello HAmLei Home Interio, I used the estimate tool.\n' +
      'Property: ' + EST.propLabel[estProp.value] + '\n' +
      'Scope: ' + EST.scopeLabel[estScope.value] + '\n' +
      'Finish: ' + EST.finishLabel[estFinish.value] + '\n' +
      'Indicative range shown: ' + inr(low) + ' – ' + inr(high) + '\n' +
      'Please share the next steps.';
    estWa.href = 'https://wa.me/917002530872?text=' + encodeURIComponent(msg);
  }

  if (estProp) {
    [estProp, estScope, estFinish].forEach(sel => sel.addEventListener('change', updateEstimate));
    updateEstimate();
  }

  /* ---------- Contact form validation ---------- */
  const form = doc.getElementById('contactForm');
  const statusEl = doc.getElementById('formStatus');
  const cName = doc.getElementById('cName');
  const cPhone = doc.getElementById('cPhone');
  const cService = doc.getElementById('cService');
  const cMsg = doc.getElementById('cMsg');
  const errName = doc.getElementById('errName');
  const errPhone = doc.getElementById('errPhone');

  function setFieldError(input, errEl, message) {
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      errEl.textContent = message;
    } else {
      input.removeAttribute('aria-invalid');
      errEl.textContent = '';
    }
  }

  function validateContact() {
    let ok = true;
    const name = cName.value.trim();
    const phoneRaw = cPhone.value.replace(/[\s-]/g, '');

    if (name.length < 2) { setFieldError(cName, errName, 'Please enter your name.'); ok = false; }
    else setFieldError(cName, errName, '');

    if (!/^(\+91)?[6-9]\d{9}$/.test(phoneRaw)) { setFieldError(cPhone, errPhone, 'Enter a valid 10-digit Indian mobile number.'); ok = false; }
    else setFieldError(cPhone, errPhone, '');

    return ok;
  }

  if (form) {
    [cName, cPhone].forEach(inp => {
      inp.addEventListener('input', () => {
        if (inp.getAttribute('aria-invalid') === 'true') validateContact();
      });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      statusEl.textContent = '';
      if (!validateContact()) {
        statusEl.textContent = 'Please fix the highlighted fields.';
        (cName.getAttribute('aria-invalid') === 'true' ? cName : cPhone).focus();
        return;
      }
      const lines = [
        'Hello HAmLei Home Interio!', '',
        'Name: ' + cName.value.trim(),
        'Phone: ' + cPhone.value.trim(),
        'Interested in: ' + cService.value
      ];
      const msg = cMsg.value.trim();
      if (msg) lines.push('Message: ' + msg);
      const url = 'https://wa.me/917002530872?text=' + encodeURIComponent(lines.join('\n'));
      statusEl.textContent = 'Opening WhatsApp with your enquiry…';
      window.open(url, '_blank', 'noopener');
      setTimeout(() => { statusEl.textContent = ''; }, 4000);
    });
  }

  /* ---------- Floating WhatsApp expandable menu ---------- */
  function openWaMenu() {
    waMenu.classList.add('is-open');
    waMenu.setAttribute('aria-hidden', 'false');
    waFloat.setAttribute('aria-expanded', 'true');
  }
  function closeWaMenu() {
    waMenu.classList.remove('is-open');
    waMenu.setAttribute('aria-hidden', 'true');
    waFloat.setAttribute('aria-expanded', 'false');
  }
  function toggleWaMenu() {
    waMenu.classList.contains('is-open') ? closeWaMenu() : openWaMenu();
  }

  waFloat.addEventListener('click', e => {
    e.stopPropagation();
    toggleWaMenu();
  });
  doc.addEventListener('click', e => {
    if (!waMenu.contains(e.target) && e.target !== waFloat && !waFloat.contains(e.target)) {
      closeWaMenu();
    }
  });

  /* ---------- Book Visit modal ---------- */
  const visitForm = doc.getElementById('visitForm');
  const visitClose = doc.getElementById('visitClose');
  const vName = doc.getElementById('vName');
  const vPhone = doc.getElementById('vPhone');
  const vDate = doc.getElementById('vDate');
  const vSlot = doc.getElementById('vSlot');
  const vType = doc.getElementById('vType');
  const vErrName = doc.getElementById('vErrName');
  const vErrPhone = doc.getElementById('vErrPhone');
  let visitOpen = false;

  if (vDate) {
    const d = new Date();
    const iso = d.toISOString().slice(0, 10);
    vDate.min = iso;
    vDate.value = iso;
  }

  function openVisit() {
    visitOpen = true;
    visitModal.classList.add('is-open');
    visitModal.setAttribute('aria-hidden', 'false');
    body.classList.add('visit-open');
    lockScroll(true);
    setTimeout(() => vName && vName.focus(), 80);
  }
  function closeVisit() {
    if (!visitOpen) return;
    visitOpen = false;
    visitModal.classList.remove('is-open');
    visitModal.setAttribute('aria-hidden', 'true');
    body.classList.remove('visit-open');
    lockScroll(false);
  }

  ['visitBtn', 'heroVisitBtn', 'waVisitBtn'].forEach(id => {
    const btn = doc.getElementById(id);
    if (btn) btn.addEventListener('click', () => { closeWaMenu(); openVisit(); });
  });
  if (visitClose) visitClose.addEventListener('click', closeVisit);
  if (visitModal) visitModal.addEventListener('click', e => { if (e.target === visitModal) closeVisit(); });

  function validateVisit() {
    let ok = true;
    const name = vName.value.trim();
    const phoneRaw = vPhone.value.replace(/[\s-]/g, '');
    if (name.length < 2) { setFieldError(vName, vErrName, 'Please enter your name.'); ok = false; }
    else setFieldError(vName, vErrName, '');
    if (!/^(\+91)?[6-9]\d{9}$/.test(phoneRaw)) { setFieldError(vPhone, vErrPhone, 'Enter a valid 10-digit Indian mobile number.'); ok = false; }
    else setFieldError(vPhone, vErrPhone, '');
    return ok;
  }

  if (visitForm) {
    [vName, vPhone].forEach(inp => {
      inp.addEventListener('input', () => {
        if (inp.getAttribute('aria-invalid') === 'true') validateVisit();
      });
    });

    visitForm.addEventListener('submit', e => {
      e.preventDefault();
      if (!validateVisit()) {
        (vName.getAttribute('aria-invalid') === 'true' ? vName : vPhone).focus();
        return;
      }
      const prettyDate = new Date(vDate.value + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      const lines = [
        'Hello HAmLei Home Interio, I\'d like to book a site visit.', '',
        'Name: ' + vName.value.trim(),
        'Phone: ' + vPhone.value.trim(),
        'Preferred date: ' + prettyDate,
        'Time slot: ' + vSlot.value,
        'Project type: ' + vType.value,
        '',
        'Please confirm the visit.'
      ];
      const url = 'https://wa.me/917002530872?text=' + encodeURIComponent(lines.join('\n'));
      window.open(url, '_blank', 'noopener');
      closeVisit();
    });
  }

  /* ---------- Escape key cleanup ---------- */
  doc.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (visitOpen) closeVisit();
      if (waMenu.classList.contains('is-open')) closeWaMenu();
    }
  });

  /* ---------- Footer year ---------- */
  const yearEl = doc.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

})();