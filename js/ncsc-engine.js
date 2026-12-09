(function () {
  const DATA = window.NCSC_DATA;
  if (!DATA) return;

  const THEME = document.body.dataset.theme || 'heritage';
  const DEFAULT_CHAPTER = document.body.dataset.defaultChapter || 'twg';
  let currentLang = 'zh';
  let activeChapterId = DEFAULT_CHAPTER;
  let activeCityFilter = 'all';
  let selectedMemberId = 'CN00001';
  let lightboxState = { chapterId: DEFAULT_CHAPTER, index: 0 };

  /* Inject shared Dialog & Scheme Switcher styles */
  const sharedCss = document.createElement('style');
  sharedCss.textContent = `
    .ncsc-rail-scroll {
      display: flex;
      overflow-x: auto;
      scroll-behavior: smooth;
      scrollbar-width: none;
      -ms-overflow-style: none;
      cursor: grab;
      user-select: none;
      -webkit-overflow-scrolling: touch;
    }
    .ncsc-rail-scroll::-webkit-scrollbar { display: none; }
    .ncsc-rail-scroll.dragging { cursor: grabbing; scroll-behavior: auto; }
    .ncsc-rail-scroll article { transition: transform 0.35s cubic-bezier(.22,1,.36,1), box-shadow 0.35s ease, border-color 0.3s ease; cursor: pointer; }
    .ncsc-rail-scroll article:hover { transform: translateY(-4px); }
    .ncsc-tab-btn { cursor: pointer; transition: color 0.25s ease, border-color 0.25s ease, background 0.25s ease; }

    /* Native Dialog Lightbox */
    dialog.ncsc-lightbox {
      margin: auto;
      max-width: min(1040px, 92vw);
      width: 100%;
      padding: 0;
      border: 1px solid rgba(212, 178, 118, 0.38);
      background: #080E18;
      color: #F4F6FA;
      box-shadow: 0 32px 90px rgba(0, 0, 0, 0.65);
      overflow: hidden;
    }
    dialog.ncsc-lightbox::backdrop {
      background: rgba(4, 10, 20, 0.84);
      backdrop-filter: blur(8px);
    }
    .lb-head {
      display: flex; justify-content: space-between; align-items: center;
      padding: 14px 22px; border-bottom: 1px solid rgba(255,255,255,0.1);
      font-family: "Bahnschrift", "Segoe UI", sans-serif; font-size: 11px; letter-spacing: 0.14em; color: #DFC38F;
    }
    .lb-close {
      background: transparent; border: 1px solid rgba(255,255,255,0.22); color: #F4F6FA;
      padding: 5px 14px; font-size: 12px; cursor: pointer; letter-spacing: 0.08em;
    }
    .lb-close:hover { border-color: #DFC38F; color: #DFC38F; }
    .lb-stage {
      background: #04080F; display: flex; align-items: center; justify-content: center;
      max-height: 66vh; overflow: hidden; position: relative;
    }
    .lb-stage img { max-width: 100%; max-height: 66vh; object-fit: contain; display: block; }
    .lb-nav-btn {
      position: absolute; top: 50%; transform: translateY(-50%);
      width: 42px; height: 42px; border-radius: 50%;
      background: rgba(8, 14, 24, 0.72); border: 1px solid rgba(212,178,118,0.4);
      color: #DFC38F; font-size: 18px; cursor: pointer; display: flex; align-items: center; justify-content: center;
    }
    .lb-nav-btn:hover { background: rgba(212,178,118,0.2); }
    .lb-prev { left: 16px; }
    .lb-next { right: 16px; }
    .lb-info { padding: 20px 26px 24px; }
    .lb-info h3 { font-size: 20px; margin-bottom: 8px; color: #fff; font-weight: 600; }
    .lb-info p { font-size: 13.5px; line-height: 1.75; color: #A6B4C8; }

    /* Native Dialog Member Credential */
    dialog.ncsc-cert-dialog {
      margin: auto; max-width: 520px; width: 92vw; padding: 0;
      border: 1px solid #C5A059; background: #06213F; color: #FBF8F3;
      box-shadow: 0 30px 80px rgba(0,0,0,0.55);
    }
    dialog.ncsc-cert-dialog::backdrop { background: rgba(4, 10, 20, 0.78); backdrop-filter: blur(6px); }
    .cd-inner { margin: 10px; border: 1px solid rgba(197,160,89,0.42); padding: 28px 30px; }
    .cd-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 22px; }
    .cd-top img { width: 58px; height: 58px; }
    .cd-id { font-family: "Bahnschrift", monospace; font-size: 26px; letter-spacing: 0.14em; color: #DFC38F; margin-bottom: 6px; }
    .cd-name { font-size: 24px; font-weight: 600; margin-bottom: 4px; }
    .cd-role { font-size: 13px; color: rgba(251,248,243,0.72); margin-bottom: 18px; }
    .cd-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 16px 0; border-top: 1px solid rgba(197,160,89,0.3); border-bottom: 1px solid rgba(197,160,89,0.3); font-size: 12.5px; color: rgba(251,248,243,0.85); }
    .cd-foot { display: flex; justify-content: space-between; align-items: center; margin-top: 18px; font-size: 11px; color: #DFC38F; }
    .cd-close { background: transparent; border: 1px solid rgba(223,195,143,0.5); color: #FBF8F3; padding: 6px 16px; font-size: 12px; cursor: pointer; }

    /* Quiet Floating Scheme Bar */
    .ncsc-switcher {
      position: fixed; right: 20px; bottom: 20px; z-index: 900;
      display: flex; align-items: center; gap: 4px;
      background: rgba(6, 20, 38, 0.88); backdrop-filter: blur(12px);
      border: 1px solid rgba(197, 160, 89, 0.35);
      padding: 6px 8px; border-radius: 999px;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);
      font-family: "Noto Sans SC", "Segoe UI", sans-serif;
    }
    .ncsc-switcher a {
      color: rgba(251, 248, 243, 0.72); text-decoration: none;
      font-size: 11px; padding: 5px 10px; border-radius: 999px;
      transition: all 0.2s ease; white-space: nowrap;
    }
    .ncsc-switcher a:hover { color: #fff; background: rgba(255,255,255,0.08); }
    .ncsc-switcher a.current { background: #C5A059; color: #061426; font-weight: 700; }
    .ncsc-switcher .sep { width: 1px; height: 14px; background: rgba(255,255,255,0.18); margin: 0 2px; }
    @media (max-width: 768px) {
      .ncsc-switcher { right: 10px; left: 10px; bottom: 10px; justify-content: center; overflow-x: auto; }
      .ncsc-switcher a { font-size: 10.5px; padding: 4px 8px; }
    }
  `;
  document.head.appendChild(sharedCss);

  /* Create Lightbox Dialog */
  const lb = document.createElement('dialog');
  lb.className = 'ncsc-lightbox';
  lb.setAttribute('closedby', 'any');
  lb.innerHTML = `
    <div class="lb-head">
      <span id="lb-meta">ARCHIVE</span>
      <button type="button" class="lb-close" id="lb-close">ESC · 关闭</button>
    </div>
    <div class="lb-stage">
      <button type="button" class="lb-nav-btn lb-prev" id="lb-prev" aria-label="Previous">&#8249;</button>
      <img id="lb-img" src="" alt="">
      <button type="button" class="lb-nav-btn lb-next" id="lb-next" aria-label="Next">&#8250;</button>
    </div>
    <div class="lb-info">
      <h3 id="lb-title"></h3>
      <p id="lb-desc"></p>
    </div>
  `;
  document.body.appendChild(lb);

  /* Create Member Credential Dialog */
  const certDlg = document.createElement('dialog');
  certDlg.className = 'ncsc-cert-dialog';
  certDlg.setAttribute('closedby', 'any');
  certDlg.innerHTML = `
    <div class="cd-inner">
      <div class="cd-top">
        <img src="assets/logo-gold.png" alt="NCSC-China">
        <div style="text-align:right;font-family:Bahnschrift,sans-serif;font-size:10px;letter-spacing:0.16em;color:#DFC38F;">
          OFFICIAL CREDENTIAL<br>NCSC — CHINA
        </div>
      </div>
      <div class="cd-id" id="cd-id">CN00001</div>
      <div class="cd-name" id="cd-name">李鹏</div>
      <div class="cd-role" id="cd-role"></div>
      <div class="cd-grid" id="cd-grid"></div>
      <div class="cd-foot">
        <span>FICS OFFICIAL MEMBER · HTTPS://FICS.SPORT/ASIA-2/</span>
        <button type="button" class="cd-close" id="cd-close">关闭</button>
      </div>
    </div>
  `;
  document.body.appendChild(certDlg);

  /* Create Quiet Scheme Switcher */
  const currentPlan = document.body.dataset.plan || '1';
  const sw = document.createElement('nav');
  sw.className = 'ncsc-switcher';
  sw.setAttribute('aria-label', 'Design Preview Switcher');
  sw.innerHTML = `
    <a href="index.html" data-zh="总览" data-en="Overview">总览</a>
    <span class="sep"></span>
    <a href="plan-1.html" class="${currentPlan === '1' ? 'current' : ''}" data-zh="方案一" data-en="Plan 01">方案一</a>
    <a href="plan-2.html" class="${currentPlan === '2' ? 'current' : ''}" data-zh="方案二" data-en="Plan 02">方案二</a>
    <a href="plan-3.html" class="${currentPlan === '3' ? 'current' : ''}" data-zh="方案三" data-en="Plan 03">方案三</a>
    <a href="plan-4.html" class="${currentPlan === '4' ? 'current' : ''}" data-zh="方案四" data-en="Plan 04">方案四</a>
    <a href="plan-5.html" class="${currentPlan === '5' ? 'current' : ''}" data-zh="方案五" data-en="Plan 05">方案五</a>
  `;
  document.body.appendChild(sw);

    /* Lightbox Controls */
  function renderLightbox() {
    const ch = DATA.chapters.find(c => c.id === lightboxState.chapterId) || DATA.chapters[0];
    const item = ch.items[lightboxState.index];
    const isEn = currentLang === 'en';
    lb.querySelector('#lb-meta').textContent = `${isEn ? ch.labelEn : ch.labelZh}  ·  ${isEn ? item.tagEn : item.tagZh}`;
    const imgEl = lb.querySelector('#lb-img');
    imgEl.src = item.src;
    imgEl.alt = isEn ? item.titleEn : item.titleZh;
    lb.querySelector('#lb-title').textContent = isEn ? item.titleEn : item.titleZh;
    lb.querySelector('#lb-desc').textContent = isEn ? item.descEn : item.descZh;
    lb.querySelector('#lb-close').textContent = isEn ? 'ESC · Close' : 'ESC · 关闭';
  }
  function openLightbox(chapterId, index) {
    lightboxState = { chapterId, index };
    renderLightbox();
    if (!lb.open) lb.showModal();
  }
  function stepLightbox(delta) {
    const ch = DATA.chapters.find(c => c.id === lightboxState.chapterId) || DATA.chapters[0];
    lightboxState.index = (lightboxState.index + delta + ch.items.length) % ch.items.length;
    renderLightbox();
  }
  lb.querySelector('#lb-close').addEventListener('click', () => lb.close());
  lb.querySelector('#lb-prev').addEventListener('click', () => stepLightbox(-1));
  lb.querySelector('#lb-next').addEventListener('click', () => stepLightbox(1));
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  document.addEventListener('keydown', (e) => {
    if (!lb.open) return;
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });

  /* Member Credential Modal */
  function openCertModal(memberId) {
    const m = DATA.members.find(x => x.id === memberId) || DATA.members[0];
    const isEn = currentLang === 'en';
    certDlg.querySelector('#cd-id').textContent = m.id;
    certDlg.querySelector('#cd-name').textContent = isEn ? m.nameEn : `${m.nameZh}${m.nameZh !== m.nameEn ? ' · ' + m.nameEn : ''}`;
    certDlg.querySelector('#cd-role').textContent = isEn ? m.roleEn : m.roleZh;
    certDlg.querySelector('#cd-grid').innerHTML = isEn
      ? `<div>City: ${m.cityEn}</div><div>Nationality: ${m.countryEn}</div><div>Gender: ${m.genderEn}</div><div>Status: ACTIVE · VERIFIED</div>`
      : `<div>工作城市：${m.cityZh} / ${m.cityEn}</div><div>国籍：${m.countryZh} / ${m.countryEn}</div><div>性别：${m.genderZh}</div><div>认证状态：ACTIVE · 有效</div>`;
    certDlg.querySelector('#cd-close').textContent = isEn ? 'Close' : '关闭';
    if (!certDlg.open) certDlg.showModal();
  }
  certDlg.querySelector('#cd-close').addEventListener('click', () => certDlg.close());
  certDlg.addEventListener('click', (e) => { if (e.target === certDlg) certDlg.close(); });

  /* Build Slide Card Markup Per Theme */
  function buildSlideCard(item, idx, chapter) {
    const isEn = currentLang === 'en';
    const title = isEn ? item.titleEn : item.titleZh;
    const desc = isEn ? item.descEn : item.descZh;
    const tag = isEn ? item.tagEn : item.tagZh;

    if (THEME === 'obsidian') {
      return `
        <article class="f-slide ${idx === 0 ? 'highlight' : ''}" data-idx="${idx}">
          <img src="${item.src}" alt="${title}" loading="lazy" decoding="async" style="object-position:${item.pos}">
          <div class="f-body">
            <span class="f-k mono">${tag}</span>
            <h4>${title}</h4>
            <p>${desc}</p>
          </div>
        </article>`;
    }
    if (THEME === 'oriental') {
      return `
        <article class="hs-panel" data-idx="${idx}">
          <img src="${item.src}" alt="${title}" loading="lazy" decoding="async" style="object-position:${item.pos}">
          <div class="hs-meta"><span>${chapter.order} · ${String(idx + 1).padStart(2, '0')}</span><span>${tag}</span></div>
          <h4 class="serif">${title}</h4>
          <p>${desc}</p>
        </article>`;
    }
    if (THEME === 'clinical') {
      return `
        <article class="cs-card" data-idx="${idx}">
          <img src="${item.src}" alt="${title}" loading="lazy" decoding="async" style="object-position:${item.pos}">
          <div class="c-k mono">${item.code} · ${tag}</div>
          <h4>${title}</h4>
          <p>${desc}</p>
        </article>`;
    }
    if (THEME === 'documentary') {
      if (idx === 0) {
        return `
          <article class="ms-lead" data-idx="${idx}">
            <img src="${item.src}" alt="${title}" loading="lazy" decoding="async" style="object-position:${item.pos}">
            <div class="ms-lead-cap">
              <span class="t mono">${item.code} · ${tag}</span>
              <h3 class="serif">${title}</h3>
              <p>${desc}</p>
            </div>
          </article>`;
      }
      return `
        <article class="ms-card" data-idx="${idx}">
          <img src="${item.src}" alt="${title}" loading="lazy" decoding="async" style="object-position:${item.pos}">
          <div class="cb"><div>
            <div class="k mono">${item.code} · ${tag}</div>
            <h4 class="serif">${title}</h4>
            <p>${desc}</p>
          </div></div>
        </article>`;
    }
    /* Default: heritage (Plan 1) */
    return `
      <article class="slide-card" data-idx="${idx}">
        <img src="${item.src}" alt="${title}" loading="lazy" decoding="async" style="object-position:${item.pos}">
        <div class="slide-meta mono"><span>${item.code}</span><span>${tag}</span></div>
        <h4 class="cn-serif">${title}</h4>
        <p>${desc}</p>
      </article>`;
  }

  /* Vernier Scroll-Driven Exhibition Mode (Architectural 28% Sticky Index x 72% Framed Horizontal Stages) */
  let vernierScrollBound = false;

  function updateVernierActive() {
    const stages = Array.from(document.querySelectorAll('.vernier-stage[data-ch]'));
    const navItems = Array.from(document.querySelectorAll('.vernier-item[data-ch]'));
    if (!stages.length || !navItems.length) return;

    const triggerY = window.innerHeight * 0.42;
    let currentId = stages[0].dataset.ch;
    for (const st of stages) {
      const rect = st.getBoundingClientRect();
      if (rect.top <= triggerY) {
        currentId = st.dataset.ch;
      }
    }

    const ch = DATA.chapters.find(c => c.id === currentId) || DATA.chapters[0];
    const isEn = currentLang === 'en';
    const activeTitleEl = document.getElementById('ncsc-vernier-active-title');
    const activeSubEl = document.getElementById('ncsc-vernier-active-sub');
    if (activeTitleEl) activeTitleEl.textContent = isEn ? ch.labelEn : ch.labelZh;
    if (activeSubEl) activeSubEl.textContent = isEn ? (ch.subEn || '') : (ch.subZh || '');

    navItems.forEach(item => item.classList.toggle('active', item.dataset.ch === currentId));
    stages.forEach(st => st.classList.toggle('is-active', st.dataset.ch === currentId));
  }

  function attachHorizontalRailDrag(rail, chapterId, fillEl) {
    let isDown = false;
    let startX = 0;
    let startScroll = 0;
    let moved = false;

    const syncFill = () => {
      if (!fillEl) return;
      const maxScroll = Math.max(1, rail.scrollWidth - rail.clientWidth);
      const ratio = Math.min(1, Math.max(0, rail.scrollLeft / maxScroll));
      const visRatio = Math.min(1, rail.clientWidth / Math.max(rail.scrollWidth, 1));
      const pct = Math.min(100, Math.max(16, (visRatio + ratio * (1 - visRatio)) * 100));
      fillEl.style.width = pct + '%';
    };

    rail.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      isDown = true;
      moved = false;
      startX = e.clientX;
      startScroll = rail.scrollLeft;
      rail.classList.add('dragging');
    });
    window.addEventListener('pointermove', (e) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) moved = true;
      if (moved) rail.scrollLeft = startScroll - dx * 1.15;
    });
    window.addEventListener('pointerup', () => {
      if (!isDown) return;
      isDown = false;
      rail.classList.remove('dragging');
      setTimeout(() => { moved = false; }, 40);
    });
    rail.addEventListener('click', (e) => {
      if (moved) return;
      const card = e.target.closest('article[data-idx]');
      if (!card) return;
      openLightbox(chapterId, parseInt(card.dataset.idx, 10));
    });
    rail.addEventListener('scroll', () => requestAnimationFrame(syncFill), { passive: true });
    requestAnimationFrame(syncFill);
  }

  function renderVernierExhibition() {
    const navEl = document.getElementById('ncsc-vernier-nav');
    const stagesEl = document.getElementById('ncsc-vernier-stages');
    if (!navEl || !stagesEl) return false;

    const isEn = currentLang === 'en';

    navEl.innerHTML = DATA.chapters.map((ch, i) => `
      <button type="button" class="vernier-item ${i === 0 ? 'active' : ''}" data-ch="${ch.id}">
        <span class="v-tick" aria-hidden="true"></span>
        <span class="v-copy">
          <span class="v-title cn-serif">${isEn ? ch.labelEn : ch.labelZh}</span>
          <span class="v-sub">${isEn ? (ch.subEn || '') : (ch.subZh || '')}</span>
        </span>
      </button>
    `).join('');

    stagesEl.innerHTML = DATA.chapters.map((ch, ci) => {
      const cardsHtml = ch.items.map((item, idx) => {
        const title = isEn ? item.titleEn : item.titleZh;
        const desc = isEn ? item.descEn : item.descZh;
        const tag = isEn ? item.tagEn : item.tagZh;
        return `
          <article class="v-card" data-idx="${idx}">
            <div class="v-img-mat">
              <img src="${item.src}" alt="${title}" loading="${idx < 4 ? 'eager' : 'lazy'}" decoding="async" style="object-position:${item.pos}">
            </div>
            <div class="v-card-body">
              <div class="v-card-tag mono">${tag}</div>
              <h4 class="v-card-heading">${title}</h4>
              <p>${desc}</p>
            </div>
          </article>`;
      }).join('');

      return `
        <div class="vernier-stage ${ci === 0 ? 'is-active' : ''}" id="stage-${ch.id}" data-ch="${ch.id}">
          <div class="v-stage-head">
            <h3 class="v-stage-title">${isEn ? ch.labelEn : ch.labelZh}</h3>
            <p>${isEn ? (ch.leadEn || '') : (ch.leadZh || '')}</p>
          </div>
          <div class="v-rail-outer">
            <div class="v-rail-fade"></div>
            <div class="v-rail ncsc-rail-scroll" data-stage-rail="${ch.id}">${cardsHtml}</div>
          </div>
          <div class="v-filament"><div class="v-filament-fill" data-stage-fill="${ch.id}"></div></div>
        </div>`;
    }).join('');

    navEl.querySelectorAll('.vernier-item[data-ch]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = document.getElementById('stage-' + btn.dataset.ch);
        if (target) {
          const top = target.getBoundingClientRect().top + window.scrollY - 110;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      });
    });

    stagesEl.querySelectorAll('.v-rail[data-stage-rail]').forEach(rail => {
      const chId = rail.dataset.stageRail;
      const fill = stagesEl.querySelector(`.v-filament-fill[data-stage-fill="${chId}"]`);
      attachHorizontalRailDrag(rail, chId, fill);
    });

    if (!vernierScrollBound) {
      vernierScrollBound = true;
      window.addEventListener('scroll', () => requestAnimationFrame(updateVernierActive), { passive: true });
      window.addEventListener('resize', () => requestAnimationFrame(updateVernierActive), { passive: true });
    }
    updateVernierActive();
    return true;
  }

  /* Render Horizontal Rail & Tabs */
  function renderExhibition() {
    if (renderVernierExhibition()) return;
    const tabContainer = document.getElementById('ncsc-tabs');
    const rail = document.getElementById('ncsc-rail');
    if (!tabContainer || !rail) return;

    const isEn = currentLang === 'en';
    const chapter = DATA.chapters.find(c => c.id === activeChapterId) || DATA.chapters[0];

    /* Render chapter tabs */
    tabContainer.innerHTML = DATA.chapters.map((ch) => {
      const activeCls = ch.id === activeChapterId ? 'active' : '';
      const label = isEn ? ch.labelEn : (THEME === 'oriental' ? ch.orientalLabel : ch.labelZh);
      if (THEME === 'obsidian') {
        return `<button type="button" class="d-tab ncsc-tab-btn ${activeCls}" data-ch="${ch.id}">${ch.order} ${label}<em>${ch.count}</em></button>`;
      }
      if (THEME === 'oriental') {
        return `<button type="button" class="hs-tab ncsc-tab-btn ${activeCls}" data-ch="${ch.id}">${label}<i>${ch.count}</i></button>`;
      }
      if (THEME === 'clinical') {
        return `<button type="button" class="cp ncsc-tab-btn ${activeCls}" data-ch="${ch.id}">${label}<b>${ch.count}</b></button>`;
      }
      if (THEME === 'documentary') {
        return `<button type="button" class="mst ncsc-tab-btn ${activeCls}" data-ch="${ch.id}">${label}<small>${ch.count}</small></button>`;
      }
      return `<button type="button" class="q-tab ncsc-tab-btn ${activeCls}" data-ch="${ch.id}">${label}<span>${ch.count}</span></button>`;
    }).join('');

    tabContainer.querySelectorAll('[data-ch]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeChapterId = btn.dataset.ch;
        renderExhibition();
        rail.scrollTo({ left: 0, behavior: 'smooth' });
      });
    });

    /* Render all items in active chapter */
    rail.innerHTML = chapter.items.map((item, i) => buildSlideCard(item, i, chapter)).join('');
    rail.scrollLeft = 0;

    /* Update Scrub Progress */
    updateScrubProgress();
  }

  function updateScrubProgress() {
    const rail = document.getElementById('ncsc-rail');
    const fill = document.getElementById('ncsc-scrub-fill');
    const knob = document.getElementById('ncsc-scrub-knob');
    const counter = document.getElementById('ncsc-counter');
    const segBar = document.getElementById('ncsc-seg-bar');
    if (!rail) return;

    const chapter = DATA.chapters.find(c => c.id === activeChapterId) || DATA.chapters[0];
    const total = chapter.items.length;
    const maxScroll = Math.max(1, rail.scrollWidth - rail.clientWidth);
    const ratio = Math.min(1, Math.max(0, rail.scrollLeft / maxScroll));
    const visibleRatio = Math.min(1, rail.clientWidth / Math.max(rail.scrollWidth, 1));
    const pct = Math.min(100, Math.max(14, (visibleRatio + ratio * (1 - visibleRatio)) * 100));

    if (fill) fill.style.width = pct + '%';
    if (knob) knob.style.left = pct + '%';

    const startIdx = Math.min(total, Math.floor(ratio * Math.max(0, total - 3)) + 1);
    const endIdx = Math.min(total, startIdx + 2);
    if (counter) {
      counter.textContent = `${String(startIdx).padStart(2, '0')} — ${String(endIdx).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    }

    if (segBar) {
      const activeCount = Math.max(1, Math.round(pct / 100 * total));
      segBar.innerHTML = Array.from({ length: total }, (_, i) => `<span class="seg ${i < activeCount ? 'on' : ''}"></span>`).join('');
    }
  }

  /* Setup Drag-to-Scroll + Click Lightbox on Rail */
  function bindRailInteractions() {
    const rail = document.getElementById('ncsc-rail');
    if (!rail) return;

    let isDown = false;
    let startX = 0;
    let startScroll = 0;
    let moved = false;

    rail.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      isDown = true;
      moved = false;
      startX = e.clientX;
      startScroll = rail.scrollLeft;
      rail.classList.add('dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) moved = true;
      if (moved) rail.scrollLeft = startScroll - dx * 1.15;
    });

    window.addEventListener('pointerup', () => {
      if (!isDown) return;
      isDown = false;
      rail.classList.remove('dragging');
      setTimeout(() => { moved = false; }, 40);
    });

    rail.addEventListener('click', (e) => {
      if (moved) return;
      const card = e.target.closest('article[data-idx]');
      if (!card) return;
      openLightbox(activeChapterId, parseInt(card.dataset.idx, 10));
    });

    rail.addEventListener('scroll', () => {
      requestAnimationFrame(updateScrubProgress);
    }, { passive: true });
  }

  /* Registry Search, Filter & Live Credential Update */
  function renderRegistry() {
    const isEn = currentLang === 'en';
    const dict = DATA.i18n[currentLang];
    const searchEl = document.getElementById('ncsc-search');
    const q = (searchEl ? searchEl.value : '').trim().toLowerCase();

    const filtered = DATA.members.filter(m => {
      if (activeCityFilter === 'shanghai' && m.cityEn !== 'Shanghai') return false;
      if (activeCityFilter === 'chengdu' && m.cityEn !== 'Chengdu') return false;
      if (activeCityFilter === 'intl' && m.countryEn === 'China') return false;
      if (!q) return true;
      return [m.id, m.nameZh, m.nameEn, m.cityZh, m.cityEn, m.countryZh, m.countryEn].join(' ').toLowerCase().includes(q);
    });

    const tbody = document.getElementById('ncsc-registry-body');
    if (tbody) {
      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:24px;opacity:0.65;">${dict.noResults}</td></tr>`;
      } else {
        tbody.innerHTML = filtered.map(m => {
          const name = isEn ? m.nameEn : m.nameZh;
          const gender = isEn ? m.genderEn : m.genderZh;
          const city = isEn ? m.cityEn : m.cityZh;
          const country = isEn ? m.countryEn : m.countryZh;
          if (THEME === 'clinical') {
            return `<tr data-mid="${m.id}" style="cursor:pointer;">
              <td class="mono" style="color:var(--navy);font-weight:700;">${m.id}</td>
              <td style="font-weight:600;">${name}</td>
              <td>${gender}</td><td>${city}</td><td>${country}</td>
              <td><span class="badge-ok">● ${dict.statusVerified}</span></td>
              <td><button type="button" class="copy-tag" data-cert="${m.id}" style="cursor:pointer;">${dict.viewCert}</button></td>
            </tr>`;
          }
          return `<tr class="${m.id === selectedMemberId ? 'hl' : ''}" data-mid="${m.id}" style="cursor:pointer;">
            <td class="mono" style="font-weight:700;color:var(--navy);">${m.id}</td>
            <td>${name}</td><td>${gender}</td><td>${city}</td><td>${country}</td>
            <td><span class="v-pill mono">VERIFIED</span></td>
          </tr>`;
        }).join('');

        tbody.querySelectorAll('tr[data-mid]').forEach(tr => {
          tr.addEventListener('click', () => {
            selectedMemberId = tr.dataset.mid;
            updateInlineCertCard();
            renderRegistry();
            if (THEME === 'clinical') openCertModal(selectedMemberId);
          });
        });
        tbody.querySelectorAll('[data-cert]').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            openCertModal(btn.dataset.cert);
          });
        });
      }
    }

    const rowContainer = document.getElementById('ncsc-registry-rows');
    if (rowContainer) {
      rowContainer.innerHTML = filtered.length === 0
        ? `<div style="padding:20px;text-align:center;opacity:0.6;">${dict.noResults}</div>`
        : filtered.map(m => `
          <div class="reg-row" data-mid="${m.id}" style="cursor:pointer;">
            <span class="mono" style="color:var(--gold);font-weight:700;">${m.id}</span>
            <span>${isEn ? m.nameEn : (m.nameZh + (m.nameZh !== m.nameEn ? '（' + m.nameEn + '）' : ''))}</span>
            <span>${isEn ? m.genderEn : m.genderZh}</span>
            <span>${isEn ? m.cityEn : m.cityZh + ' · ' + m.cityEn}</span>
            <span>${isEn ? m.countryEn : m.countryZh}</span>
            <span class="mono" style="color:var(--cyan);font-size:11px;">● VERIFIED</span>
          </div>`).join('');
      rowContainer.querySelectorAll('[data-mid]').forEach(el => {
        el.addEventListener('click', () => openCertModal(el.dataset.mid));
      });
    }

    const cardContainer = document.getElementById('ncsc-registry-cards');
    if (cardContainer) {
      cardContainer.innerHTML = filtered.map(m => {
        if (THEME === 'oriental') {
          return `<div class="ledger-card" data-mid="${m.id}" style="cursor:pointer;">
            <span class="ledger-id mono">${m.id}</span>
            <div class="ledger-name ${m.nameZh === m.nameEn ? 'en-serif' : 'serif'}">${isEn ? m.nameEn : m.nameZh}</div>
            <div class="ledger-meta"><span>${isEn ? m.genderEn : '性别：' + m.genderZh}</span><span>${isEn ? m.cityEn : '城市：' + m.cityZh}</span><span>${isEn ? m.countryEn : '国籍：' + m.countryZh}</span></div>
          </div>`;
        }
        return `<div class="m-card" data-mid="${m.id}" style="cursor:pointer;">
          <div>
            <div class="num mono">NO. ${m.id} · ACTIVE</div>
            <h4 class="${m.nameZh === m.nameEn ? 'masthead' : 'serif'}">${isEn ? m.nameEn : m.nameZh}</h4>
            <div class="info">${isEn ? `${m.genderEn} · ${m.cityEn} · ${m.countryEn}` : `${m.genderZh} · ${m.cityZh} · ${m.countryZh}`}</div>
          </div>
          <img class="m-seal" src="assets/logo-navy.png" alt="">
        </div>`;
      }).join('');
      cardContainer.querySelectorAll('[data-mid]').forEach(el => {
        el.addEventListener('click', () => openCertModal(el.dataset.mid));
      });
    }
  }

  function updateInlineCertCard() {
    const idEl = document.getElementById('cert-id');
    if (!idEl) return;
    const m = DATA.members.find(x => x.id === selectedMemberId) || DATA.members[0];
    const isEn = currentLang === 'en';
    idEl.textContent = m.id;
    document.getElementById('cert-name').textContent = isEn ? m.nameEn : `${m.nameZh}${m.nameZh !== m.nameEn ? ' · ' + m.nameEn : ''}`;
    document.getElementById('cert-meta').innerHTML = isEn
      ? `<div>City: ${m.cityEn}</div><div>Nationality: ${m.countryEn}</div><div>Affiliation: FICS China Chapter</div><div>Status: ACTIVE</div>`
      : `<div>工作城市：${m.cityZh} / ${m.cityEn}</div><div>国籍：${m.countryZh} / ${m.countryEn}</div><div>归属组织：FICS China Chapter</div><div>认证状态：ACTIVE · 有效</div>`;
  }

  /* Language Toggle */
  function applyLanguage() {
    const dict = DATA.i18n[currentLang];
    document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-CN';
    document.title = currentLang === 'en'
      ? `NCSC-CHINA | National Council of Sports Chiropractic — China (Plan 0${currentPlan})`
      : `NCSC-CHINA | 脊骨神经运动医学委员会-中国区分会（方案${['一','二','三','四','五'][Number(currentPlan)-1] || currentPlan}）`;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.dataset.i18n;
      if (dict[k]) el.textContent = dict[k];
    });
    document.querySelectorAll('[data-zh][data-en]').forEach(el => {
      el.innerHTML = currentLang === 'en' ? el.dataset.en : el.dataset.zh;
    });
    const searchEl = document.getElementById('ncsc-search');
    if (searchEl) searchEl.placeholder = dict.searchPlaceholder;

    renderExhibition();
    renderRegistry();
    updateInlineCertCard();
  }

  /* Init */
  document.addEventListener('DOMContentLoaded', () => {
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    const savedLang = (() => { try { return localStorage.getItem('ncsc_lang'); } catch { return null; } })();
    if (urlLang === 'en' || urlLang === 'zh') {
      currentLang = urlLang;
    } else if (savedLang === 'en' || savedLang === 'zh') {
      currentLang = savedLang;
    }

    const langBtn = document.getElementById('ncsc-lang-toggle');
    if (langBtn) {
      langBtn.style.cursor = 'pointer';
      langBtn.addEventListener('click', () => {
        currentLang = currentLang === 'zh' ? 'en' : 'zh';
        try { localStorage.setItem('ncsc_lang', currentLang); } catch {}
        applyLanguage();
      });
    }

    const searchEl = document.getElementById('ncsc-search');
    if (searchEl) {
      searchEl.addEventListener('input', renderRegistry);
    }

    document.querySelectorAll('[data-city-filter]').forEach(btn => {
      btn.style.cursor = 'pointer';
      btn.addEventListener('click', () => {
        activeCityFilter = btn.dataset.cityFilter;
        document.querySelectorAll('[data-city-filter]').forEach(b => b.classList.toggle('active', b === btn));
        renderRegistry();
      });
    });

    const inlineCard = document.getElementById('ncsc-inline-cert');
    if (inlineCard) {
      inlineCard.style.cursor = 'pointer';
      inlineCard.addEventListener('click', () => openCertModal(selectedMemberId));
    }

    bindRailInteractions();
    applyLanguage();
  });
})();
