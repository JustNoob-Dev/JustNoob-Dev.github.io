console.log(
`
  __        ___           _   _                  ___
  \\ \\      / / |__   __ _| |_( )___   _   _ _ __|__ \\
   \\ \\ /\\ / /| '_ \\ / _\` | __|// __| | | | | '_ \\ / /
    \\ V  V / | | | | (_| | |_  \\__ \\ | |_| | |_) |_|
     \\_/\\_/  |_| |_|\\__,_|\\__| |___/  \\__,_| .__/(_)
                                           |_|

        Checking my code? Don't be shy — I don't bite and I'd love to chat,
        whether it's about AI video editing, creative workflows, manga,
        manhwa, or anything in between.

        - Justin Marc (JustNoob-Dev)
`
);

(function () {
    'use strict';

    /* ======================================================================
       HELPERS
       ====================================================================== */
    function escapeHtml(value) {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    /**
     * Parses YouTube (watch?v=, youtu.be/, shorts/, embed/), Google Drive, Vimeo, or direct MP4 URLs.
     */
    function parseVideoSource(rawUrl) {
        const url = (rawUrl || '').trim();
        if (!url) return { type: 'pending' };

        const ytMatch = url.match(
            /(?:youtube\.com\/(?:watch\?.*v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
        );
        if (ytMatch && ytMatch[1]) {
            const id = ytMatch[1];
            return {
                type: 'youtube',
                id,
                embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`,
                thumbUrl: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
                thumbFallback: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
            };
        }

        const driveMatch = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([A-Za-z0-9_-]+)/);
        if (driveMatch && driveMatch[1]) {
            const id = driveMatch[1];
            return {
                type: 'drive',
                id,
                embedUrl: `https://drive.google.com/file/d/${id}/preview`
            };
        }

        const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
        if (vimeoMatch && vimeoMatch[1]) {
            const id = vimeoMatch[1];
            return {
                type: 'vimeo',
                id,
                embedUrl: `https://player.vimeo.com/video/${id}?autoplay=1`
            };
        }

        if (/\.(mp4|webm|mov)(\?.*)?$/i.test(url)) {
            return { type: 'mp4', src: url };
        }

        return { type: 'iframe', embedUrl: url };
    }

    /* ======================================================================
       TOAST NOTIFICATION
       ====================================================================== */
    let toastTimer = null;

    function showToast(message) {
        const toast = document.getElementById('toast');
        if (!toast) return;

        toast.textContent = message;
        toast.hidden = false;

        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.hidden = true;
        }, 2600);
    }

    /* ======================================================================
       SCROLL PROGRESS & HEADER STATE (rAF-throttled, passive)
       ====================================================================== */
    function initScrollChrome() {
        const header = document.getElementById('siteHeader');
        const progressBar = document.getElementById('scrollProgress');
        let ticking = false;

        function update() {
            const scrollY = window.scrollY || window.pageYOffset;
            if (header) {
                header.classList.toggle('scrolled', scrollY > 24);
            }
            if (progressBar) {
                const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
                const ratio = maxScroll > 0 ? Math.min(Math.max(scrollY / maxScroll, 0), 1) : 0;
                progressBar.style.transform = `scaleX(${ratio})`;
            }
            ticking = false;
        }

        window.addEventListener(
            'scroll',
            () => {
                if (!ticking) {
                    ticking = true;
                    window.requestAnimationFrame(update);
                }
            },
            { passive: true }
        );

        update();
    }

    /* ======================================================================
       SCROLL SPY (IntersectionObserver)
       ====================================================================== */
    function initScrollSpy() {
        const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
        const sections = navLinks
            .map((link) => document.querySelector(link.getAttribute('href')))
            .filter(Boolean);

        if (!sections.length || !('IntersectionObserver' in window)) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const id = `#${entry.target.id}`;
                        navLinks.forEach((link) => {
                            link.classList.toggle('active', link.getAttribute('href') === id);
                        });
                    }
                });
            },
            {
                rootMargin: '-38% 0px -52% 0px',
                threshold: 0
            }
        );

        sections.forEach((section) => observer.observe(section));
    }

    /* ======================================================================
       MOBILE MENU DRAWER
       ====================================================================== */
    function initMobileMenu() {
        const toggleBtn = document.getElementById('menuToggle');
        const navMenu = document.getElementById('navMenu');
        if (!toggleBtn || !navMenu) return;

        const icon = toggleBtn.querySelector('i');

        function setOpen(open) {
            navMenu.classList.toggle('is-open', open);
            toggleBtn.setAttribute('aria-expanded', String(open));
            toggleBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
            if (icon) {
                icon.classList.toggle('fa-bars', !open);
                icon.classList.toggle('fa-xmark', open);
            }
        }

        toggleBtn.addEventListener('click', () => {
            setOpen(!navMenu.classList.contains('is-open'));
        });

        navMenu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setOpen(false));
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
                setOpen(false);
                toggleBtn.focus();
            }
        });
    }

    /* ======================================================================
       SCROLL REVEAL (IntersectionObserver)
       ====================================================================== */
    let revealObserver = null;

    function initScrollReveal() {
        const elements = document.querySelectorAll('.reveal');
        if (!('IntersectionObserver' in window)) {
            elements.forEach((el) => el.classList.add('is-visible'));
            return;
        }

        revealObserver = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            {
                rootMargin: '0px 0px -48px 0px',
                threshold: 0.08
            }
        );

        elements.forEach((el) => revealObserver.observe(el));
    }

    /* ======================================================================
       SUBTLE CURSOR SPOTLIGHT ON CARDS (fine pointers only)
       ====================================================================== */
    function initCardSpotlights() {
        if (!window.matchMedia('(pointer: fine)').matches) return;

        document.addEventListener('pointermove', (e) => {
            const card = e.target.closest('.spotlight-card');
            if (!card) return;
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
            card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
        });
    }

    /* ======================================================================
       VIDEO PORTFOLIO GRID & FILTERS
       ====================================================================== */
    function initPortfolio() {
        const grid = document.getElementById('videoGrid');
        const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
        const videos = Array.isArray(window.PORTFOLIO_VIDEOS) ? window.PORTFOLIO_VIDEOS : [];

        if (!grid) return;

        const counts = { all: videos.length };
        videos.forEach((v) => {
            counts[v.category] = (counts[v.category] || 0) + 1;
        });

        filterButtons.forEach((btn) => {
            const key = btn.getAttribute('data-filter');
            const count = counts[key] || 0;
            const countEl = btn.querySelector('.filter-count');
            if (countEl) countEl.textContent = String(count);
            if (key !== 'all') {
                btn.hidden = count === 0;
            }
        });

        function createThumbnailMarkup(video, parsed) {
            const thumbSrc = video.thumbnail || parsed.thumbUrl || '';
            const fallbackSrc = parsed.thumbFallback || '';
            const isVertical = video.aspect === '9:16';

            if (isVertical) {
                return `
                    <div class="video-thumb-vertical-frame">
                        ${thumbSrc ? `<img src="${escapeHtml(thumbSrc)}" data-fallback="${escapeHtml(fallbackSrc)}" alt="${escapeHtml(video.title)}" loading="lazy">` : ''}
                    </div>
                `;
            }

            return thumbSrc
                ? `<img class="video-thumb-wide" src="${escapeHtml(thumbSrc)}" data-fallback="${escapeHtml(fallbackSrc)}" alt="${escapeHtml(video.title)}" loading="lazy">`
                : '';
        }

        function renderGrid(filterCategory) {
            const list = filterCategory === 'all'
                ? videos
                : videos.filter((v) => v.category === filterCategory);

            if (!list.length) {
                grid.innerHTML = '<p class="section-lead">No edits in this category yet.</p>';
                return;
            }

            grid.innerHTML = list
                .map((video, index) => {
                    const parsed = parseVideoSource(video.videoUrl);
                    const formatLabel = video.duration
                        ? `${video.aspect} · ${video.duration}`
                        : video.aspect;
                    const toolsMarkup = (video.tools || [])
                        .map((tool) => `<span class="tool-pill">${escapeHtml(tool)}</span>`)
                        .join('');

                    return `
                        <article
                            class="video-card spotlight-card reveal"
                            style="--reveal-delay: ${Math.min(index * 60, 240)}ms;"
                            data-video-id="${escapeHtml(video.id)}"
                            tabindex="0"
                            role="button"
                            aria-label="Play ${escapeHtml(video.title)}"
                        >
                            <div class="video-stage video-stage--${escapeHtml(video.category)}">
                                ${createThumbnailMarkup(video, parsed)}
                                <div class="video-stage-overlay" aria-hidden="true"></div>
                                <div class="video-badges-top">
                                    <span class="badge-cat">${escapeHtml(video.categoryLabel || video.category)}</span>
                                    <span class="badge-format">${escapeHtml(formatLabel)}</span>
                                </div>
                                <span class="play-trigger" aria-hidden="true">
                                    <i class="fa-solid fa-play"></i>
                                </span>
                            </div>
                            <div class="video-card-body">
                                <h3 class="video-card-title">${escapeHtml(video.title)}</h3>
                                <p class="video-card-desc">${escapeHtml(video.description)}</p>
                                <div class="video-card-footer">
                                    <div class="video-tools">${toolsMarkup}</div>
                                    <span class="video-watch-cue">
                                        Watch <i class="fa-solid fa-play" aria-hidden="true"></i>
                                    </span>
                                </div>
                            </div>
                        </article>
                    `;
                })
                .join('');

            // Graceful YouTube maxresdefault -> hqdefault fallback (handles 404 and 120px placeholder)
            grid.querySelectorAll('img[data-fallback]').forEach((img) => {
                const fallback = img.getAttribute('data-fallback');
                if (!fallback) return;
                const useFallback = () => {
                    if (img.src !== fallback) {
                        img.src = fallback;
                    }
                };
                img.addEventListener('error', useFallback, { once: true });
                img.addEventListener('load', () => {
                    if (img.naturalWidth <= 120) {
                        useFallback();
                    }
                }, { once: true });
            });

            grid.querySelectorAll('.reveal').forEach((card) => {
                if (revealObserver) {
                    revealObserver.observe(card);
                } else {
                    card.classList.add('is-visible');
                }
            });
        }

        filterButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const filter = btn.getAttribute('data-filter') || 'all';
                filterButtons.forEach((b) => {
                    const isActive = b === btn;
                    b.classList.toggle('active', isActive);
                    b.setAttribute('aria-selected', String(isActive));
                });
                renderGrid(filter);
            });
        });

        function handleCardActivate(card) {
            const id = card.getAttribute('data-video-id');
            const video = videos.find((v) => v.id === id);
            if (video) openVideoModal(video, card);
        }

        grid.addEventListener('click', (e) => {
            const card = e.target.closest('.video-card');
            if (card) handleCardActivate(card);
        });

        grid.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                const card = e.target.closest('.video-card');
                if (card) {
                    e.preventDefault();
                    handleCardActivate(card);
                }
            }
        });

        renderGrid('all');
    }

    /* ======================================================================
       VIDEO LIGHTBOX MODAL
       ====================================================================== */
    let activeModal = null;
    let lastFocusedElement = null;

    function openModal(modal, triggerEl) {
        if (!modal) return;
        lastFocusedElement = triggerEl || document.activeElement;
        activeModal = modal;
        modal.hidden = false;
        document.body.classList.add('modal-open');

        const closeBtn = modal.querySelector('.modal-close');
        if (closeBtn) closeBtn.focus();
    }

    function closeActiveModal() {
        if (!activeModal) return;

        if (activeModal.id === 'videoModal') {
            const playerWrap = document.getElementById('videoModalPlayer');
            if (playerWrap) playerWrap.innerHTML = '';
        }

        activeModal.hidden = true;
        document.body.classList.remove('modal-open');
        activeModal = null;

        if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
            lastFocusedElement.focus();
        }
        lastFocusedElement = null;
    }

    function openVideoModal(video, triggerEl) {
        const modal = document.getElementById('videoModal');
        const dialog = document.getElementById('videoModalDialog');
        const titleEl = document.getElementById('videoModalTitle');
        const catEl = document.getElementById('videoModalCategory');
        const descEl = document.getElementById('videoModalDesc');
        const toolsEl = document.getElementById('videoModalTools');
        const playerWrap = document.getElementById('videoModalPlayer');

        if (!modal || !dialog || !playerWrap) return;

        const parsed = parseVideoSource(video.videoUrl);
        const isVertical = video.aspect === '9:16';

        dialog.classList.toggle('modal-dialog--vertical', isVertical);
        playerWrap.classList.toggle('modal-player-wrap--vertical', isVertical);
        playerWrap.classList.toggle('modal-player-wrap--wide', !isVertical);

        titleEl.textContent = video.title;
        catEl.textContent = `${video.categoryLabel || video.category} · ${video.aspect}`;
        descEl.textContent = video.description || '';
        toolsEl.innerHTML = (video.tools || [])
            .map((tool) => `<span class="tool-pill">${escapeHtml(tool)}</span>`)
            .join('');

        if (parsed.type === 'mp4') {
            playerWrap.innerHTML = `
                <video controls autoplay playsinline preload="metadata">
                    <source src="${escapeHtml(parsed.src)}" type="video/mp4">
                    Your browser does not support HTML5 video playback.
                </video>
            `;
        } else if (parsed.embedUrl) {
            playerWrap.innerHTML = `
                <iframe
                    src="${escapeHtml(parsed.embedUrl)}"
                    title="${escapeHtml(video.title)}"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowfullscreen
                    referrerpolicy="strict-origin-when-cross-origin"
                ></iframe>
            `;
        }

        openModal(modal, triggerEl);
    }

    function initModals() {
        document.querySelectorAll('[data-close-modal]').forEach((el) => {
            el.addEventListener('click', closeActiveModal);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && activeModal) {
                closeActiveModal();
            }
        });
    }

    /* ======================================================================
       SCROLL-GUIDED BUDDY
       Choreographed pose & viewport position per section (smooth GPU glide,
       zero continuous scroll jiggle).
       ====================================================================== */
    function initScrollBuddy() {
        const buddy = document.getElementById('scrollBuddy');
        const bubble = document.getElementById('buddyBubble');
        const hideBtn = document.getElementById('buddyHideBtn');
        const header = document.getElementById('siteHeader');
        const portraitStage = document.getElementById('portraitStage');
        if (!buddy) return;

        const sectionConfig = {
            home: { pose: 'hang', text: 'Hey, welcome!', bubblePos: 'bottom' },
            work: { pose: 'camera', text: 'Action! Video ads', bubblePos: 'top' },
            services: { pose: 'camera', text: 'Built to convert', bubblePos: 'top' },
            tools: { pose: 'laptop', text: 'Tools & vibe coding', bubblePos: 'top' },
            about: { pose: 'wave', text: "That's the real me!", bubblePos: 'top' },
            contact: { pose: 'smile', text: "Let's work together!", bubblePos: 'top' }
        };

        let currentSection = 'home';

        function computeCoords(sectionId) {
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const rect = buddy.getBoundingClientRect();
            const bw = rect.width || 126;
            const bh = rect.height || 184;
            const headerH = header ? header.offsetHeight : 76;
            const isMobile = vw < 768;
            const edgePad = isMobile ? 12 : 24;

            let x = vw - bw - edgePad;
            let y = vh - bh - (isMobile ? 12 : 20);

            switch (sectionId) {
                case 'home':
                    // Hanging playfully from right under the top header bar
                    x = isMobile
                        ? vw - bw - 10
                        : Math.min(vw - bw - 28, Math.max(vw * 0.78, vw - bw - 88));
                    y = headerH - 6;
                    break;

                case 'work':
                    // Bottom-right corner filming your video portfolio
                    x = vw - bw - edgePad;
                    y = vh - bh - (isMobile ? 12 : 20);
                    break;

                case 'services':
                    // Upper-right studio vantage on desktop, bottom-right on mobile
                    x = vw - bw - edgePad;
                    y = isMobile ? (vh - bh - 12) : Math.min(headerH + 34, vh * 0.22);
                    break;

                case 'tools':
                    // Glides smoothly over to the LEFT side with his laptop
                    x = edgePad;
                    y = vh - bh - (isMobile ? 12 : 24);
                    break;

                case 'about':
                    // Moves right next to Justin's real cutout portrait waving hello
                    if (!isMobile && portraitStage) {
                        const pRect = portraitStage.getBoundingClientRect();
                        const idealX = pRect.left - bw * 0.35;
                        x = Math.min(Math.max(idealX, 16), Math.max(16, vw * 0.22));
                        y = vh - bh - 26;
                    } else {
                        x = 12;
                        y = vh - bh - 12;
                    }
                    break;

                case 'contact':
                    // Bottom-right friendly smile beside Contact CTA
                    x = vw - bw - edgePad;
                    y = vh - bh - (isMobile ? 12 : 22);
                    break;
            }

            // Clamp strictly inside safe viewport bounds
            x = Math.min(Math.max(x, 8), Math.max(8, vw - bw - 8));
            y = Math.min(Math.max(y, headerH - 8), Math.max(headerH - 8, vh - bh - 8));

            return { x, y };
        }

        function applySection(sectionId, forcePosition) {
            const cfg = sectionConfig[sectionId];
            if (!cfg) return;
            if (!forcePosition && sectionId === currentSection) return;

            currentSection = sectionId;
            buddy.setAttribute('data-pose', cfg.pose);
            buddy.setAttribute('data-bubble-pos', cfg.bubblePos);
            if (bubble) {
                bubble.textContent = cfg.text;
            }

            // Measure after bubble text updates so width stays clamped inside viewport
            const { x, y } = computeCoords(sectionId);
            buddy.style.setProperty('--bx', `${Math.round(x)}px`);
            buddy.style.setProperty('--by', `${Math.round(y)}px`);
            buddy.classList.add('is-ready');
        }

        if (hideBtn) {
            hideBtn.addEventListener('click', () => {
                buddy.classList.add('is-hidden');
            });
        }

        // Initial placement on Home (hanging from header!)
        window.requestAnimationFrame(() => applySection('home', true));

        let resizeTimer = null;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => applySection(currentSection, true), 120);
        });

        const sections = Object.keys(sectionConfig)
            .map((id) => document.getElementById(id))
            .filter(Boolean);

        if (!sections.length || !('IntersectionObserver' in window)) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        applySection(entry.target.id, false);
                    }
                });
            },
            {
                rootMargin: '-35% 0px -45% 0px',
                threshold: 0
            }
        );

        sections.forEach((section) => observer.observe(section));
    }

    /* ======================================================================
       COPY EMAIL ACTION
       ====================================================================== */
    function initCopyEmail() {
        const copyBtn = document.getElementById('copyEmailBtn');
        if (!copyBtn) return;

        copyBtn.addEventListener('click', async () => {
            const email = copyBtn.getAttribute('data-email') || '';
            if (!email) return;

            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(email);
                } else {
                    const temp = document.createElement('textarea');
                    temp.value = email;
                    temp.setAttribute('readonly', '');
                    temp.style.position = 'absolute';
                    temp.style.left = '-9999px';
                    document.body.appendChild(temp);
                    temp.select();
                    document.execCommand('copy');
                    document.body.removeChild(temp);
                }
                showToast(`Copied ${email} to clipboard`);
            } catch (err) {
                showToast(`Email: ${email}`);
            }
        });
    }

    /* ======================================================================
       PORTRAIT ELECTRIC VIOLET LIGHTNING & PARALLAX
       Full-width bolts erupt from the portrait out to the browser edges on hover/tap.
       ====================================================================== */
    function initPortraitLightning() {
        const aboutSection = document.getElementById('about');
        const stage = document.getElementById('portraitStage');
        const canvas = document.getElementById('portraitLightning');
        if (!aboutSection || !stage || !canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let width = 0;
        let height = 0;
        let dpr = 1;
        let origin = { cx: 0, cy: 0, rx: 120, ry: 140 };
        let isEnergized = false;
        let rafId = null;
        let tapTimer = null;
        let bolts = [];
        let sparks = [];
        let lastSpawn = 0;
        let pointer = { x: 0, y: 0, active: false };

        function resizeCanvas() {
            const secRect = aboutSection.getBoundingClientRect();
            const stageRect = stage.getBoundingClientRect();
            if (!secRect.width || !secRect.height) return;

            dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = secRect.width;
            height = secRect.height;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            origin = {
                cx: (stageRect.left - secRect.left) + stageRect.width * 0.5,
                cy: (stageRect.top - secRect.top) + stageRect.height * 0.48,
                rx: stageRect.width * 0.34,
                ry: stageRect.height * 0.36
            };
        }

        function buildJaggedPath(x1, y1, x2, y2, displacement, depth) {
            if (depth <= 0) {
                return [{ x: x1, y: y1 }, { x: x2, y: y2 }];
            }
            const midX = (x1 + x2) / 2 + (Math.random() - 0.5) * displacement;
            const midY = (y1 + y2) / 2 + (Math.random() - 0.5) * displacement;
            const left = buildJaggedPath(x1, y1, midX, midY, displacement * 0.56, depth - 1);
            const right = buildJaggedPath(midX, midY, x2, y2, displacement * 0.56, depth - 1);
            return left.slice(0, -1).concat(right);
        }

        /**
         * Casts a ray from (sx, sy) along angle all the way to the browser/section boundary.
         */
        function rayToEdge(sx, sy, angle) {
            const dx = Math.cos(angle);
            const dy = Math.sin(angle);
            let tMin = Infinity;

            if (dx > 0.0001) tMin = Math.min(tMin, (width - sx) / dx);
            else if (dx < -0.0001) tMin = Math.min(tMin, (0 - sx) / dx);

            if (dy > 0.0001) tMin = Math.min(tMin, (height - sy) / dy);
            else if (dy < -0.0001) tMin = Math.min(tMin, (0 - sy) / dy);

            // Slight overshoot past edge so bolts visibly reach the exact viewport edge
            const dist = Math.min(tMin + 24, Math.hypot(width, height));
            return {
                x: sx + dx * dist,
                y: sy + dy * dist,
                dist
            };
        }

        function spawnBolt(aimTowardPointer) {
            const { cx, cy, rx, ry } = origin;

            // Choose angles radiating across left, upper-left, top, upper-right, right, and lower sides
            let angle;
            if (aimTowardPointer && pointer.active) {
                angle = Math.atan2(pointer.y - cy, pointer.x - cx) + (Math.random() - 0.5) * 0.55;
            } else {
                const bands = [
                    -Math.PI * 0.98 + Math.random() * 0.45, // left & upper-left
                    -Math.PI * 0.62 + Math.random() * 0.24, // top
                    -Math.PI * 0.35 + Math.random() * 0.55, // upper-right & right
                    Math.PI * 0.05 + Math.random() * 0.28,  // lower-right
                    Math.PI * 0.72 + Math.random() * 0.28   // lower-left
                ];
                angle = bands[Math.floor(Math.random() * bands.length)];
            }

            const startX = cx + Math.cos(angle) * rx;
            const startY = cy + Math.sin(angle) * ry;
            const edge = rayToEdge(startX, startY, angle + (Math.random() - 0.5) * 0.16);

            // Scale jagged displacement with bolt length so long cross-screen arcs look wild & natural
            const displacement = Math.min(Math.max(edge.dist * 0.22, 48), 135);
            const depth = edge.dist > 360 ? 5 : 4;
            const mainPoints = buildJaggedPath(startX, startY, edge.x, edge.y, displacement, depth);
            const branches = [];

            // Add 1-3 dramatic branching forks along the full-width bolt
            const branchCount = edge.dist > 320 ? (2 + Math.floor(Math.random() * 2)) : 1;
            for (let b = 0; b < branchCount; b++) {
                if (mainPoints.length <= 6) break;
                const forkIdx = 2 + Math.floor(Math.random() * (mainPoints.length - 5));
                const fp = mainPoints[forkIdx];
                const forkAngle = angle + (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.55);
                const forkLen = 70 + Math.random() * Math.min(edge.dist * 0.42, 220);
                branches.push(
                    buildJaggedPath(
                        fp.x,
                        fp.y,
                        fp.x + Math.cos(forkAngle) * forkLen,
                        fp.y + Math.sin(forkAngle) * forkLen,
                        Math.min(forkLen * 0.28, 56),
                        3
                    )
                );
            }

            bolts.push({
                mainPoints,
                branches,
                life: 1,
                decay: 0.045 + Math.random() * 0.035,
                thickness: 1.6 + Math.random() * 1.4
            });

            // Emit glowing violet sparks shooting outward
            for (let i = 0; i < 3; i++) {
                sparks.push({
                    x: startX + (Math.random() - 0.5) * 24,
                    y: startY + (Math.random() - 0.5) * 24,
                    vx: Math.cos(angle) * (1.2 + Math.random() * 2.6),
                    vy: Math.sin(angle) * (1.2 + Math.random() * 2.6) - 0.25,
                    r: 1.3 + Math.random() * 2.0,
                    life: 1,
                    decay: 0.024 + Math.random() * 0.022
                });
            }
        }

        function strokePolyline(points, lineWidth, strokeStyle, shadowBlur, shadowColor) {
            if (!points || points.length < 2) return;
            ctx.beginPath();
            ctx.moveTo(points[0].x, points[0].y);
            for (let i = 1; i < points.length; i++) {
                ctx.lineTo(points[i].x, points[i].y);
            }
            ctx.lineWidth = lineWidth;
            ctx.strokeStyle = strokeStyle;
            ctx.shadowBlur = shadowBlur;
            ctx.shadowColor = shadowColor;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.stroke();
        }

        function renderFrame(timestamp) {
            ctx.clearRect(0, 0, width, height);

            if (isEnergized && !reducedMotion && timestamp - lastSpawn > 105) {
                spawnBolt(false);
                if (Math.random() < 0.55) spawnBolt(true);
                lastSpawn = timestamp;
            }

            for (let i = bolts.length - 1; i >= 0; i--) {
                const bolt = bolts[i];
                const alpha = Math.max(bolt.life, 0);

                // Wide outer violet glow
                strokePolyline(
                    bolt.mainPoints,
                    bolt.thickness * 3.4,
                    `rgba(139, 92, 246, ${(alpha * 0.42).toFixed(3)})`,
                    26,
                    'rgba(168, 85, 247, 0.92)'
                );
                // Bright electric lavender-white core
                strokePolyline(
                    bolt.mainPoints,
                    bolt.thickness,
                    `rgba(245, 232, 255, ${(alpha * 0.94).toFixed(3)})`,
                    12,
                    'rgba(192, 132, 252, 0.95)'
                );

                // Secondary branches
                bolt.branches.forEach((branch) => {
                    strokePolyline(
                        branch,
                        bolt.thickness * 1.9,
                        `rgba(168, 85, 247, ${(alpha * 0.34).toFixed(3)})`,
                        16,
                        'rgba(139, 92, 246, 0.85)'
                    );
                    strokePolyline(
                        branch,
                        bolt.thickness * 0.7,
                        `rgba(233, 213, 255, ${(alpha * 0.78).toFixed(3)})`,
                        8,
                        'rgba(192, 132, 252, 0.9)'
                    );
                });

                bolt.life -= bolt.decay;
                if (bolt.life <= 0) bolts.splice(i, 1);
            }

            for (let i = sparks.length - 1; i >= 0; i--) {
                const s = sparks[i];
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(216, 180, 254, ${(s.life * 0.85).toFixed(3)})`;
                ctx.shadowBlur = 12;
                ctx.shadowColor = 'rgba(139, 92, 246, 0.9)';
                ctx.fill();

                s.x += s.vx;
                s.y += s.vy;
                s.life -= s.decay;
                if (s.life <= 0) sparks.splice(i, 1);
            }

            ctx.shadowBlur = 0;

            if (isEnergized || bolts.length > 0 || sparks.length > 0) {
                rafId = window.requestAnimationFrame(renderFrame);
            } else {
                rafId = null;
            }
        }

        function startEnergy() {
            resizeCanvas();
            isEnergized = true;
            stage.classList.add('is-energized');
            aboutSection.classList.add('is-energized');
            if (!reducedMotion) {
                spawnBolt(false);
                spawnBolt(false);
                spawnBolt(true);
                if (!rafId) {
                    rafId = window.requestAnimationFrame(renderFrame);
                }
            }
        }

        function stopEnergy() {
            isEnergized = false;
            pointer.active = false;
            stage.classList.remove('is-energized');
            aboutSection.classList.remove('is-energized');
            stage.style.setProperty('--px', '0px');
            stage.style.setProperty('--py', '0px');
        }

        stage.addEventListener('pointerenter', (e) => {
            if (e.pointerType === 'touch') return;
            startEnergy();
        });

        stage.addEventListener('pointermove', (e) => {
            if (e.pointerType === 'touch' || reducedMotion) return;
            const secRect = aboutSection.getBoundingClientRect();
            const stageRect = stage.getBoundingClientRect();
            const nx = Math.min(Math.max((e.clientX - stageRect.left) / stageRect.width, 0), 1);
            const ny = Math.min(Math.max((e.clientY - stageRect.top) / stageRect.height, 0), 1);

            pointer = {
                x: e.clientX - secRect.left,
                y: e.clientY - secRect.top,
                active: true
            };

            const px = (nx - 0.5) * 10;
            const py = (ny - 0.5) * 8;
            stage.style.setProperty('--px', `${px.toFixed(1)}px`);
            stage.style.setProperty('--py', `${py.toFixed(1)}px`);
        });

        stage.addEventListener('pointerleave', () => {
            stopEnergy();
        });

        // Mobile tap-to-surge interaction
        stage.addEventListener('click', () => {
            if (window.matchMedia('(pointer: fine)').matches) return;
            clearTimeout(tapTimer);
            startEnergy();
            tapTimer = setTimeout(stopEnergy, 2400);
        });

        // Allow other interactions (like opening RPG Character Stats) to trigger a brief lightning surge
        window.addEventListener('portrait:surge', (e) => {
            if (isEnergized && pointer.active) return;
            const duration = (e.detail && e.detail.duration) || 1200;
            clearTimeout(tapTimer);
            startEnergy();
            tapTimer = setTimeout(() => {
                if (!pointer.active) stopEnergy();
            }, duration);
        });

        window.addEventListener('resize', () => {
            if (isEnergized) resizeCanvas();
        });
    }

    /* ======================================================================
       INTERACTIVE RPG CHARACTER STATS TOGGLE
       ====================================================================== */
    function initRpgStatsCard() {
        const toggleBtn = document.getElementById('rpgStatsToggle');
        const toggleLabel = document.getElementById('rpgStatsToggleLabel');
        const bioPanel = document.getElementById('aboutBioPanel');
        const statsCard = document.getElementById('rpgStatsCard');
        if (!toggleBtn || !bioPanel || !statsCard) return;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const numEls = Array.from(statsCard.querySelectorAll('.rpg-skill-num'));
        let isOpen = false;

        function animateNumbers() {
            if (reducedMotion) {
                numEls.forEach((el) => {
                    el.textContent = el.getAttribute('data-target') || '0';
                });
                return;
            }

            const duration = 700;
            const start = performance.now();

            function step(now) {
                const progress = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                numEls.forEach((el) => {
                    const target = Number(el.getAttribute('data-target') || 0);
                    el.textContent = String(Math.round(target * eased));
                });
                if (progress < 1) {
                    window.requestAnimationFrame(step);
                }
            }

            window.requestAnimationFrame(step);
        }

        toggleBtn.addEventListener('click', () => {
            isOpen = !isOpen;
            toggleBtn.setAttribute('aria-expanded', String(isOpen));
            if (toggleLabel) {
                toggleLabel.textContent = isOpen ? 'Hide stats' : 'View stats';
            }

            if (isOpen) {
                bioPanel.hidden = true;
                statsCard.hidden = false;
                statsCard.classList.remove('is-filled');
                void statsCard.offsetWidth;
                statsCard.classList.add('is-filled');
                animateNumbers();
                window.dispatchEvent(new CustomEvent('portrait:surge', { detail: { duration: 1300 } }));
            } else {
                statsCard.classList.remove('is-filled');
                statsCard.hidden = true;
                bioPanel.hidden = false;
            }
        });
    }

    /* ======================================================================
       INTERACTIVE MINECRAFT AVATAR NLE TIMELINE
       Avatar walks across voxel blocks, follows cursor, flips direction,
       and jumps with +XP orbs on block change or click/tap!
       ====================================================================== */
    function initInteractiveTimeline() {
        const timeline = document.getElementById('heroTimeline');
        const tracks = document.getElementById('timelineTracks');
        const walker = document.getElementById('mcWalker');
        const fxLayer = document.getElementById('mcFxLayer');
        const xpFill = document.getElementById('mcXpFill');
        const liveTc = document.getElementById('timelineLiveTc');
        if (!timeline || !tracks || !walker) return;

        const clips = Array.from(tracks.querySelectorAll('.track-clip'));
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // Clip boundary thresholds matching 28%, 24%, 26%, 22%
        const clipBounds = [0.28, 0.52, 0.78, 1.01];

        let pos = 0.04;          // current normalized position [0.03 .. 0.97]
        let targetPos = 0.04;
        let isScrubbing = false;
        let direction = 1;       // 1 = right, -1 = left
        let activeClipIdx = -1;
        let lastTime = 0;
        let jumpTimeout = null;
        let lastOrbTime = 0;

        function formatTimecode(ratio) {
            const totalSeconds = Math.round(Math.min(Math.max(ratio, 0), 1) * 60);
            const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
            const secs = String(totalSeconds % 60).padStart(2, '0');
            return `${mins}:${secs}`;
        }

        function getClipIndex(ratio) {
            for (let i = 0; i < clipBounds.length; i++) {
                if (ratio <= clipBounds[i]) return i;
            }
            return clips.length - 1;
        }

        function spawnXpBurst(ratio, label, orbCount) {
            if (!fxLayer || reducedMotion) return;
            const leftPct = `${(ratio * 100).toFixed(2)}%`;

            if (label) {
                const pop = document.createElement('span');
                pop.className = 'mc-xp-pop';
                pop.textContent = label;
                pop.style.left = leftPct;
                pop.style.bottom = '46px';
                fxLayer.appendChild(pop);
                setTimeout(() => pop.remove(), 980);
            }

            for (let i = 0; i < orbCount; i++) {
                const orb = document.createElement('span');
                orb.className = 'mc-xp-orb';
                orb.style.left = leftPct;
                orb.style.bottom = '16px';
                const ox = ((Math.random() - 0.5) * 54).toFixed(0);
                const oy = (-18 - Math.random() * 34).toFixed(0);
                orb.style.setProperty('--ox', `${ox}px`);
                orb.style.setProperty('--oy', `${oy}px`);
                fxLayer.appendChild(orb);
                setTimeout(() => orb.remove(), 780);
            }
        }

        function triggerJump(showText) {
            walker.classList.remove('is-jumping');
            // Force reflow so rapid clicks re-trigger jump cleanly
            void walker.offsetWidth;
            walker.classList.add('is-jumping');
            clearTimeout(jumpTimeout);
            jumpTimeout = setTimeout(() => walker.classList.remove('is-jumping'), 490);

            const clip = clips[activeClipIdx] || clips[0];
            const xpText = showText ? (clip?.getAttribute('data-xp') || '+100 XP') : '';
            spawnXpBurst(pos, xpText, showText ? 5 : 2);
        }

        function updateVisuals(ratio, movingDir) {
            const clamped = Math.min(Math.max(ratio, 0.03), 0.97);
            walker.style.left = `${(clamped * 100).toFixed(2)}%`;
            walker.classList.toggle('is-facing-left', movingDir < 0);

            if (xpFill) {
                xpFill.style.width = `${(clamped * 100).toFixed(1)}%`;
            }

            if (liveTc) {
                liveTc.textContent = formatTimecode(clamped);
            }

            const idx = getClipIndex(clamped);
            if (idx !== activeClipIdx) {
                activeClipIdx = idx;
                clips.forEach((c, i) => c.classList.toggle('is-active-clip', i === idx));

                const now = performance.now();
                if (now - lastOrbTime > 450) {
                    lastOrbTime = now;
                    const label = idx === clips.length - 1 ? 'LEVEL UP!' : '+XP';
                    spawnXpBurst(clamped, label, 2);
                }
            }
        }

        function animate(timestamp) {
            if (!lastTime) lastTime = timestamp;
            const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
            lastTime = timestamp;

            if (isScrubbing) {
                const diff = targetPos - pos;
                if (Math.abs(diff) > 0.002) {
                    direction = diff >= 0 ? 1 : -1;
                    pos += diff * Math.min(dt * 12, 1);
                }
            } else {
                // Smooth auto-walk from 00:00 -> 01:00 then loop back cleanly
                direction = 1;
                pos += dt * 0.095;
                if (pos > 0.97) {
                    pos = 0.03;
                }
            }

            updateVisuals(pos, direction);
            window.requestAnimationFrame(animate);
        }

        function setScrubFromEvent(clientX) {
            const rect = tracks.getBoundingClientRect();
            const ratio = Math.min(Math.max((clientX - rect.left) / rect.width, 0.03), 0.97);
            isScrubbing = true;
            targetPos = ratio;
            timeline.classList.add('is-scrubbing');
        }

        timeline.addEventListener('pointermove', (e) => {
            if (e.pointerType === 'touch') return;
            setScrubFromEvent(e.clientX);
        });

        timeline.addEventListener('pointerleave', () => {
            isScrubbing = false;
            timeline.classList.remove('is-scrubbing');
        });

        timeline.addEventListener('click', (e) => {
            setScrubFromEvent(e.clientX);
            pos = targetPos;
            updateVisuals(pos, direction);
            triggerJump(true);
            if (!window.matchMedia('(pointer: fine)').matches) {
                setTimeout(() => {
                    isScrubbing = false;
                    timeline.classList.remove('is-scrubbing');
                }, 800);
            }
        });

        if (reducedMotion) {
            updateVisuals(0.42, 1);
        } else {
            updateVisuals(pos, 1);
            window.requestAnimationFrame(animate);
        }
    }

    /* ======================================================================
       3D MICRO-TILT ON VIDEO CARDS & MAGNETIC PRIMARY BUTTONS
       ====================================================================== */
    function initInteractivePolish() {
        const finePointer = window.matchMedia('(pointer: fine)').matches;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!finePointer || reducedMotion) return;

        // 3D Micro-Tilt on Video Portfolio Cards (delegated for filtered re-renders)
        const grid = document.getElementById('videoGrid');
        if (grid) {
            let activeCard = null;

            grid.addEventListener('pointermove', (e) => {
                const card = e.target.closest('.video-card');
                if (activeCard && activeCard !== card) {
                    activeCard.style.transform = '';
                }
                activeCard = card;
                if (!card) return;

                const rect = card.getBoundingClientRect();
                const nx = (e.clientX - rect.left) / rect.width - 0.5;
                const ny = (e.clientY - rect.top) / rect.height - 0.5;
                const rotX = (-ny * 6.5).toFixed(2);
                const rotY = (nx * 6.5).toFixed(2);

                card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
            });

            grid.addEventListener('pointerleave', () => {
                if (activeCard) {
                    activeCard.style.transform = '';
                    activeCard = null;
                }
            });
        }

        // Subtle Magnetic Pull on Primary CTA Buttons
        document.querySelectorAll('.btn--primary').forEach((btn) => {
            btn.addEventListener('pointermove', (e) => {
                const rect = btn.getBoundingClientRect();
                const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
                const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
                btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px, 0)`;
            });

            btn.addEventListener('pointerleave', () => {
                btn.style.transform = '';
            });
        });
    }

    /* ======================================================================
       INIT
       ====================================================================== */
    document.addEventListener('DOMContentLoaded', () => {
        const yearEl = document.getElementById('currentYear');
        if (yearEl) {
            yearEl.textContent = String(new Date().getFullYear());
        }

        initScrollChrome();
        initScrollSpy();
        initMobileMenu();
        initScrollReveal();
        initCardSpotlights();
        initPortraitLightning();
        initRpgStatsCard();
        initInteractiveTimeline();
        initModals();
        initPortfolio();
        initInteractivePolish();
        initScrollBuddy();
        initCopyEmail();
    });
})();
