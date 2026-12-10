console.log(
`
  __        ___           _   _                  ___
  \\ \\      / / |__   __ _| |_( )___   _   _ _ __|__ \\
   \\ \\ /\\ / /| '_ \\ / _\` | __|// __| | | | | '_ \\ / /
    \\ V  V / | | | | (_| | |_  \\__ \\ | |_| | |_) |_|
     \\_/\\_/  |_| |_|\\__,_|\\__| |___/  \\__,_| .__/(_)
                                           |_|

        Checking my code? Don't be shy — I don't bite and I'd love to chat,
        whether it's about AI video editing, vibe coding, manga,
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
            return {
                type: 'drive',
                id: driveMatch[1],
                embedUrl: `https://drive.google.com/file/d/${driveMatch[1]}/preview`
            };
        }

        const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
        if (vimeoMatch && vimeoMatch[1]) {
            return {
                type: 'vimeo',
                id: vimeoMatch[1],
                embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`
            };
        }

        if (/\.(mp4|webm|mov)(\?.*)?$/i.test(url)) {
            return { type: 'mp4', src: url };
        }

        return { type: 'iframe', embedUrl: url };
    }

    /* ======================================================================
       TOAST & COPY-TO-CLIPBOARD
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
        }, 2400);
    }

    async function copyText(text, successMessage) {
        if (!text) return;
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
            } else {
                const temp = document.createElement('textarea');
                temp.value = text;
                temp.setAttribute('readonly', '');
                temp.style.position = 'absolute';
                temp.style.left = '-9999px';
                document.body.appendChild(temp);
                temp.select();
                document.execCommand('copy');
                document.body.removeChild(temp);
            }
            showToast(successMessage || `Copied ${text}`);
        } catch (err) {
            showToast(text);
        }
    }

    function initCopyButtons() {
        document.querySelectorAll('[data-copy]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const text = btn.getAttribute('data-copy') || '';
                const msg = btn.getAttribute('data-copy-msg') || `Copied ${text}`;
                copyText(text, msg);
            });
        });
    }

    /* ======================================================================
       SCROLL PROGRESS & SIDEBAR SCROLL SPY
       ====================================================================== */
    function initScrollProgress() {
        const progressBar = document.getElementById('scrollProgress');
        if (!progressBar) return;

        let ticking = false;
        function update() {
            const scrollY = window.scrollY || window.pageYOffset;
            const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
            const ratio = maxScroll > 0 ? Math.min(Math.max(scrollY / maxScroll, 0), 1) : 0;
            progressBar.style.transform = `scaleX(${ratio})`;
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

    function initScrollSpy() {
        const navLinks = Array.from(document.querySelectorAll('.sidebar-nav .nav-link[href^="#"]'));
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
                rootMargin: '-28% 0px -58% 0px',
                threshold: 0
            }
        );

        sections.forEach((section) => observer.observe(section));
    }

    /* ======================================================================
       MOBILE SIDEBAR DRAWER
       ====================================================================== */
    function initMobileSidebar() {
        const toggleBtn = document.getElementById('menuToggle');
        const sidebar = document.getElementById('siteSidebar');
        const backdrop = document.getElementById('sidebarBackdrop');
        if (!toggleBtn || !sidebar) return;

        const icon = toggleBtn.querySelector('i');

        function setOpen(open) {
            sidebar.classList.toggle('is-open', open);
            if (backdrop) backdrop.hidden = !open;
            toggleBtn.setAttribute('aria-expanded', String(open));
            toggleBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
            if (icon) {
                icon.classList.toggle('fa-bars', !open);
                icon.classList.toggle('fa-xmark', open);
            }
        }

        toggleBtn.addEventListener('click', () => {
            setOpen(!sidebar.classList.contains('is-open'));
        });

        if (backdrop) {
            backdrop.addEventListener('click', () => setOpen(false));
        }

        sidebar.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setOpen(false));
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && sidebar.classList.contains('is-open')) {
                setOpen(false);
                toggleBtn.focus();
            }
        });
    }

    /* ======================================================================
       INTERACTIVE VOXEL MASCOT BADGE (cycles through all 5 custom poses!)
       ====================================================================== */
    function initMascotWidget() {
        const widget = document.getElementById('mascotWidget');
        const caption = document.getElementById('mascotCaption');
        if (!widget) return;

        const poses = [
            {
                pose: 'smile',
                html: 'Yes, that\'s Gengar on my shirt.<br><span class="caption-accent">Click me to switch pose!</span>'
            },
            {
                pose: 'camera',
                html: 'Rolling AI UGC ads &amp; VSLs.<br><span class="caption-accent">Click for next pose</span>'
            },
            {
                pose: 'laptop',
                html: 'Vibe coding &amp; cutting in CapCut.<br><span class="caption-accent">Click for next pose</span>'
            },
            {
                pose: 'wave',
                html: 'Hey! Thanks for stopping by.<br><span class="caption-accent">Click for next pose</span>'
            },
            {
                pose: 'hang',
                html: 'Just hanging around here.<br><span class="caption-accent">Click to reset</span>'
            }
        ];

        let idx = 0;

        widget.addEventListener('click', () => {
            idx = (idx + 1) % poses.length;
            const current = poses[idx];
            widget.setAttribute('data-pose', current.pose);
            if (caption) {
                caption.innerHTML = current.html;
            }
        });
    }

    /* ======================================================================
       VIDEO PORTFOLIO GRID & LIGHTBOX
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
                .map((video) => {
                    const parsed = parseVideoSource(video.videoUrl);
                    const formatLabel = video.duration
                        ? `${video.aspect} · ${video.duration}`
                        : video.aspect;
                    const toolsMarkup = (video.tools || [])
                        .map((tool) => `<span class="tool-pill">${escapeHtml(tool)}</span>`)
                        .join('');

                    return `
                        <article
                            class="video-card"
                            data-video-id="${escapeHtml(video.id)}"
                            tabindex="0"
                            role="button"
                            aria-label="Play ${escapeHtml(video.title)}"
                        >
                            <div class="video-stage">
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

            // Graceful YouTube maxresdefault -> hqdefault fallback
            grid.querySelectorAll('img[data-fallback]').forEach((img) => {
                const fallback = img.getAttribute('data-fallback');
                if (!fallback) return;
                const useFallback = () => {
                    if (img.src !== fallback) img.src = fallback;
                };
                img.addEventListener('error', useFallback, { once: true });
                img.addEventListener('load', () => {
                    if (img.naturalWidth <= 120) useFallback();
                }, { once: true });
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

        function handleActivate(card) {
            const id = card.getAttribute('data-video-id');
            const video = videos.find((v) => v.id === id);
            if (video) openVideoModal(video, card);
        }

        grid.addEventListener('click', (e) => {
            const card = e.target.closest('.video-card');
            if (card) handleActivate(card);
        });

        grid.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                const card = e.target.closest('.video-card');
                if (card) {
                    e.preventDefault();
                    handleActivate(card);
                }
            }
        });

        renderGrid('all');
    }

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
            if (e.key === 'Escape' && activeModal) closeActiveModal();
        });
    }

    /* ======================================================================
       INTERACTIVE MINECRAFT NLE TIMELINE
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
        const clipBounds = [0.28, 0.52, 0.78, 1.01];

        let pos = 0.04;
        let targetPos = 0.04;
        let isScrubbing = false;
        let direction = 1;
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
                pop.style.bottom = '42px';
                fxLayer.appendChild(pop);
                setTimeout(() => pop.remove(), 980);
            }

            for (let i = 0; i < orbCount; i++) {
                const orb = document.createElement('span');
                orb.className = 'mc-xp-orb';
                orb.style.left = leftPct;
                orb.style.bottom = '14px';
                const ox = ((Math.random() - 0.5) * 50).toFixed(0);
                const oy = (-16 - Math.random() * 30).toFixed(0);
                orb.style.setProperty('--ox', `${ox}px`);
                orb.style.setProperty('--oy', `${oy}px`);
                fxLayer.appendChild(orb);
                setTimeout(() => orb.remove(), 780);
            }
        }

        function triggerJump(showText) {
            walker.classList.remove('is-jumping');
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

            if (xpFill) xpFill.style.width = `${(clamped * 100).toFixed(1)}%`;
            if (liveTc) liveTc.textContent = formatTimecode(clamped);

            const idx = getClipIndex(clamped);
            if (idx !== activeClipIdx) {
                activeClipIdx = idx;
                clips.forEach((c, i) => c.classList.toggle('is-active-clip', i === idx));

                const now = performance.now();
                if (now - lastOrbTime > 450) {
                    lastOrbTime = now;
                    spawnXpBurst(clamped, idx === clips.length - 1 ? 'LEVEL UP!' : '+XP', 2);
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
                direction = 1;
                pos += dt * 0.095;
                if (pos > 0.97) pos = 0.03;
            }

            updateVisuals(pos, direction);
            window.requestAnimationFrame(animate);
        }

        function setScrubFromEvent(clientX) {
            const rect = tracks.getBoundingClientRect();
            targetPos = Math.min(Math.max((clientX - rect.left) / rect.width, 0.03), 0.97);
            isScrubbing = true;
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
       PORTRAIT ELECTRIC VIOLET LIGHTNING & PARALLAX (About section)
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
        let origin = { cx: 0, cy: 0, rx: 110, ry: 125 };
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
            if (depth <= 0) return [{ x: x1, y: y1 }, { x: x2, y: y2 }];
            const midX = (x1 + x2) / 2 + (Math.random() - 0.5) * displacement;
            const midY = (y1 + y2) / 2 + (Math.random() - 0.5) * displacement;
            const left = buildJaggedPath(x1, y1, midX, midY, displacement * 0.56, depth - 1);
            const right = buildJaggedPath(midX, midY, x2, y2, displacement * 0.56, depth - 1);
            return left.slice(0, -1).concat(right);
        }

        function rayToEdge(sx, sy, angle) {
            const dx = Math.cos(angle);
            const dy = Math.sin(angle);
            let tMin = Infinity;
            if (dx > 0.0001) tMin = Math.min(tMin, (width - sx) / dx);
            else if (dx < -0.0001) tMin = Math.min(tMin, (0 - sx) / dx);
            if (dy > 0.0001) tMin = Math.min(tMin, (height - sy) / dy);
            else if (dy < -0.0001) tMin = Math.min(tMin, (0 - sy) / dy);

            const dist = Math.min(tMin + 20, Math.hypot(width, height));
            return { x: sx + dx * dist, y: sy + dy * dist, dist };
        }

        function spawnBolt(aimTowardPointer) {
            const { cx, cy, rx, ry } = origin;
            let angle;
            if (aimTowardPointer && pointer.active) {
                angle = Math.atan2(pointer.y - cy, pointer.x - cx) + (Math.random() - 0.5) * 0.55;
            } else {
                const bands = [
                    -Math.PI * 0.98 + Math.random() * 0.45,
                    -Math.PI * 0.62 + Math.random() * 0.24,
                    -Math.PI * 0.35 + Math.random() * 0.55,
                    Math.PI * 0.05 + Math.random() * 0.28,
                    Math.PI * 0.72 + Math.random() * 0.28
                ];
                angle = bands[Math.floor(Math.random() * bands.length)];
            }

            const startX = cx + Math.cos(angle) * rx;
            const startY = cy + Math.sin(angle) * ry;
            const edge = rayToEdge(startX, startY, angle + (Math.random() - 0.5) * 0.16);
            const displacement = Math.min(Math.max(edge.dist * 0.22, 42), 120);
            const depth = edge.dist > 340 ? 5 : 4;
            const mainPoints = buildJaggedPath(startX, startY, edge.x, edge.y, displacement, depth);
            const branches = [];

            const branchCount = edge.dist > 300 ? 2 : 1;
            for (let b = 0; b < branchCount; b++) {
                if (mainPoints.length <= 6) break;
                const forkIdx = 2 + Math.floor(Math.random() * (mainPoints.length - 5));
                const fp = mainPoints[forkIdx];
                const forkAngle = angle + (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.55);
                const forkLen = 60 + Math.random() * Math.min(edge.dist * 0.4, 180);
                branches.push(
                    buildJaggedPath(
                        fp.x,
                        fp.y,
                        fp.x + Math.cos(forkAngle) * forkLen,
                        fp.y + Math.sin(forkAngle) * forkLen,
                        Math.min(forkLen * 0.28, 48),
                        3
                    )
                );
            }

            bolts.push({
                mainPoints,
                branches,
                life: 1,
                decay: 0.048 + Math.random() * 0.035,
                thickness: 1.5 + Math.random() * 1.3
            });

            for (let i = 0; i < 3; i++) {
                sparks.push({
                    x: startX + (Math.random() - 0.5) * 20,
                    y: startY + (Math.random() - 0.5) * 20,
                    vx: Math.cos(angle) * (1.1 + Math.random() * 2.2),
                    vy: Math.sin(angle) * (1.1 + Math.random() * 2.2) - 0.2,
                    r: 1.2 + Math.random() * 1.8,
                    life: 1,
                    decay: 0.026 + Math.random() * 0.022
                });
            }
        }

        function strokePolyline(points, lineWidth, strokeStyle, shadowBlur, shadowColor) {
            if (!points || points.length < 2) return;
            ctx.beginPath();
            ctx.moveTo(points[0].x, points[0].y);
            for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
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

                strokePolyline(
                    bolt.mainPoints,
                    bolt.thickness * 3.2,
                    `rgba(139, 92, 246, ${(alpha * 0.42).toFixed(3)})`,
                    24,
                    'rgba(168, 85, 247, 0.92)'
                );
                strokePolyline(
                    bolt.mainPoints,
                    bolt.thickness,
                    `rgba(245, 232, 255, ${(alpha * 0.94).toFixed(3)})`,
                    10,
                    'rgba(192, 132, 252, 0.95)'
                );

                bolt.branches.forEach((branch) => {
                    strokePolyline(
                        branch,
                        bolt.thickness * 1.8,
                        `rgba(168, 85, 247, ${(alpha * 0.34).toFixed(3)})`,
                        14,
                        'rgba(139, 92, 246, 0.85)'
                    );
                    strokePolyline(
                        branch,
                        bolt.thickness * 0.65,
                        `rgba(233, 213, 255, ${(alpha * 0.78).toFixed(3)})`,
                        6,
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
                ctx.shadowBlur = 10;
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
                if (!rafId) rafId = window.requestAnimationFrame(renderFrame);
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
            if (e.pointerType !== 'touch') startEnergy();
        });

        stage.addEventListener('pointermove', (e) => {
            if (e.pointerType === 'touch' || reducedMotion) return;
            const secRect = aboutSection.getBoundingClientRect();
            const stageRect = stage.getBoundingClientRect();
            const nx = Math.min(Math.max((e.clientX - stageRect.left) / stageRect.width, 0), 1);
            const ny = Math.min(Math.max((e.clientY - stageRect.top) / stageRect.height, 0), 1);
            pointer = { x: e.clientX - secRect.left, y: e.clientY - secRect.top, active: true };

            stage.style.setProperty('--px', `${((nx - 0.5) * 9).toFixed(1)}px`);
            stage.style.setProperty('--py', `${((ny - 0.5) * 7).toFixed(1)}px`);
        });

        stage.addEventListener('pointerleave', stopEnergy);

        stage.addEventListener('click', () => {
            if (window.matchMedia('(pointer: fine)').matches) return;
            clearTimeout(tapTimer);
            startEnergy();
            tapTimer = setTimeout(stopEnergy, 2200);
        });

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
       RPG CHARACTER STATS CARD TOGGLE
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
            const duration = 680;
            const start = performance.now();

            function step(now) {
                const progress = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                numEls.forEach((el) => {
                    const target = Number(el.getAttribute('data-target') || 0);
                    el.textContent = String(Math.round(target * eased));
                });
                if (progress < 1) window.requestAnimationFrame(step);
            }
            window.requestAnimationFrame(step);
        }

        toggleBtn.addEventListener('click', () => {
            isOpen = !isOpen;
            toggleBtn.setAttribute('aria-expanded', String(isOpen));
            if (toggleLabel) toggleLabel.textContent = isOpen ? 'Hide stats' : 'View stats';

            if (isOpen) {
                bioPanel.hidden = true;
                statsCard.hidden = false;
                statsCard.classList.remove('is-filled');
                void statsCard.offsetWidth;
                statsCard.classList.add('is-filled');
                animateNumbers();
                window.dispatchEvent(new CustomEvent('portrait:surge', { detail: { duration: 1200 } }));
            } else {
                statsCard.classList.remove('is-filled');
                statsCard.hidden = true;
                bioPanel.hidden = false;
            }
        });
    }

    /* ======================================================================
       INIT
       ====================================================================== */
    document.addEventListener('DOMContentLoaded', () => {
        const yearEl = document.getElementById('currentYear');
        if (yearEl) yearEl.textContent = String(new Date().getFullYear());

        initScrollProgress();
        initScrollSpy();
        initMobileSidebar();
        initMascotWidget();
        initInteractiveTimeline();
        initModals();
        initPortfolio();
        initPortraitLightning();
        initRpgStatsCard();
        initCopyButtons();
    });
})();
