const revealItems = document.querySelectorAll('.reveal');

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

revealItems.forEach((item) => observer.observe(item));

const DOWNLOAD_LINKS = Object.freeze({
  uptodown: 'https://example.com/uptodown',
  apkpure: 'https://example.com/apkpure',
});

const DIRECT_DOWNLOAD_PATH = '/downloads/Elevate-Workout-Tracker-v1.0.0.apk';
const DIRECT_DOWNLOAD_FILENAME = 'Elevate-Workout-Tracker-v1.0.0.apk';

async function resolveDirectDownloadLink(link) {
  const key = link.getAttribute('data-download-key');
  if (key !== 'direct') {
    if (key && DOWNLOAD_LINKS[key]) {
      link.setAttribute('href', DOWNLOAD_LINKS[key]);
    }
    return;
  }

  link.setAttribute('href', DIRECT_DOWNLOAD_PATH);
  link.setAttribute('download', DIRECT_DOWNLOAD_FILENAME);
  link.setAttribute('data-status', 'ready');
}

const downloadLinks = document.querySelectorAll('[data-download-key]');
downloadLinks.forEach((link) => {
  void resolveDirectDownloadLink(link);
});

document.querySelectorAll('[data-scroll-target]').forEach((button) => {
  button.addEventListener('click', (event) => {
    const targetId = button.getAttribute('data-scroll-target');
    const target = document.getElementById(targetId);

    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

const galleryButtons = document.querySelectorAll('[data-gallery-image]');
const modal = document.getElementById('image-modal');
const modalImage = document.getElementById('modal-image');
const modalTitle = document.getElementById('modal-title');

const openModal = (imageSrc, title) => {
  if (!modal || !modalImage || !modalTitle) {
    return;
  }

  modalImage.src = imageSrc;
  modalImage.alt = title;
  modalTitle.textContent = title;
  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
};

const closeModal = () => {
  if (!modal) {
    return;
  }

  modal.classList.remove('active');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
};

galleryButtons.forEach((button) => {
  button.addEventListener('click', () => {
    openModal(button.getAttribute('data-gallery-image'), button.getAttribute('data-gallery-title'));
  });
});

document.querySelectorAll('[data-close-modal]').forEach((element) => {
  element.addEventListener('click', closeModal);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && modal?.classList.contains('active')) {
    closeModal();
  }
});

const yearNode = document.querySelector('[data-year]');
if (yearNode) {
  yearNode.textContent = new Date().getFullYear();
}
