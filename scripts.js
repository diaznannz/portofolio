// ---- NAV TOGGLE & SMOOTH SCROLL ----
document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  menuBtn?.addEventListener('click', () => {
    navLinks.classList.toggle('show');
    // small accessibility tweak
    menuBtn.setAttribute('aria-expanded', navLinks.classList.contains('show'));
  });

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      e.preventDefault();
      const el = document.querySelector(href);
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // close mobile nav if open
      if (navLinks.classList.contains('show')) navLinks.classList.remove('show');
    });
  });
});

// ---- BACKGROUND BUBBLES (canvas) ----
(function () {
  const canvas = document.getElementById('bgCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = canvas.width = innerWidth;
  let h = canvas.height = innerHeight;
  const bubbles = [];

  function rand(min, max) { return Math.random() * (max - min) + min; }

  class Bubble {
    constructor() {
      this.reset(true);
    }
    reset(initial=false) {
      this.r = rand(20, 120);
      this.x = rand(-0.2 * w, 1.2 * w);
      this.y = initial ? rand(0, h) : h + this.r + rand(0, 200);
      this.vx = rand(-0.25, 0.25);
      this.vy = rand(-0.2, -1.2);
      this.alpha = rand(0.06, 0.18);
      this.hue = rand(170, 210); // bluish-green range
      this.scale = rand(0.8, 1.4);
      // gently vary horizontal drift speed for life-like motion
      this.driftFactor = rand(0.1, 0.6);
    }
    update() {
      this.x += this.vx * this.driftFactor;
      this.y += this.vy;
      // subtle wobble
      this.x += Math.sin(Date.now() * 0.0002 + this.r) * 0.15;
      if (this.y + this.r < -100 || this.x < -0.5 * w || this.x > 1.5 * w) {
        this.reset(false);
      }
    }
    draw(ctx) {
      const g = ctx.createRadialGradient(this.x, this.y, this.r * 0.1, this.x, this.y, this.r);
      g.addColorStop(0, `hsla(${this.hue}, 100%, 65%, ${this.alpha})`);
      g.addColorStop(0.6, `hsla(${this.hue+40}, 100%, 50%, ${this.alpha * 0.6})`);
      g.addColorStop(1, `hsla(${this.hue+60}, 100%, 45%, 0)`);
      ctx.beginPath();
      ctx.fillStyle = g;
      ctx.arc(this.x, this.y, this.r * this.scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function initBubbles(count = Math.floor(Math.max(8, (w * h) / 120000))) {
    bubbles.length = 0;
    for (let i = 0; i < count; i++) bubbles.push(new Bubble());
  }

  function resize() {
    w = canvas.width = innerWidth;
    h = canvas.height = innerHeight;
    initBubbles();
  }

  function animate() {
    ctx.clearRect(0, 0, w, h);
    // subtle gradient overlay to merge bubbles with background
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    ctx.fillRect(0, 0, w, h);

    for (let b of bubbles) {
      b.update();
      b.draw(ctx);
    }
    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', resize);
  resize();
  animate();
})();

// ---- GSAP Entrance & Interactions ----
window.addEventListener('load', () => {
  if (typeof gsap === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

  // Hero stagger reveal
  gsap.from('.hero-title .hi, .hero-title .name, .hero-title .emoji', {
    y: 30, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.12, delay: 0.12
  });

  gsap.from('.hero-sub', { y: 18, opacity: 0, duration: 0.8, delay: 0.5, ease: 'power3.out' });
  gsap.from('.hero-cta .btn', { y: 12, opacity: 0, duration: 0.6, delay: 0.7, stagger: 0.08, ease: 'power3.out' });

  // Blob gentle morph & float — we animate the svg path slightly
  const blob = document.querySelector('#blobPath');
  if (blob) {
    const originalD = blob.getAttribute('d');
    // create two alternate path shapes (simple tweak, not a full morph)
    const altD = 'M421.5,294Q385,358,342,382Q299,406,254.5,389.5Q210,374,170.5,349Q131,324,101.5,291Q72,258,78,207.5Q84,157,116,132.5Q148,108,193,92Q238,76,282,93.5Q326,111,371,132Q416,153,433,200Q450,247,421.5,294Z';
    gsap.to(blob, {
      attr: { d: altD },
      duration: 6,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut'
    });
    // gentle bobbing motion for the entire blob svg
    gsap.to('.blob', { y: -8, x: 6, duration: 6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  }

  // Projects reveal on scroll
  gsap.utils.toArray('.project-card').forEach((card, i) => {
    gsap.from(card, {
      opacity: 0,
      y: 24,
      duration: 0.8,
      delay: 0.1 * i,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: card,
        start: 'top 80%',
      }
    });
  });

  // Subtle hover micro interactions for project cards using GSAP
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mouseenter', () => gsap.to(card, { scale: 1.03, boxShadow: '0 24px 80px rgba(0,0,0,0.6)', duration: 0.3 }));
    card.addEventListener('mouseleave', () => gsap.to(card, { scale: 1, boxShadow: '0 8px 30px rgba(0,0,0,0.45)', duration: 0.35 }));
  });

});
