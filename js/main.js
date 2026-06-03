/**
 * Sabina Libertad — Portfolio 2026
 * Bosque Druídico Nocturno
 */
document.addEventListener('DOMContentLoaded', function () {

  // ============================
  // 1) FAIRY DUST (pixel canvas)
  // ============================
  var canvas = document.getElementById('fairy-dust');
  if (canvas) {
    var ctx = canvas.getContext('2d');
    var particles = [];
    var colors = ['#c9a227', '#e8d48b', '#a3e4c3', '#5fa67a', '#e8ece9'];

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    function Particle() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() < 0.5 ? 3 : 4;
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.speedY = -(0.15 + Math.random() * 0.4);
      this.speedX = (Math.random() - 0.5) * 0.35;
      this.opacity = 0.2 + Math.random() * 0.5;
      this.life = 0;
      this.maxLife = 400 + Math.random() * 600;
    }

    Particle.prototype.update = function () {
      this.x += this.speedX;
      this.y += this.speedY;
      this.life++;
      if (this.life > this.maxLife) {
        this.x = Math.random() * canvas.width;
        this.y = canvas.height + 20;
        this.life = 0;
      }
    };

    Particle.prototype.draw = function () {
      var alpha = this.opacity;
      if (this.life < 60) alpha *= this.life / 60;
      if (this.life > this.maxLife - 60) alpha *= (this.maxLife - this.life) / 60;
      ctx.globalAlpha = Math.max(alpha, 0);
      ctx.fillStyle = this.color;
      ctx.fillRect(this.x, this.y, this.size, this.size);
    };

    for (var i = 0; i < 60; i++) {
      particles.push(new Particle());
    }

    function animateParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var j = 0; j < particles.length; j++) {
        particles[j].update();
        particles[j].draw();
      }
      requestAnimationFrame(animateParticles);
    }
    animateParticles();
  }

  // ============================
  // 2) TYPEWRITER EFFECT
  // ============================
  var typewriterEl = document.getElementById('typewriter');
  var rpgTextEl = document.getElementById('rpgText');

  var phrases = [
    'Volviendo palpable lo impalpable.',
    'Criando mundos desde cero.',
    'Pixel por pixel, historia completa.'
  ];
  var phraseIndex = 0;
  var charIndex = 0;
  var isDeleting = false;
  var typingSpeed = 70;

  function typeLoop() {
    var currentPhrase = phrases[phraseIndex];

    if (isDeleting) {
      typewriterEl.textContent = currentPhrase.substring(0, charIndex - 1);
      charIndex--;
      typingSpeed = 35;
    } else {
      typewriterEl.textContent = currentPhrase.substring(0, charIndex + 1);
      charIndex++;
      typingSpeed = 75;
    }

    if (!isDeleting && charIndex === currentPhrase.length) {
      typingSpeed = 2200;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      typingSpeed = 400;
    }

    setTimeout(typeLoop, typingSpeed);
  }
  typeLoop();

  // ============================
  // 3) RPG ENTRY KEYBOARD TRIGGER
  // ============================
  function unlockRpg() {
    if (rpgTextEl) {
      rpgTextEl.textContent = '✦ Nueva partida iniciada... ✦';
      rpgTextEl.style.color = '#c9a227';
    }
    window.removeEventListener('keydown', unlockRpg);
    window.removeEventListener('click', unlockRpg);
  }
  window.addEventListener('keydown', unlockRpg);
  window.addEventListener('click', unlockRpg);

  // ============================
  // 4) SCROLL REVEAL
  // ============================
  var revealElements = document.querySelectorAll('section, .torch-card, .runa, .stage-header, .stage-desc');
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  revealElements.forEach(function (el, index) {
    el.classList.add('reveal');
    el.style.transitionDelay = index * 0.07 + 's';
    observer.observe(el);
  });

  // ============================
  // 5) YEAR + SMOOTH SCROLL
  // ============================
  var year = document.querySelector('.year');
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (targetId === '#') return;
      var targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
});
