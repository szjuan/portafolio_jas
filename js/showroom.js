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

function arrow(direction, label, target) {
  const button = element('button', 'icon-button');
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.setAttribute('aria-controls', target.id);
  button.append(icon(direction));
  return button;
}

function pagination(items) {
  const dots = element('div', 'dots');
  const status = element('span', 'visually-hidden');
  status.setAttribute('role', 'status');
  const buttons = items.map(({ id, label }) => {
    const dot = element('button', 'dot');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Ir a ${label}`);
    dot.setAttribute('aria-controls', id);
    return dot;
  });
  dots.append(...buttons, status);
  return {
    node: dots,
    connect(select) {
      buttons.forEach((button, index) => button.addEventListener('click', () => select(index)));
    },
    update(active) {
      buttons.forEach((button, index) => {
        if (index === active) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
      });
      status.textContent = `${items[active].label}, ${active + 1} de ${items.length}`;
    },
  };
}

export function mountShowrooms(container, heading, views, label, previousLabel, nextLabel) {
  if (!views.length) return;
  const controls = element('div', 'collection-controls');
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', label);
  const previous = arrow('previous', previousLabel, container);
  const next = arrow('next', nextLabel, container);
  const pager = pagination(views.map(({ node, title }) => ({ id: node.id, label: title })));
  let active = 0;

  function select(index) {
    if (!views[index]) return;
    views.forEach(({ node }, position) => {
      if (position !== index && !node.hidden) node.querySelectorAll('video').forEach((video) => video.pause());
      node.hidden = position !== index;
    });
    active = index;
    pager.update(index);
    previous.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === views.length - 1));
  }

  controls.append(previous, pager.node, next);
  controls.hidden = views.length < 2;
  heading.append(controls);
  select(0);
  container.append(...views.map(({ node }) => node));
  for (const view of views) view.connect();
  pager.connect(select);
  previous.addEventListener('click', () => select(active - 1));
  next.addEventListener('click', () => select(active + 1));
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
    if (!track.clientWidth) return;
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
  article.id = project.id;
  article.setAttribute('aria-label', project.title);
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
    if (position === 0) {
      info.append(
        element('h3', 'project-title', project.title),
        element('p', 'project-category', project.category),
      );
    }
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
  const pager = pagination(slides.map(({ label }, index) => ({ label, id: panels[index].id })));
  controls.append(previous, pager.node, next);
  controls.hidden = slides.length < 2;
  article.append(track, controls);

  return {
    node: article,
    title: project.title,
    connect() {
      const go = connectTrack(track, previous, next, (active) => {
        pager.update(active);
        panels.forEach((panel, panelIndex) => {
          if (panelIndex !== active && panel.contains(document.activeElement)) track.focus({ preventScroll: true });
          panel.inert = panelIndex !== active;
          if (panelIndex !== active) panel.querySelector('video')?.pause();
        });
      });
      pager.connect(go);
    },
  };
}

export function skillShowroom(group, lightbox) {
  const section = element('section', 'skill-group');
  section.id = `grupo-${group.id}`;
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
  return { node: section, title: group.title, connect: () => connectTrack(track, previous, next) };
}
