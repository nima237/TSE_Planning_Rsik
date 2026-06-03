/* ============================================
   نقشه راه ایجاد مراکز مالی — Interactions
   ============================================ */

(() => {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  // Shared state
  const pointer = { x: innerWidth / 2, y: innerHeight / 2, active: false };
  let morphP = 0; // 0 = cover, 1 = header

  // ---- Reveal delays (data-delay -> CSS var) ----
  const setRevealDelays = () => {
    document.querySelectorAll('[data-delay]').forEach(el => {
      el.style.setProperty('--d', el.getAttribute('data-delay') || '0');
    });
  };

  // ---- Wrap each word of the history sentences in a .w span so they
  //      reveal one-by-one (cinematic). Highlights stay as one unit. ----
  const splitWords = () => {
    document.querySelectorAll('.step-text').forEach((p) => {
      const nodes = Array.from(p.childNodes);
      const frag = document.createDocumentFragment();
      let wi = 0;
      nodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          node.textContent.split(/(\s+)/).forEach((part) => {
            if (part === '') return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const span = document.createElement('span');
            span.className = 'w';
            span.style.setProperty('--wi', wi++);
            span.textContent = part;
            frag.appendChild(span);
          });
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          node.classList.add('w');
          node.style.setProperty('--wi', wi++);
          frag.appendChild(node);
        }
      });
      p.textContent = '';
      p.appendChild(frag);
    });
  };

  // ============================================
  //  Scroll-driven morph + narration
  // ============================================
  const initScroll = () => {
    const morphLogo = document.getElementById('morphLogo');
    const anchor = document.getElementById('logoAnchor');
    const coverInner = document.querySelector('.cover-inner');
    const scrollCue = document.getElementById('scrollCue');
    const slideHeader = document.getElementById('slideHeader');
    const steps = Array.from(document.querySelectorAll('.step'));
    const dots = Array.from(document.querySelectorAll('.np-dot'));
    const progress = document.getElementById('narrProgress');

    // Logo anchor rectangles (A = cover slot, B = header)
    let A = { cx: innerWidth / 2, cy: 130, size: 88 };
    const headerB = () => {
      const mobile = innerWidth <= 768;
      const size = mobile ? 60 : 72;
      const left = mobile ? 22 : 58;
      const top = mobile ? 22 : 38;
      return { cx: left + size / 2, cy: top + size / 2, size };
    };
    let B = headerB();

    const measure = () => {
      const r = anchor.getBoundingClientRect();
      A = { cx: r.left + r.width / 2, cy: r.top + r.height / 2, size: r.width };
      B = headerB();
    };

    const positionLogo = (p) => {
      const e = easeInOut(p);
      const cx = lerp(A.cx, B.cx, e);
      const cy = lerp(A.cy, B.cy, e);
      const size = lerp(A.size, B.size, e);
      morphLogo.style.width = size + 'px';
      morphLogo.style.height = size + 'px';
      morphLogo.style.transform = `translate3d(${cx - size / 2}px, ${cy - size / 2}px, 0)`;
      morphLogo.style.setProperty('--ring-op', (1 - p).toFixed(3));
    };

    // Wrap every word of each sentence in a .w span for a cinematic,
    // staggered word-by-word reveal. Multi-word highlights stay as one unit.
    const splitWords = () => {
      document.querySelectorAll('.step-text').forEach((p) => {
        const nodes = Array.from(p.childNodes);
        const frag = document.createDocumentFragment();
        let wi = 0;
        nodes.forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE) {
            node.textContent.split(/(\s+)/).forEach((part) => {
              if (part === '') return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
              const span = document.createElement('span');
              span.className = 'w';
              span.style.setProperty('--wi', wi++);
              span.textContent = part;
              frag.appendChild(span);
            });
          } else if (node.nodeType === Node.ELEMENT_NODE) {
            node.classList.add('w');
            node.style.setProperty('--wi', wi++);
            frag.appendChild(node);
          }
        });
        p.textContent = '';
        p.appendChild(frag);
      });
    };

    // Reveal each snap step when it enters the viewport, drive the dots.
    const initStepObserver = () => {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const i = Number(entry.target.getAttribute('data-step'));
          if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
            entry.target.classList.add('in-view');
            dots.forEach((d, di) => d.classList.toggle('active', di === i));
          } else if (entry.intersectionRatio < 0.2) {
            entry.target.classList.remove('in-view');
          }
        });
      }, { threshold: [0, 0.2, 0.55, 0.8] });
      steps.forEach((s) => io.observe(s));
    };

    const histStart = () => (steps.length ? steps[0].offsetTop : Infinity);

    // Slide boundaries for title management (lazy — evaluated after layout)
    const slideBounds = () => {
      const todayEl     = document.getElementById('today');
      const hrEl        = document.getElementById('hr');
      const financeEl   = document.getElementById('finance');
      const breakdownEl = document.getElementById('breakdown');
      const dutiesEl    = document.getElementById('duties');
      const diagEl      = document.getElementById('diagnosis');
      const chapterEnvEl = document.getElementById('chapterEnv');
      const envAnalEl    = document.getElementById('envAnalysis');
      const litSlideEl    = document.getElementById('litSlide');
      const chapterArchEl = document.getElementById('chapterArch');
      const geoEl         = document.getElementById('geoStructure');
      const chapterBizEl     = document.getElementById('chapterBiz');
      const bizOverviewEl    = document.getElementById('bizOverview');
      const vdrFlowEl        = document.getElementById('vdrFlow');
      const chapterConclEl   = document.getElementById('chapterConclusion');
      const solutionSlideEl  = document.getElementById('solutionSlide');
      const roadmapSlideEl   = document.getElementById('roadmapSlide');
      const outroSlideEl     = document.getElementById('outroSlide');
      return {
        todayTop:     todayEl     ? todayEl.offsetTop     : Infinity,
        hrTop:        hrEl        ? hrEl.offsetTop        : Infinity,
        financeTop:   financeEl   ? financeEl.offsetTop   : Infinity,
        breakdownTop: breakdownEl ? breakdownEl.offsetTop : Infinity,
        dutiesTop:    dutiesEl    ? dutiesEl.offsetTop    : Infinity,
        diagTop:      diagEl      ? diagEl.offsetTop      : Infinity,
        chapterEnvTop: chapterEnvEl ? chapterEnvEl.offsetTop : Infinity,
        envAnalTop:    envAnalEl    ? envAnalEl.offsetTop    : Infinity,
        litSlideTop:    litSlideEl    ? litSlideEl.offsetTop    : Infinity,
        chapterArchTop: chapterArchEl ? chapterArchEl.offsetTop : Infinity,
        geoTop:         geoEl         ? geoEl.offsetTop         : Infinity,
        chapterBizTop:    chapterBizEl    ? chapterBizEl.offsetTop    : Infinity,
        bizOverviewTop:   bizOverviewEl   ? bizOverviewEl.offsetTop   : Infinity,
        vdrFlowTop:       vdrFlowEl       ? vdrFlowEl.offsetTop       : Infinity,
        chapterConclTop:  chapterConclEl  ? chapterConclEl.offsetTop  : Infinity,
        solutionSlideTop: solutionSlideEl ? solutionSlideEl.offsetTop : Infinity,
        roadmapSlideTop:  roadmapSlideEl  ? roadmapSlideEl.offsetTop  : Infinity,
        outroSlideTop:    outroSlideEl    ? outroSlideEl.offsetTop    : Infinity,
      };
    };

    const TITLES = {
      history:   'تاریخچه تشکیل تالارهای منطقه‌ای',
      today:     'وضعیت امروز تالارهای منطقه‌ای',
      hr:        'وضعیت نیروی انسانی',
      finance:   'عملکرد مالی تالارها',
      breakdown: 'ساختار درآمدها و هزینه‌ها',
      duties:    'شرح وظایف تالارهای منطقه‌ای',
      diagnosis:  'آسیب‌شناسی تالارهای منطقه‌ای',
      chapterEnv: 'تحلیل محیطی',
      envAnal:    'شکاف‌های موجود در خدمات مالی کشور',
      litSlide:    'سواد مالی در جهان و ایران',
      chapterArch:  'معماری پیشنهادی مراکز مالی',
      geoStructure:    'ساختار جغرافیایی پیشنهادی',
      vdrFlow:         'اتاق داده مجازی (VDR)',
      chapterConcl:    'جمع‌بندی و راهکارها',
      solutionSlide:   'راهکارهای انتقال تالارهای منطقه‌ای',
      roadmapSlide:    'نقشه راه اجرایی',
    };
    let lastTitle = '';
    const headerTitle = document.getElementById('slideHeaderTitle');
    const setTitle = (t) => {
      if (headerTitle && t !== lastTitle) { headerTitle.textContent = t; lastTitle = t; }
    };

    const onScroll = () => {
      const y = window.scrollY || window.pageYOffset;
      const H = innerHeight;

      // morph progress — spread across ~85 % of the viewport so the logo
      // glides slowly to the corner instead of snapping.
      morphP = clamp(y / (0.85 * H), 0, 1);
      positionLogo(morphP);

      // cover content dissolves (opacity + blur, transform left to parallax)
      const cf = clamp(y / (0.5 * H), 0, 1);
      if (coverInner) {
        coverInner.style.opacity = (1 - cf).toFixed(3);
        coverInner.style.filter = cf > 0.01 ? `blur(${(cf * 8).toFixed(1)}px)` : 'none';
        coverInner.style.pointerEvents = cf > 0.6 ? 'none' : 'auto';
      }
      if (scrollCue) scrollCue.style.opacity = (1 - clamp(y / (0.18 * H), 0, 1)).toFixed(3);

      // slide header + progress fade in as logo settles
      slideHeader.style.opacity = clamp((morphP - 0.45) / 0.55, 0, 1).toFixed(3);
      progress.style.opacity = morphP > 0.85 ? '1' : '0';

      // ---- Authoritative title based on scroll position ----
      const bounds = slideBounds();
      if (y >= bounds.roadmapSlideTop - H * 0.5) {
        setTitle(TITLES.roadmapSlide);
      } else if (y >= bounds.solutionSlideTop - H * 0.5) {
        setTitle(TITLES.solutionSlide);
      } else if (y >= bounds.vdrFlowTop - H * 0.5) {
        setTitle(TITLES.vdrFlow);
      } else if (y >= bounds.bizOverviewTop - H * 0.5) {
        setTitle('خطوط کسب و کار');
      } else if (y >= bounds.geoTop - H * 0.5) {
        setTitle(TITLES.geoStructure);
      } else if (y >= bounds.litSlideTop - H * 0.5) {
        setTitle(TITLES.litSlide);
      } else if (y >= bounds.envAnalTop - H * 0.5) {
        setTitle(TITLES.envAnal);
      } else if (y >= bounds.diagTop - H * 0.5) {
        setTitle(TITLES.diagnosis);
      } else if (y >= bounds.dutiesTop - H * 0.5) {
        setTitle(TITLES.duties);
      } else if (y >= bounds.breakdownTop - H * 0.5) {
        setTitle(TITLES.breakdown);
      } else if (y >= bounds.financeTop - H * 0.5) {
        setTitle(TITLES.finance);
      } else if (y >= bounds.hrTop - H * 0.5) {
        setTitle(TITLES.hr);
      } else if (y >= bounds.todayTop - H * 0.5) {
        setTitle(TITLES.today);
      } else if (y >= histStart() - H * 0.5) {
        setTitle(TITLES.history);
      }

      // Gold theme: environmental analysis chapter only (slides 12–14)
      const onGoldChapter = y >= bounds.chapterEnvTop - H * 0.5
                         && y <  bounds.chapterArchTop - H * 0.5;
      document.body.classList.toggle('theme-gold', onGoldChapter);

      // White theme: map slides (3–7) OR architecture chapter (slide 15+)
      const onMapSlides   = y >= bounds.todayTop      - H * 0.5
                         && y <  bounds.financeTop    - H * 0.5;
      const onArchChapter = y >= bounds.chapterArchTop - H * 0.5;
      const onBizChapter   = y >= bounds.chapterBizTop   - H * 0.5;
      const onConclChapter = y >= bounds.chapterConclTop - H * 0.5;
      document.body.classList.toggle('theme-light', onMapSlides || (onArchChapter && !onBizChapter));
      document.body.classList.toggle('theme-dark',  onConclChapter);

      // Hide slide header on either chapter divider
      const onEnvDiv  = y >= bounds.chapterEnvTop  - H * 0.3
                     && y <  bounds.envAnalTop    - H * 0.3;
      const onArchDiv = y >= bounds.chapterArchTop - H * 0.3
                     && y <  bounds.chapterArchTop + H * 0.7;
      const onBizDiv   = y >= bounds.chapterBizTop   - H * 0.3
                      && y <  bounds.chapterBizTop   + H * 0.7;
      const onConclDiv = y >= bounds.chapterConclTop - H * 0.3
                      && y <  bounds.chapterConclTop + H * 0.7;
      document.body.classList.toggle('on-chapter-div', onEnvDiv || onArchDiv || onBizDiv || onConclDiv);

      const onOutro = y >= bounds.outroSlideTop - H * 0.4;
      document.body.classList.toggle('on-outro', onOutro);

      // Black-and-white mono only on history steps (slides 2), never on map or chapter slides
      const wantMono = y > histStart() - 0.55 * H
                    && !onMapSlides
                    && !onGoldChapter
                    && !onArchChapter;
      document.body.classList.toggle('theme-mono', wantMono);
    };

    // rAF-throttled scroll
    let ticking = false;
    const requestTick = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); }
    };

    splitWords();
    splitWords();
    measure();
    positionLogo(0);
    onScroll();
    initStepObserver();
    requestAnimationFrame(() => morphLogo.classList.add('in'));

    window.addEventListener('scroll', requestTick, { passive: true });
    window.addEventListener('resize', () => { measure(); onScroll(); });
  };

  // ============================================
  //  Cursor spotlight + grid glow + parallax + logo tilt
  // ============================================
  const initPointerFx = () => {
    const target = document.querySelector('[data-parallax]');
    const glow = document.getElementById('cursorGlow');
    const logoInner = document.querySelector('.morph-logo-inner');
    const body = document.body;

    let parX = 0, parY = 0, curParX = 0, curParY = 0;
    let glowX = pointer.x, glowY = pointer.y;
    let tiltX = 0, tiltY = 0, curTiltX = 0, curTiltY = 0;
    const strength = 12;

    window.addEventListener('mousemove', (e) => {
      pointer.x = e.clientX; pointer.y = e.clientY;
      if (!pointer.active) { pointer.active = true; body.classList.add('cursor-active'); }
      parX = (e.clientX / innerWidth - 0.5) * strength;
      parY = (e.clientY / innerHeight - 0.5) * strength;
      body.style.setProperty('--mx', (e.clientX / innerWidth * 100) + '%');
      body.style.setProperty('--my', (e.clientY / innerHeight * 100) + '%');
      tiltX = clamp((e.clientY - innerHeight / 2) / 260, -1, 1) * -8;
      tiltY = clamp((e.clientX - innerWidth / 2) / 260, -1, 1) * 8;
    });

    window.addEventListener('mouseleave', () => {
      pointer.active = false; body.classList.remove('cursor-active');
      tiltX = 0; tiltY = 0;
    });

    const tick = () => {
      if (target) {
        curParX += (parX - curParX) * 0.05;
        curParY += (parY - curParY) * 0.05;
        target.style.transform = `translate3d(${-curParX}px, ${-curParY}px, 0)`;
      }
      glowX += (pointer.x - glowX) * 0.12;
      glowY += (pointer.y - glowY) * 0.12;
      if (glow) glow.style.transform = `translate3d(${glowX - 300}px, ${glowY - 300}px, 0)`;
      if (logoInner) {
        const damp = 1 - morphP; // tilt only meaningful on the cover
        curTiltX += (tiltX * damp - curTiltX) * 0.08;
        curTiltY += (tiltY * damp - curTiltY) * 0.08;
        logoInner.style.transform = `perspective(600px) rotateX(${curTiltX.toFixed(2)}deg) rotateY(${curTiltY.toFixed(2)}deg)`;
      }
      requestAnimationFrame(tick);
    };
    tick();
  };

  // ---- Gold ripple on click ----
  const initRipple = () => {
    window.addEventListener('click', (e) => {
      const ripple = document.createElement('span');
      ripple.className = 'click-ripple';
      ripple.style.left = e.clientX + 'px';
      ripple.style.top = e.clientY + 'px';
      document.body.appendChild(ripple);
      setTimeout(() => ripple.remove(), 950);
    });
  };

  // ---- Floating golden particles ----
  const initParticles = () => {
    const canvas = document.getElementById('particles');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    const COUNT = 60;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      canvas.style.width = innerWidth + 'px';
      canvas.style.height = innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    class Particle {
      constructor() { this.reset(true); }
      reset(initial = false) {
        this.x = Math.random() * innerWidth;
        this.y = initial ? Math.random() * innerHeight : innerHeight + 10;
        this.size = Math.random() * 1.5 + 0.3;
        this.speedY = Math.random() * 0.3 + 0.08;
        this.speedX = (Math.random() - 0.5) * 0.15;
        this.opacity = Math.random() * 0.5 + 0.1;
        this.opacityDir = Math.random() > 0.5 ? 1 : -1;
        this.opacityStep = Math.random() * 0.005 + 0.001;
      }
      update() {
        this.y -= this.speedY;
        this.x += this.speedX;
        if (pointer.active) {
          const dx = this.x - pointer.x, dy = this.y - pointer.y;
          const dist = Math.hypot(dx, dy), radius = 130;
          if (dist < radius && dist > 0.1) {
            const f = (1 - dist / radius) * 2.4;
            this.x += (dx / dist) * f; this.y += (dy / dist) * f;
          }
        }
        this.opacity += this.opacityStep * this.opacityDir;
        if (this.opacity > 0.7 || this.opacity < 0.05) this.opacityDir *= -1;
        if (this.y < -10 || this.x < -10 || this.x > innerWidth + 10) this.reset();
      }
      draw() {
        const light = document.body.classList.contains('theme-light');
        const rgb = light ? '31,58,115' : '212,178,95';   // navy ink on white
        const op = light ? this.opacity * 0.85 : this.opacity;
        const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 4);
        g.addColorStop(0, `rgba(${rgb},${op})`);
        g.addColorStop(0.5, `rgba(${rgb},${op * 0.3})`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      }
    }

    const init = () => { particles = []; for (let i = 0; i < COUNT; i++) particles.push(new Particle()); };
    const animate = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      particles.forEach(p => { p.update(); p.draw(); });
      requestAnimationFrame(animate);
    };

    resize(); init(); animate();
    window.addEventListener('resize', () => { resize(); init(); });
  };

  // ============================================
  //  Slide 3 — Iran map: render, staggered pop-in, tooltip, theme
  // ============================================
  const initMap = () => {
    const data = window.IRAN_MAP;
    const svg = document.getElementById('iranMap');
    const today = document.getElementById('today');
    if (!data || !svg || !today) return;

    const SVGNS = 'http://www.w3.org/2000/svg';
    const [vx, vy, vw, vh] = data.viewBox;
    svg.setAttribute('viewBox', `${vx} ${vy} ${vw} ${vh}`);

    // gold gradient for the pins
    const defs = document.createElementNS(SVGNS, 'defs');
    defs.innerHTML =
      '<linearGradient id="pinGrad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#f6e6b3"/>' +
      '<stop offset="0.5" stop-color="#d4b25f"/>' +
      '<stop offset="1" stop-color="#b8923a"/></linearGradient>';
    svg.insertBefore(defs, svg.firstChild);

    // provinces
    const gProv = svg.querySelector('.map-provinces');
    data.provinces.forEach((p) => {
      const path = document.createElementNS(SVGNS, 'path');
      path.setAttribute('d', p.d);
      path.setAttribute('data-name', p.name);
      const t = document.createElementNS(SVGNS, 'title');
      t.textContent = p.title;
      path.appendChild(t);
      gProv.appendChild(path);
    });

    // Draw Kish island manually (it's in the sea — not in province paths)
    // Kish marker tip is at (448.4, 659.5); island sits just below/around that
    const kishEll = document.createElementNS(SVGNS, 'ellipse');
    kishEll.setAttribute('cx', '449');
    kishEll.setAttribute('cy', '667');
    kishEll.setAttribute('rx', '18');
    kishEll.setAttribute('ry', '10');
    kishEll.setAttribute('fill', '#e2e7ef');
    kishEll.setAttribute('stroke', '#c2cad8');
    kishEll.setAttribute('stroke-width', '0.7');
    kishEll.setAttribute('class', 'kish-island');
    gProv.appendChild(kishEll);

    // markers — gold teardrop pins; tip sits exactly on (x, y)
    const gMark = svg.querySelector('.map-markers');
    const tooltip = document.getElementById('mapTooltip');
    const mcNum = document.getElementById('mcNum');
    const R = 4.6;
    const markerEls = [];
    const faNum = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

    data.markers.forEach((m) => {
      // outer group = position (attribute transform);
      // inner group = animation (CSS transform) so they don't clash
      const wrap = document.createElementNS(SVGNS, 'g');
      wrap.setAttribute('transform', `translate(${m.x} ${m.y})`);

      const g = document.createElementNS(SVGNS, 'g');
      g.setAttribute('class', 'marker');

      const r = R, cy = -2.0 * R;
      const body = document.createElementNS(SVGNS, 'path');
      body.setAttribute('class', 'pin-body');
      body.setAttribute('d',
        `M0 0 C ${-r * 0.9} ${cy * 0.55}, ${-r} ${cy + r * 0.2}, ${-r} ${cy} ` +
        `A ${r} ${r} 0 1 1 ${r} ${cy} ` +
        `C ${r} ${cy + r * 0.2}, ${r * 0.9} ${cy * 0.55}, 0 0 Z`);

      const pulse = document.createElementNS(SVGNS, 'circle');
      pulse.setAttribute('class', 'pin-pulse');
      pulse.setAttribute('cx', '0'); pulse.setAttribute('cy', String(cy));
      pulse.setAttribute('r', String(r * 0.7));

      const dot = document.createElementNS(SVGNS, 'circle');
      dot.setAttribute('class', 'pin-dot');
      dot.setAttribute('cx', '0'); dot.setAttribute('cy', String(cy));
      dot.setAttribute('r', String(r * 0.42));

      g.appendChild(pulse);
      g.appendChild(body);
      g.appendChild(dot);
      wrap.appendChild(g);

      const showTip = () => {
        const rect = body.getBoundingClientRect();
        tooltip.textContent = m.label;
        tooltip.style.left = (rect.left + rect.width / 2) + 'px';
        tooltip.style.top = rect.top + 'px';
        tooltip.classList.add('show');
        gMark.appendChild(wrap); // raise to front
      };
      const hideTip = () => tooltip.classList.remove('show');
      g.addEventListener('mouseenter', showTip);
      g.addEventListener('mousemove', showTip);
      g.addEventListener('mouseleave', hideTip);

      gMark.appendChild(wrap);
      markerEls.push(g);
    });

    // pop-in: slow at first, then accelerating (geometric gap decay)
    let played = false;
    const playSequence = () => {
      if (played) return;
      played = true;
      let delay = 0, gap = 640;
      const decay = 0.8;
      let count = 0;
      markerEls.forEach((g) => {
        setTimeout(() => {
          g.classList.add('on');
          count += 1;
          if (mcNum) mcNum.textContent = faNum(count);
        }, delay);
        delay += gap;
        gap = Math.max(70, gap * decay);
      });
    };

    // Sequence only — theme & title managed centrally by onScroll.
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
          today.classList.add('in-view');
          playSequence();
        } else if (entry.intersectionRatio < 0.25) {
          today.classList.remove('in-view');
        }
      });
    }, { threshold: [0, 0.25, 0.45, 0.7] });
    io.observe(today);
  };

  // ============================================
  //  Slide 4 — Human-resources heatmap (choropleth)
  // ============================================
  const initHrMap = () => {
    const data = window.IRAN_MAP;
    const svg = document.getElementById('hrMap');
    const hr = document.getElementById('hr');
    if (!data || !svg || !hr) return;

    const SVGNS = 'http://www.w3.org/2000/svg';
    const [vx, vy, vw, vh] = data.viewBox;
    svg.setAttribute('viewBox', `${vx} ${vy} ${vw} ${vh}`);

    const staff = data.provinceStaff || {};
    const total = data.staffTotal || 0;
    const maxStaff = Math.max(1, ...Object.values(staff));
    const tooltip = document.getElementById('mapTooltip');
    const hrNum = document.getElementById('hrNum');
    const faNum = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

    // green (few) → yellow → red (many)
    // GREEN = #4caf7d  YELLOW = #e6c84a  RED = #d94f3b
    const lerpColor = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
    const GREEN  = [76, 175, 125];
    const YELLOW = [230, 200, 74];
    const RED    = [217, 79, 59];
    const NEUTRAL = '#dde3ee';
    const heatColor = (n) => {
      if (!n) return NEUTRAL;
      const t = 0.12 + 0.88 * (n / maxStaff);   // 0..1; min floor so 1 person is visible
      // two-stop: green→yellow (0..0.5) then yellow→red (0.5..1)
      const [r, g, b] = t <= 0.5
        ? lerpColor(GREEN, YELLOW, t * 2)
        : lerpColor(YELLOW, RED,   (t - 0.5) * 2);
      return `rgb(${r},${g},${b})`;
    };

    const gProv = svg.querySelector('.map-provinces');

    // Draw Kish island in HR map (2 staff → light-green/yellow zone)
    const kishHr = document.createElementNS(SVGNS, 'ellipse');
    kishHr.setAttribute('cx', '449');
    kishHr.setAttribute('cy', '667');
    kishHr.setAttribute('rx', '18');
    kishHr.setAttribute('ry', '10');
    kishHr.style.fill = heatColor(2);  // 2 staff
    kishHr.setAttribute('stroke', '#d8dce6');
    kishHr.setAttribute('stroke-width', '0.8');
    const kishHrTip = document.createElementNS(SVGNS, 'title');
    kishHrTip.textContent = 'کیش · ۲ نفر';
    kishHr.appendChild(kishHrTip);
    const showKish = () => {
      const rect = kishHr.getBoundingClientRect();
      tooltip.textContent = 'کیش · ' + faNum(2) + ' نفر';
      tooltip.style.left = (rect.left + rect.width / 2) + 'px';
      tooltip.style.top = (rect.top + rect.height / 2) + 'px';
      tooltip.classList.add('show');
    };
    kishHr.addEventListener('mouseenter', showKish);
    kishHr.addEventListener('mousemove', showKish);
    kishHr.addEventListener('mouseleave', () => tooltip.classList.remove('show'));
    gProv.appendChild(kishHr);

    // Sort provinces so we can assign stagger index by staff count
    const sorted = [...data.provinces].sort((a, b) => {
      return (staff[b.code] || 0) - (staff[a.code] || 0);
    });
    let staggerIdx = 0;

    data.provinces.forEach((p) => {
      const n = staff[p.code] || 0;
      const color = heatColor(n);

      const path = document.createElementNS(SVGNS, 'path');
      path.setAttribute('d', p.d);
      path.setAttribute('data-code', p.code);

      // Set fill color directly via style (works with CSS transitions)
      // Use CSS custom property so the transition on fill triggers properly
      path.style.fill = color;

      // Stagger the transition delay so provinces reveal progressively
      if (n > 0) {
        const idx = sorted.findIndex(s => s.code === p.code);
        path.style.transitionDelay = `${idx * 80}ms`;
      }

      const titleEl = document.createElementNS(SVGNS, 'title');
      titleEl.textContent = n ? `${p.title} · ${faNum(n)} نفر` : p.title;
      path.appendChild(titleEl);

      // Tooltip on hover
      const label = n ? `${p.title} · ${faNum(n)} نفر` : p.title;
      const show = (e) => {
        const rect = path.getBoundingClientRect();
        tooltip.textContent = label;
        tooltip.style.left = (rect.left + rect.width / 2) + 'px';
        tooltip.style.top = (rect.top + rect.height / 2) + 'px';
        tooltip.classList.add('show');
      };
      path.addEventListener('mouseenter', show);
      path.addEventListener('mousemove', show);
      path.addEventListener('mouseleave', () => tooltip.classList.remove('show'));

      gProv.appendChild(path);
      staggerIdx++;
    });

    // Count-up animation for the total
    let counted = false;
    const countUp = () => {
      if (counted) return;
      counted = true;
      const dur = 1600, t0 = performance.now();
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - k, 3);
        if (hrNum) hrNum.textContent = faNum(Math.round(eased * total));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    // ---- HR Province click → detail card ----
    const overlay  = document.getElementById('hrCardOverlay');
    const cardEl   = document.getElementById('hrCard');
    const hrD      = window.HR_DATA;

    const pFa = (n) => String(Math.round(n)).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
    const avg  = (arr, fn) => arr.reduce((s, e) => s + fn(e), 0) / arr.length;

    const renderCard = (code, provTitle) => {
      if (!hrD) return;
      const hallNames = hrD.provToHalls[code] || [];
      if (!hallNames.length) return;

      const allStaff = hallNames.flatMap((h) => (hrD.halls[h] || []).map((e) => ({ ...e, hall: h })));
      if (!allStaff.length) return;

      const n       = allStaff.length;
      const avgAge  = avg(allStaff, (e) => e.age).toFixed(1);
      const avgExp  = avg(allStaff, (e) => e.exp).toFixed(1);
      const nonOpN  = allStaff.filter((e) => !hrD.isOp(e.role)).length;
      const nonOpPct = Math.round(nonOpN / n * 100);

      const statsHtml = `
        <div class="hr-stats-row">
          <div class="hr-stat-chip">
            <span class="sv">${pFa(avgAge)}</span>
            <span class="sl">میانگین سن (سال)</span>
          </div>
          <div class="hr-stat-chip gold-chip">
            <span class="sv">${pFa(avgExp)}</span>
            <span class="sl">میانگین سابقه در شرکت</span>
          </div>
          <div class="hr-stat-chip ${nonOpPct > 50 ? 'red-chip' : ''}">
            <span class="sv">${pFa(nonOpPct)}٪</span>
            <span class="sl">پرسنل پشتیبانی</span>
          </div>
          <div class="hr-stat-chip">
            <span class="sv">${pFa(n)}</span>
            <span class="sl">کل پرسنل</span>
          </div>
        </div>`;

      const tableFor = (staff) => {
        const rows = staff.map((e) => {
          const op  = hrD.isOp(e.role);
          const cls = op ? 'op' : 'support';
          const gcls = e.g === 'مرد' ? 'hr-gender-m' : 'hr-gender-f';
          return `<tr>
            <td><span class="hr-role-badge ${cls}">${e.role}</span></td>
            <td class="${gcls}">${e.g}</td>
            <td>${pFa(e.age)}</td>
            <td>${e.edu}</td>
            <td>${pFa(e.exp)}</td>
          </tr>`;
        }).join('');
        return `<table class="hr-table" dir="rtl">
          <thead><tr>
            <th>موقعیت شغلی</th>
            <th>جنسیت</th>
            <th>سن</th>
            <th>تحصیلات</th>
            <th>سابقه (سال)</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>`;
      };

      const bodyHtml = hallNames.length > 1
        ? hallNames.map((h) => {
            const hs = allStaff.filter((e) => e.hall === h);
            return `<div class="hr-hall-head"><span class="hr-hall-dot"></span>${h}</div>${tableFor(hs)}`;
          }).join('')
        : tableFor(allStaff);

      const subtitle = hallNames.length > 1
        ? `${hallNames.join(' · ')} · ${pFa(n)} نفر`
        : `${pFa(n)} نفر`;

      cardEl.innerHTML = `
        <div class="hr-card-head">
          <div>
            <div class="hr-card-title">تالار ${hallNames[0]}${hallNames.length > 1 ? ' و ' + hallNames.slice(1).join(' و ') : ''}</div>
            <div class="hr-card-sub">${subtitle}</div>
          </div>
          <button class="hr-card-close" id="hrCardClose" aria-label="بستن">✕</button>
        </div>
        ${statsHtml}
        <div class="hr-card-body">${bodyHtml}</div>`;

      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';

      document.getElementById('hrCardClose').addEventListener('click', closeCard);
    };

    const closeCard = () => {
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    };

    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeCard(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCard(); });

    // Attach click to each province path in hrMap
    gProv.addEventListener('click', (e) => {
      const path = e.target.closest('path[data-code]');
      if (!path) return;
      const code = path.getAttribute('data-code');
      const provTitle = path.querySelector('title')?.textContent || '';
      renderCard(code, provTitle);
    });
    gProv.style.cursor = 'pointer';

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
          hr.classList.add('in-view');
          countUp();
        } else if (entry.intersectionRatio < 0.25) {
          hr.classList.remove('in-view');
        }
      });
    }, { threshold: [0, 0.25, 0.45, 0.7] });
    io.observe(hr);
  };

  // ============================================
  //  Slide 5 — Gender breakdown: morph + donut animation
  // ============================================
  const initGenderSlide = () => {
    const section  = document.getElementById('gender');
    const morph    = document.getElementById('gMorph');
    const morphRing = morph ? morph.querySelector('.g-morph-ring') : null;
    const inner    = document.getElementById('genderInner');
    const maleWrap = document.getElementById('gMale');
    const femWrap  = document.getElementById('gFemale');
    const maleArc  = document.getElementById('maleArc');
    const femArc   = document.getElementById('femArc');
    const maleTxt  = document.getElementById('malePctText');
    const femTxt   = document.getElementById('femPctText');
    if (!section || !morph || !inner) return;

    const CIRC    = 2 * Math.PI * 88;   // ≈ 552.9
    const MALE_N  = 68, FEM_N = 25, TOTAL = 93;
    const malePct = Math.round(MALE_N / TOTAL * 100); // 73
    const femPct  = Math.round(FEM_N  / TOTAL * 100); // 27

    const pFa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
    const setArc = (el, pct) => {
      const fill = (pct / 100 * CIRC).toFixed(1);
      el.setAttribute('stroke-dasharray', `${fill} ${CIRC.toFixed(1)}`);
    };
    const countUp = (el, target, dur = 1400) => {
      const t0 = performance.now();
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - k, 3);
        el.textContent = pFa(Math.round(eased * target)) + '٪';
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    let played = false;
    const play = () => {
      if (played) return;
      played = true;

      // Phase 1 — morph circle expands (covers everything)
      morph.classList.add('phase-expand');

      // Phase 2 — morph shrinks, charts appear (after 700ms expand)
      setTimeout(() => {
        morph.classList.remove('phase-expand');
        morph.classList.add('phase-shrink');

        // Reveal inner content right as morph starts shrinking
        inner.classList.add('visible');

        setTimeout(() => { maleWrap.classList.add('pop'); }, 40);
        setTimeout(() => { femWrap.classList.add('pop');  }, 180);

        setTimeout(() => {
          setArc(maleArc, malePct);
          setArc(femArc,  femPct);
        }, 180);

        setTimeout(() => { countUp(maleTxt, malePct); }, 360);
        setTimeout(() => { countUp(femTxt,  femPct);  }, 520);

      }, 700);
    };

    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && e.intersectionRatio >= 0.45) {
          section.classList.add('in-view');
          play();
        }
      });
    }, { threshold: [0, 0.45] });
    io.observe(section);
  };

  // ============================================
  //  Slide 6 — Role breakdown: orbs merge → disperse → bars grow → note
  // ============================================
  const initRoleSlide = () => {
    const section = document.getElementById('roles');
    const blend   = document.getElementById('roleBlend');
    const inner   = document.getElementById('roleInner');
    const note    = document.getElementById('roleNote');
    if (!section || !blend || !inner) return;

    const rows = Array.from(section.querySelectorAll('.role-row'));
    if (!rows.length) return;

    // Normalize bar widths against the max row total (max = 32 for کارشناس)
    const max = Math.max(...rows.map((r) =>
      Number(r.dataset.female || 0) + Number(r.dataset.male || 0)));
    rows.forEach((row) => {
      const f = Number(row.dataset.female || 0);
      const m = Number(row.dataset.male   || 0);
      row.style.setProperty('--fw', (f / max * 100).toFixed(1) + '%');
      row.style.setProperty('--mw', (m / max * 100).toFixed(1) + '%');
    });

    let played = false;
    const play = () => {
      if (played) return;
      played = true;

      // Phase 1 — two orbs slide in and merge at center (1000 ms)
      blend.classList.add('phase-merge');

      // Phase 2 — orbs disperse outward while the chart appears
      setTimeout(() => {
        blend.classList.remove('phase-merge');
        blend.classList.add('phase-disperse');
        inner.classList.add('visible');

        // Bars grow row-by-row with stagger
        rows.forEach((row, i) => {
          setTimeout(() => row.classList.add('show'), 120 + i * 180);
        });

        // Note slides up after the last bar finishes
        const noteDelay = 120 + rows.length * 180 + 1100;
        setTimeout(() => note.classList.add('show'), noteDelay);
      }, 1000);
    };

    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && e.intersectionRatio >= 0.4) play();
      });
    }, { threshold: [0, 0.4] });
    io.observe(section);
  };

  // ============================================
  //  Slide 14 — Financial Literacy
  // ============================================
  const initLitSlide = () => {
    const section  = document.getElementById('litSlide');
    const inner    = document.getElementById('litInner');
    const insights = document.getElementById('litInsights');
    const summary  = document.getElementById('litSummary');
    if (!section || !inner) return;

    const rows = Array.from(section.querySelectorAll('.lit-row'));

    let played = false;
    const play = () => {
      if (played) return;
      played = true;
      inner.classList.add('visible');

      rows.forEach((row, i) => {
        const t = 120 + i * 170;
        setTimeout(() => {
          row.classList.add('show');
          setTimeout(() => row.querySelector('.lit-bar')?.classList.add('show'), 100);
        }, t);
      });

      const done = 120 + rows.length * 170 + 280;
      setTimeout(() => insights?.classList.add('show'), done);
      setTimeout(() => summary ?.classList.add('show'), done + 500);
    };

    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting && e.intersectionRatio >= 0.3) play(); });
    }, { threshold: [0, 0.3] });
    io.observe(section);
  };

  // ============================================
  //  Slide 16 — Geographic structure (21 halls → 9 centers)
  // ============================================
  const initGeoSlide = () => {
    const data    = window.IRAN_MAP;
    const section = document.getElementById('geoStructure');
    const svg     = document.getElementById('geoMap');
    if (!data || !section || !svg) return;

    const NS = 'http://www.w3.org/2000/svg';
    const [vx, vy, vw, vh] = data.viewBox;
    svg.setAttribute('viewBox', `${vx} ${vy} ${vw} ${vh}`);

    // gold pin gradient
    const defs = document.createElementNS(NS, 'defs');
    defs.innerHTML =
      '<linearGradient id="geoPinGrad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#f6e6b3"/><stop offset="0.5" stop-color="#d4b25f"/>' +
      '<stop offset="1" stop-color="#b8923a"/></linearGradient>';
    svg.insertBefore(defs, svg.firstChild);

    // 9 regions — hub at HQ-province centroid, member provinces by code,
    // label = on-map chip center point [cx,cy]
    const regions = [
      { id:'tehran',  name:'مرکز تهران', city:'تهران',     c:'#CFCFCF', hub:[328,223], lbl:[298,196], dark:true, provs:['Teh','Alb','Qom','Qaz','Sem'] },
      { id:'north',   name:'شمال',       city:'ساری',      c:'#FFD6A5', hub:[340,178], lbl:[372,150], dark:true, provs:['Gil','Maz','Gol'] },
      { id:'nwest',   name:'شمال غرب',   city:'تبریز',     c:'#FDFFB6', hub:[120,135], lbl:[120,108], dark:true,  provs:['WAz','EAz','Ard','Zan'] },
      { id:'east',    name:'شرق',        city:'مشهد',      c:'#A0C4FF', hub:[610,230], lbl:[612,204], dark:true, provs:['NKh','RKh','SKh'] },
      { id:'west',    name:'غرب',        city:'کرمانشاه',  c:'#BDB2FF', hub:[111,276], lbl:[92,303],  dark:true, provs:['Krm','Krd','Ham','Lor','Ilm'] },
      { id:'central', name:'مرکزی',      city:'اصفهان',    c:'#9BF6FF', hub:[348,364], lbl:[300,360], dark:true, provs:['Esf','CMB','Mar'] },
      { id:'south',   name:'جنوب',       city:'کرمان',     c:'#FFADAD', hub:[536,538], lbl:[562,514], dark:true, provs:['Hor','SnB','Krn','Yzd'] },
      { id:'swest',   name:'جنوب غرب',   city:'شیراز',     c:'#3a9d5d', hub:[376,520], lbl:[318,548], dark:true, provs:['Khz','KBA','Far','Bsh'] },
      { id:'kish',    name:'کیش',        city:'کیش',       c:'#c9a961', hub:[449,663], lbl:[449,690], dark:true,  provs:[] },
    ];
    const regById   = Object.fromEntries(regions.map(rg => [rg.id, rg]));
    const codeToReg = {};
    regions.forEach(rg => rg.provs.forEach(code => { codeToReg[code] = rg; }));
    const codeToTitle = {};
    data.provinces.forEach(p => { codeToTitle[p.code] = p.title; });

    // ---- Card ----
    const card     = document.getElementById('geoCard');
    const cardName  = document.getElementById('geoCardName');
    const cardCity  = document.getElementById('geoCardCity');
    const cardDot   = document.getElementById('geoCardDot');
    const cardProvs = document.getElementById('geoCardProvs');
    const hint      = document.getElementById('geoHint');

    const openCard = (rg) => {
      if (!card) return;
      hint && hint.classList.add('hide');
      cardName.textContent  = 'منطقه ' + rg.name;
      cardCity.textContent  = 'مرکز مالی: ' + rg.city;
      cardDot.style.background = rg.c;
      cardProvs.innerHTML = '';
      const list = rg.provs.length ? rg.provs.map(c => codeToTitle[c]) : ['جزیره کیش (منطقه آزاد)'];
      list.forEach(t => {
        const s = document.createElement('span');
        s.className = 'geo-card-prov';
        s.textContent = t;
        cardProvs.appendChild(s);
      });
      card.classList.add('open');
      svg.classList.add('has-selection');
      svg.querySelectorAll('.geo-prov').forEach(el =>
        el.classList.toggle('sel', el.getAttribute('data-region') === rg.id));
    };
    const closeCard = () => {
      card && card.classList.remove('open');
      svg.classList.remove('has-selection');
      svg.querySelectorAll('.geo-prov.sel').forEach(el => el.classList.remove('sel'));
    };
    document.getElementById('geoCardClose')?.addEventListener('click', closeCard);

    // ---- Provinces (clickable, coloured per region) ----
    const gProv = svg.querySelector('.map-provinces');
    const provPaths = {};
    data.provinces.forEach((p) => {
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', p.d);
      path.setAttribute('data-code', p.code);
      const rg = codeToReg[p.code];
      if (rg) {
        path.setAttribute('data-region', rg.id);
        path.classList.add('geo-prov');
        path.addEventListener('click', (e) => { e.stopPropagation(); openCard(rg); });
      }
      gProv.appendChild(path);
      provPaths[p.code] = path;
    });
    // Kish island (clickable)
    const kishEl = document.createElementNS(NS, 'ellipse');
    kishEl.setAttribute('cx', '449'); kishEl.setAttribute('cy', '667');
    kishEl.setAttribute('rx', '18');  kishEl.setAttribute('ry', '10');
    kishEl.setAttribute('fill', '#e2e7ef'); kishEl.setAttribute('stroke', '#c2cad8');
    kishEl.setAttribute('stroke-width', '0.7');
    kishEl.setAttribute('data-region', 'kish');
    kishEl.classList.add('geo-prov');
    kishEl.addEventListener('click', (e) => { e.stopPropagation(); openCard(regById.kish); });
    gProv.appendChild(kishEl);

    // 21 trading-hall pins → fly to their region hub
    const pinDefs = [
      [225.8,131.7,'north'],  [645.7,379.4,'east'],   [180.3,170.8,'nwest'],
      [205.1,421.7,'swest'],  [379.9,526.8,'swest'],  [236.9,193.0,'tehran'],
      [106.1,98.0,'nwest'],   [289.0,263.9,'tehran'], [643.4,194.9,'east'],
      [350.4,339.0,'central'],[374.0,184.3,'north'],  [504.4,627.5,'south'],
      [549.2,513.2,'south'],  [480.5,368.9,'south'],  [188.3,255.1,'west'],
      [383.1,232.3,'tehran'], [41.7,112.4,'nwest'],   [448.4,659.5,'kish'],
      [107.9,276.0,'west'],   [162.1,66.3,'nwest'],   [280.4,199.2,'tehran'],
    ];
    const gPins = svg.querySelector('.geo-pins');
    const R = 4.6, cy = -2.0 * R, r = R;
    const pinPath =
      `M0 0 C ${-r*0.9} ${cy*0.55}, ${-r} ${cy+r*0.2}, ${-r} ${cy} ` +
      `A ${r} ${r} 0 1 1 ${r} ${cy} ` +
      `C ${r} ${cy+r*0.2}, ${r*0.9} ${cy*0.55}, 0 0 Z`;
    const pins = pinDefs.map(([x, y, hub]) => {
      const wrap = document.createElementNS(NS, 'g');
      wrap.setAttribute('transform', `translate(${x} ${y})`);
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'marker');
      const body = document.createElementNS(NS, 'path');
      body.setAttribute('class', 'pin-body'); body.setAttribute('d', pinPath);
      body.setAttribute('fill', 'url(#geoPinGrad)');
      const dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('class', 'pin-dot');
      dot.setAttribute('cx', '0'); dot.setAttribute('cy', String(cy)); dot.setAttribute('r', String(r*0.42));
      g.appendChild(body); g.appendChild(dot);
      wrap.appendChild(g); gPins.appendChild(wrap);
      const [tx, ty] = regById[hub].hub;
      return { wrap, g, x, y, tx, ty };
    });

    // labels (foreignObject chips, centered on lbl point)
    const gLabels = svg.querySelector('.geo-labels');
    const LW = 120, LH = 20;
    const labelEls = regions.map((rg) => {
      const fo = document.createElementNS(NS, 'foreignObject');
      fo.setAttribute('class', 'geo-label');
      fo.setAttribute('x', String(rg.lbl[0] - LW / 2));
      fo.setAttribute('y', String(rg.lbl[1] - LH / 2));
      fo.setAttribute('width', String(LW));
      fo.setAttribute('height', String(LH));
      const box = document.createElement('div');
      box.className = 'geo-label-box';
      box.style.justifyContent = 'center';
      const chip = document.createElement('div');
      chip.className = 'geo-label-chip';
      chip.textContent = rg.name;
      chip.style.background = rg.c;
      chip.style.color = rg.dark ? '#102043' : '#fff';
      chip.style.cursor = 'pointer';
      chip.addEventListener('click', (e) => { e.stopPropagation(); openCard(rg); });
      box.appendChild(chip);
      fo.appendChild(box);
      gLabels.appendChild(fo);
      return fo;
    });

    const caption = document.getElementById('geoCaption');
    const geoTop  = document.getElementById('geoTop');

    let played = false;
    const play = () => {
      if (played) return;
      played = true;

      section.classList.add('in-view');
      setTimeout(() => geoTop?.classList.add('show'), 120);

      // Phase 1 — pop the 21 halls
      const popStart = 520;
      pins.forEach((p, i) => setTimeout(() => p.g.classList.add('on'), popStart + i * 55));
      setTimeout(() => caption?.classList.add('stage-before'), popStart + 260);

      // Phase 2 — fly halls into their hub
      const flightStart = popStart + 21 * 55 + 650;
      const dur = 950;
      pins.forEach((p, i) => {
        setTimeout(() => {
          let t0 = null;
          const stepFn = (ts) => {
            if (!t0) t0 = ts;
            const k = Math.min((ts - t0) / dur, 1);
            const e = easeInOut(k);
            const cxp = lerp(p.x, p.tx, e);
            const cyp = lerp(p.y, p.ty, e);
            p.wrap.setAttribute('transform', `translate(${cxp.toFixed(1)} ${cyp.toFixed(1)})`);
            p.g.style.opacity = k < 0.55 ? '1' : String((1 - (k - 0.55) / 0.45).toFixed(2));
            if (k < 1) requestAnimationFrame(stepFn);
          };
          requestAnimationFrame(stepFn);
        }, flightStart + i * 28);
      });

      // Phase 3 — regions colour in + hubs + labels emerge as halls arrive
      const hubStart = flightStart + 640;
      regions.forEach((rg, i) => {
        setTimeout(() => {
          rg.provs.forEach(code => { if (provPaths[code]) provPaths[code].style.fill = rg.c; });
          if (rg.id === 'kish') kishEl.style.fill = rg.c;
          labelEls[i].classList.add('on');
        }, hubStart + i * 130);
      });

      // Caption swap + hint
      setTimeout(() => {
        caption?.classList.remove('stage-before');
        caption?.classList.add('stage-after');
      }, flightStart + 800);
      setTimeout(() => hint?.classList.add('show'), hubStart + regions.length * 130 + 400);
    };

    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting && e.intersectionRatio >= 0.35) play(); });
    }, { threshold: [0, 0.35] });
    io.observe(section);
  };

  // ============================================
  //  Chapter dividers (all .chapter-slide sections)
  // ============================================
  const initChapterEnv = () => {
    document.querySelectorAll('.chapter-slide').forEach(section => {
      let played = false;
      const io = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting && e.intersectionRatio >= 0.4 && !played) {
            played = true;
            section.classList.add('play');
          }
        });
      }, { threshold: [0, 0.4] });
      io.observe(section);
    });
  };

  // ============================================
  //  Slide 13 — Environmental Analysis
  // ============================================
  const initEnvSlide = () => {
    const section = document.getElementById('envAnalysis');
    const header  = document.getElementById('envHeader');
    const items   = Array.from(document.querySelectorAll('#envList .env-item'));
    if (!section) return;
    let played = false;
    const play = () => {
      if (played) return;
      played = true;
      setTimeout(() => header?.classList.add('show'), 80);
      items.forEach((item, i) =>
        setTimeout(() => item.classList.add('show'), 300 + i * 160));
    };
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting && e.intersectionRatio >= 0.3) play(); });
    }, { threshold: [0, 0.3] });
    io.observe(section);
  };

  // ============================================
  //  Slide 11 — Diagnosis
  // ============================================
  const initDiagSlide = () => {
    const section = document.getElementById('diagnosis');
    const header  = document.getElementById('diagHeader');
    if (!section) return;

    const cards = Array.from(section.querySelectorAll('.diag-card'));

    let played = false;
    const play = () => {
      if (played) return;
      played = true;

      // Header drops in
      setTimeout(() => header?.classList.add('show'), 80);

      // Cards pop in sequentially — 260ms apart
      cards.forEach((card, i) => {
        const t = 300 + i * 260;
        setTimeout(() => card.classList.add('show'), t);

        // Bullets cascade inside each card after it appears
        Array.from(card.querySelectorAll('.diag-item')).forEach((item, j) => {
          setTimeout(() => item.classList.add('show'), t + 280 + j * 90);
        });
      });
    };

    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting && e.intersectionRatio >= 0.3) play();
      });
    }, { threshold: [0, 0.3] });
    io.observe(section);
  };

  // ============================================
  //  Slide 10 — Duties
  // ============================================
  const initDutiesSlide = () => {
    const section  = document.getElementById('duties');
    const inner    = document.getElementById('dutiesInner');
    const cardInfo = document.getElementById('dutyCardInfo');
    const cardSup  = document.getElementById('dutyCardSupport');
    const note     = document.getElementById('dutiesNote');
    if (!section || !inner) return;

    const infoItems = Array.from(cardInfo?.querySelectorAll('.duty-item') || []);
    const supItems  = Array.from(cardSup?.querySelectorAll('.duty-item')  || []);

    let played = false;
    const play = () => {
      if (played) return;
      played = true;

      inner.classList.add('visible');

      // Cards slide in — info first, support 200 ms later
      setTimeout(() => cardInfo?.classList.add('show'),  120);
      setTimeout(() => cardSup?.classList.add('show'),   320);

      // Info items stagger after card appears
      infoItems.forEach((item, i) =>
        setTimeout(() => item.classList.add('show'), 600 + i * 130));

      // Support items — 100 ms offset from info
      supItems.forEach((item, i) =>
        setTimeout(() => item.classList.add('show'), 700 + i * 130));

      // Note after all items
      const done = 700 + Math.max(infoItems.length, supItems.length) * 130 + 350;
      setTimeout(() => note?.classList.add('show'), done);
    };

    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting && e.intersectionRatio >= 0.35) play();
      });
    }, { threshold: [0, 0.35] });
    io.observe(section);
  };

  // ============================================
  //  Slide 9 — Revenue & Cost Breakdown
  // ============================================
  const initBreakdownSlide = () => {
    const section = document.getElementById('breakdown');
    const blend   = document.getElementById('bdBlend');
    const inner   = document.getElementById('bdInner');
    const ratio   = document.getElementById('bdRatio');
    const incLeg  = document.getElementById('bdIncLeg');
    const expLeg  = document.getElementById('bdExpLeg');
    const note    = document.getElementById('bdNote');
    if (!section || !inner) return;

    const incSegs = Array.from(document.querySelectorAll('#bdIncTrack .bd-seg'));
    const expSegs = Array.from(document.querySelectorAll('#bdExpTrack .bd-seg'));

    let played = false;
    const play = () => {
      if (played) return;
      played = true;

      blend && blend.classList.add('phase-merge');

      setTimeout(() => {
        blend && blend.classList.remove('phase-merge');
        blend && blend.classList.add('phase-disperse');
        inner.classList.add('visible');

        // Revenue bars — stagger left to right
        incSegs.forEach((s, i) =>
          setTimeout(() => s.classList.add('show'), 120 + i * 240));

        // Revenue legend + ratio after last revenue bar
        const incDone = 120 + incSegs.length * 240 + 420;
        setTimeout(() => incLeg  && incLeg.classList.add('show'),  incDone);
        setTimeout(() => ratio   && ratio.classList.add('show'),   incDone + 180);

        // Cost bars
        const expStart = incDone + 500;
        expSegs.forEach((s, i) =>
          setTimeout(() => s.classList.add('show'), expStart + i * 200));

        // Cost legend
        const expDone = expStart + expSegs.length * 200 + 300;
        setTimeout(() => expLeg && expLeg.classList.add('show'), expDone);

        // Note
        setTimeout(() => note && note.classList.add('show'), expDone + 500);

      }, 1000);
    };

    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting && e.intersectionRatio >= 0.35) play();
      });
    }, { threshold: [0, 0.35] });
    io.observe(section);
  };

  // ============================================
  //  Slide 8 — Finance chart (dark theme)
  // ============================================
  const initFinanceSlide = () => {
    const section   = document.getElementById('finance');
    const inner     = document.getElementById('finInner');
    const chartWrap = document.getElementById('finChartWrap');
    const svg       = document.getElementById('finChartSvg');
    const legend    = document.getElementById('finLegend');
    const note      = document.getElementById('finNote');
    if (!section || !svg) return;

    // Persian numeral helper
    const fa  = (n) => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
    const fmt = (n) => fa(n % 1 === 0 ? n : n.toFixed(1));

    const NS = 'http://www.w3.org/2000/svg';
    const mk = (tag, attrs) => {
      const e = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
      return e;
    };

    // Data (billion Rials ÷ 10 = billion Tomans)
    const data = [
      { y: '۱۳۹۸', inc:  4.5, exp:  12.6, pnl:  -8.1 },
      { y: '۱۳۹۹', inc:  7.4, exp:  27.2, pnl: -19.8 },
      { y: '۱۴۰۰', inc: 10.5, exp:  46.7, pnl: -36.2 },
      { y: '۱۴۰۱', inc: 14.4, exp:  72.2, pnl: -57.8 },
      { y: '۱۴۰۲', inc: 19.2, exp:  88.2, pnl: -69.0 },
      { y: '۱۴۰۳', inc: 39.9, exp: 118.8, pnl: -78.9 },
    ];

    // Layout constants (SVG viewBox 0 0 780 310)
    const VW = 780, N = data.length, colW = VW / N; // colW = 130
    const BT = 32, BASE = 200;                        // bar top, x-axis
    const maxExp = 118.8, bs = (BASE - BT) / maxExp; // bar scale
    const maxPnl = 78.9,  ls = 80 / maxPnl;          // loss scale
    const bw = 28, bg = 5;                            // bar width, gap

    // ---- Grid lines ----
    [30, 60, 90].forEach(v => {
      const gy = BASE - v * bs;
      svg.appendChild(mk('line', { x1: 0, y1: gy.toFixed(1), x2: VW, y2: gy.toFixed(1), class: 'fin-grid' }));
      const gl = mk('text', { x: 4, y: (gy - 3).toFixed(1), class: 'fin-grid-lbl' });
      gl.textContent = fa(v);
      svg.appendChild(gl);
    });

    // ---- Baseline ----
    svg.appendChild(mk('line', { x1: 0, y1: BASE, x2: VW, y2: BASE, class: 'fin-axis' }));

    const barEls    = [];   // { el, targetH }
    const lblEls    = [];   // value label SVG text elements
    const lossXY    = [];   // loss polyline points
    const pnlLblEls = [];   // loss value labels

    data.forEach((d, i) => {
      const cx   = (i + 0.5) * colW;
      const incX = cx - bw - bg / 2;
      const expX = cx + bg / 2;
      const incH = d.inc * bs;
      const expH = d.exp * bs;
      const ly   = BASE + Math.abs(d.pnl) * ls;

      // Income bar (starts at h=0)
      const incBar = mk('rect', { x: incX.toFixed(1), y: BASE, width: bw, height: 0, rx: 2, class: 'fin-bar-inc' });
      svg.appendChild(incBar);
      barEls.push({ el: incBar, h: incH });

      // Expense bar
      const expBar = mk('rect', { x: expX.toFixed(1), y: BASE, width: bw, height: 0, rx: 2, class: 'fin-bar-exp' });
      svg.appendChild(expBar);
      barEls.push({ el: expBar, h: expH });

      // Value labels
      const il = mk('text', { x: (incX + bw / 2).toFixed(1), y: (BASE - incH - 5).toFixed(1), class: 'fin-lbl fin-lbl-inc' });
      il.textContent = fmt(d.inc);
      svg.appendChild(il);
      lblEls.push({ el: il, col: i });

      const el2 = mk('text', { x: (expX + bw / 2).toFixed(1), y: (BASE - expH - 5).toFixed(1), class: 'fin-lbl fin-lbl-exp' });
      el2.textContent = fmt(d.exp);
      svg.appendChild(el2);
      lblEls.push({ el: el2, col: i });

      // Year label
      const yl = mk('text', { x: cx.toFixed(1), y: (BASE + 15).toFixed(1), class: 'fin-year-lbl' });
      yl.textContent = d.y;
      svg.appendChild(yl);

      // Loss polyline point
      lossXY.push([cx, ly]);

      // Loss dot
      const dot = mk('circle', { cx: cx.toFixed(1), cy: ly.toFixed(1), r: 3, class: 'fin-loss-dot' });
      svg.appendChild(dot);

      // Loss value label
      const pl = mk('text', { x: cx.toFixed(1), y: (ly + 13).toFixed(1), class: 'fin-pnl-lbl' });
      pl.textContent = '−' + fmt(Math.abs(d.pnl));
      svg.appendChild(pl);
      pnlLblEls.push(pl);
    });

    // ---- Loss polyline ----
    const lossPoly = mk('polyline', {
      points: lossXY.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '),
      class: 'fin-loss-poly',
      'stroke-dasharray': 1200,
      'stroke-dashoffset': 1200,
    });
    svg.appendChild(lossPoly);

    // ---- Animate bar via rAF ----
    const animBar = (rect, targetH, delay) => {
      setTimeout(() => {
        let t0 = null;
        const dur = 580;
        const run = (ts) => {
          if (!t0) t0 = ts;
          const p = Math.min((ts - t0) / dur, 1);
          const e = 1 - Math.pow(1 - p, 3); // easeOutCubic
          const h = (targetH * e).toFixed(1);
          rect.setAttribute('height', h);
          rect.setAttribute('y', (BASE - targetH * e).toFixed(1));
          if (p < 1) requestAnimationFrame(run);
        };
        requestAnimationFrame(run);
      }, delay);
    };

    let played = false;
    const play = () => {
      if (played) return;
      played = true;

      inner && inner.classList.add('visible');

      // Kick off scan line
      const scanDur = 1400;
      if (chartWrap) {
        chartWrap.style.setProperty('--scan-travel', chartWrap.clientWidth + 'px');
        chartWrap.classList.add('scanning');
        setTimeout(() => chartWrap.classList.remove('scanning'), scanDur + 120);
      }

      // Bars grow as scan line passes each column
      data.forEach((_, i) => {
        const cx    = (i + 0.5) * colW;
        const delay = Math.round((cx / VW) * scanDur);
        animBar(barEls[i * 2].el,     barEls[i * 2].h,     delay);
        animBar(barEls[i * 2 + 1].el, barEls[i * 2 + 1].h, delay + 55);
      });

      // Value labels appear after their bar finishes
      lblEls.forEach(({ el, col }) => {
        const cx    = (col + 0.5) * colW;
        const delay = Math.round((cx / VW) * scanDur) + 620;
        setTimeout(() => el.classList.add('show'), delay);
      });

      // Loss line draws after scan finishes
      const lineStart = scanDur + 280;
      setTimeout(() => {
        lossPoly.style.transition = 'stroke-dashoffset 1.35s cubic-bezier(0.22, 1, 0.36, 1)';
        lossPoly.style.strokeDashoffset = '0';
        lossXY.forEach((_, i) => {
          const delay2 = Math.round((i / (N - 1)) * 1200);
          setTimeout(() => {
            svg.querySelectorAll('.fin-loss-dot')[i]?.classList.add('show');
            pnlLblEls[i]?.classList.add('show');
          }, delay2);
        });
      }, lineStart);

      // Legend + note
      setTimeout(() => legend && legend.classList.add('show'), lineStart + 1450);
      setTimeout(() => note   && note.classList.add('show'),   lineStart + 1850);
    };

    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting && e.intersectionRatio >= 0.35) play();
      });
    }, { threshold: [0, 0.35] });
    io.observe(section);
  };

  // ============================================
  //  Slide 7 — Age & Seniority table
  // ============================================
  const initAgeSlide = () => {
    const section = document.getElementById('age');
    const blend   = document.getElementById('ageBlend');
    const inner   = document.getElementById('ageInner');
    const notes   = document.getElementById('ageNotes');
    if (!section || !blend || !inner) return;

    const rows = Array.from(section.querySelectorAll('.age-row'));

    let played = false;
    const play = () => {
      if (played) return;
      played = true;

      blend.classList.add('phase-merge');

      setTimeout(() => {
        blend.classList.remove('phase-merge');
        blend.classList.add('phase-disperse');
        inner.classList.add('visible');

        rows.forEach((row, i) => {
          setTimeout(() => row.classList.add('show'), 150 + i * 160);
        });

        const noteDelay = 150 + rows.length * 160 + 900;
        setTimeout(() => notes && notes.classList.add('show'), noteDelay);
      }, 1000);
    };

    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && e.intersectionRatio >= 0.4) play();
      });
    }, { threshold: [0, 0.4] });
    io.observe(section);
  };

  // ============================================
  //  Business-lines — navy interactive slide
  // ============================================
  const initBizLines = () => {
    const section = document.getElementById('bizOverview');
    if (!section) return;
    const header  = section.querySelector('.bl-header');
    const boxes   = Array.from(section.querySelectorAll('.bl-box'));
    const details = Array.from(section.querySelectorAll('.bl-detail'));

    const select = (line) => {
      boxes.forEach((b)   => b.classList.toggle('active', b.dataset.line === line));
      details.forEach((d) => d.classList.toggle('active', d.dataset.line === line));
    };
    boxes.forEach((b) => b.addEventListener('click', () => select(b.dataset.line)));

    let played = false;
    const play = () => {
      if (played) return;
      played = true;
      if (header) setTimeout(() => header.classList.add('show'), 80);
      boxes.forEach((b, i) => setTimeout(() => b.classList.add('show'), 240 + i * 110));
      // auto-open the first line once the boxes have appeared
      setTimeout(() => select('edu'), 240 + boxes.length * 110 + 220);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting && e.intersectionRatio >= 0.3) play(); });
    }, { threshold: [0, 0.3] });
    io.observe(section);
  };

  // ============================================
  //  Fluid Navigation Menu
  // ============================================
  const initFluidNav = () => {
    const nav      = document.getElementById('fluidNav');
    const trig     = document.getElementById('fnTrigger');
    const chapEl   = document.getElementById('fnChapters');
    const panel    = document.getElementById('fnPanel');
    const panTitle = document.getElementById('fnPanelTitle');
    const panList  = document.getElementById('fnPanelList');
    if (!nav || !trig) return;

    const mkSvg = (d) =>
      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

    const CHAPTERS = [
      {
        name: 'مقدمه',
        icon: mkSvg('<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><polyline points="9 21 9 13 15 13 15 21"/>'),
        targetId: null,
        slides: [{ name: 'تاریخچه', id: 'history' }]
      },
      {
        name: 'وضعیت فعلی',
        icon: mkSvg('<rect x="3" y="12" width="4" height="9" rx="0.5"/><rect x="10" y="7" width="4" height="14" rx="0.5"/><rect x="17" y="3" width="4" height="18" rx="0.5"/>'),
        targetId: 'today',
        slides: [
          { name: 'وضعیت امروز', id: 'today' },
          { name: 'نیروی انسانی', id: 'hr' },
          { name: 'جنسیت', id: 'gender' },
          { name: 'ترکیب سنی', id: 'age' },
          { name: 'نقش‌ها', id: 'roles' },
          { name: 'عملکرد مالی', id: 'finance' },
          { name: 'ساختار درآمدها', id: 'breakdown' },
          { name: 'شرح وظایف', id: 'duties' },
          { name: 'آسیب‌شناسی', id: 'diagnosis' },
        ]
      },
      {
        name: 'تحلیل محیطی',
        icon: mkSvg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><line x1="12" y1="3" x2="12" y2="8"/><line x1="12" y1="16" x2="12" y2="21"/><line x1="3" y1="12" x2="8" y2="12"/><line x1="16" y1="12" x2="21" y2="12"/>'),
        targetId: 'chapterEnv',
        slides: [
          { name: 'شکاف‌های خدمات مالی', id: 'envAnalysis' },
          { name: 'سواد مالی', id: 'litSlide' },
        ]
      },
      {
        name: 'معماری پیشنهادی',
        icon: mkSvg('<circle cx="12" cy="4" r="2"/><circle cx="4" cy="20" r="2"/><circle cx="20" cy="20" r="2"/><line x1="12" y1="6" x2="5" y2="18"/><line x1="12" y1="6" x2="19" y2="18"/><line x1="6" y1="20" x2="18" y2="20"/>'),
        targetId: 'chapterArch',
        slides: [
          { name: 'ساختار جغرافیایی', id: 'geoStructure' },
        ]
      },
      {
        name: 'خطوط کسب‌وکار',
        icon: mkSvg('<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>'),
        targetId: 'chapterBiz',
        slides: [
          { name: 'خطوط کسب‌وکار', id: 'bizOverview' },
          { name: 'اتاق داده مجازی · VDR', id: 'vdrFlow' },
        ]
      },
      {
        name: 'جمع‌بندی',
        icon: mkSvg('<path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/>'),
        targetId: 'chapterConclusion',
        slides: [
          { name: 'راهکارها', id: 'solutionSlide' },
          { name: 'نقشه راه اجرایی', id: 'roadmapSlide' },
        ]
      },
      {
        name: 'پایان',
        icon: mkSvg('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'),
        targetId: 'outroSlide',
        slides: []
      }
    ];

    let activeChIdx = -1;

    const goTo = (id) => {
      if (!id) window.scrollTo({ top: 0, behavior: 'smooth' });
      else { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth' }); }
      closeAll();
    };

    const closeAll = () => {
      // reverse stagger on close
      const btns = chapEl.querySelectorAll('.fn-ch');
      btns.forEach((b, i) => { b.style.transitionDelay = `${(btns.length - 1 - i) * 28}ms`; });
      nav.classList.remove('fn-open');
      panel.classList.remove('fn-panel-open');
      trig.setAttribute('aria-expanded', 'false');
      activeChIdx = -1;
      btns.forEach(b => b.classList.remove('fn-ch-active'));
    };

    const openPanel = (ch, idx, btn) => {
      if (activeChIdx === idx) {
        panel.classList.remove('fn-panel-open');
        btn.classList.remove('fn-ch-active');
        activeChIdx = -1;
        return;
      }
      activeChIdx = idx;
      chapEl.querySelectorAll('.fn-ch').forEach(b => b.classList.remove('fn-ch-active'));
      btn.classList.add('fn-ch-active');
      panTitle.textContent = ch.name;
      panList.innerHTML = '';
      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'fn-pi fn-pi-go';
      goBtn.textContent = 'رفتن به سرفصل';
      goBtn.addEventListener('click', () => goTo(ch.targetId));
      panList.appendChild(goBtn);
      ch.slides.forEach(sl => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'fn-pi';
        item.textContent = sl.name;
        item.addEventListener('click', () => goTo(sl.id));
        panList.appendChild(item);
      });
      panel.classList.add('fn-panel-open');
    };

    // Build chapter buttons
    CHAPTERS.forEach((ch, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fn-ch';
      btn.innerHTML = `<span class="fn-ch-ico">${ch.icon}</span><span class="fn-ch-tip">${ch.name}</span>`;
      btn.setAttribute('aria-label', ch.name);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (ch.slides.length === 0) { goTo(ch.targetId); return; }
        openPanel(ch, i, btn);
      });
      chapEl.appendChild(btn);
    });

    // Trigger toggle
    trig.addEventListener('click', (e) => {
      e.stopPropagation();
      if (nav.classList.contains('fn-open')) { closeAll(); return; }
      nav.classList.add('fn-open');
      trig.setAttribute('aria-expanded', 'true');
      // forward stagger on open
      chapEl.querySelectorAll('.fn-ch').forEach((b, i) => { b.style.transitionDelay = `${i * 38}ms`; });
    });

    // Close on outside click
    document.addEventListener('click', (e) => { if (!nav.contains(e.target)) closeAll(); });
  };

  // ============================================
  //  Outro slide — logo reveal video + text
  // ============================================
  const initOutroSlide = () => {
    const section = document.getElementById('outroSlide');
    const video   = document.getElementById('outroVideo');
    if (!section || !video) return;

    let played = false;

    // show text after video ends (or if video fails to play)
    const showText = () => section.classList.add('text-visible');
    video.addEventListener('ended', showText);
    video.addEventListener('error',  showText);

    // start video when slide scrolls into view
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && e.intersectionRatio >= 0.4 && !played) {
          played = true;
          video.currentTime = 0;
          video.play().catch(() => showText()); // fallback if autoplay blocked
        }
      });
    }, { threshold: [0, 0.4] });
    io.observe(section);
  };

  // ============================================
  //  Conclusion chapter + solution + roadmap slides
  // ============================================
  const initConclSlides = () => {
    ['chapterConclusion', 'solutionSlide', 'roadmapSlide'].forEach((id) => {
      const section = document.getElementById(id);
      if (!section) return;
      let played = false;
      const play = () => {
        if (played) return;
        played = true;
        section.classList.add('play');
      };
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting && e.intersectionRatio >= 0.3) play(); });
      }, { threshold: [0, 0.3] });
      io.observe(section);
    });
  };

  // ============================================
  //  VDR flow diagram — single play() trigger; CSS handles the staging
  // ============================================
  const initVdrFlow = () => {
    const section = document.getElementById('vdrFlow');
    if (!section) return;
    let played = false;
    const play = () => {
      if (played) return;
      played = true;
      section.classList.add('play');
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting && e.intersectionRatio >= 0.3) play(); });
    }, { threshold: [0, 0.3] });
    io.observe(section);
  };

  const onReady = () => {
    setRevealDelays();
    initScroll();
    initMap();
    initHrMap();
    initGenderSlide();
    initRoleSlide();
    initAgeSlide();
    initFinanceSlide();
    initBreakdownSlide();
    initDutiesSlide();
    initDiagSlide();
    initChapterEnv();
    initEnvSlide();
    initLitSlide();
    initGeoSlide();
    initBizLines();
    initVdrFlow();
    initConclSlides();
    initOutroSlide();
    initFluidNav();
    initPointerFx();
    initRipple();
    initParticles();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onReady);
  else onReady();
})();
