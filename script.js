/* ============================================================
   Miri Beauty — interactions
   ============================================================ */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Nav scroll state ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 30);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById('navBurger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (burger && mobileMenu) {
    const toggle = (open) => {
      const isOpen = open ?? !mobileMenu.classList.contains('is-open');
      burger.setAttribute('aria-expanded', String(isOpen));
      mobileMenu.classList.toggle('is-open', isOpen);
      mobileMenu.hidden = false; // keep mounted; CSS handles visibility
      document.body.style.overflow = isOpen ? 'hidden' : '';
    };
    burger.addEventListener('click', () => toggle());
    mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggle(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) toggle(false);
    });
  }

  /* ---------- Reveal on scroll (IntersectionObserver) ---------- */
  const reveals = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-in'));
  }

  /* ---------- Smooth anchor (CSS handles it, but offset for sticky nav) ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href').slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  /* ---------- Custom cursor ---------- */
  const cursor = document.querySelector('.cursor');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (cursor && finePointer && !reduceMotion) {
    let tx = 0, ty = 0, cx = 0, cy = 0;
    document.addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; });
    const tick = () => {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    const hoverables = 'a, button, [data-cursor], .srv, .gal, .ccard, .testi';
    document.querySelectorAll(hoverables).forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'));
    });
  }

  /* ---------- Hero parallax (rose + blobs) ---------- */
  const rose = document.querySelector('.rose3d__stage');
  const blobs = document.querySelectorAll('.hero__blob');
  if ((rose || blobs.length) && !reduceMotion) {
    let frame;
    const onMove = (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;  // -1 ... 1
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (rose) {
          rose.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 8}deg)`;
        }
        blobs.forEach((b, i) => {
          const s = (i + 1) * 8;
          b.style.translate = `${x * s}px ${y * s}px`;
        });
      });
    };
    window.addEventListener('mousemove', onMove);

    // scroll parallax for hero — fade & lift the title slightly
    const heroInner = document.querySelector('.hero__inner');
    if (heroInner) {
      window.addEventListener('scroll', () => {
        const y = window.scrollY;
        if (y > window.innerHeight) return;
        heroInner.style.transform = `translateY(${y * 0.15}px)`;
        heroInner.style.opacity = String(Math.max(0, 1 - y / (window.innerHeight * 0.85)));
      }, { passive: true });
    }
  }

  /* ---------- 3D tilt for cards ---------- */
  const tiltSelectors = '.gal, .ccard, .testi';
  if (!reduceMotion && finePointer) {
    document.querySelectorAll(tiltSelectors).forEach(el => {
      let raf;
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          el.style.transform = `perspective(900px) rotateX(${-py * 4}deg) rotateY(${px * 4}deg) translateY(-4px)`;
        });
      });
      el.addEventListener('mouseleave', () => {
        cancelAnimationFrame(raf);
        el.style.transform = '';
      });
    });
  }

  /* ---------- Services accordion (expand description) ---------- */
  document.querySelectorAll('.srv').forEach(srv => {
    const body = srv.querySelector('.srv__body p');
    if (!body) return;
    body.style.maxHeight = '0';
    body.style.opacity = '0';
    body.style.overflow = 'hidden';
    body.style.transition = 'max-height .55s cubic-bezier(.2,.8,.2,1), opacity .35s ease, margin-top .4s ease';
    body.style.marginTop = '0';

    const open = () => {
      body.style.maxHeight = body.scrollHeight + 'px';
      body.style.opacity = '1';
      body.style.marginTop = '8px';
    };
    const close = () => {
      body.style.maxHeight = '0';
      body.style.opacity = '0';
      body.style.marginTop = '0';
    };

    srv.addEventListener('click', () => {
      const isOpen = srv.classList.toggle('is-open');
      if (isOpen) open(); else close();
    });
    srv.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); srv.click(); }
    });
    srv.setAttribute('tabindex', '0');
    srv.setAttribute('role', 'button');
    srv.setAttribute('aria-expanded', 'false');
    srv.addEventListener('click', () => {
      srv.setAttribute('aria-expanded', srv.classList.contains('is-open') ? 'true' : 'false');
    });
  });

  /* ---------- Testimonial rail nav ---------- */
  const rail = document.getElementById('testiRail');
  if (rail) {
    document.querySelectorAll('.testi__btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const dir = btn.dataset.dir === 'next' ? 1 : -1;
        // RTL: visually next = scroll left = negative scrollLeft step in RTL
        const card = rail.querySelector('.testi');
        const step = (card?.offsetWidth || 380) + 28;
        // In RTL, the leading edge is right. Modern browsers normalize scrollBy with positive=forward in writing direction.
        rail.scrollBy({ left: dir * step * (document.dir === 'rtl' ? -1 : 1), behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    });

    // keyboard arrows on rail
    rail.addEventListener('keydown', (e) => {
      const card = rail.querySelector('.testi');
      const step = (card?.offsetWidth || 380) + 28;
      if (e.key === 'ArrowLeft') rail.scrollBy({ left: -step, behavior: 'smooth' });
      if (e.key === 'ArrowRight') rail.scrollBy({ left: step, behavior: 'smooth' });
    });
  }

  /* ---------- Show wa-float after a moment ---------- */
  const wa = document.querySelector('.wa-float');
  if (wa) {
    wa.style.opacity = '0';
    wa.style.transform = 'translateY(30px)';
    wa.style.transition = 'opacity .6s cubic-bezier(.2,.8,.2,1), transform .6s cubic-bezier(.2,.8,.2,1), background .3s ease';
    setTimeout(() => {
      wa.style.opacity = '1';
      wa.style.transform = 'translateY(0)';
    }, 1200);
  }

  /* ---------- Responsive image fallback for missing images ---------- */
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => {
      img.style.background = 'linear-gradient(135deg, var(--blush), var(--rose-soft))';
      img.style.minHeight = '200px';
      img.removeAttribute('src');
    }, { once: true });
  });

})();
