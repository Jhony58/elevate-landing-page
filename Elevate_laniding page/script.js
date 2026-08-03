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

const waitlistToggle = document.getElementById('waitlist-toggle');
const waitlistCard = document.getElementById('waitlist-card');
const waitlistForm = document.getElementById('waitlist-form');
const waitlistEmail = document.getElementById('waitlist-email');
const waitlistMessage = document.getElementById('waitlist-message');

if (waitlistToggle && waitlistCard) {
  waitlistToggle.addEventListener('click', () => {
    waitlistCard.hidden = false;
    waitlistEmail?.focus();
  });
}

if (waitlistForm && waitlistMessage && waitlistEmail) {
  waitlistForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = waitlistEmail.value.trim();

    if (!email) {
      waitlistMessage.textContent = 'Please enter your email address.';
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      waitlistMessage.textContent = 'Please enter a valid email address.';
      return;
    }

    waitlistMessage.textContent = 'Joining the list...';

    try {
      const apiUrl = 'http://127.0.0.1:3000/api/waitlist';
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      let data = {};
      try {
        data = await response.json();
      } catch (error) {
        data = {};
      }

      if (response.ok) {
        waitlistMessage.textContent = data.message || "You're on the list! We'll notify you when Elevate launches.";
        waitlistForm.reset();
      } else {
        waitlistMessage.textContent = data.error || data.message || 'Sorry, we could not save your email. Please try again.';
      }
    } catch (error) {
      waitlistMessage.textContent = 'Sorry, we could not save your email. Please try again.';
    }
  });
}

const yearNode = document.querySelector('[data-year]');
if (yearNode) {
  yearNode.textContent = new Date().getFullYear();
}
