const revealElements = document.querySelectorAll(".reveal");

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
      }
    });
  },
  { threshold: 0.2 }
);

revealElements.forEach((element) => observer.observe(element));

const yearElement = document.getElementById("year");
if (yearElement) {
  yearElement.textContent = new Date().getFullYear().toString();
}

/* ─── Lightbox per project ─── */
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");

let currentProjectLinks = [];
let currentIndex = 0;

const openLightbox = (projectLinks, index) => {
  if (!lightbox || !lightboxImage || !projectLinks.length) return;
  currentProjectLinks = projectLinks;
  currentIndex = index;
  const currentItem = currentProjectLinks[currentIndex];
  lightboxImage.src = currentItem.getAttribute("href") || "";
  lightboxCaption.textContent = currentItem.dataset.title || "";
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
};

const closeLightbox = () => {
  if (!lightbox) return;
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  currentProjectLinks = [];
  currentIndex = 0;
};

const showNext = () => {
  if (!currentProjectLinks.length) return;
  currentIndex = (currentIndex + 1) % currentProjectLinks.length;
  openLightbox(currentProjectLinks, currentIndex);
};

const showPrev = () => {
  if (!currentProjectLinks.length) return;
  currentIndex = (currentIndex - 1 + currentProjectLinks.length) % currentProjectLinks.length;
  openLightbox(currentProjectLinks, currentIndex);
};

// Group links by their parent project article
const projectArticles = Array.from(document.querySelectorAll(".project--gallery"));
projectArticles.forEach((article) => {
  const links = Array.from(article.querySelectorAll("[data-lightbox]"));
  links.forEach((link, index) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      openLightbox(links, index);
    });
  });
});

if (lightboxClose) {
  lightboxClose.addEventListener("click", closeLightbox);
}
if (lightboxNext) {
  lightboxNext.addEventListener("click", showNext);
}
if (lightboxPrev) {
  lightboxPrev.addEventListener("click", showPrev);
}
if (lightbox) {
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });
}

document.addEventListener("keydown", (event) => {
  if (!lightbox || !lightbox.classList.contains("is-open")) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowRight") showNext();
  if (event.key === "ArrowLeft") showPrev();
});

/* ─── Pobieranie CV ─── */
const downloadCvBtn = document.getElementById("downloadCvBtn");
if (downloadCvBtn) {
  const cvUrl = "dodatki/Jakub Kamysz CV na grafika.pdf";
  downloadCvBtn.addEventListener("click", () => {
    // względna ścieżka działa przy statycznym hostowaniu strony
    const a = document.createElement("a");
    a.href = cvUrl;
    a.download = "Jakub Kamysz CV na grafika.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
  });
}

/* ─── Form validation ─── */
const contactForm = document.querySelector(".contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    // „Poczta” od razu: otwórz mailto z wygenerowaną treścią wiadomości
    // (działa po stronie klienta – użytkownik musi mieć skonfigurowaną pocztę w systemie)
    const useMailTo = contactForm.querySelector('input[name="_useMailTo"][value="1"]');
    const isMailToEnabled = !!useMailTo;
    const toEmail = contactForm.getAttribute("action")?.replace(/^mailto:/, "") || "";

    if (isMailToEnabled) {
      event.preventDefault();

      const formData = new FormData(contactForm);
      const name = formData.get("name")?.toString().trim() || "";
      const email = formData.get("email")?.toString().trim() || "";
      const topic = formData.get("topic")?.toString().trim() || "";
      const message = formData.get("message")?.toString().trim() || "";

      const subject = `Wiadomość z formularza: ${topic}`.trim();
      const body = `Imię i nazwisko: ${name}\nE-mail: ${email}\nTemat: ${topic}\n\nWiadomość:\n${message}`;

      const mailto = `mailto:${encodeURIComponent(toEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
      return;
    }

    // Walidacja i fallback (gdyby _useMailTo było wyłączone)
    const submitBtn = contactForm.querySelector("button[type='submit']");

    if (!contactForm.checkValidity()) {
      event.preventDefault();
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Wysyłanie...";
      // Re-enable after a short delay in case mailto: doesn't open
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = "Wyślij wiadomość";
      }, 3000);
    }
  });
}

