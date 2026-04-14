const sections = [...document.querySelectorAll(".slide")];
const navLinks = [...document.querySelectorAll(".nav-link")];
const progressBar = document.getElementById("progressBar");
const slideIndicator = document.getElementById("slideIndicator");
const prevButton = document.getElementById("prevButton");
const nextButton = document.getElementById("nextButton");
const navToggle = document.getElementById("navToggle");
const sidebar = document.getElementById("sidebar");
const currentSlideTitle = document.getElementById("currentSlideTitle");
const currentSlideMeta = document.getElementById("currentSlideMeta");

let activeIndex = 0;

const updateUI = (index) => {
  activeIndex = index;

  navLinks.forEach((link, linkIndex) => {
    link.classList.toggle("active", linkIndex === index);
  });

  sections.forEach((section, sectionIndex) => {
    section.classList.toggle("visible", sectionIndex === index);
  });

  const activeSection = sections[index];
  if (activeSection && currentSlideTitle) {
    currentSlideTitle.textContent = activeSection.dataset.title || "Firebase Presentation";
  }

  if (activeSection && currentSlideMeta) {
    currentSlideMeta.textContent = activeSection.dataset.meta || `Slide ${String(index + 1).padStart(2, "0")}`;
  }

  if (progressBar) {
    const progress = ((index + 1) / sections.length) * 100;
    progressBar.style.width = `${progress}%`;
  }

  if (slideIndicator) {
    slideIndicator.textContent = `${String(index + 1).padStart(2, "0")} / ${String(sections.length).padStart(2, "0")}`;
  }

  if (prevButton) {
    prevButton.disabled = index === 0;
  }

  if (nextButton) {
    nextButton.disabled = index === sections.length - 1;
  }
};

const goToSection = (index) => {
  const boundedIndex = Math.max(0, Math.min(index, sections.length - 1));
  sections[boundedIndex]?.scrollIntoView({ behavior: "smooth", block: "start" });
  updateUI(boundedIndex);
};

navLinks.forEach((link, index) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    goToSection(index);
    sidebar?.classList.remove("menu-open");
    navToggle?.setAttribute("aria-expanded", "false");
  });
});

prevButton?.addEventListener("click", () => goToSection(activeIndex - 1));
nextButton?.addEventListener("click", () => goToSection(activeIndex + 1));

navToggle?.addEventListener("click", () => {
  const isOpen = sidebar?.classList.toggle("menu-open");
  navToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
});

document.addEventListener("keydown", (event) => {
  const isFormTarget = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
  if (isFormTarget) {
    return;
  }

  if (event.key === "ArrowDown" || event.key === "PageDown") {
    event.preventDefault();
    goToSection(activeIndex + 1);
  }

  if (event.key === "ArrowUp" || event.key === "PageUp") {
    event.preventDefault();
    goToSection(activeIndex - 1);
  }

  if (event.key === "Home") {
    event.preventDefault();
    goToSection(0);
  }

  if (event.key === "End") {
    event.preventDefault();
    goToSection(sections.length - 1);
  }
});

const sectionObserver = new IntersectionObserver(
  (entries) => {
    const visibleEntry = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visibleEntry) {
      return;
    }

    const index = sections.indexOf(visibleEntry.target);
    if (index !== -1) {
      updateUI(index);
    }
  },
  {
    threshold: [0.35, 0.55, 0.8],
    rootMargin: "-10% 0px -15% 0px",
  }
);

sections.forEach((section) => sectionObserver.observe(section));

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.18,
  }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

updateUI(0);
