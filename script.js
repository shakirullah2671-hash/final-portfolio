/* ==========================================================================
   Shakir Ullah — Personal Portfolio Script
   Pure JavaScript (no external dependencies)
   ========================================================================== */

(function () {
  "use strict";

  // Flag document so scroll-reveal animations only hide elements when JS runs
  document.documentElement.classList.add("js-enabled");

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ------------------------------------------------------------------------
     1. Footer Copyright Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Background Theme Switcher (Dark Navy / Crisp Light)
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById("theme-toggle");
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (theme) => {
    const isLight = theme === "light";
    if (isLight) {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }

    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isLight));
      themeToggle.setAttribute(
        "aria-label",
        isLight ? "Switch to dark background" : "Switch to light background"
      );
      themeToggle.title = isLight
        ? "Switch to dark background"
        : "Switch to light background";
    }

    if (metaThemeColor) {
      metaThemeColor.setAttribute("content", isLight ? "#f4f7fc" : "#050a14");
    }
  };

  // Sync button state with theme applied in <head>
  applyTheme(
    document.documentElement.getAttribute("data-theme") === "light"
      ? "light"
      : "dark"
  );

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme =
        document.documentElement.getAttribute("data-theme") === "light"
          ? "dark"
          : "light";
      applyTheme(nextTheme);
      try {
        localStorage.setItem("portfolio-theme", nextTheme);
      } catch {
        // Ignore storage errors in restricted contexts
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Sticky Header Scroll State
     ------------------------------------------------------------------------ */
  const header = document.getElementById("site-header");
  const updateHeaderState = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 16);
  };
  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });

  /* ------------------------------------------------------------------------
     4. Accessible Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  const setMenuOpen = (isOpen) => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileMenu.hidden = !isOpen;
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!expanded);
    });

    // Close menu when a link is selected
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    // Close on Escape key
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    });

    // Close when clicking outside the header
    document.addEventListener("click", (event) => {
      if (
        menuToggle.getAttribute("aria-expanded") === "true" &&
        header &&
        !header.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Active Section Highlighting in Navigation
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(
    document.querySelectorAll(".nav-link, .mobile-nav-link")
  );
  const trackedSections = Array.from(
    document.querySelectorAll("main section[id]")
  );

  if ("IntersectionObserver" in window && trackedSections.length > 0) {
    const setActiveLink = (sectionId) => {
      navLinks.forEach((link) => {
        const href = link.getAttribute("href");
        link.classList.toggle("is-active", href === `#${sectionId}`);
      });
    };

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveLink(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-40% 0px -45% 0px",
        threshold: 0,
      }
    );

    trackedSections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     6. Hero Typing Effect
     ------------------------------------------------------------------------ */
  const typedEl = document.getElementById("typed-role");
  const roles = [
    "Software Engineer",
    "AI Enthusiast",
    "Cybersecurity Learner",
  ];

  if (typedEl && !prefersReducedMotion) {
    let roleIndex = 0;
    let charIndex = roles[0].length;
    let isDeleting = false;

    const tick = () => {
      const currentRole = roles[roleIndex];

      if (isDeleting) {
        charIndex -= 1;
        typedEl.textContent = currentRole.slice(0, charIndex);
      } else {
        charIndex += 1;
        typedEl.textContent = currentRole.slice(0, charIndex);
      }

      let delay = isDeleting ? 48 : 85;

      if (!isDeleting && charIndex === currentRole.length) {
        isDeleting = true;
        delay = 1750; // Pause on full phrase so visitors can read it comfortably
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        delay = 380;
      }

      window.setTimeout(tick, delay);
    };

    window.setTimeout(() => {
      isDeleting = true;
      tick();
    }, 1400);
  }

  /* ------------------------------------------------------------------------
     7. Fade-In on Scroll
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -36px 0px",
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     8. Copy WhatsApp Number Button
     ------------------------------------------------------------------------ */
  const copyBtn = document.getElementById("copy-phone-btn");
  const copyFeedback = document.getElementById("copy-feedback");

  if (copyBtn && copyFeedback) {
    let feedbackTimer;

    copyBtn.addEventListener("click", async () => {
      const phone = copyBtn.getAttribute("data-phone") || "03322483314";
      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(phone);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (!copied) {
        const tempInput = document.createElement("textarea");
        tempInput.value = phone;
        tempInput.setAttribute("readonly", "");
        tempInput.style.position = "absolute";
        tempInput.style.left = "-9999px";
        document.body.appendChild(tempInput);
        tempInput.select();
        try {
          copied = document.execCommand("copy");
        } catch {
          copied = false;
        }
        document.body.removeChild(tempInput);
      }

      window.clearTimeout(feedbackTimer);
      copyFeedback.textContent = copied
        ? `Copied ${phone} to clipboard.`
        : `WhatsApp number: ${phone}`;

      feedbackTimer = window.setTimeout(() => {
        copyFeedback.textContent = "";
      }, 3200);
    });
  }

  /* ------------------------------------------------------------------------
     9. Graceful Image Fallback Handler
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".media-frame img").forEach((img) => {
    const markBroken = () => {
      const frame = img.closest(".media-frame");
      if (frame) {
        frame.classList.add("is-broken");
      }
    };

    if (img.complete && img.naturalWidth === 0) {
      markBroken();
    } else {
      img.addEventListener("error", markBroken, { once: true });
    }
  });
})();
