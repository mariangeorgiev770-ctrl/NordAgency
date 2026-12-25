(() => {
  'use strict';
  const config = JSON.parse(document.getElementById('contact-config').textContent);
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.getElementById('mobile-nav');
  const setMenu = open => { menu.hidden = !open; menuButton.setAttribute('aria-expanded', String(open)); };
  menuButton.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuButton.focus(); } });
  window.matchMedia('(min-width: 801px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined';
  if (!reduceMotion && hasGsap) {
    const gsap = window.gsap;
    if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

    if (window.ScrollTrigger) {
      gsap.to('.service-strip .container', {
        x: -36, ease: 'none',
        scrollTrigger: { trigger: '.service-strip', start: 'top bottom', end: 'bottom top', scrub: 0.8 }
      });
    }

    const heroItems = document.querySelectorAll('.hero-eyebrow, .hero h1, .hero-intro, .hero-actions, .hero-note');
    gsap.from(heroItems, { autoAlpha: 0, y: 24, duration: 0.85, stagger: 0.12, ease: 'power3.out', clearProps: 'transform' });
    const heroImage = document.querySelector('.hero-image img');
    if (heroImage && window.ScrollTrigger) {
      gsap.fromTo(heroImage, { scale: 1.08, yPercent: -2 }, {
        scale: 1, yPercent: 5, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 }
      });
    }

    if (window.ScrollTrigger) {
      gsap.utils.toArray('.reveal').forEach(el => {
        const group = el.parentElement;
        const siblings = [...group.children].filter(item => item.matches('.reveal'));
        gsap.from(el, {
          autoAlpha: 0, y: 28, duration: 0.75, ease: 'power3.out',
          delay: Math.max(0, siblings.indexOf(el)) * 0.08,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
      });
    } else if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
          gsap.fromTo(entry.target, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.75, ease: 'power3.out' });
          observer.unobserve(entry.target);
        }
      }), { threshold: 0.08 });
      document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    }

    const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (finePointer) {
      const cursor = document.createElement('span');
      cursor.className = 'motion-cursor';
      cursor.setAttribute('aria-hidden', 'true');
      document.body.append(cursor);
      gsap.set(cursor, { xPercent: -50, yPercent: -50 });
      const moveX = gsap.quickTo(cursor, 'x', { duration: 0.22, ease: 'power3.out' });
      const moveY = gsap.quickTo(cursor, 'y', { duration: 0.22, ease: 'power3.out' });
      let cursorPlaced = false;
      window.addEventListener('pointermove', event => {
        if (!cursorPlaced) {
          gsap.set(cursor, { x: event.clientX, y: event.clientY });
          cursorPlaced = true;
        } else {
          moveX(event.clientX);
          moveY(event.clientY);
        }
        cursor.classList.add('is-visible');
      }, { passive: true });
      document.addEventListener('pointerleave', () => cursor.classList.remove('is-visible', 'is-active'));
      document.querySelectorAll('a, button, summary').forEach(target => {
        target.addEventListener('pointerenter', () => cursor.classList.add('is-active'));
        target.addEventListener('pointerleave', () => cursor.classList.remove('is-active'));
      });
    }
  } else if (!reduceMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } });
    }, { threshold: 0.06 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    document.documentElement.classList.add('motion-ready');
  }

  const contactDialog = document.getElementById('contact-dialog');
  const form = document.getElementById('contact-form');
  const fieldset = document.getElementById('contact-fields');
  const result = document.querySelector('.email-result');
  const status = document.getElementById('form-status');
  const submitButton = form.querySelector('[type="submit"]');
  const submitLabel = form.querySelector('[data-submit-label]');
  let requestState = 'idle';
  let returnFocus;
  const openDialog = dialog => {
    if (!document.activeElement?.closest('dialog')) returnFocus = document.activeElement;
    document.querySelectorAll('dialog[open]').forEach(other => other.close());
    dialog.showModal();
    document.body.classList.add('modal-open');
  };
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (!document.querySelector('dialog[open]')) {
        document.body.classList.remove('modal-open');
        if (returnFocus?.isConnected && !returnFocus.closest('dialog')) returnFocus.focus({preventScroll:true});
      }
    });
  });
  document.querySelectorAll('[data-contact]').forEach(link => link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (config.bookingUrl && !link.hasAttribute('data-service')) { link.href = config.bookingUrl; return; }
    e.preventDefault();
    if (requestState === 'idle' && link.hasAttribute('data-service')) form.elements.service.value = link.dataset.service;
    openDialog(contactDialog);
  }));
  document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => openDialog(document.getElementById(`project-${button.dataset.project}`))));

  const showError = () => {
    status.querySelector('span').textContent = config.error;
    status.hidden = false;
    if (contactDialog.open) status.focus();
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (requestState !== 'idle' || !form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form));
    if (!values.name.trim() || !values.message.trim()) {
      const field = !values.name.trim() ? form.elements.name : form.elements.message;
      field.setCustomValidity(config.required);
      field.reportValidity();
      field.addEventListener('input', () => field.setCustomValidity(''), {once:true});
      return;
    }
    if (values._honey) { showError(); return; }
    const payload = {
      name: values.name.trim(), email: values.email.trim(),
      business: values.business.trim(), service: config.services[values.service] || config.fields.select,
      message: values.message.trim(), preferred_call_time: values.time.trim(), language: config.lang,
      _subject: values._subject, _template: 'table', _captcha: 'false', _honey: '',
      _replyto: values.email.trim(), _url: window.location.origin + window.location.pathname
    };
    requestState = 'sending';
    fieldset.disabled = true;
    submitButton.setAttribute('aria-busy', 'true');
    submitLabel.textContent = config.sending;
    status.hidden = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(config.endpoint, {
        method: 'POST', credentials: 'omit', signal: controller.signal,
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('Submission was not accepted');
      const answer = await response.json();
      if (answer?.success !== true && answer?.success !== 'true') throw new Error('Submission was not accepted');
      requestState = 'success';
      form.reset();
      form.hidden = true;
      result.hidden = false;
      if (contactDialog.open) document.getElementById('form-success-title').focus();
    } catch {
      requestState = 'idle';
      showError();
    } finally {
      clearTimeout(timeout);
      fieldset.disabled = false;
      submitButton.removeAttribute('aria-busy');
      submitLabel.textContent = config.submit;
    }
  });
  document.getElementById('new-enquiry').addEventListener('click', () => {
    requestState = 'idle';
    result.hidden = true;
    form.hidden = false;
    status.hidden = true;
    form.elements.name.focus();
  });
})();
