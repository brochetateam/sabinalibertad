/* ============================================
   SABINA LIBERTAD — The Druid's Grimoire
   All interactions, animations & easter eggs
   Pure vanilla JS — no frameworks
   ============================================ */

(function () {
  'use strict';

  /* ==========================================
     1. CUSTOM CURSOR
     ========================================== */
  const cursor = document.getElementById('cursor');
  let cursorX = -100, cursorY = -100;
  let mouseX = 0, mouseY = 0;

  document.addEventListener('mousemove', function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function updateCursor() {
    cursorX += (mouseX - cursorX) * 0.15;
    cursorY += (mouseY - cursorY) * 0.15;
    cursor.style.left = cursorX + 'px';
    cursor.style.top = cursorY + 'px';
    requestAnimationFrame(updateCursor);
  }
  updateCursor();

  document.querySelectorAll('a, button, .gallery-inner, .skill-item, .contact-link, .btn-magnetic, .filter-btn').forEach(function (el) {
    el.addEventListener('mouseenter', function () { cursor.classList.add('active'); });
    el.addEventListener('mouseleave', function () { cursor.classList.remove('active'); });
  });

  /* ==========================================
     2. NAVIGATION — SCROLL + MOBILE TOGGLE
     ========================================== */
  const nav = document.getElementById('nav');
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');

  window.addEventListener('scroll', function () {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  });

  navToggle.addEventListener('click', function () {
    navLinks.classList.toggle('open');
  });

  document.querySelectorAll('.nav-links a').forEach(function (link) {
    link.addEventListener('click', function () {
      navLinks.classList.remove('open');
    });
  });

  /* ==========================================
     3. SMOOTH SCROLL FOR NAV ANCHORS
     ========================================== */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ==========================================
     4. REVEAL ON SCROLL (IntersectionObserver)
     ========================================== */
  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var delay = entry.target.getAttribute('data-delay');
        if (delay) {
          entry.target.style.transitionDelay = (delay * 0.1) + 's';
        }
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(function (el) {
    revealObserver.observe(el);
  });

  /* ==========================================
     5. HERO PARALLAX
     ========================================== */
  var heroBg = document.querySelector('.hero-bg');
  var heroFg = document.querySelector('.hero-fg');
  var heroContent = document.querySelector('.hero-content');

  window.addEventListener('mousemove', function (e) {
    var xFactor = (e.clientX / window.innerWidth - 0.5) * 2;
    var yFactor = (e.clientY / window.innerHeight - 0.5) * 2;

    if (heroContent) {
      heroContent.style.transform = 'translate3d(' + (xFactor * 5) + 'px, ' + (yFactor * 5) + 'px, 0)';
    }
  });

  /* ==========================================
     6. MAGNETIC BUTTON
     ========================================== */
  document.querySelectorAll('.btn-magnetic').forEach(function (btn) {
    btn.addEventListener('mousemove', function (e) {
      var rect = btn.getBoundingClientRect();
      var x = e.clientX - rect.left - rect.width / 2;
      var y = e.clientY - rect.top - rect.height / 2;
      var text = btn.querySelector('.btn-text');
      if (text) {
        text.style.transform = 'translate(' + (x * 0.3) + 'px, ' + (y * 0.3) + 'px)';
      }
    });
    btn.addEventListener('mouseleave', function () {
      var text = btn.querySelector('.btn-text');
      if (text) {
        text.style.transform = 'translate(0, 0)';
      }
    });
  });

  /* ==========================================
     7. ARTSTATION GALLERY — DYNAMIC
     ========================================== */
  var projects = [];
  var galleryEl = document.getElementById('gallery');
  var loadingEl = document.getElementById('gallery-loading');
  var errorEl = document.getElementById('gallery-error');

  function mapCategory(tags, title, description) {
    var text = (tags.join(' ') + ' ' + title + ' ' + description).toLowerCase();
    if (/pixel/i.test(text)) return 'pixelart';
    if (/concept/i.test(text)) return 'concept';
    if (/traditional|watercolor|ink|acrylic|pencil/i.test(text)) return 'traditional';
    return 'fantasy';
  }

  function buildGallery(projects) {
    galleryEl.innerHTML = '';
    var allItems = [];
    projects.forEach(function (p, i) {
      var cat = p.category || mapCategory(p.tags || [], p.title, p.description);
      var ratioClass = p._ratio > 1.15 ? 'landscape' : (p._ratio < 0.85 ? 'portrait' : 'square');
      var item = document.createElement('div');
      item.className = 'gallery-item ' + cat + ' ' + ratioClass;
      item.setAttribute('data-category', cat);
      item.innerHTML =
        '<div class="gallery-inner">' +
          '<img src="' + p.thumbnail + '" alt="' + p.title + '" loading="lazy">' +
          '<div class="gallery-overlay">' +
            '<span class="gallery-title">' + p.title + '</span>' +
            '<span class="gallery-cat">' + cat.charAt(0).toUpperCase() + cat.slice(1) + '</span>' +
          '</div>' +
        '</div>';
      item.addEventListener('click', function () {
        openLightbox(i);
      });
      galleryEl.appendChild(item);
      allItems.push(item);
    });
    galleryEl._allItems = allItems;
    galleryEl.parentElement.classList.add('gallery-loaded');
    wireFilters();
    wirePixelHotspots();
  }

  var filterListenersAdded = false;

  function wireFilters() {
    if (filterListenersAdded) return;
    filterListenersAdded = true;
    var filterBar = document.querySelector('.filter-bar');
    if (!filterBar) return;
    filterBar.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-btn');
      if (!btn) return;
      filterBar.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var filter = btn.getAttribute('data-filter');
      var items = galleryEl._allItems || [];
      galleryEl.innerHTML = '';
      items.forEach(function (item) {
        if (filter === 'all' || item.getAttribute('data-category') === filter) {
          galleryEl.appendChild(item);
        }
      });
    });
  }

  function loadInlineData() {
    var script = document.getElementById('projects-data');
    if (script) {
      try {
        var data = JSON.parse(script.textContent);
        if (Array.isArray(data) && data.length) {
          projects = data;
          return true;
        }
      } catch (e) {}
    }
    return false;
  }

  function sortByAspectRatio(projects, callback) {
    var total = projects.length;
    if (total === 0) { callback(projects); return; }
    var loaded = 0;
    projects.forEach(function (p) {
      var img = new Image();
      img.onload = img.onerror = function () {
        p._ratio = (img.naturalWidth || 1) / (img.naturalHeight || 1);
        loaded++;
        if (loaded === total) {
          projects.sort(function (a, b) { return b._ratio - a._ratio; });
          callback(projects);
        }
      };
      img.src = p.thumbnail;
    });
  }

  function sortThenBuild(projects) {
    sortByAspectRatio(projects, function (sorted) {
      buildGallery(sorted);
    });
  }

  function fetchProjects() {
    var hasInline = loadInlineData();
    if (hasInline) sortThenBuild(projects);

    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'projects.json?_=' + Date.now());
    xhr.onload = function () {
      if (xhr.status === 200) {
        try {
          var data = JSON.parse(xhr.responseText);
          if (Array.isArray(data) && data.length) {
            projects = data;
            sortThenBuild(projects);
            return;
          }
        } catch (e) {}
      }
      if (!hasInline) onGalleryError();
    };
    xhr.onerror = function () {
      if (!hasInline) onGalleryError();
    };
    xhr.send();
  }

  function onGalleryError() {
    loadingEl.style.display = 'none';
    errorEl.classList.add('show');
    errorEl.style.display = 'block';
  }

  fetchProjects();

  /* ==========================================
     8. LIGHTBOX / MODAL
     ========================================== */
  var lightboxState = { project: null, index: 0 };
  var lightboxEl = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-image');
  var lightboxTitle = document.getElementById('lightbox-title');
  var lightboxCat = document.getElementById('lightbox-category');
  var lightboxDesc = document.getElementById('lightbox-desc');
  var lightboxCounter = document.getElementById('lightbox-counter');
  var lightboxLink = document.getElementById('lightbox-link');

  function openLightbox(index) {
    var p = projects[index];
    if (!p) return;
    lightboxState.project = p;
    lightboxState.index = 0;
    lightboxTitle.textContent = p.title;
    lightboxCat.textContent = (p.category || 'fantasy').charAt(0).toUpperCase() + (p.category || 'fantasy').slice(1);
    lightboxDesc.textContent = p.description;
    lightboxLink.href = p.link;
    updateLightboxImage();
    lightboxEl.classList.add('active');
    document.body.style.overflow = 'hidden';
    preloadAdjacent();
  }

  function closeLightbox() {
    lightboxEl.classList.remove('active');
    document.body.style.overflow = '';
    lightboxState.project = null;
  }

  function updateLightboxImage() {
    var p = lightboxState.project;
    if (!p) return;
    lightboxImg.style.opacity = '0';
    setTimeout(function () {
      lightboxImg.src = p.images[lightboxState.index];
      lightboxImg.alt = p.title + ' \u2014 ' + (lightboxState.index + 1);
      lightboxImg.onload = function () { lightboxImg.style.opacity = '1'; };
    }, 150);
    lightboxCounter.textContent = (lightboxState.index + 1) + ' / ' + p.images.length;
  }

  function lightboxNav(dir) {
    if (!lightboxState.project) return;
    var len = lightboxState.project.images.length;
    lightboxState.index = (lightboxState.index + dir + len) % len;
    updateLightboxImage();
    preloadAdjacent();
  }

  function preloadAdjacent() {
    var p = lightboxState.project;
    if (!p) return;
    var len = p.images.length;
    var next = (lightboxState.index + 1) % len;
    var prev = (lightboxState.index - 1 + len) % len;
    new Image().src = p.images[next];
    new Image().src = p.images[prev];
  }

  function initLightbox() {
    document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
    document.getElementById('lightbox-prev').addEventListener('click', function () { lightboxNav(-1); });
    document.getElementById('lightbox-next').addEventListener('click', function () { lightboxNav(1); });

    lightboxEl.addEventListener('click', function (e) {
      if (e.target === lightboxEl) closeLightbox();
    });

    document.addEventListener('keydown', function (e) {
      if (!lightboxEl.classList.contains('active')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') lightboxNav(-1);
      if (e.key === 'ArrowRight') lightboxNav(1);
    });

    var startX = 0;
    lightboxEl.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX;
    }, { passive: true });
    lightboxEl.addEventListener('touchend', function (e) {
      var diff = e.changedTouches[0].clientX - startX;
      if (Math.abs(diff) > 50) {
        lightboxNav(diff > 0 ? -1 : 1);
      }
    }, { passive: true });
  }
  initLightbox();

  /* ==========================================
     9. PIXEL ART EASTER EGGS
     ========================================== */
  var pixelEnabled = window.innerWidth > 768; // AJUSTE: false para desactivar en todo, cambiar 768 para otro breakpoint
  if (!pixelEnabled) {
    document.getElementById('pixel-canvas').style.display = 'none';
  }
  var pixelCanvas = document.getElementById('pixel-canvas');
  var ctx = pixelCanvas.getContext('2d');
  var particles = [];
  var pixelActive = false;
  var pixelMouseX = 0;
  var pixelMouseY = 0;
  var frameCount = 0;

  function resizePixelCanvas() {
    pixelCanvas.width = window.innerWidth;
    pixelCanvas.height = window.innerHeight;
  }
  resizePixelCanvas();
  window.addEventListener('resize', resizePixelCanvas);

  // Hotspot elements — re-wired after gallery builds
  var hotspots = [];

  // Sprites generated procedurally
  function drawPixelSprite(cx, cy, size, type) {
    var colors = [
      '#C9A84C', '#E8C96A', '#A1303E', '#6B2D3E',
      '#8C3F24', '#F0E6D3', '#2d6b4a', '#4a8c6b'
    ];
    var gridSize = 8;
    var pixelSize = size / gridSize;
    var offsetX = cx - size / 2;
    var offsetY = cy - size / 2;

    // Simple procedural pixel patterns
    var patterns = [];
    // Pattern 0: star/crystal
    patterns.push([
      [0,0,0,0,1,0,0,0],
      [0,0,0,1,1,1,0,0],
      [0,0,1,0,1,0,1,0],
      [0,1,0,0,1,0,0,1],
      [1,1,1,1,1,1,1,1],
      [0,1,0,0,1,0,0,1],
      [0,0,1,0,1,0,1,0],
      [0,0,0,1,1,1,0,0]
    ]);
    // Pattern 1: heart
    patterns.push([
      [0,1,0,0,0,0,1,0],
      [1,1,1,0,0,1,1,1],
      [1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1],
      [0,1,1,1,1,1,1,0],
      [0,0,1,1,1,1,0,0],
      [0,0,0,1,1,0,0,0],
      [0,0,0,0,0,0,0,0]
    ]);
    // Pattern 2: rune/diamond
    patterns.push([
      [0,0,0,0,0,0,0,0],
      [0,0,0,1,1,0,0,0],
      [0,0,1,0,0,1,0,0],
      [0,1,0,0,0,0,1,0],
      [1,1,1,1,1,1,1,1],
      [0,1,0,0,0,0,1,0],
      [0,0,1,0,0,1,0,0],
      [0,0,0,1,1,0,0,0]
    ]);

    var pattern = patterns[type % patterns.length];
    var color = colors[(type + frameCount) % colors.length];

    for (var row = 0; row < gridSize; row++) {
      for (var col = 0; col < gridSize; col++) {
        if (pattern[row][col]) {
          ctx.fillStyle = color;
          ctx.globalAlpha = 0.7 + Math.random() * 0.3;
          var x = offsetX + col * pixelSize;
          var y = offsetY + row * pixelSize;
          ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(pixelSize), Math.ceil(pixelSize));
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  // Particle system for pixel explosion
  function createPixelExplosion(x, y, count) {
    var colors = ['#C9A84C', '#E8C96A', '#F0E6D3', '#A1303E', '#6B2D3E', '#2d6b4a'];
    for (var i = 0; i < count; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = 1 + Math.random() * 4;
      particles.push({
        x: x, y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        life: 1,
        decay: 0.025 + Math.random() * 0.025, // AJUSTE: valor mas alto = particulas se desvanecen mas rapido
        size: 2 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  // Mouse move on pixel canvas
  document.addEventListener('mousemove', function (e) {
    pixelMouseX = e.clientX;
    pixelMouseY = e.clientY;
  });

  // Activate pixel canvas on hotspot hover — delegation for dynamic elements
  var currentHotspot = null;
  document.addEventListener('mouseover', function (e) {
    var target = e.target.closest('[data-pixel-hotspot]');
    if (target && target !== currentHotspot) {
      currentHotspot = target;
      pixelCanvas.classList.add('active');
      pixelActive = true;
    }
  });
  document.addEventListener('mouseout', function (e) {
    var target = e.target.closest('[data-pixel-hotspot]');
    if (!target && currentHotspot) {
      currentHotspot = null;
      pixelActive = false;
      setTimeout(function () {
        if (!pixelActive) {
          pixelCanvas.classList.remove('active');
        }
      }, 500);
    }
  });

  function wirePixelHotspots() {
    document.querySelectorAll('.gallery-item.pixelart').forEach(function (el) {
      el.setAttribute('data-pixel-hotspot', '');
    });
  }
  // Static hotspots
  document.querySelectorAll('.hero-title, .nav-logo').forEach(function (el) {
    el.setAttribute('data-pixel-hotspot', '');
  });

  // Also trigger pixel easter egg on double-click anywhere
  document.addEventListener('dblclick', function (e) {
    pixelCanvas.classList.add('active');
    createPixelExplosion(e.clientX, e.clientY, 15);      // AJUSTE: numero de particulas (30 = mas, 15 = menos)
    setTimeout(function () {
      pixelCanvas.classList.remove('active');
    }, 1200);                                             // AJUSTE: duracion en ms (2000 = mas largo, 1200 = mas corto)
  });

  // Pixel canvas animation loop
  function animatePixelCanvas() {
    ctx.clearRect(0, 0, pixelCanvas.width, pixelCanvas.height);
    frameCount++;

    // Spawn particles near mouse if active
    if (pixelActive && Math.random() > 0.7) {             // AJUSTE: 0.5 = mas frecuente, 0.7 = menos frecuente
      var spriteType = Math.floor(Math.random() * 3);
      drawPixelSprite(pixelMouseX, pixelMouseY, 16 + Math.random() * 12, spriteType);
      if (Math.random() > 0.8) {                         // AJUSTE: 0.7 = mas explosiones, 0.8 = menos
        createPixelExplosion(
          pixelMouseX + (Math.random() - 0.5) * 20,
          pixelMouseY + (Math.random() - 0.5) * 20,
          2 + Math.floor(Math.random() * 3)              // AJUSTE: particulas por explosion (antes 3-7, ahora 2-4)
        );
      }
    }

    // Update and draw particles
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.05; // gravity
      p.life -= p.decay;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      // Draw pixel-style squares with slight rounding
      ctx.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), p.size, p.size);
    }
    ctx.globalAlpha = 1;

    requestAnimationFrame(animatePixelCanvas);
  }
  animatePixelCanvas();

  /* ==========================================
     10. BACKGROUND PARTICLES
     ========================================== */
  // Subtle golden dust particles on hero
  var heroSection = document.getElementById('hero');
  var dustParticles = [];
  var dustCanvas = document.createElement('canvas');
  dustCanvas.style.position = 'absolute';
  dustCanvas.style.top = '0';
  dustCanvas.style.left = '0';
  dustCanvas.style.width = '100%';
  dustCanvas.style.height = '100%';
  dustCanvas.style.pointerEvents = 'none';
  dustCanvas.style.zIndex = '1';
  heroSection.appendChild(dustCanvas);

  var dustCtx = dustCanvas.getContext('2d');

  function resizeDustCanvas() {
    dustCanvas.width = heroSection.offsetWidth;
    dustCanvas.height = heroSection.offsetHeight;
  }
  resizeDustCanvas();
  window.addEventListener('resize', resizeDustCanvas);

  for (var i = 0; i < 40; i++) {
    dustParticles.push({
      x: Math.random() * dustCanvas.width,
      y: Math.random() * dustCanvas.height,
      size: 1 + Math.random() * 2,
      speedX: (Math.random() - 0.5) * 0.3,
      speedY: -0.1 - Math.random() * 0.2,
      opacity: 0.1 + Math.random() * 0.4,
      life: Math.random()
    });
  }

  function animateDust() {
    if (dustCanvas.width === 0 || dustCanvas.height === 0) {
      resizeDustCanvas();
    }
    dustCtx.clearRect(0, 0, dustCanvas.width, dustCanvas.height);

    dustParticles.forEach(function (p) {
      p.x += p.speedX;
      p.y += p.speedY;
      p.life += 0.003;

      if (p.life > 1) {
        p.life = 0;
        p.x = Math.random() * dustCanvas.width;
        p.y = dustCanvas.height + 10;
      }

      var alpha = Math.sin(p.life * Math.PI) * p.opacity;
      dustCtx.globalAlpha = alpha;
      dustCtx.fillStyle = '#C9A84C';
      dustCtx.beginPath();
      dustCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      dustCtx.fill();
    });
    dustCtx.globalAlpha = 1;
    requestAnimationFrame(animateDust);
  }
  animateDust();

  /* ==========================================
     11. CUSTOM SCROLLBAR STYLING
     ========================================== */
  var styleEl = document.createElement('style');
  styleEl.textContent = `
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: rgba(201,168,76,0.25); border-radius: 3px; }
    ::-webkit-scrollbar-thumb:hover { background: rgba(201,168,76,0.5); }
  `;
  document.head.appendChild(styleEl);

  /* ==========================================
     12. TIMELINE SCROLL REVEAL (custom observer for timeline items)
     ========================================== */
  var timelineObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        timelineObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.timeline-item').forEach(function (item) {
    item.classList.add('reveal');
    timelineObserver.observe(item);
  });

  /* ==========================================
     13. SKILL ITEMS STAGGERED REVEAL
     ========================================== */
  document.querySelectorAll('.skill-item').forEach(function (item, index) {
    item.style.setProperty('--item-index', index);
    var delay = item.getAttribute('data-delay') || index;
    item.style.transitionDelay = (delay * 0.05) + 's';
  });

  /* ==========================================
     14. SMOOTH SCROLLBAR POSITION RESTORE
     ========================================== */
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);

  /* ==========================================
     15. BACK TO TOP
     ========================================== */
  var backToTop = document.getElementById('back-to-top');

  window.addEventListener('scroll', function () {
    backToTop.classList.toggle('show', window.scrollY > window.innerHeight * 0.8);
  });

  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  console.log('%c Sabina Libertad — The Druid\'s Grimoire ',
    'background:#0B0B0B;color:#C9A84C;font-size:14px;padding:8px 12px;font-family:serif;');
  console.log('%c Crafted with darkness and gold. ✦ ',
    'background:#0B0B0B;color:#A09080;font-size:12px;padding:4px 12px;font-family:sans-serif;');

})();
