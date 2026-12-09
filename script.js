(() => {
  // Clean white logo intro: show the logo briefly, then reveal the homepage.
  const splash = document.getElementById('introSplash');
  if (splash) {
    document.body.classList.add('intro-active');
    window.setTimeout(() => {
      splash.classList.add('intro-splash-out');
      document.body.classList.remove('intro-active');
      window.setTimeout(() => splash.remove(), 550);
    }, 3000);
  }


  // Full-screen hero slideshow: one image at a time with a soft cross-fade.
  const heroSlides = Array.from(document.querySelectorAll('.hero-slide'));
  const slideNumber = document.getElementById('heroSlideNumber');
  if (heroSlides.length > 1) {
    let activeSlide = 0;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion) {
      window.setInterval(() => {
        heroSlides[activeSlide].classList.remove('is-active');
        activeSlide = (activeSlide + 1) % heroSlides.length;
        heroSlides[activeSlide].classList.add('is-active');
        if (slideNumber) slideNumber.textContent = String(activeSlide + 1).padStart(2, '0');
      }, 4500);
    }
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const nav = document.getElementById('mainNav');
  if (nav) {
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      if (nav.classList.contains('show') && window.bootstrap) {
        bootstrap.Collapse.getOrCreateInstance(nav).hide();
      }
    }));
  }

  // Thin page progress indicator.
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);
  let ticking = false;
  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const amount = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progress.style.transform = `scaleX(${amount / 100})`;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateProgress);
      ticking = true;
    }
  }, { passive: true });
  updateProgress();

  // Reveal meaningful content as it enters the viewport.
  const revealTargets = [
    '.intro-strip .container-fluid', '.section-heading', '.service-card',
    '.about-photo', '.about-copy > *', '.portfolio-item', '.contact-left > *',
    '.contact-right > a', '.footer-top > *', '.footer-bottom > *'
  ].join(',');
  const elements = document.querySelectorAll(revealTargets);
  elements.forEach((element, index) => {
    element.classList.add('will-reveal');
    if (element.matches('.service-card, .portfolio-item, .contact-right > a')) {
      element.style.setProperty('--reveal-delay', `${(index % 4) * 85}ms`);
    }
  });

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    elements.forEach(element => element.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -45px 0px' });
    elements.forEach(element => revealObserver.observe(element));
  }

  // Active navigation state follows the visible page section.
  if ('IntersectionObserver' in window) {
    const links = document.querySelectorAll('.navbar .nav-link');
    const sections = document.querySelectorAll('main section[id]');
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        links.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(section => sectionObserver.observe(section));
  }

  // Subtle pointer tilt on desktop cards only; disabled on touch/reduced motion.
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.service-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty('--tilt-x', `${-y * 2.2}deg`);
        card.style.setProperty('--tilt-y', `${x * 2.2}deg`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      });
    });
  }
})();
