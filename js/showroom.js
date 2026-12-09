const paths = {
  previous: 'm14 5-7 7 7 7',
  next: 'm10 5 7 7-7 7',
  expand: 'M14 4h6v6m0-6-6 6M10 20H4v-6m0 6 6-6',
  close: 'm6 6 12 12M18 6 6 18',
};

export function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

export function icon(name) {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  const path = document.createElementNS(namespace, 'path');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  path.setAttribute('d', paths[name]);
  svg.append(path);
  return svg;
}

function arrow(direction, label, track) {
  const button = element('button', 'icon-button');
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.setAttribute('aria-controls', track.id);
  button.append(icon(direction));
  return button;
}

export function tagList(tags = [], list = element('ul', 'tags')) {
  list.replaceChildren(...tags.map((tag) => element('li', '', tag)));
  return list;
}

function makeTrack(id, name, className = '') {
  const track = element('div', `track ${className}`);
  track.id = id;
  track.tabIndex = 0;
  track.setAttribute('role', 'group');
  track.setAttribute('aria-label', name);
  return track;
}

function mediaNode(media, title, open, eager = false) {
  if (media.type === 'video') {
    const video = element('video');
    video.src = media.src;
    video.poster = media.poster || '';
    video.controls = true;
    video.playsInline = true;
    video.preload = 'none';
    video.setAttribute('aria-label', media.alt || title);
    if (media.captions) {
      const captions = element('track');
      captions.kind = 'captions';
      captions.src = media.captions;
      captions.srclang = 'es';
      captions.label = 'Español';
      video.append(captions);
    }
    return video;
  }

  const button = element('button', 'media-button');
  button.type = 'button';
  button.setAttribute('aria-label', `Ampliar imagen · ${title}`);
  const image = element('img');
  image.src = media.src;
  image.alt = media.alt;
  image.loading = eager ? 'eager' : 'lazy';
  image.decoding = 'async';
  const expand = element('span', 'expand');
  expand.append(icon('expand'));
  button.append(image, expand);
  if (media.provisional) button.append(element('span', 'media-note', 'Ilustración provisional'));
  button.addEventListener('click', open);
  return button;
}

const formatNumber = (number) => String(number).padStart(2, '0');

function connectTrack(track, previous, next, onChange = () => {}) {
  const items = [...track.children];
  const itemOffset = (index) => items[index].offsetLeft - items[0].offsetLeft;
  // Los últimos elementos de una galería compacta pueden quedar visibles juntos.
  const maxScroll = () => Math.max(0, track.scrollWidth - track.clientWidth);
  const positionFor = (index) => Math.min(itemOffset(index), maxScroll());
  const currentIndex = () => items.reduce((closest, item, index) => {
    return Math.abs(track.scrollLeft - positionFor(index)) < Math.abs(track.scrollLeft - positionFor(closest))
      ? index : closest;
  }, 0);
  let requested = null;
  let lastIndex = -1;

  function refresh() {
    const index = currentIndex();
    previous.setAttribute('aria-disabled', String(track.scrollLeft <= 2));
    next.setAttribute('aria-disabled', String(maxScroll() - track.scrollLeft <= 2));
    if (requested !== null && Math.abs(track.scrollLeft - positionFor(requested)) <= 2) requested = null;
    if (index !== lastIndex) {
      lastIndex = index;
      onChange(index);
    }
  }

  function go(index) {
    const target = Math.max(0, Math.min(index, items.length - 1));
    requested = target;
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    track.scrollTo({ left: positionFor(target), behavior });
    refresh();
  }

  function step(direction) {
    const from = requested ?? currentIndex();
    if (direction > 0 && positionFor(from) >= maxScroll() - 2) return;
    go(from + direction);
  }

  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  track.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target.closest('video')) return;
    const directions = { ArrowLeft: -1, ArrowRight: 1 };
    if (event.key in directions) {
      event.preventDefault();
      step(directions[event.key]);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      go(event.key === 'Home' ? 0 : items.length - 1);
    }
  });
  track.addEventListener('scroll', refresh, { passive: true });
  for (const event of ['pointerdown', 'wheel', 'scrollend']) {
    track.addEventListener(event, () => { requested = null; }, { passive: true });
  }
  new ResizeObserver(refresh).observe(track);
  refresh();
  return go;
}

export function projectShowroom(project, index, lightbox) {
  const slides = project.slides.filter((slide) => !slide.hidden);
  if (!slides.length) return null;

  const article = element('article', 'project');
  const header = element('header', 'project-head');
  const projectTitle = element('h3', 'project-title', project.title);
  projectTitle.id = project.id;
  article.setAttribute('aria-labelledby', project.id);
  header.append(
    element('span', 'project-number', `Proyecto ${formatNumber(index + 1)}`),
    projectTitle,
    element('span', 'project-category', project.category),
  );
  const track = makeTrack(`galeria-${project.id}`, `Galería de ${project.title}`);
  const gallery = slides.filter(({ media }) => media && media.type !== 'video')
    .map(({ label, media }) => ({ ...media, title: `${project.title} · ${label}` }));
  let imageIndex = 0;
  const panels = slides.map((slide, position) => {
    const panel = element('div', 'slide');
    panel.id = `${track.id}-${position + 1}`;
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-label', `${slide.label}, ${position + 1} de ${slides.length}`);

    const figure = element('figure', 'slide-visual');
    if (slide.media) {
      const selectedImage = slide.media.type === 'video' ? null : imageIndex++;
      figure.append(mediaNode(
        slide.media, `${project.title} · ${slide.label}`,
        () => lightbox.show(gallery, selectedImage), index === 0 && position === 0,
      ));
    }
    const info = element('div', 'slide-copy');
    if (position === 0) info.append(element('p', 'section-label', slide.label));
    info.append(element('h4', '', position === 0 ? project.title : slide.label));
    if (slide.description) info.append(element('p', 'slide-description', slide.description));

    const facts = { ...(position === 0 && project.status ? { Estado: project.status } : {}), ...slide.facts };
    const details = element('dl', 'facts');
    for (const [label, value] of Object.entries(facts)) {
      const pair = element('div');
      pair.append(element('dt', '', label), element('dd', '', value));
      details.append(pair);
    }
    if (details.childElementCount) info.append(details);
    if (slide.technologies?.length) info.append(tagList(slide.technologies));
    if (slide.links?.length) {
      const links = element('p', 'slide-links');
      for (const { label, href, download } of slide.links) {
        const link = element('a', '', label);
        link.href = href;
        if (download) link.download = '';
        links.append(link);
      }
      info.append(links);
    }
    panel.append(figure, info);
    return panel;
  });
  track.append(...panels);

  const controls = element('div', 'project-controls');
  const previous = arrow('previous', 'Ventana anterior', track);
  const next = arrow('next', 'Ventana siguiente', track);
  const position = element('div', 'position');
  const dots = element('div', 'dots');
  const status = element('span', 'counter');
  status.setAttribute('aria-live', 'polite');
  const buttons = slides.map((slide, slideIndex) => {
    const dot = element('button', 'dot');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Ir a ${slide.label}`);
    dot.setAttribute('aria-controls', panels[slideIndex].id);
    return dot;
  });
  dots.append(...buttons);
  position.append(dots, status);
  controls.append(previous, position, next);
  controls.hidden = slides.length < 2;
  article.append(header, track, controls);

  return {
    node: article,
    connect() {
      const go = connectTrack(track, previous, next, (active) => {
        status.textContent = `${slides[active].label} · ${formatNumber(active + 1)} / ${formatNumber(slides.length)}`;
        panels.forEach((panel, panelIndex) => {
          if (panelIndex !== active && panel.contains(document.activeElement)) track.focus({ preventScroll: true });
          panel.inert = panelIndex !== active;
          if (panelIndex !== active) panel.querySelector('video')?.pause();
          if (panelIndex === active) buttons[panelIndex].setAttribute('aria-current', 'true');
          else buttons[panelIndex].removeAttribute('aria-current');
        });
      });
      buttons.forEach((button, slideIndex) => button.addEventListener('click', () => go(slideIndex)));
    },
  };
}

export function skillShowroom(group, lightbox) {
  const section = element('section', 'skill-group');
  const heading = element('div', 'skill-heading');
  const title = element('h3', '', group.title);
  title.id = `habilidad-${group.id}`;
  section.setAttribute('aria-labelledby', title.id);
  const track = makeTrack(`tarjetas-${group.id}`, group.title, 'skill-track');
  const previous = arrow('previous', `Habilidades anteriores de ${group.title}`, track);
  const next = arrow('next', `Más habilidades de ${group.title}`, track);
  const controls = element('div', 'skill-controls');
  controls.append(previous, next);
  heading.append(title, controls);

  const gallery = group.cards.filter(([, , media]) => media && media.type !== 'video')
    .map(([title, , media]) => ({ ...media, title }));
  let imageIndex = 0;
  for (const [name, tool, media, description] of group.cards) {
    const card = element('article', 'skill-card');
    if (media) {
      const selectedImage = media.type === 'video' ? null : imageIndex++;
      card.append(mediaNode(media, name, () => lightbox.show(gallery, selectedImage)));
    }
    const copy = element('div', 'skill-copy');
    copy.append(element('h4', '', name), element('p', '', tool));
    if (description) copy.append(element('p', '', description));
    card.append(copy);
    track.append(card);
  }
  section.append(heading, track);
  return { node: section, connect: () => connectTrack(track, previous, next) };
}
