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
function updateSection() {
  const threshold = header.getBoundingClientRect().height + 65;
  const atBottom = window.scrollY > 0
    && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
  const current = atBottom ? links.length - 1 : sections.reduce((active, section, index) => {
    return section.getBoundingClientRect().top <= threshold ? index : active;
  }, 0);
  if (activeLink === links[current]) return;
  activeLink?.removeAttribute('aria-current');
  activeLink = links[current];
  activeLink.setAttribute('aria-current', 'location');
}

window.addEventListener('scroll', updateSection, { passive: true });
window.addEventListener('resize', updateSection);
window.addEventListener('load', updateSection);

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
