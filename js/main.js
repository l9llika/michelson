document.addEventListener('DOMContentLoaded', () => {

  /* ===== Тень шапки при скролле ===== */
  const header = document.getElementById('header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ===== Бургер-меню ===== */
  const burger = document.getElementById('burger');
  burger.addEventListener('click', () => {
    const opened = document.body.classList.toggle('nav-open');
    burger.setAttribute('aria-expanded', opened);
    burger.setAttribute('aria-label', opened ? 'Закрыть меню' : 'Открыть меню');
  });
  document.querySelectorAll('#nav a').forEach((link) => {
    link.addEventListener('click', () => {
      document.body.classList.remove('nav-open');
      burger.setAttribute('aria-expanded', 'false');
    });
  });

  /* ===== Таймер обратного отсчёта ===== */
  const DURATION = (21 * 24 * 3600 + 15 * 3600 + 38 * 60 + 40) * 1000;
  const STORAGE_KEY = 'consult_deadline';
  let deadline = Number(localStorage.getItem(STORAGE_KEY));
  if (!deadline || deadline < Date.now()) {
    deadline = Date.now() + DURATION;
    localStorage.setItem(STORAGE_KEY, String(deadline));
  }

  const els = {
    days: document.getElementById('t-days'),
    hours: document.getElementById('t-hours'),
    mins: document.getElementById('t-mins'),
    secs: document.getElementById('t-secs'),
  };
  const pad = (n) => String(n).padStart(2, '0');

  const tick = () => {
    let diff = deadline - Date.now();
    if (diff <= 0) {
      deadline = Date.now() + DURATION;
      localStorage.setItem(STORAGE_KEY, String(deadline));
      diff = DURATION;
    }
    const total = Math.floor(diff / 1000);
    els.days.textContent = pad(Math.floor(total / 86400));
    els.hours.textContent = pad(Math.floor((total % 86400) / 3600));
    els.mins.textContent = pad(Math.floor((total % 3600) / 60));
    els.secs.textContent = pad(total % 60);
  };
  tick();
  setInterval(tick, 1000);

  /* ===== Слайдер «Мои клиенты» ===== */
  const slider = document.getElementById('clients-slider');
  if (slider) {
    const viewport = slider.querySelector('.slider-viewport');
    const track = slider.querySelector('.slider-track');
    const slides = Array.from(track.children);
    const dotsBox = document.getElementById('slider-dots');
    const GAP = 24;
    let visible = 4;
    let index = 0;
    let slideWidth = 0;

    const maxIndex = () => Math.max(0, slides.length - visible);

    const buildDots = () => {
      dotsBox.innerHTML = '';
      for (let i = 0; i <= maxIndex(); i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', 'Слайд ' + (i + 1));
        dot.addEventListener('click', () => go(i));
        dotsBox.appendChild(dot);
      }
    };

    const updateDots = () => {
      Array.from(dotsBox.children).forEach((dot, i) =>
        dot.classList.toggle('active', i === index));
    };

    const go = (i) => {
      const max = maxIndex();
      index = i > max ? 0 : i < 0 ? max : i;
      track.style.transform = 'translateX(' + (-index * (slideWidth + GAP)) + 'px)';
      updateDots();
    };

    const layout = () => {
      const w = viewport.clientWidth;
      visible = w < 560 ? 1 : w < 900 ? 2 : 4;
      slideWidth = (w - GAP * (visible - 1)) / visible;
      slides.forEach((slide) => { slide.style.flexBasis = slideWidth + 'px'; });
      buildDots();
      go(Math.min(index, maxIndex()));
    };

    slider.querySelector('.slider-prev').addEventListener('click', () => go(index - 1));
    slider.querySelector('.slider-next').addEventListener('click', () => go(index + 1));

    window.addEventListener('resize', layout);
    layout();
  }

  /* ===== Маска телефона ===== */
  const maskPhone = (value) => {
    let d = value.replace(/\D/g, '');
    if (!d) return '';
    if (d[0] === '8') d = '7' + d.slice(1);
    if (d[0] !== '7') d = '7' + d;
    d = d.slice(0, 11);
    let out = '+7';
    if (d.length > 1) out += ' (' + d.substring(1, 4);
    if (d.length >= 5) out += ') ' + d.substring(4, 7);
    if (d.length >= 8) out += '-' + d.substring(7, 9);
    if (d.length >= 10) out += '-' + d.substring(9, 11);
    return out;
  };

  document.querySelectorAll('input[type="tel"]').forEach((input) => {
    input.addEventListener('input', () => { input.value = maskPhone(input.value); });
  });

  /* ===== Формы (имитация отправки) ===== */
  document.querySelectorAll('.js-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const success = document.createElement('p');
      success.className = 'form-success';
      success.textContent = 'Заявка отправлена! Я свяжусь с вами в ближайшее время.';
      form.replaceWith(success);
    });
  });

});
