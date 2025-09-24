import '../css/main.scss';

const setYear = () => {
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
};
setYear();

const nav = document.querySelector('.nav');
const links = Array.from(document.querySelectorAll('.nav__menu a'));
const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
const progress = document.querySelector('.nav__progress span');

const navHeight = () => parseFloat(getComputedStyle(nav).height);
const clamp = (n, min, max) => Math.max(min, Math.min(n, max));

function onScroll() {
  const scY = window.scrollY || window.pageYOffset;
  nav.classList.toggle('compact', scY > 8);
  if (progress) {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = clamp(docH > 0 ? (scY / docH) * 100 : 0, 0, 100) + '%';
  }
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
window.addEventListener('DOMContentLoaded', onScroll);

const observer = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = '#' + entry.target.id;
      links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === id));
    });
  },
  { rootMargin: `-${navHeight()}px 0px -70% 0px`, threshold: 0.01 }
);
sections.forEach(sec => observer.observe(sec));

window.addEventListener(
  'scroll',
  () => {
    const atBottom =
      Math.ceil(window.scrollY + window.innerHeight) >=
      document.documentElement.scrollHeight;
    if (!atBottom || !links.length) return;
    links.forEach(l => l.classList.remove('active'));
    links[links.length - 1].classList.add('active');
  },
  { passive: true }
);

links.forEach(l => {
  l.addEventListener('click', e => {
    const target = document.querySelector(l.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const y = target.getBoundingClientRect().top + window.scrollY - navHeight() + 1;
    window.scrollTo({ top: y, behavior: 'smooth' });
  });
});

function initCarousel(root) {
  const track = root.querySelector('[data-track]');
  const slides = Array.from(track.children);
  const prev = root.querySelector('[data-prev]');
  const next = root.querySelector('[data-next]');
  const dots = root.querySelector('[data-dots]');
  let index = 0;

  const renderDots = () => {
    if (!dots) return;
    dots.innerHTML = slides
      .map(
        (_, i) =>
          `<button class="dot${i === index ? ' is-active' : ''}" aria-label="Go to slide ${i + 1}"></button>`
      )
      .join('');
    dots.querySelectorAll('.dot').forEach((d, i) =>
      d.addEventListener('click', () => {
        index = i;
        update();
      })
    );
  };

  const update = () => {
    track.style.transform = `translateX(${-index * 100}%)`;
    renderDots();
  };

  prev.addEventListener('click', () => {
    index = (index - 1 + slides.length) % slides.length;
    update();
  });
  next.addEventListener('click', () => {
    index = (index + 1) % slides.length;
    update();
  });
  root.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') prev.click();
    if (e.key === 'ArrowRight') next.click();
  });

  update();
}
document.querySelectorAll('[data-carousel]').forEach(initCarousel);

function openModal(sel) {
  const m = document.querySelector(sel);
  if (!m) return;
  m.setAttribute('aria-hidden', 'false');
  m.querySelector('.modal__close')?.focus();
  if (m.id === 'contactModal') {
    const f = m.querySelector('#contactForm');
    const t = m.querySelector('#contactThanks');
    if (f && t) {
      f.reset();
      f.hidden = false;
      t.hidden = true;
    }
  }
}
function closeModal(m) {
  m.setAttribute('aria-hidden', 'true');
}

document.addEventListener('click', e => {
  const openBtn = e.target.closest('[data-open-modal]');
  if (openBtn) {
    e.preventDefault();
    openModal(openBtn.getAttribute('data-open-modal'));
  }
  if (e.target.matches('[data-close-modal]')) {
    const modal = e.target.closest('.modal');
    if (modal) closeModal(modal);
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal[aria-hidden="false"]').forEach(closeModal);
  }
});

const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    if (!contactForm.checkValidity()) {
      contactForm.reportValidity?.();
      return;
    }
    contactForm.hidden = true;
    const thanks = document.getElementById('contactThanks');
    if (thanks) thanks.hidden = false;
  });
}
