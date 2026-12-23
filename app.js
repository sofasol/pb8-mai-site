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

  /* ---------------- Top Notice Bar & Quick Service Triggers ---------------- */
  const topNotice = document.getElementById('topNotice');
  document.getElementById('closeNotice')?.addEventListener('click', () => {
    if (topNotice) topNotice.hidden = true;
  });
  document.querySelectorAll('[data-open-service]').forEach((btn) => {
    btn.addEventListener('click', () => openServiceModal(btn.dataset.openService));
  });

  /* ---------------- Poster Filter ---------------- */
  const posterFilters = document.getElementById('posterFilters');
  const posterCards = Array.from(document.querySelectorAll('.poster-card'));
  posterFilters?.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      posterFilters.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      const f = chip.dataset.posterFilter || 'all';
      posterCards.forEach((card) => {
        const cats = (card.dataset.posterCat || '').split(/\s+/);
        card.classList.toggle('is-hidden', f !== 'all' && !cats.includes(f));
      });
    });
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

  /* ---------------- Student Navigator Interactive Widget ---------------- */
  const vibeData = {
    study: {
      badge: 'Учёба и документы',
      title: 'Справка с места учёбы, ЭПБ и ПГАС',
      text: 'Справка заказывается онлайн в my.mai.ru → «Запросы» → Дирекция института №8, а забирается в каб. 607 ГУК А. Подробный порядок для справок и ПГАС собрали в инструкции.',
      btn: 'Инструкция по справкам ↗',
      tip: 'Дирекция: 607 ГУК А · ПБ 8: 323Б ГУК (12:15–13:00)',
      action: () => openServiceModal('info-docs'),
    },
    care: {
      badge: 'Социальная поддержка',
      title: 'Материальная помощь, БМП и соцстипендия',
      text: 'Бланки и список категорий лежат в закрепе VK @pb8mai. Заявление заполняют синей ручкой, прикладывают односторонние копии справок и реквизиты карты «МИР» — и сдают в 323Б ГУК.',
      btn: 'Пошаговая инструкция ↗',
      tip: 'Ящик на двери 323Б ГУК · дежурства ПН–ПТ 12:15–13:00',
      action: () => openServiceModal('mathelp'),
    },
    party: {
      badge: 'Мероприятия института №8',
      title: 'Концерты, квесты, настолки и турниры',
      text: 'Вечер первокурсника, Гитарник, BIG LOGeeK, Квест, турниры по боулингу и Dota 2 — посмотри афиши ниже, а свежие даты и регистрацию мы выкладываем в VK и Telegram.',
      btn: 'Смотреть мероприятия ↓',
      tip: 'Анонсы и фотоотчёты — в VK @pb8mai',
      action: () => document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' }),
    },
    lead: {
      badge: 'Комиссии ПБ 8',
      title: 'Хочешь поучаствовать в работе ПБ 8?',
      text: 'Можно прийти помогать в одну из 6 комиссий — с дизайном, съёмкой, сценариями, спортом или документами. Если не знаешь, с чего начать, пройди короткий тест из 3 вопросов — подскажем направление.',
      btn: 'Подобрать комиссию ↗',
      tip: 'Опыт не обязателен — покажем на месте',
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

  /* ---------------- Goal Switcher (Question / Union / Active) ---------------- */
  const goalConfigs = {
    question: {
      label: 'Тема вопроса',
      submit: 'Отправить вопрос',
      noteLabel: 'Твой вопрос *',
      notePlaceholder: 'Например: какие справки нужны на БМП или как забрать справку из 607 ГУК А?',
      noteRequired: true,
      options: [
        'Материальная помощь и БМП',
        'Справки и учебные вопросы',
        'Повышенная стипендия (ПГАС)',
        'Профбилет и ЭПБ',
        'Мероприятия и спорт',
        'Другой вопрос',
      ],
    },
    union: {
      label: 'Что нужно оформить',
      submit: 'Отправить заявку в профсоюз',
      noteLabel: 'Комментарий (необязательно)',
      notePlaceholder: 'Например: 1 курс, хочу вступить и получить номер ЭПБ для ПрофПлюс',
      noteRequired: false,
      options: [
        'Вступление в профсоюз',
        'Продление профбилета',
        'Подключение ЭПБ (ПрофПлюс)',
        'Восстановление профбилета',
      ],
    },
    active: {
      label: 'Интересующая комиссия',
      submit: 'Написать в комиссию',
      noteLabel: 'Чем было бы интересно заняться (необязательно)',
      notePlaceholder: 'Дизайн, фото, сценарии, спорт или просто помочь на мероприятии',
      noteRequired: false,
      options: [
        'Ещё не решил(а)',
        'Приём в профсоюз',
        'Информирование',
        'Социальная комиссия',
        'Спортивная комиссия',
        'КМК (мероприятия)',
        'Работа с профактивом',
      ],
    },
  };

  function setGoalState(groupName, goal, presetOption = '') {
    const cfg = goalConfigs[goal] || goalConfigs.question;
    const isModal = groupName === 'modal';
    const wrap = document.querySelector(`[data-goal-group="${groupName}"]`);
    const hiddenInput = document.getElementById(isModal ? 'mGoal' : 'inGoal');
    const select = document.getElementById(isModal ? 'mCommission' : 'inCommission');
    const topicLabel = document.getElementById(isModal ? 'mTopicLabel' : 'inTopicLabel');
    const submitText = document.getElementById(isModal ? 'mSubmitText' : 'inSubmitText');
    const noteLabel = document.getElementById(isModal ? 'mNoteLabel' : 'inNoteLabel');
    const noteField = document.getElementById(isModal ? 'mNote' : 'inNote');

    wrap?.querySelectorAll('.goal-pill').forEach((btn) => {
      const active = btn.dataset.goal === goal;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (hiddenInput) hiddenInput.value = goal;
    if (topicLabel) topicLabel.textContent = cfg.label;
    if (submitText) submitText.textContent = cfg.submit;

    if (select) {
      select.innerHTML = '';
      cfg.options.forEach((optText) => {
        const o = document.createElement('option');
        o.value = optText;
        o.textContent = optText;
        select.appendChild(o);
      });
      if (presetOption && cfg.options.includes(presetOption)) {
        select.value = presetOption;
      }
    }

    if (noteLabel) noteLabel.textContent = cfg.noteLabel;
    if (noteField) {
      noteField.placeholder = cfg.notePlaceholder;
      noteField.required = Boolean(cfg.noteRequired);
      noteField.classList.remove('field-error');
    }
  }

  document.querySelectorAll('[data-goal-group]').forEach((group) => {
    const name = group.dataset.goalGroup;
    group.querySelectorAll('.goal-pill').forEach((btn) => {
      btn.addEventListener('click', () => setGoalState(name, btn.dataset.goal));
    });
  });

  function openJoinModal(tab = 'form', presetCommission = '', goal = 'question') {
    switchJoinTab(tab);
    if (tab === 'form') {
      setGoalState('modal', goal, presetCommission);
    }
    openModal('joinModal');
  }

  tabBtns.forEach((b) => {
    b.addEventListener('click', () => switchJoinTab(b.dataset.tabBtn));
  });

  document.querySelectorAll('[data-open-modal="joinModal"]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openJoinModal(
        trigger.dataset.joinTab || 'form',
        '',
        trigger.dataset.joinGoal || 'question'
      );
    });
  });

  /* ---------------- Forms Validation & Prototype Submit ---------------- */
  const goalSummaryLabel = {
    question: 'вопрос по теме',
    union: 'обращение по профсоюзу',
    active: 'интерес к комиссии',
  };

  function handleFormSubmit(form, fields) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      const goalKey = fields.goal?.value || 'question';
      const toCheck = [...fields.required];
      if (goalKey === 'question' && fields.note) toCheck.push(fields.note);

      for (const el of toCheck) {
        const empty = !el.value.trim();
        el.classList.toggle('field-error', empty);
        if (empty && ok) {
          el.focus();
          ok = false;
        }
      }
      if (!ok) {
        showToast(goalKey === 'question' && fields.note && !fields.note.value.trim() ? 'Напиши свой вопрос' : 'Заполни обязательные поля');
        return;
      }
      const name = fields.name.value.trim();
      const group = fields.group.value.trim();
      const commission = fields.commission.value;
      const noteVal = fields.note?.value.trim() || '';
      const summary = document.getElementById('successSummary');
      if (summary) {
        const qPart = noteVal ? ` («${noteVal.slice(0, 80)}${noteVal.length > 80 ? '…' : ''}»)` : '';
        summary.textContent = `${name} (${group}), ${goalSummaryLabel[goalKey] || 'тема'}: «${commission}»${qPart}. Мы передали обращение команде ПБ 8 и ответим в Telegram или VK — также можно заглянуть в 323Б ГУК (ПН–ПТ, 12:15–13:00).`;
      }
      form.reset();
      setGoalState(fields.groupName, goalKey);
      toCheck.forEach((el) => el.classList.remove('field-error'));
      openJoinModal('success');
    });

    [...fields.required, fields.note].filter(Boolean).forEach((el) => {
      el.addEventListener('input', () => el.classList.remove('field-error'));
    });
  }

  const inlineForm = document.getElementById('inlineJoinForm');
  if (inlineForm) {
    handleFormSubmit(inlineForm, {
      groupName: 'inline',
      goal: document.getElementById('inGoal'),
      required: [
        document.getElementById('inName'),
        document.getElementById('inGroup'),
        document.getElementById('inContact'),
      ],
      name: document.getElementById('inName'),
      group: document.getElementById('inGroup'),
      commission: document.getElementById('inCommission'),
      note: document.getElementById('inNote'),
    });
  }

  const modalForm = document.getElementById('modalJoinForm');
  if (modalForm) {
    handleFormSubmit(modalForm, {
      groupName: 'modal',
      goal: document.getElementById('mGoal'),
      required: [
        document.getElementById('mName'),
        document.getElementById('mGroup'),
        document.getElementById('mContact'),
      ],
      name: document.getElementById('mName'),
      group: document.getElementById('mGroup'),
      commission: document.getElementById('mCommission'),
      note: document.getElementById('mNote'),
    });
  }

  /* ---------------- 3-Step Commission Quiz (uses all 3 answers) ---------------- */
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
    media:  { title: 'Комиссия по информированию', select: 'Информирование', lead: 'Председатель: Пётр Быхкалов', desc: 'Соцсети, дизайн афиш, тексты постов и фотоотчёты с мероприятий института.' },
    kmk:    { title: 'Культурно-массовая комиссия', select: 'КМК (мероприятия)', lead: 'Председатель: Елизавета Ткаченко', desc: 'Вечер первокурсника, Гитарник, BIG LOGeeK, Мистер и Мисс — сценарии, свет и подготовка зала.' },
    sport:  { title: 'Спортивная комиссия', select: 'Спортивная комиссия', lead: 'Председатель: Светлана Зюзина', desc: 'Турниры по боулингу, вечера настольных игр, Dota 2 и организация команд на Спартакиаду.' },
    social: { title: 'Социальная комиссия', select: 'Социальная комиссия', lead: 'Председатель: Алексей Чернов', desc: 'Консультации по матпомощи, БМП и социальной стипендии, проверка заявлений и справок.' },
    active: { title: 'Комиссия по профактиву', select: 'Работа с профактивом', lead: 'Председатель: Тимофей Соболин', desc: 'Подготовка будущих кураторов, адаптация первокурсников и внутренние встречи команды.' },
    union:  { title: 'Комиссия по приёму в профсоюз', select: 'Приём в профсоюз', lead: 'Председатель: Сергей Жаров', desc: 'Оформление вступления, продление профбилетов, подключение ЭПБ и дежурства в 323Б ГУК.' },
  };

  const paceMeta = {
    light: { tag: '1–2 ч/нед', text: 'В спокойном ритме 1–2 часа в неделю можно брать точечные задачи без ущерба для учёбы' },
    mid:   { tag: '3–5 ч/нед', text: 'С темпом 3–5 часов в неделю удобно вести отдельный блок внутри подготовки мероприятия или рубрики' },
    full:  { tag: 'Полное участие', text: 'Если готов(а) включаться плотнее — можно быстро вырасти до куратора направления или главного организатора' },
  };

  const formatMeta = {
    online:  { tag: 'Онлайн', text: 'и работать удалённо: с макетами, текстами, таблицами или ответами студентам в сети.' },
    offline: { tag: 'Офлайн в МАИ', text: 'и подключаться вживую в институте: на дежурствах в 323Б ГУК, репетициях и самих мероприятиях.' },
    both:    { tag: 'Гибрид', text: 'и чередовать удалённые задачи дома с живыми встречами команды в МАИ.' },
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
      quizNext.textContent = quizStep === 3 ? 'Показать результат →' : 'Далее →';
    } else {
      quizNav.hidden = true;
      quizBarFill.style.width = '100%';
      quizStepText.textContent = 'Готово!';
      const m = matchMap[quizAnswers[1]] || matchMap.media;
      const pace = paceMeta[quizAnswers[2]] || paceMeta.mid;
      const fmt = formatMeta[quizAnswers[3]] || formatMeta.both;
      lastMatchSelect = m.select;
      document.getElementById('quizMatchTitle').textContent = m.title;
      document.getElementById('quizMatchDesc').textContent = m.desc;
      const fitEl = document.getElementById('quizMatchFit');
      if (fitEl) fitEl.textContent = `${pace.text} ${fmt.text}`;
      const tagsEl = document.getElementById('quizMatchTags');
      if (tagsEl) tagsEl.innerHTML = `<span>Темп: ${pace.tag}</span><span>Формат: ${fmt.tag}</span>`;
      document.getElementById('quizMatchLead').textContent = m.lead;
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
    openJoinModal('form', lastMatchSelect, 'active');
  });

  /* ---------------- Service Detail Modal (Real МАИ & Школа кураторов Data) ---------------- */
  const serviceInfo = {
    'info-docs': {
      tag: '● Информация · Дирекция и отделы',
      title: 'Справка с места учёбы и важные кабинеты МАИ',
      desc: 'Справка заказывается онлайн через личный кабинет МАИ и выдаётся в дирекции Института №8.',
      goal: 'question',
      preset: 'Справки и учебные вопросы',
      cta: 'Задать вопрос ПБ 8 ↗',
      extLabel: 'Открыть my.mai.ru ↗',
      extUrl: 'https://my.mai.ru',
      extraHTML: '<span class="sm-extra-title">Куда ещё идти в институте №8:</span><div class="sm-cat-list"><span>Дирекция — 607 ГУК А (справки, платка, продление сессии, утеря пропуска, соцстипендия)</span><span>Учебный отдел — 613 ГУК А</span><span>Учебное управление — 210В ГУК</span><span>ПБ 8 — 323Б ГУК</span></div>',
      steps: [
        'Авторизуйся в личном кабинете <a href="https://my.mai.ru" target="_blank" rel="noopener noreferrer">my.mai.ru</a> → раздел <strong>«Запросы»</strong> → создать новый запрос.',
        'В поле «Адресат» выбери <strong>Дирекция института №8</strong>, в теме укажи <strong>«Справка с места учёбы»</strong>.',
        'В тексте напиши <strong>полное юридическое название организации</strong>, куда нужна справка, и её <strong>ИНН</strong>.',
        'Готовую справку забери в <strong>Дирекции института №8 — каб. 607 ГУК А</strong> (+7 (499) 158-09-06, dep8@mai.ru).',
      ],
    },
    mathelp: {
      tag: '● Поддержка · Соцкомиссия',
      title: 'Материальная помощь: 3 вида и категории',
      desc: 'В МАИ действуют три вида материальной поддержки: АПОС («3600» раз в квартал), «большая» матпомощь БМП (раз в семестр, 5 категорий, очный бюджет) и матпомощь членам профсоюза в особых жизненных ситуациях (бухгалтерия Профкома, 301 ГУК В).',
      goal: 'question',
      preset: 'Материальная помощь и БМП',
      cta: 'Спросить про документы ↗',
      extLabel: 'Бланки и перечень в Telegram ↗',
      extUrl: 'https://t.me/pb8mai/2536',
      extraHTML: '<span class="sm-extra-title">12 категорий на мат. поддержку АПОС («3600»):</span><div class="sm-cat-list"><span>Сироты</span><span>Многодетные семьи</span><span>Инвалиды</span><span>Диспансерный учёт</span><span>Имеющие детей</span><span>Ветераны БД</span><span>Хронические заболевания</span><span>Чернобыльцы</span><span>Общежитие</span><span>Неполные семьи</span><span>Родители-инвалиды / пенсионеры</span><span>Не получающие стипендию</span></div>',
      steps: [
        'Открой актуальный пост с файлами в <a href="https://t.me/pb8mai/2536" target="_blank" rel="noopener noreferrer">Telegram @pb8mai</a> или закрепе <a href="https://vk.com/pb8mai" target="_blank" rel="noopener noreferrer">VK @pb8mai</a> — там лежат бланк заявления и «Перечень необходимых документов».',
        'Заполни бланк <strong>синей ручкой</strong> по образцу, сделай <strong>односторонние копии</strong> справок и приложи реквизиты карты <strong>«МИР»</strong>.',
        'Положи комплект в <strong>почтовый ящик на двери 323Б ГУК</strong> или принеси лично на дежурстве <strong>ПН–ПТ 12:15–13:00</strong> (по вопросам — <a href="https://vk.ru/chernov_a25" target="_blank" rel="noopener noreferrer">Алексей Чернов</a> и <a href="https://vk.ru/taskinaan" target="_blank" rel="noopener noreferrer">Ангелина Таскина</a>).',
        'После выхода приказа выплата приходит <strong>в следующем месяце в день выплаты стипендии</strong>.',
      ],
    },
    'join-union': {
      tag: '● Профсоюз · ЭПБ и ПрофПлюс',
      title: 'Профбилет, продление и электронный билет (ЭПБ)',
      desc: 'Профсоюз обучающихся МАИ (ППОО МАИ) даёт правовую поддержку, матпомощь членам профсоюза, льготные путёвки и скидки через приложение «ПрофПлюс».',
      goal: 'union',
      preset: 'Вступление в профсоюз',
      cta: 'Оставить заявку в профсоюз ↗',
      extLabel: 'Открыть profplus.info ↗',
      extUrl: 'https://profplus.info/',
      extraHTML: '<span class="sm-extra-title">Профвзносы и продление:</span>Со стипендии взнос (1%) списывается автоматически. Студенты без стипендии или на платном обучении сдают <strong>48 ₽ за семестр</strong> профоргу группы или на дежурстве в 323Б ГУК.',
      steps: [
        'Заполни заявление о вступлении на дежурстве в <strong>323Б ГУК (ПН–ПТ 12:15–13:00)</strong> или в Профкоме МАИ (<strong>каб. 301 ГУК В</strong>).',
        'Получи индивидуальный <strong>16-значный номер ЭПБ</strong> (комиссия по приёму — Сергей Жаров).',
        'Зарегистрируйся на <a href="https://profplus.info/" target="_blank" rel="noopener noreferrer">profplus.info</a>: подтверди телефон, введи номер ЭПБ и ФИО.',
        'Скачай приложение <strong>«ПрофПлюс»</strong> (App Store / Google Play) — внутри цифровой профбилет и каталог скидок.',
      ],
    },
    pgas: {
      tag: '● Информация · Стипендии',
      title: 'Повышенная стипендия (ПГАС, ПГСС и именные)',
      desc: 'Бюджетники могут получать ПГАС по 5 направлениям, ПГСС (если есть право на соцстипендию и нет троек/долгов), а также именные и корпоративные стипендии.',
      goal: 'question',
      preset: 'Повышенная стипендия (ПГАС)',
      cta: 'Уточнить по баллам ↗',
      extLabel: 'Открыть my.mai.ru ↗',
      extUrl: 'https://my.mai.ru',
      extraHTML: '<span class="sm-extra-title">Куда подавать достижения по 5 направлениям ПГАС:</span><div class="sm-cat-list"><span>Учебная → Дирекция (607 ГУК А)</span><span>Научная → НИУ 8</span><span>Общественная → ПБ 8 (323Б)</span><span>Культурно-творческая → ПБ 8 (323Б)</span><span>Спортивная → через тренера</span></div>',
      steps: [
        'Собирай в течение семестра сканы грамот, дипломов, публикаций и подтверждений участия в мероприятиях МАИ и ПБ 8.',
        'Следи за стартом приёма документов в <a href="https://my.mai.ru" target="_blank" rel="noopener noreferrer">my.mai.ru</a>, <a href="https://vk.com/pb8mai" target="_blank" rel="noopener noreferrer">VK @pb8mai</a> и <a href="https://t.me/pb8mai" target="_blank" rel="noopener noreferrer">Telegram @pb8mai</a>.',
        'Для <strong>ПГСС</strong> (повышенная социальная) достаточно учиться на очном бюджете, иметь право на ГСС и закрываться без троек и академдолгов.',
        'Помимо ПГАС можно подаваться на <strong>именные стипендии</strong> (Президента РФ, Правительства РФ и Москвы) и стипендии от компаний (Т-Банк, Сбер).',
      ],
    },
    sport: {
      tag: '● Спорт и киберспорт',
      title: 'Спартакиада, настолки и киберспорт',
      desc: 'Регулярные турниры и встречи от спортивной комиссии Института №8 (Светлана Зюзина).',
      goal: 'question',
      preset: 'Мероприятия и спорт',
      cta: 'Спросить про турниры ↗',
      extLabel: 'Фото с боулинга в VK ↗',
      extUrl: 'https://vk.ru/album-7679266_312337393',
      extraHTML: '',
      steps: [
        'Выбирай формат: вечера настольных игр (коворкинг Башни), турнир по боулингу, киберспорт (Dota 2, Hearthstone) или сборные на Спартакиаде МАИ.',
        'Регистрация открывается за 1–2 недели по форме в постах <a href="https://vk.com/pb8mai" target="_blank" rel="noopener noreferrer">VK @pb8mai</a> и <a href="https://t.me/pb8mai" target="_blank" rel="noopener noreferrer">Telegram @pb8mai</a>.',
        'Можно прийти со своей командой или одному — напарников поможем подобрать прямо перед стартом (вопросы — <a href="https://vk.me/zuzizuz" target="_blank" rel="noopener noreferrer">Светлана Зюзина</a>).',
      ],
    },
    'events-kmk': {
      tag: '● Мероприятия и актив',
      title: 'Концерты, квесты и школа кураторов',
      desc: 'Главные студенческие мероприятия Института №8 от КМК и подготовка кураторов от комиссии по профактиву.',
      goal: 'active',
      preset: 'КМК (мероприятия)',
      cta: 'Узнать про участие в активе ↗',
      extLabel: 'Фотоальбомы в VK ↗',
      extUrl: 'https://vk.com/albums-7679266',
      extraHTML: '',
      steps: [
        'Главные события года: Квест для первокурсников (сентябрь, ДКиТ), Вечер первокурсника (ноябрь, Малый зал ДК), Гитарник (декабрь), BIG LOGeeK (март), Мистер и Мисс (апрель).',
        'Запись для зрителей и участников открывается в <a href="https://vk.com/pb8mai" target="_blank" rel="noopener noreferrer">VK @pb8mai</a> и <a href="https://t.me/pb8mai" target="_blank" rel="noopener noreferrer">Telegram @pb8mai</a>.',
        'Отдельно проходит <strong>Школа кураторов</strong> (Тимофей Соболин) — старшекурсники учатся помогать 1 курсу адаптироваться в МАИ.',
        'Если интересно помогать с организацией (сценарий, дизайн, фото, зал), можно написать в форму ниже — опыт не требуется.',
      ],
    },
  };

  let activeServiceMeta = { goal: 'question', preset: '' };
  function openServiceModal(key) {
    const data = serviceInfo[key];
    if (!data) return;
    document.getElementById('serviceModalTag').textContent = data.tag;
    document.getElementById('serviceModalTitle').textContent = data.title;
    document.getElementById('serviceModalDesc').textContent = data.desc;
    const extraEl = document.getElementById('serviceModalExtra');
    if (extraEl) {
      if (data.extraHTML) {
        extraEl.innerHTML = data.extraHTML;
        extraEl.hidden = false;
      } else {
        extraEl.innerHTML = '';
        extraEl.hidden = true;
      }
    }
    const list = document.getElementById('serviceModalSteps');
    list.innerHTML = '';
    data.steps.forEach((s) => {
      const li = document.createElement('li');
      li.innerHTML = s;
      list.appendChild(li);
    });
    activeServiceMeta = { goal: data.goal || 'question', preset: data.preset || '' };
    const joinBtn = document.getElementById('serviceModalJoin');
    if (joinBtn) joinBtn.textContent = data.cta || 'Написать в ПБ 8 ↗';
    const extBtn = document.getElementById('serviceModalExt');
    if (extBtn) {
      extBtn.textContent = data.extLabel || 'Открыть VK ПБ 8 ↗';
      extBtn.href = data.extUrl || 'https://vk.com/pb8mai';
    }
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
    openJoinModal('form', activeServiceMeta.preset, activeServiceMeta.goal);
  });

  /* ---------------- Poster Lightbox Modal (Real Posters from ПБ 8) ---------------- */
  const posterInfo = {
    vecher: {
      tag: '● КМК · Первокурсникам',
      title: 'Вечер первокурсника — дух закулисья',
      meta: '29.11 · 18:00 · Малый зал ДК МАИ',
      desc: 'Ежегодный творческий вечер от культурно-массовой комиссии Института №8: выступления первокурсников, сценическая постановка и знакомство с институтом.',
      visualHTML: '<img src="assets/poster_vecher.png" alt="Афиша Вечер первокурсника" />',
    },
    gitarnik: {
      tag: '● КМК',
      title: 'Гитарник ПБ 8',
      meta: '17.12 · 18:00 · Малый зал ДК МАИ',
      desc: 'Тёплый зимний музыкальный вечер перед сессией: живые выступления студентов под гитару и неформальная атмосфера.',
      visualHTML: '<img src="assets/poster_gitarnik.jpg" alt="Афиша Гитарник ПБ 8" />',
    },
    biglogeek: {
      tag: '● КМК',
      title: 'BIG LOGeeK',
      meta: '12.03 · 18:00 · Малый зал ДКиТ МАИ',
      desc: 'Командная интеллектуально-развлекательная игра от КМК Института №8 с логическими раундами, интерактивами и призами.',
      visualHTML: '<img src="assets/poster_biglogeek.jpg" alt="Афиша BIG LOGeeK" />',
    },
    kvest: {
      tag: '● Первокурсникам',
      title: 'Квест для первокурсников',
      meta: '30.09 · 18:00 · Танцпол ДКиТ МАИ',
      desc: 'Осенний командный квест для первого курса: станции по кампусу, знакомство с кураторами, старшекурсниками и одногруппниками.',
      visualHTML: '<img src="assets/poster_kvest.jpg" alt="Афиша Квест для первокурсников" />',
    },
    mim: {
      tag: '● Конкурс · КМК',
      title: 'Мистер и Мисс Института №8',
      meta: '23.04 · Малый зал ДКиТ МАИ',
      desc: 'Главное весеннее шоу института: визитки, творческие номера, конкурсные этапы и поддержка зрителей.',
      visualHTML: '<img src="assets/poster_mim.jpg" alt="Афиша Мистер и Мисс" />',
    },
    bowling: {
      tag: '● Спорт',
      title: 'Турнир по боулингу',
      meta: '02.04 · 16:00 · Спортивная комиссия ПБ 8',
      desc: 'Командный турнир по боулингу среди студентов 8-го института — можно прийти своей компанией или найти команду на месте.',
      visualHTML: '<img src="assets/poster_bowling.jpg" alt="Афиша Турнир по боулингу" />',
    },
    dota: {
      tag: '● Киберспорт',
      title: 'Турнир по Dota 2',
      meta: '13.04 · Онлайн / МАИ',
      desc: 'Киберспортивные соревнования Института №8 по Dota 2 с турнирной сеткой и призами от Профбюро.',
      visualHTML: '<img src="assets/poster_dota.jpg" alt="Афиша Турнир по Dota 2" />',
    },
    duty: {
      tag: '● Информация',
      title: 'График дежурств ПБ 8',
      meta: 'ПН–ПТ · 12:15–13:00 · 323Б ГУК',
      desc: 'Заходи с любыми вопросами о профсоюзе, ЭПБ, матпомощи и мероприятиях в обеденный перерыв — или оставляй заявление на матпомощь в ящике на двери кабинета.',
      visualHTML: '<img src="assets/glass_hero.jpg" alt="Фирменное 3D-стекло ПБ 8" />',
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
