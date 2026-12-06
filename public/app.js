'use strict';

const skillsRoot = document.querySelector('#skills-grid');
const projectsRoot = document.querySelector('#projects-grid');
const contactForm = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('#nav-links');
const toTop = document.querySelector('.to-top');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

async function fetchJson(url, options = {}) {
  const response = await fetch(url, { headers: { Accept: 'application/json', ...(options.headers || {}) }, ...options });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || `Request failed (${response.status})`);
  return payload;
}

function renderSkills(skills) {
  if (!Array.isArray(skills) || skills.length === 0) {
    skillsRoot.innerHTML = '<p class="empty-copy">Skills are not available right now.</p>';
    return;
  }
  const groups = skills.reduce((result, skill) => {
    const category = skill.category || 'Other';
    (result[category] ||= []).push(skill.name);
    return result;
  }, {});
  skillsRoot.innerHTML = Object.entries(groups).map(([category, items]) => `
    <article class="skill-group reveal"><h3>${escapeHtml(category)}</h3><div class="skill-list">${items.map((item) => `<span class="skill-chip">${escapeHtml(item)}</span>`).join('')}</div></article>
  `).join('');
  observeReveals(skillsRoot);
}

function safeExternalLink(url, label, className = '') {
  if (!url) return `<span class="link-muted">${label} link not provided</span>`;
  try {
    const parsed = new URL(url, window.location.origin);
    if (!['http:', 'https:'].includes(parsed.protocol)) return `<span class="link-muted">${label} link not provided</span>`;
    return `<a class="${className}" href="${escapeHtml(parsed.href)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
  } catch {
    return `<span class="link-muted">${label} link not provided</span>`;
  }
}

function renderProjects(projects) {
  if (!Array.isArray(projects) || projects.length === 0) {
    projectsRoot.innerHTML = '<p class="empty-copy">Projects could not be loaded. Please try again later.</p>';
    return;
  }
  projectsRoot.innerHTML = projects.map((project, index) => {
    const initials = (project.title || 'Project').split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
    const technologies = Array.isArray(project.technologies) ? project.technologies : [];
    return `<article class="project-card reveal">
      <div class="project-art" aria-hidden="true"><span class="project-number">0${index + 1} / PROJECT</span><div class="project-glyph">${escapeHtml(initials)}<span>.</span></div></div>
      <div class="project-content"><p class="project-kicker">${escapeHtml(project.category || 'Selected work')}</p><h3>${escapeHtml(project.title)}</h3><p>${escapeHtml(project.description)}</p>
      <div class="project-tech">${technologies.map((technology) => `<span>${escapeHtml(technology)}</span>`).join('')}</div>
      <div class="project-links">${safeExternalLink(project.liveUrl, 'View project')}${safeExternalLink(project.githubUrl, 'GitHub')}</div></div>
    </article>`;
  }).join('');
  observeReveals(projectsRoot);
}

function observeReveals(root = document) {
  const elements = root.querySelectorAll('.reveal:not(.is-visible)');
  if (!('IntersectionObserver' in window) || reducedMotion) {
    elements.forEach((element) => element.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
  elements.forEach((element) => observer.observe(element));
}

async function loadContent() {
  const [skillsResult, projectsResult] = await Promise.allSettled([
    fetchJson('/api/skills'), fetchJson('/api/projects')
  ]);
  if (skillsResult.status === 'fulfilled') renderSkills(skillsResult.value);
  else skillsRoot.innerHTML = '<p class="empty-copy">Skills could not be loaded. Please try again later.</p>';
  if (projectsResult.status === 'fulfilled') renderProjects(projectsResult.value);
  else projectsRoot.innerHTML = '<p class="empty-copy">Projects could not be loaded. Please try again later.</p>';
}

menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  navLinks.classList.toggle('is-open', open);
  document.body.classList.toggle('menu-open', open);
});
navLinks.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open menu');
  navLinks.classList.remove('is-open');
  document.body.classList.remove('menu-open');
}));

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (event) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  });
});

window.addEventListener('scroll', () => toTop.classList.toggle('visible', window.scrollY > 500), { passive: true });
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));

document.querySelectorAll('.nav-links a[href^="#"]').forEach((link) => {
  const section = document.querySelector(link.getAttribute('href'));
  if (!section || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      document.querySelectorAll('.nav-links a.active').forEach((active) => active.classList.remove('active'));
      link.classList.add('active');
    }
  }, { rootMargin: '-35% 0px -55% 0px' });
  observer.observe(section);
});

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  formStatus.textContent = '';
  formStatus.classList.remove('error');
  if (!contactForm.reportValidity()) return;
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const originalText = submitButton.innerHTML;
  submitButton.disabled = true;
  submitButton.textContent = 'Sending…';
  try {
    const data = Object.fromEntries(new FormData(contactForm).entries());
    const result = await fetchJson('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    formStatus.textContent = result.message || 'Your message has been received.';
    contactForm.reset();
  } catch (error) {
    formStatus.textContent = error.message || 'Unable to send your message. Please try again.';
    formStatus.classList.add('error');
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = originalText;
  }
});

document.querySelector('#current-year').textContent = new Date().getFullYear();
observeReveals();
loadContent();
window.addEventListener('load', () => window.setTimeout(() => document.querySelector('.page-loader')?.classList.add('is-done'), 180));
window.setTimeout(() => document.querySelector('.page-loader')?.classList.add('is-done'), 2500);
