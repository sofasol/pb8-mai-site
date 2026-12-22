/* ================================================================
   Профбюро института №8 МАИ — Interactive Logic
   Zero dependencies, smooth 60fps animations, accessible modals
   ================================================================ */

(function () {
  'use strict';

  const root = document.documentElement;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Toast helper ---------------- */
  const toastStack = document.getElementById('toastStack');
  function showToast(msg) {
    if (!toastStack) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    toastStack.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity 0.25s, transform 0.25s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(10px)';
      setTimeout(() => el.remove(), 260);
    }, 2600);
  }

  /* ---------------- Confetti burst ---------------- */
  function fireConfetti() {
    if (reducedMotion) return;
    const colors = ['#1710BB', '#7903D1', '#F1519A', '#60A5FA', '#FFD166', '#FFFFFF'];
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    for (let i = 0; i < 36; i++) {
      const p = document.createElement('span');
      p.className = 'confetti-piece';
      const angle = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.35;
      const dist = 110 + Math.random() * 210;
      p.style.left = `${cx}px`;
      p.style.top = `${cy}px`;
      p.style.background = colors[i % colors.length];
      p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(angle) * dist - 60}px`);
      p.style.setProperty('--rot', `${(Math.random() - 0.5) * 720}deg`);
      p.style.borderRadius = i % 3 === 0 ? '50%' : '2px';
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 980);
    }
  }

  /* ---------------- Theme Toggle ---------------- */
  const themeToggle = document.getElementById('themeToggle');
  const themeLabel = document.getElementById('themeLabel');
  const footerThemeBtn = document.getElementById('footerThemeBtn');

  function syncThemeUI() {
    const isDark = root.getAttribute('data-theme') === 'dark';
    if (themeLabel) themeLabel.textContent = isDark ? 'Тёмная' : 'Светлая';
    if (themeToggle) themeToggle.setAttribute('aria-pressed', String(isDark));
  }

  function toggleTheme() {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('pb8-theme', next); } catch (e) {}
    syncThemeUI();
    showToast(next === 'dark' ? 'Включена тёмная тема' : 'Включена светлая тема');
  }

  syncThemeUI();
  themeToggle?.addEventListener('click', toggleTheme);
  footerThemeBtn?.addEventListener('click', toggleTheme);

  /* ---------------- Snowfall Canvas ---------------- */
  const canvas = document.getElementById('snowCanvas');
  const snowToggle = document.getElementById('snowToggle');
  let snowOn = !reducedMotion;

  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let flakes = [];
    let pointerX = 0;
    let rafId = null;

    function resizeCanvas() {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = w < 640 ? 34 : 64;
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.4 + Math.random() * 3.1,
        vy: 0.4 + Math.random() * 1.15,
        vx: (Math.random() - 0.5) * 0.45,
        drift: Math.random() * Math.PI * 2,
        opacity: 0.25 + Math.random() * 0.55,
      }));
    }

    function drawSnow() {
      if (!snowOn || document.hidden) {
        rafId = null;
        return;
      }
      ctx.clearRect(0, 0, w, h);
      const isDark = root.getAttribute('data-theme') === 'dark';

      for (const f of flakes) {
        f.drift += 0.012;
        f.x += f.vx + Math.sin(f.drift) * 0.35 + pointerX * 0.35 * (f.r / 4);
        f.y += f.vy;

        if (f.y > h + 8) { f.y = -8; f.x = Math.random() * w; }
        if (f.x > w + 8) f.x = -8;
        if (f.x < -8) f.x = w + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(235, 240, 255, ${f.opacity})`
          : `rgba(88, 82, 232, ${f.opacity * 0.42})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(drawSnow);
    }

    function startSnow() {
      if (snowOn && !rafId && !document.hidden) {
        rafId = requestAnimationFrame(drawSnow);
      }
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    window.addEventListener('pointermove', (e) => {
      pointerX = ((e.clientX / Math.max(w, 1)) - 0.5) * 2;
    }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) startSnow();
    });

    if (snowToggle) {
      snowToggle.setAttribute('aria-pressed', String(snowOn));
      canvas.classList.toggle('is-off', !snowOn);
      snowToggle.addEventListener('click', () => {
        snowOn = !snowOn;
        snowToggle.setAttribute('aria-pressed', String(snowOn));
        canvas.classList.toggle('is-off', !snowOn);
        if (snowOn) startSnow();
        else if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        showToast(snowOn ? 'Снегопад включён' : 'Снегопад на паузе');
      });
    }

    startSnow();
  }

  /* ---------------- Scroll Progress, Sticky Header, Back to Top ---------------- */
  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.getElementById('siteHeader');
  const toTopBtn = document.getElementById('toTopBtn');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks.map((l) => document.querySelector(l.getAttribute('href'))).filter(Boolean);

  function onScroll() {
    const sy = window.scrollY;
    const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    if (scrollProgress) scrollProgress.style.width = `${Math.min((sy / max) * 100, 100)}%`;
    siteHeader?.classList.toggle('scrolled', sy > 12);
    if (toTopBtn) toTopBtn.hidden = sy < 420;

    let activeId = '';
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= 160) activeId = sec.id;
    }
    navLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === `#${activeId}`));
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTopBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------------- Mobile Menu Drawer ---------------- */
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  function setDrawer(open) {
    if (!burgerBtn || !mobileDrawer) return;
    burgerBtn.setAttribute('aria-expanded', String(open));
    mobileDrawer.hidden = !open;
  }

  burgerBtn?.addEventListener('click', () => setDrawer(mobileDrawer.hidden));
  mobileDrawer?.querySelectorAll('a, button').forEach((el) => {
    el.addEventListener('click', () => setDrawer(false));
  });

  /* ---------------- Reveal on Scroll + Stats Counter ---------------- */
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  function revealVisibleInViewport() {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    for (const el of reveals) {
      if (el.classList.contains('visible')) continue;
      const r = el.getBoundingClientRect();
      if (r.top < vh + 40) el.classList.add('visible');
    }
  }
  const revealObserver = new IntersectionObserver((entries, obs) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    }
  }, { threshold: 0.01, rootMargin: '0px 0px -20px 0px' });

  reveals.forEach((el) => revealObserver.observe(el));
  window.addEventListener('scroll', revealVisibleInViewport, { passive: true });
  window.addEventListener('resize', revealVisibleInViewport, { passive: true });
  window.addEventListener('hashchange', () => setTimeout(revealVisibleInViewport, 80));
  revealVisibleInViewport();

  function animateCounters() {
    document.querySelectorAll('.stat-num[data-count]').forEach((el) => {
      const target = Number(el.dataset.count || 0);
      const suffix = el.dataset.suffix || '';
      if (reducedMotion) {
        el.textContent = `${target}${suffix}`;
        return;
      }
      const start = performance.now();
      const dur = 900;
      function step(now) {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }
  animateCounters();

  /* ---------------- Smooth 3D Tilt & Spotlight ---------------- */
  if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      const maxTilt = Number(card.dataset.tiltMax || 6);
      const depthEls = card.querySelectorAll('[data-depth]');
      let rect = null;

      card.addEventListener('mouseenter', () => {
        rect = card.getBoundingClientRect();
      });

      card.addEventListener('mousemove', (e) => {
        if (!rect) rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * maxTilt * 2;
        const ry = (px - 0.5) * maxTilt * 2;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
        card.style.setProperty('--mx', `${px * 100}%`);
        card.style.setProperty('--my', `${py * 100}%`);
        depthEls.forEach((d) => {
          const depth = Number(d.dataset.depth || 16);
          d.style.transform = `translate3d(${((px - 0.5) * depth).toFixed(1)}px, ${((py - 0.5) * depth).toFixed(1)}px, 0)`;
        });
      });

      card.addEventListener('mouseleave', () => {
        rect = null;
        card.style.transform = '';
        depthEls.forEach((d) => { d.style.transform = ''; });
      });
    });
  }

  /* ---------------- Copy to Clipboard Buttons ---------------- */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy || '';
      const msg = btn.dataset.copyMsg || 'Скопировано!';
      try {
        await navigator.clipboard.writeText(value);
        showToast(msg);
      } catch (e) {
        showToast(`${value}`);
      }
    });
  });

  /* ---------------- Services Search & Filter ---------------- */
  const serviceSearch = document.getElementById('serviceSearch');
  const searchClear = document.getElementById('searchClear');
  const serviceFilters = document.getElementById('serviceFilters');
  const bentoCards = Array.from(document.querySelectorAll('.bento-card'));
  const serviceEmpty = document.getElementById('serviceEmpty');
  const resetServices = document.getElementById('resetServices');
  let activeServiceFilter = 'all';

  function applyServiceFilter() {
    const q = (serviceSearch?.value || '').trim().toLowerCase();
    if (searchClear) searchClear.hidden = q.length === 0;
    let shown = 0;

    bentoCards.forEach((card) => {
      const cat = card.dataset.category;
      const text = `${card.textContent} ${card.dataset.keywords || ''}`.toLowerCase();
      const matchCat = activeServiceFilter === 'all' || cat === activeServiceFilter;
      const matchQ = !q || text.includes(q);
      const visible = matchCat && matchQ;
      card.classList.toggle('is-hidden', !visible);
      if (visible) shown++;
    });

    if (serviceEmpty) serviceEmpty.hidden = shown > 0;
  }

  serviceFilters?.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      serviceFilters.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      activeServiceFilter = chip.dataset.filter || 'all';
      applyServiceFilter();
    });
  });

  serviceSearch?.addEventListener('input', applyServiceFilter);
  searchClear?.addEventListener('click', () => {
    serviceSearch.value = '';
    serviceSearch.focus();
    applyServiceFilter();
  });
  resetServices?.addEventListener('click', () => {
    if (serviceSearch) serviceSearch.value = '';
    activeServiceFilter = 'all';
    serviceFilters?.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c.dataset.filter === 'all'));
    applyServiceFilter();
  });

  /* ---------------- Team Filter ---------------- */
  const teamFilters = document.getElementById('teamFilters');
  const teamCards = Array.from(document.querySelectorAll('.team-card'));

  teamFilters?.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      teamFilters.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      const f = chip.dataset.teamFilter || 'all';
      teamCards.forEach((card) => {
        card.classList.toggle('is-hidden', f !== 'all' && card.dataset.commission !== f);
      });
    });
  });

  /* ---------------- Winter Vibe Interactive Widget ---------------- */
  const vibeData = {
    study: {
      badge: 'Фокус и поддержка',
      title: 'Держи темп — и заглядывай за передышкой!',
      text: 'Если завал по лабам, проверь актуальные гайды по справкам и повышенной стипендии. А после сдачи обязательно выдыхай на вечере настолок!',
      btn: 'Открыть справки и ПГАС ↗',
      tip: 'Дежурства: 611 ГУК А, ПН–ПТ 12:15–13:00',
      action: () => openServiceModal('pgas'),
    },
    party: {
      badge: 'Движуха и эмоции',
      title: 'Время новых знакомств и ярких вечеров!',
      text: 'КМК и спортивная комиссия готовят тематические вечера, турниры по боулингу, киберспорт и уютные сходки. Заходи в афиши!',
      btn: 'Смотреть события ↗',
      tip: 'Все анонсы публикуем в VK @pb8mai',
      action: () => document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' }),
    },
    care: {
      badge: 'Забота о студентах',
      title: 'Мы рядом, если нужна помощь',
      text: 'Социальная комиссия поможет с документами на материальную помощь, БМП и социальную стипендию — без бюрократической паники.',
      btn: 'Как оформить матпомощь ↗',
      tip: 'Председатель комиссии: Алексей Чернов',
      action: () => openServiceModal('mathelp'),
    },
    lead: {
      badge: 'Твоя точка роста',
      title: 'Пора запускать свои проекты в МАИ!',
      text: 'Дизайн, фотоотчёты, организация мероприятий, спорт или кураторство — пройди короткий квиз из 3 шагов и найди свою комиссию!',
      btn: 'Пройти мини-квиз ↗',
      tip: 'Опыт не обязателен — научим с нуля',
      action: () => openJoinModal('quiz'),
    },
  };

  const vibeResult = document.getElementById('vibeResult');
  const vibeBadge = document.getElementById('vibeBadge');
  const vibeTitle = document.getElementById('vibeTitle');
  const vibeText = document.getElementById('vibeText');
  const vibeTip = document.getElementById('vibeTip');
  const vibeActionBtn = document.getElementById('vibeActionBtn');
  let currentVibeAction = vibeData.study.action;

  document.querySelectorAll('.vibe-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.vibe;
      const item = vibeData[key];
      if (!item) return;

      document.querySelectorAll('.vibe-btn').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      vibeResult.classList.add('swap');
      setTimeout(() => {
        vibeBadge.textContent = item.badge;
        vibeTitle.textContent = item.title;
        vibeText.textContent = item.text;
        vibeTip.textContent = item.tip;
        vibeActionBtn.textContent = item.btn;
        currentVibeAction = item.action;
        vibeResult.classList.remove('swap');
      }, 170);
    });
  });

  vibeActionBtn?.addEventListener('click', () => currentVibeAction());

  /* ---------------- FAQ Accordion ---------------- */
  document.querySelectorAll('.acc-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.acc-item');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.acc-item.open').forEach((other) => {
        other.classList.remove('open');
        other.querySelector('.acc-trigger')?.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------------- Modals Core ---------------- */
  const allModals = Array.from(document.querySelectorAll('.modal-backdrop'));
  let lastFocused = null;

  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    lastFocused = document.activeElement;
    allModals.forEach((m) => { if (m !== modal) m.hidden = true; });
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    const focusable = modal.querySelector('button, input, select, textarea, a');
    focusable?.focus({ preventScroll: true });
  }

  function closeAllModals() {
    allModals.forEach((m) => { m.hidden = true; });
    document.body.style.overflow = '';
    lastFocused?.focus?.({ preventScroll: true });
  }

  allModals.forEach((m) => {
    m.addEventListener('click', (e) => {
      if (e.target === m) closeAllModals();
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && allModals.some((m) => !m.hidden)) closeAllModals();
  });

  /* ---------------- Join Modal & Tabs ---------------- */
  const tabBtns = document.querySelectorAll('[data-tab-btn]');
  const tabPanes = document.querySelectorAll('[data-tab-pane]');
  const modalTabsWrap = document.querySelector('.modal-tabs');

  function switchJoinTab(name) {
    if (modalTabsWrap) modalTabsWrap.hidden = name === 'success';
    tabBtns.forEach((b) => {
      const active = b.dataset.tabBtn === name;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    tabPanes.forEach((p) => {
      p.hidden = p.dataset.tabPane !== name;
    });
  }

  function openJoinModal(tab = 'form', presetCommission = '') {
    switchJoinTab(tab);
    if (presetCommission) {
      const sel = document.getElementById('mCommission');
      if (sel) sel.value = presetCommission;
    }
    openModal('joinModal');
  }

  tabBtns.forEach((b) => {
    b.addEventListener('click', () => switchJoinTab(b.dataset.tabBtn));
  });

  document.querySelectorAll('[data-open-modal="joinModal"]').forEach((trigger) => {
    trigger.addEventListener('click', () => openJoinModal(trigger.dataset.joinTab || 'form'));
  });

  /* ---------------- Forms Validation & Demo Submit ---------------- */
  function handleFormSubmit(form, fields) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      for (const el of fields.required) {
        const empty = !el.value.trim();
        el.classList.toggle('field-error', empty);
        if (empty && ok) {
          el.focus();
          ok = false;
        }
      }
      if (!ok) {
        showToast('Заполни обязательные поля');
        return;
      }
      const name = fields.name.value.trim();
      const group = fields.group.value.trim();
      const commission = fields.commission.value;
      const summary = document.getElementById('successSummary');
      if (summary) {
        summary.textContent = `${name} (${group}), выбранное направление: «${commission}». Это демо-версия без сервера — чтобы написать вживую, открой VK @pb8mai!`;
      }
      form.reset();
      fields.required.forEach((el) => el.classList.remove('field-error'));
      openJoinModal('success');
      fireConfetti();
    });

    fields.required.forEach((el) => {
      el.addEventListener('input', () => el.classList.remove('field-error'));
    });
  }

  const inlineForm = document.getElementById('inlineJoinForm');
  if (inlineForm) {
    handleFormSubmit(inlineForm, {
      required: [
        document.getElementById('inName'),
        document.getElementById('inGroup'),
        document.getElementById('inContact'),
      ],
      name: document.getElementById('inName'),
      group: document.getElementById('inGroup'),
      commission: document.getElementById('inCommission'),
    });
  }

  const modalForm = document.getElementById('modalJoinForm');
  if (modalForm) {
    handleFormSubmit(modalForm, {
      required: [
        document.getElementById('mName'),
        document.getElementById('mGroup'),
        document.getElementById('mContact'),
      ],
      name: document.getElementById('mName'),
      group: document.getElementById('mGroup'),
      commission: document.getElementById('mCommission'),
    });
  }

  /* ---------------- 3-Step Commission Quiz ---------------- */
  const quizSteps = document.querySelectorAll('.quiz-step');
  const quizBarFill = document.getElementById('quizBarFill');
  const quizStepText = document.getElementById('quizStepText');
  const quizBack = document.getElementById('quizBack');
  const quizNext = document.getElementById('quizNext');
  const quizNav = document.getElementById('quizNav');
  const quizRestart = document.getElementById('quizRestart');
  const quizApplyMatch = document.getElementById('quizApplyMatch');

  const quizAnswers = { 1: '', 2: '', 3: '' };
  let quizStep = 1;

  const matchMap = {
    media:  { title: 'Комиссия по информированию', select: 'Информирование', lead: 'Председатель: Пётр Быхкалов', desc: 'Идеально для тебя: соцсети, дизайн афиш, съёмка мероприятий и крутые фотоотчёты.' },
    kmk:    { title: 'Культурно-массовая комиссия', select: 'КМК (мероприятия)', lead: 'Председатель: Елизавета Ткаченко', desc: 'Создавай Вечер первокурсника, тематические вечера и творческие проекты МАИ.' },
    sport:  { title: 'Спортивная комиссия', select: 'Спортивная комиссия', lead: 'Председатель: Светлана Зюзина', desc: 'Турниры по боулингу, вечера настольных игр, киберспорт и Спартакиада.' },
    social: { title: 'Социальная комиссия', select: 'Социальная комиссия', lead: 'Председатель: Алексей Чернов', desc: 'Реальная помощь студентам с матпомощью, БМП и социальной стипендией.' },
    active: { title: 'Комиссия по профактиву', select: 'Работа с профактивом', lead: 'Председатель: Тимофей Соболин', desc: 'Обучение будущих кураторов, прокачка лидерства и комьюнити активных студентов.' },
    union:  { title: 'Комиссия по приёму в профсоюз', select: 'Приём в профсоюз', lead: 'Председатель: Сергей Жаров', desc: 'Встречай новичков, помогай продлевать профбилеты и подключать ЭПБ.' },
  };
  let lastMatchSelect = 'Информирование';

  function renderQuiz() {
    quizSteps.forEach((s) => {
      const target = quizStep === 4 ? 'result' : String(quizStep);
      s.hidden = s.dataset.step !== target;
    });
    if (quizStep <= 3) {
      quizNav.hidden = false;
      quizBarFill.style.width = `${quizStep * 33.3}%`;
      quizStepText.textContent = `Шаг ${quizStep} из 3`;
      quizBack.disabled = quizStep === 1;
      quizNext.disabled = !quizAnswers[quizStep];
      quizNext.textContent = quizStep === 3 ? 'Узнать результат →' : 'Далее →';
    } else {
      quizNav.hidden = true;
      quizBarFill.style.width = '100%';
      quizStepText.textContent = 'Готово!';
      const m = matchMap[quizAnswers[1]] || matchMap.media;
      lastMatchSelect = m.select;
      document.getElementById('quizMatchTitle').textContent = m.title;
      document.getElementById('quizMatchDesc').textContent = m.desc;
      document.getElementById('quizMatchLead').textContent = m.lead;
      fireConfetti();
    }
  }

  document.querySelectorAll('.quiz-opt').forEach((opt) => {
    opt.addEventListener('click', () => {
      const q = Number(opt.dataset.q);
      quizAnswers[q] = opt.dataset.val;
      opt.closest('.quiz-options').querySelectorAll('.quiz-opt').forEach((o) => o.classList.remove('selected'));
      opt.classList.add('selected');
      quizNext.disabled = false;
    });
  });

  quizBack?.addEventListener('click', () => { if (quizStep > 1) { quizStep--; renderQuiz(); } });
  quizNext?.addEventListener('click', () => { if (quizStep <= 3 && quizAnswers[quizStep]) { quizStep++; renderQuiz(); } });
  quizRestart?.addEventListener('click', () => {
    quizStep = 1;
    quizAnswers[1] = quizAnswers[2] = quizAnswers[3] = '';
    document.querySelectorAll('.quiz-opt.selected').forEach((o) => o.classList.remove('selected'));
    renderQuiz();
  });
  quizApplyMatch?.addEventListener('click', () => {
    openJoinModal('form', lastMatchSelect);
  });

  /* ---------------- Service Detail Modal ---------------- */
  const serviceInfo = {
    'info-docs': {
      tag: '● Информация',
      title: 'Справка с места учёбы, ЭПБ и консультации',
      desc: 'Быстро подскажем маршрут по любым студенческим документам в институте №8.',
      commission: 'Приём в профсоюз',
      steps: [
        'Проверь график дежурств: ПН–ПТ, 12:15–13:00 в 611 ГУК А.',
        'Напиши вопрос в VK @pb8mai или подойди лично на перемене.',
        'Подключим электронный профбилет (ЭПБ) и подскажем порядок оформления справок.',
      ],
    },
    mathelp: {
      tag: '● Поддержка',
      title: 'Материальная помощь и БМП',
      desc: 'Социальная комиссия поможет получить поддержку без путаницы с бумагами.',
      commission: 'Социальная комиссия',
      steps: [
        'Уточни, по какой категории тебе подходит матпомощь (или БМП).',
        'Собери подтверждающие документы — список подскажем в сообщениях VK.',
        'Передай заявление на дежурстве в 611 ГУК А или следуй инструкции от Алексея Чернова.',
      ],
    },
    'join-union': {
      tag: '● Профсоюз',
      title: 'Вступление в профсоюз и профбилет',
      desc: 'Бонусы, скидки, мероприятия, матпомощь и поддержка на всех курсах МАИ.',
      commission: 'Приём в профсоюз',
      steps: [
        'Оставь демо-заявку на сайте или напиши в VK @pb8mai.',
        'Загляни к нам в 611 ГУК А на дежурство с 12:15 до 13:00.',
        'Получи профбилет и активируй ЭПБ — готово!',
      ],
    },
    pgas: {
      tag: '● Информация',
      title: 'Повышенная стипендия (ПГАС)',
      desc: 'Рассказываем, как правильно фиксировать достижения по общественной и творческой деятельности.',
      commission: 'Информирование',
      steps: [
        'Участвуй в мероприятиях ПБ 8, волонтёрстве и проектах института.',
        'Сохраняй грамоты, благодарности и подтверждения участия.',
        'Следи за датами сбора документов в VK @pb8mai и Telegram @pb8mai.',
      ],
    },
    sport: {
      tag: '● Спорт',
      title: 'Спартакиада, настолки и киберспорт',
      desc: 'Не только тренажёрка: уютные вечера настольных игр, боулинг и кибертурниры.',
      commission: 'Спортивная комиссия',
      steps: [
        'Выбирай формат: настолки, боулинг, Hearthstone или сборная на Спартакиаду.',
        'Регистрируйся по ссылке в постах VK @pb8mai.',
        'Приходи с друзьями или один — компанию найдём на месте!',
      ],
    },
    'events-kmk': {
      tag: '● Мероприятия и актив',
      title: 'Вечера, концерты и школа актива',
      desc: 'КМК и комиссия по профактиву делают студенческую жизнь в МАИ по-настоящему запоминающейся.',
      commission: 'КМК (мероприятия)',
      steps: [
        'Приходи зрителем на Вечер первокурсника и тематические квизы.',
        'Или присоединяйся к команде организаторов, фотографов и кураторов.',
        'Опыт не нужен — покажем всё на первых встречах!',
      ],
    },
  };

  let activeServiceCommission = '';
  function openServiceModal(key) {
    const data = serviceInfo[key];
    if (!data) return;
    document.getElementById('serviceModalTag').textContent = data.tag;
    document.getElementById('serviceModalTitle').textContent = data.title;
    document.getElementById('serviceModalDesc').textContent = data.desc;
    const list = document.getElementById('serviceModalSteps');
    list.innerHTML = '';
    data.steps.forEach((s) => {
      const li = document.createElement('li');
      li.textContent = s;
      list.appendChild(li);
    });
    activeServiceCommission = data.commission;
    openModal('serviceModal');
  }

  bentoCards.forEach((card) => {
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.addEventListener('click', () => openServiceModal(card.dataset.service));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openServiceModal(card.dataset.service);
      }
    });
  });

  document.getElementById('serviceModalJoin')?.addEventListener('click', () => {
    openJoinModal('form', activeServiceCommission);
  });

  /* ---------------- Poster Lightbox Modal ---------------- */
  const posterInfo = {
    vecher: {
      tag: '● Мероприятие',
      title: 'Вечер первокурсника — дух закулисья',
      meta: '29.11 · 18:00 · Малый зал ДК',
      desc: 'Атмосферное посвящение и творческий вечер от культурно-массовой комиссии Института №8. Настоящая афиша с доски ПБ 8!',
      visualHTML: '<img src="assets/poster_vecher.png" alt="Вечер первокурсника" />',
    },
    duty: {
      tag: '● Информация',
      title: 'График дежурств ПБ 8',
      meta: 'ПН–ПТ · 12:15–13:00 · 611 ГУК А',
      desc: 'Заходи с любыми вопросами о профсоюзе, ЭПБ, матпомощи и мероприятиях — мы всегда на месте в обеденный перерыв.',
      visualHTML: '<img src="assets/glass_hero.jpg" alt="Фирменное 3D-стекло ПБ 8" />',
    },
    pgas: {
      tag: '● Информация',
      title: 'Повышенная стипендия (ПГАС)',
      meta: 'Общественная и культурно-творческая деятельность',
      desc: 'Помогаем разобраться с баллами, подтверждающими документами и сроками подачи заявления на повышенную стипендию.',
      visualHTML: '<img src="assets/glass_cover.jpg" alt="Обложка ПБ 8" />',
    },
    recruit: {
      tag: '● Команда',
      title: 'Набор инициативных студентов',
      meta: 'Открыты все 6 комиссий ПБ 8',
      desc: 'Хочешь делать события, дизайн, фотоотчёты или помогать студентам? Пройди мини-квиз и найди своё направление!',
      visualHTML: '<img src="assets/glass_pink.jpg" alt="Набор в ПБ 8" />',
    },
  };

  document.querySelectorAll('.poster-card').forEach((card) => {
    card.addEventListener('click', () => {
      const key = card.dataset.poster;
      const p = posterInfo[key];
      if (!p) return;
      document.getElementById('posterModalTag').textContent = p.tag;
      document.getElementById('posterModalTitle').textContent = p.title;
      document.getElementById('posterModalMeta').textContent = p.meta;
      document.getElementById('posterModalDesc').textContent = p.desc;
      document.getElementById('posterModalVisual').innerHTML = p.visualHTML;
      openModal('posterModal');
    });
  });
})();
