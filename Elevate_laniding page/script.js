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

/* === Download Analytics Integration ===
   Tracks APK download clicks and fires an `apk_download` event.
   - Keeps UI/UX unchanged (no navigation blocking).
   - Sends event to Google Analytics 4 when `GA_MEASUREMENT_ID` is set.
   - Cloudflare Web Analytics remains loaded for visitor stats.
   To enable GA4 reporting: set `GA_MEASUREMENT_ID` below to your Measurement ID (e.g. 'G-XXXXXXXXXX').
*/

const GA_MEASUREMENT_ID = 'G-6GPCXMSTSJ';

function isMobileDevice() {
  return /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent || '');
}

function initGtagIfNeeded() {
  if (!GA_MEASUREMENT_ID) return;
  if (window.gtag) return;

  window.dataLayer = window.dataLayer || [];
  function gtag(){window.dataLayer.push(arguments);} // eslint-disable-line no-inner-declarations
  window.gtag = gtag;

  const gtagScript = document.createElement('script');
  gtagScript.async = true;
  gtagScript.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(gtagScript);

  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });
}

function sendGa4ApkEvent(payload) {
  if (!GA_MEASUREMENT_ID) return;
  try {
    initGtagIfNeeded();
    // Fire GA4 event. This is non-blocking and will not delay navigation/download.
    window.gtag && window.gtag('event', 'apk_download', payload);
  } catch (err) {
    console.warn('GA4 event send failed', err);
  }
}

// Attach a delegated click handler to track APK download clicks.
document.addEventListener('click', (e) => {
  const anchor = e.target.closest && e.target.closest('a');
  if (!anchor) return;

  const href = anchor.getAttribute('href') || '';
  const isApk = href.toLowerCase().endsWith('.apk') || anchor.hasAttribute('download');
  if (!isApk) return;

  const eventPayload = {
    // Custom GA4 parameters (modifiable):
    download_label: anchor.getAttribute('data-download-key') || href,
    timestamp: new Date().toISOString(),
    page_location: window.location.pathname + window.location.search,
    device_type: isMobileDevice() ? 'mobile' : 'desktop',
    referrer: document.referrer || '',
  };

  // === Analytics event fired here ===
  // Sends the `apk_download` event to GA4 (if enabled). Cloudflare still records page/visitor stats.
  sendGa4ApkEvent(eventPayload);

  // Do not prevent default — allow download/navigation to continue immediately.
});
