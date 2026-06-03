/**
 * Sabina Libertad - Portfolio 2026
 * Pixel Dungeon Editorial
 */
document.addEventListener('DOMContentLoaded', function () {
  // --- Noise canvas ---
  const noise = document.getElementById('noise');
  const ctx = noise.getContext('2d');
  function resizeNoise() {
    noise.width = window.innerWidth;
    noise.height = window.innerHeight;
  }
  resizeNoise();
  window.addEventListener('resize', resizeNoise);

  function drawNoise() {
    const w = noise.width;
    const h = noise.height;
    const imageData = ctx.createImageData(w, h);
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      const value = Math.random() * 255;
      data[i] = value;
      data[i + 1] = value;
      data[i + 2] = value;
      data[i + 3] = 40;
    }
    ctx.putImageData(imageData, 0, 0);
  }
  drawNoise();
  window.addEventListener('resize', drawNoise);

  // --- Pixel particles ---
  const container = document.getElementById('pixel-particles');
  const colors = ['#ff4b5c', '#7dffce', '#ffd86b', '#f4f4f6', '#a8a5b0'];
  function createPixel() {
    const pixel = document.createElement('span');
    const size = 4;
    const color = colors[Math.floor(Math.random() * colors.length)];
    pixel.style.cssText =
      'position: absolute;' +
      'width: ' + size + 'px;' +
      'height: ' + size + 'px;' +
      'background: ' + color + ';' +
      'left: ' + Math.random() * 100 + '%;' +
      'top: ' + (100 + Math.random() * 20) + '%;' +
      'opacity: ' + (0.255 + Math.random() * 0.2) + ';' +
      'z-index: 1;' +
      'pointer-events: none;';
    container.appendChild(pixel);

    const duration = 14000 + Math.random() * 22000;
    const drift = 14 + Math.random() * 18;

    pixel.animate(
      [
        { transform: 'translate(0, 0)', opacity: 0 },
        { opacity: 0.9, offset: 0.15 },
        { opacity: 0.3, offset: 0.85 },
        { transform: 'translate(' + (Math.random() < 0.5 ? '-' : '') + drift + 'px, -170vh)', opacity: 0 }
      ],
      {
        duration: duration,
        easing: 'cubic-bezier(0.25, 0.25, 0.2, 1)',
        fill: 'forwards'
      }
    );

    setTimeout(function () {
      if (pixel.parentNode) {
        pixel.parentNode.removeChild(pixel);
      }
      createPixel();
    }, duration - 20);
  }
  for (let i = 0; i < 22; i++) {
    createPixel();
  }

  // --- Scroll reveal ---
  const revealElements = document.querySelectorAll('section, .work-card, .about-body, .contact-links');
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  revealElements.forEach(function (el, index) {
    el.classList.add('reveal');
    el.style.transitionDelay = index * 0.05 + 's';
    observer.observe(el);
  });

  // --- Update year ---
  const year = document.querySelector('.year');
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // --- Smooth scroll navigation ---
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
});
