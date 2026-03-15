// ============================================
// KURO — Bar à Sushi & Cocktails
// Scroll-driven canvas animation + interactions
// ============================================

document.addEventListener('DOMContentLoaded', () => {

  // ─── Configuration ───────────────────────────────
  const TOTAL_FRAMES = 121;
  const FRAME_PATH   = 'frames/frame_';
  const FRAME_EXT    = '.jpg';

  // ─── Canvas scroll-driven animation ──────────────
  const canvas  = document.getElementById('cocktail-canvas');
  const ctx     = canvas.getContext('2d');
  const hero    = document.getElementById('hero');
  const images  = [];
  let   loadedCount = 0;
  let   currentFrame = 0;

  function pad(n, width) {
    return String(n).padStart(width, '0');
  }

  function resizeCanvas() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    drawFrame(currentFrame);
  }

  function drawFrame(index) {
    const img = images[index];
    if (!img || !img.complete) return;

    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    // Cover: scale and center
    const scale = Math.max(cw / iw, ch / ih);
    const sw = iw * scale;
    const sh = ih * scale;
    const sx = (cw - sw) / 2;
    const sy = (ch - sh) / 2;

    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, sx, sy, sw, sh);
  }

  function onScroll() {
    const heroTop    = hero.getBoundingClientRect().top;
    const heroHeight = hero.offsetHeight;
    const scrollZone = heroHeight - window.innerHeight;

    // scrollProgress: 0 at top of hero, 1 at end of sticky zone
    const scrolled   = Math.max(0, -heroTop);
    const progress   = Math.min(1, scrolled / scrollZone);

    const frameIndex = Math.min(
      TOTAL_FRAMES - 1,
      Math.floor(progress * (TOTAL_FRAMES - 1))
    );

    if (frameIndex !== currentFrame) {
      currentFrame = frameIndex;
      drawFrame(currentFrame);
    }
  }

  // Preload all frames
  function preloadFrames() {
    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = FRAME_PATH + pad(i, 4) + FRAME_EXT;
      img.onload = () => {
        loadedCount++;
        // Draw first frame as soon as it loads
        if (i === 1) {
          resizeCanvas();
          drawFrame(0);
        }
        // Once all loaded, ensure correct frame is shown
        if (loadedCount === TOTAL_FRAMES) {
          drawFrame(currentFrame);
        }
      };
      images[i - 1] = img;
    }
  }

  preloadFrames();
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });

  // ─── Custom cursor ────────────────────────────────
  const cursor   = document.getElementById('cursor');
  const follower = document.getElementById('cursor-follower');
  let   fx = 0, fy = 0;
  let   mx = 0, my = 0;

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });

  // Smooth follower
  (function animateFollower() {
    fx += (mx - fx) * 0.10;
    fy += (my - fy) * 0.10;
    follower.style.left = fx + 'px';
    follower.style.top  = fy + 'px';
    requestAnimationFrame(animateFollower);
  })();

  // Hover effect on interactive elements
  const hoverTargets = document.querySelectorAll('a, button, .menu-item, .about-card');
  hoverTargets.forEach(el => {
    el.addEventListener('mouseenter', () => follower.classList.add('hovering'));
    el.addEventListener('mouseleave', () => follower.classList.remove('hovering'));
  });

  // ─── Nav scroll state ────────────────────────────
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  // ─── Scroll reveal ────────────────────────────────
  const revealSelectors = [
    '.section-label', '.section-title', '.section-text', '.btn-ghost',
    '.about-card', '.menu-item', '.menu-col-title', '.menu-footer',
    '.quote', '.reservation-note', '.reservation-actions', '.hours-row',
    '.footer-brand', '.footer-info'
  ];

  const revealEls = document.querySelectorAll(revealSelectors.join(','));
  revealEls.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const siblings = Array.from(entry.target.parentNode.children);
      const idx      = siblings.indexOf(entry.target);
      const delay    = Math.min(idx * 70, 350);
      setTimeout(() => entry.target.classList.add('visible'), delay);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => observer.observe(el));

  // ─── Smooth anchor scroll ────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  console.log('黒 KURO — Chargé.');
});
