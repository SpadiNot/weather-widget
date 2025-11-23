

// carousel.js
// Handles all carousel behaviour: slide navigation, touch swipe, and pagination dots.

/**
 * Initialize the carousel behaviour.
 * @param {HTMLElement} trackEl - The element that contains all slides (flex row).
 * @param {HTMLElement} paginationEl - The element where dots will be rendered.
 * @param {number} slideCount - Total number of slides.
 */
export function initCarousel(trackEl, paginationEl, slideCount) {
  if (!trackEl || !paginationEl || !slideCount) return;

  let currentIndex = 0;
  let startX = 0;
  const SWIPE_THRESHOLD = 50; // minimum px for a swipe to count

  // ---------------------------
  // Pagination dots
  // ---------------------------
  const dots = [];

  for (let i = 0; i < slideCount; i++) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "dot" + (i === 0 ? " active" : "");
    dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
    dot.addEventListener("click", () => goToSlide(i));
    paginationEl.appendChild(dot);
    dots.push(dot);
  }

  function updateDots() {
    dots.forEach((dot, i) => {
      dot.classList.toggle("active", i === currentIndex);
      dot.setAttribute("aria-current", i === currentIndex ? "true" : "false");
    });
  }

  // ---------------------------
  // Core navigation
  // ---------------------------
  function goToSlide(index) {
    // clamp index
    if (index < 0) index = 0;
    if (index > slideCount - 1) index = slideCount - 1;

    currentIndex = index;
    // translate track
    const offset = -currentIndex * 100;
    trackEl.style.transform = `translateX(${offset}%)`;
    updateDots();
  }

  function goToNext() {
    if (currentIndex < slideCount - 1) {
      goToSlide(currentIndex + 1);
    }
  }

  function goToPrev() {
    if (currentIndex > 0) {
      goToSlide(currentIndex - 1);
    }
  }

  // ---------------------------
  // Touch/swipe support (mobile)
  // ---------------------------
  trackEl.addEventListener(
    "touchstart",
    (event) => {
      if (!event.touches || event.touches.length === 0) return;
      startX = event.touches[0].clientX;
    },
    { passive: true }
  );

  trackEl.addEventListener(
    "touchend",
    (event) => {
      if (!event.changedTouches || event.changedTouches.length === 0) return;
      const endX = event.changedTouches[0].clientX;
      const diff = endX - startX;

      if (diff > SWIPE_THRESHOLD) {
        // swipe right -> previous slide
        goToPrev();
      } else if (diff < -SWIPE_THRESHOLD) {
        // swipe left -> next slide
        goToNext();
      }
    },
    { passive: true }
  );

  // ---------------------------
  // Keyboard support (left/right arrows)
  // ---------------------------
  window.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      goToNext();
    } else if (event.key === "ArrowLeft") {
      goToPrev();
    }
  });

  // Ensure initial state is correct
  goToSlide(0);
}