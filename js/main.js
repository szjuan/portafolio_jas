import { profile, projects, skillGroups } from './config.js';
import { createLightbox } from './lightbox.js';
import { element, mountShowrooms, projectShowroom, skillShowroom, tagList } from './showroom.js';

const nav = document.querySelector('#navegacion');
const menu = document.querySelector('.menu-toggle');
const mobile = matchMedia('(max-width: 680px)');
const links = [...nav.querySelectorAll('a')];
const sections = links.map(({ hash }) => document.querySelector(hash));
const header = document.querySelector('.site-header');

function toggleMenu(open = false) {
  menu.hidden = !mobile.matches;
  nav.hidden = mobile.matches && !open;
  menu.setAttribute('aria-expanded', String(mobile.matches && open));
}

toggleMenu();
mobile.addEventListener('change', () => toggleMenu());
menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') === 'false'));
header.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu();
    menu.focus();
  }
});

for (const [index, link] of links.entries()) {
  link.addEventListener('click', () => {
    if (!mobile.matches) return;
    toggleMenu();
    sections[index].tabIndex = -1;
    sections[index].focus({ preventScroll: true });
  });
}

let activeLink = nav.querySelector('[aria-current]');
function screenIndex(headerBottom) {
  return sections.reduce((active, section, index) => {
    return section.getBoundingClientRect().top <= headerBottom + 2 ? index : active;
  }, 0);
}

function updateSection() {
  const current = screenIndex(header.getBoundingClientRect().bottom);
  if (activeLink === links[current]) return;
  activeLink?.removeAttribute('aria-current');
  activeLink = links[current];
  activeLink.setAttribute('aria-current', 'location');
}

window.addEventListener('scroll', updateSection, { passive: true });
window.addEventListener('resize', updateSection);
window.addEventListener('load', updateSection);

let wheelDistance = 0;
let lastWheel = -Infinity;
let wheelHandled = false;
let transitionUntil = -Infinity;

window.addEventListener('wheel', (event) => {
  if (!event.cancelable || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey
    || Math.abs(event.deltaX) >= Math.abs(event.deltaY) || document.querySelector('#visor').open) return;

  const now = performance.now();
  if (now - lastWheel > 170) {
    wheelDistance = 0;
    wheelHandled = false;
  }
  lastWheel = now;
  if (wheelHandled || now < transitionUntil) {
    event.preventDefault();
    return;
  }

  const direction = Math.sign(event.deltaY);
  const headerBottom = header.getBoundingClientRect().bottom;
  const current = screenIndex(headerBottom);
  const bounds = sections[current].getBoundingClientRect();
  const next = sections[current + direction];

  // Deja que el navegador recorra una sección alta hasta su borde.
  if (!next || (direction > 0 ? bounds.bottom > window.innerHeight + 2 : bounds.top < headerBottom - 2)) {
    wheelDistance = 0;
    return;
  }

  event.preventDefault();
  const unit = [1, 16, window.innerHeight][event.deltaMode];
  if (Math.sign(wheelDistance) !== direction) wheelDistance = 0;
  wheelDistance += event.deltaY * unit;
  if (Math.abs(wheelDistance) < 42) return;

  wheelHandled = true;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  transitionUntil = now + (reducedMotion ? 0 : 500);
  const enterFromBelow = direction < 0 && next.offsetHeight > window.innerHeight - headerBottom;
  next.scrollIntoView({ block: enterFromBelow ? 'end' : 'start' });
}, { passive: false });

document.querySelector('#identidad').textContent = profile.name || 'Portafolio personal · JAS';
document.querySelector('#enfoque').textContent = profile.focus;
document.querySelector('#descripcion').textContent = profile.description;
document.querySelector('#universidad').textContent = profile.university;
tagList(profile.interests, document.querySelector('#intereses'));
const portrait = document.querySelector('#retrato');
portrait.src = profile.portrait.src;
portrait.alt = profile.portrait.alt;
document.querySelector('#retrato-pie').textContent = profile.portrait.caption;

const year = String(new Date().getFullYear());
const yearElement = document.querySelector('#anio');
yearElement.dateTime = year;
yearElement.textContent = year;

const lightbox = createLightbox();
const projectViews = projects.map((project, index) => projectShowroom(project, index, lightbox)).filter(Boolean);
const skillViews = skillGroups.filter(({ cards }) => cards.length).map((group) => skillShowroom(group, lightbox));
mountShowrooms(
  document.querySelector('#lista-proyectos'),
  document.querySelector('#proyectos-encabezado'),
  projectViews, 'Proyectos', 'Proyecto anterior', 'Proyecto siguiente',
);
mountShowrooms(
  document.querySelector('#lista-habilidades'),
  document.querySelector('#habilidades-encabezado'),
  skillViews, 'Grupos de habilidades', 'Grupo anterior', 'Grupo siguiente',
);

async function renderContact({ email, linkedin, github, resume, description }) {
  document.querySelector('#contacto-descripcion').textContent = description;
  const actions = document.querySelector('#contacto-enlaces');
  const channels = [['Correo', email && `mailto:${email}`], ['LinkedIn', linkedin], ['GitHub', github]];
  for (const [label, href] of channels) {
    if (!href) continue;
    const link = element('a', 'secondary', label);
    link.href = href;
    actions.append(link);
  }

  if (resume) {
    try {
      const response = await fetch(resume, { method: 'HEAD' });
      if (response.ok && response.headers.get('content-type')?.includes('application/pdf')) {
        const link = element('a', 'primary', 'Descargar hoja de vida');
        link.href = resume;
        link.download = '';
        actions.append(link);
      }
    } catch {
      // El recurso puede no estar disponible al abrir la página sin servidor.
    }
  }
  if (!actions.childElementCount) actions.append(element('p', '', 'Datos de contacto pendientes de incorporar.'));
}

renderContact(profile.contact);
