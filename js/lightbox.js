import { icon } from './showroom.js';

export function createLightbox() {
  const dialog = document.querySelector('#visor');
  const title = document.querySelector('#visor-titulo');
  const image = document.querySelector('#visor-imagen');
  const controls = document.querySelector('#visor-controles');
  const counter = document.querySelector('#visor-contador');
  const close = dialog.querySelector('[data-action="cerrar"]');
  const previous = dialog.querySelector('[data-action="anterior"]');
  const next = dialog.querySelector('[data-action="siguiente"]');
  let gallery = [];
  let active = 0;
  let origin;

  close.append(icon('close'));
  previous.append(icon('previous'));
  next.append(icon('next'));

  function render(index) {
    active = (index + gallery.length) % gallery.length;
    const photo = gallery[active];
    title.textContent = photo.title;
    image.src = photo.src;
    image.alt = photo.alt;
    image.toggleAttribute('data-provisional', Boolean(photo.provisional));
    controls.hidden = gallery.length < 2;
    counter.textContent = `${active + 1} de ${gallery.length}`;
  }

  close.addEventListener('click', () => dialog.close());
  previous.addEventListener('click', () => render(active - 1));
  next.addEventListener('click', () => render(active + 1));
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => origin?.focus({ preventScroll: true }));
  dialog.addEventListener('keydown', (event) => {
    if (gallery.length < 2) return;
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!direction) return;
    event.preventDefault();
    render(active + direction);
  });

  return {
    show(images, index) {
      if (!images.length || dialog.open) return;
      origin = document.activeElement;
      gallery = images;
      render(index);
      dialog.showModal();
    },
  };
}
