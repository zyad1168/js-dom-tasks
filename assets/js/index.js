// Step 1: Dark/Light Theme & Navbar Scroll Spy
document.addEventListener("DOMContentLoaded", () => {
  const html = document.documentElement;
  const themeToggleBtn = document.getElementById("theme-toggle-button");
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

  function applyTheme(isDark) {
    html.classList.toggle("dark", isDark);
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute("aria-pressed", String(isDark));
    }
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }

  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    applyTheme(savedTheme === "dark");
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const nextIsDark = !html.classList.contains("dark");
      applyTheme(nextIsDark);
    });
  }

  const sections = Array.from(navLinks)
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function setActiveNavLink(sectionId) {
    navLinks.forEach((link) => {
      const isCurrent = link.getAttribute("href") === `#${sectionId}`;
      link.classList.toggle("active", isCurrent);
      link.classList.toggle("text-primary", isCurrent);
      link.classList.toggle("font-semibold", isCurrent);
      link.classList.toggle("text-slate-600", !isCurrent);
    });
  }

  function handleScrollSpy() {
    const headerHeight = document.getElementById("header")?.offsetHeight || 90;
    const currentScrollPos = window.scrollY + headerHeight + 40;
    let currentSectionId = sections[0]?.id || "hero-section";

    for (const section of sections) {
      if (currentScrollPos >= section.offsetTop) {
        currentSectionId = section.id;
      }
    }

    const reachedBottom =
      window.innerHeight + window.scrollY >= document.body.scrollHeight - 20;
    if (reachedBottom) {
      currentSectionId = sections[sections.length - 1]?.id || currentSectionId;
    }

    setActiveNavLink(currentSectionId);
  }

  window.addEventListener("scroll", handleScrollSpy, { passive: true });
  handleScrollSpy();
});

// Step 2: Portfolio Filter
document.addEventListener("DOMContentLoaded", () => {
  const filterButtons = document.querySelectorAll(
    "#portfolio-filters .portfolio-filter",
  );
  const projectCards = document.querySelectorAll(
    "#portfolio-grid .portfolio-item",
  );

  const activeBtnClasses = [
    "active",
    "bg-linear-to-r",
    "from-primary",
    "to-secondary",
    "text-white",
    "shadow-lg",
    "shadow-primary/50",
  ];

  const normalBtnClasses = [
    "bg-white",
    "dark:bg-slate-800",
    "text-slate-600",
    "dark:text-slate-300",
    "hover:bg-slate-100",
    "dark:hover:bg-slate-700",
    "border",
    "border-slate-300",
    "dark:border-slate-700",
  ];

  function updateFilterButtons(clickedBtn) {
    filterButtons.forEach((btn) => {
      const isSelected = btn === clickedBtn;
      btn.setAttribute("aria-pressed", String(isSelected));
      btn.classList.remove(...activeBtnClasses, ...normalBtnClasses);
      btn.classList.add(...(isSelected ? activeBtnClasses : normalBtnClasses));
    });
  }

  function filterProjects(selectedCategory) {
    let visibleCount = 0;

    projectCards.forEach((card) => {
      const matchesFilter =
        selectedCategory === "all" ||
        card.dataset.category === selectedCategory;
      card.classList.remove("portfolio-item-reveal");
      card.style.animationDelay = "0ms";

      if (!matchesFilter) {
        card.classList.add("hidden");
        return;
      }

      card.classList.remove("hidden");
      card.style.animationDelay = `${Math.min(visibleCount * 35, 140)}ms`;
      visibleCount++;
      void card.offsetWidth;
      card.classList.add("portfolio-item-reveal");
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.dataset.filter || "all";
      updateFilterButtons(btn);
      filterProjects(category);
    });
  });

  // Step 3: Testimonials Carousel
  const carouselTrack = document.getElementById("testimonials-carousel");
  const testimonialSlides = carouselTrack
    ? Array.from(carouselTrack.querySelectorAll(".testimonial-card"))
    : [];
  const nextSlideBtn = document.getElementById("next-testimonial");
  const prevSlideBtn = document.getElementById("prev-testimonial");
  const indicatorDots = document.querySelectorAll(".carousel-indicator");

  if (carouselTrack && testimonialSlides.length > 0) {
    let activeSlideIndex = 0;

    function getCardsPerScreen() {
      if (window.innerWidth >= 1024) return 3;
      if (window.innerWidth >= 640) return 2;
      return 1;
    }

    function isRightToLeft() {
      return (
        document.documentElement.dir === "rtl" ||
        getComputedStyle(carouselTrack).direction === "rtl"
      );
    }

    function updateDots(currentIdx) {
      indicatorDots.forEach((dot, i) => {
        const isCurrent = i === currentIdx;
        dot.setAttribute("aria-selected", String(isCurrent));
        dot.classList.toggle("bg-accent", isCurrent);
        dot.classList.toggle("w-6", isCurrent);
        dot.classList.toggle("w-3", !isCurrent);
        dot.classList.toggle("bg-slate-400", !isCurrent);
        dot.classList.toggle("dark:bg-slate-600", !isCurrent);
      });
    }

    function showSlide(targetIdx) {
      const maxIndex = Math.max(
        0,
        testimonialSlides.length - getCardsPerScreen(),
      );
      if (targetIdx < 0) {
        activeSlideIndex = maxIndex;
      } else if (targetIdx > maxIndex) {
        activeSlideIndex = 0;
      } else {
        activeSlideIndex = targetIdx;
      }

      const slideWidth = testimonialSlides[0].getBoundingClientRect().width;
      const moveX = activeSlideIndex * slideWidth;
      carouselTrack.style.transform = `translateX(${isRightToLeft() ? moveX : -moveX}px)`;
      updateDots(activeSlideIndex);
    }

    nextSlideBtn?.addEventListener("click", () =>
      showSlide(activeSlideIndex + 1),
    );
    prevSlideBtn?.addEventListener("click", () =>
      showSlide(activeSlideIndex - 1),
    );

    indicatorDots.forEach((dot, i) => {
      dot.addEventListener("click", () => {
        const dotIndex = Number(dot.dataset.index);
        showSlide(Number.isNaN(dotIndex) ? i : dotIndex);
      });
    });

    window.addEventListener("resize", () => showSlide(activeSlideIndex));
    showSlide(0);
  }

  // Step 4: Customizer Sidebar
  const settingsToggleBtn = document.getElementById("settings-toggle");
  const settingsSidebar = document.getElementById("settings-sidebar");
  const closeSidebarBtn = document.getElementById("close-settings");
  const resetSettingsBtn = document.getElementById("reset-settings");
  const fontChoiceButtons = document.querySelectorAll(
    "#settings-sidebar .font-option",
  );
  const colorSwatchesGrid = document.getElementById("theme-colors-grid");

  const storageKey = "portfolio_customizer_settings";
  const defaultSettings = { font: "tajawal", themeIndex: 0 };

  const fontClasses = {
    alexandria: "font-alexandria",
    tajawal: "font-tajawal",
    cairo: "font-cairo",
  };

  const colorThemes = [
    {
      name: "بنفسجي ووردي",
      primary: "#8b5cf6",
      secondary: "#ec4899",
      accent: "#06b6d4",
    },
    {
      name: "أزرق وسماوي",
      primary: "#3b82f6",
      secondary: "#06b6d4",
      accent: "#6366f1",
    },
    {
      name: "زمردي وأخضر",
      primary: "#10b981",
      secondary: "#14b8a6",
      accent: "#84cc16",
    },
    {
      name: "برتقالي وعنبر",
      primary: "#f97316",
      secondary: "#f59e0b",
      accent: "#ef4444",
    },
    {
      name: "وردي وقرمزي",
      primary: "#ec4899",
      secondary: "#f43f5e",
      accent: "#a855f7",
    },
    {
      name: "نيلي وبنفسجي",
      primary: "#6366f1",
      secondary: "#8b5cf6",
      accent: "#ec4899",
    },
    {
      name: "فيروزي وأزرق",
      primary: "#06b6d4",
      secondary: "#0ea5e9",
      accent: "#10b981",
    },
    {
      name: "ذهبي وكهرماني",
      primary: "#eab308",
      secondary: "#f97316",
      accent: "#8b5cf6",
    },
  ];

  let userSettings = {
    ...defaultSettings,
    ...JSON.parse(localStorage.getItem(storageKey) || "{}"),
  };
  if (!fontClasses[userSettings.font]) userSettings.font = defaultSettings.font;
  if (!colorThemes[userSettings.themeIndex])
    userSettings.themeIndex = defaultSettings.themeIndex;

  function saveUserSettings() {
    localStorage.setItem(storageKey, JSON.stringify(userSettings));
  }

  function setSidebarOpen(isOpen) {
    if (!settingsSidebar) return;
    settingsSidebar.classList.toggle("translate-x-full", !isOpen);
    settingsSidebar.classList.toggle("translate-x-0", isOpen);
    settingsSidebar.setAttribute("aria-hidden", String(!isOpen));

    if (settingsToggleBtn) {
      settingsToggleBtn.setAttribute("aria-expanded", String(isOpen));
      settingsToggleBtn.style.transform = isOpen
        ? "translate(-20rem, -50%)"
        : "translate(0, -50%)";
    }
  }

  function applySelectedFont() {
    const selectedClass = fontClasses[userSettings.font] || fontClasses.tajawal;
    const allFontClasses = Object.values(fontClasses);

    document.body.classList.remove(...allFontClasses);
    document.documentElement.classList.remove(...allFontClasses);
    document.body.classList.add(selectedClass);
    document.documentElement.classList.add(selectedClass);

    fontChoiceButtons.forEach((btn) => {
      const isSelected = btn.dataset.font === userSettings.font;
      btn.classList.toggle("active", isSelected);
      btn.classList.toggle("border-primary", isSelected);
      btn.setAttribute("aria-checked", String(isSelected));
    });
  }

  function applySelectedColorTheme() {
    const activeTheme = colorThemes[userSettings.themeIndex] || colorThemes[0];
    document.documentElement.style.setProperty(
      "--color-primary",
      activeTheme.primary,
    );
    document.documentElement.style.setProperty(
      "--color-secondary",
      activeTheme.secondary,
    );
    document.documentElement.style.setProperty(
      "--color-accent",
      activeTheme.accent,
    );

    colorSwatchesGrid
      ?.querySelectorAll("[data-palette-index]")
      .forEach((btn) => {
        const isSelected =
          Number(btn.dataset.paletteIndex) === userSettings.themeIndex;
        btn.classList.toggle("ring-2", isSelected);
        btn.classList.toggle("ring-primary", isSelected);
        btn.classList.toggle("ring-offset-2", isSelected);
        btn.classList.toggle("scale-105", isSelected);
        btn.setAttribute("aria-pressed", String(isSelected));
      });
  }

  function createColorButtons() {
    if (!colorSwatchesGrid) return;
    colorSwatchesGrid.innerHTML = "";

    colorThemes.forEach((theme, index) => {
      const swatchBtn = document.createElement("button");
      swatchBtn.type = "button";
      swatchBtn.dataset.paletteIndex = String(index);
      swatchBtn.setAttribute("aria-label", `اختيار ثيم ${theme.name}`);
      swatchBtn.className =
        "w-14 h-14 mx-auto rounded-full border-2 border-white/20 dark:border-slate-700 transition-all duration-200 hover:scale-110 cursor-pointer";
      swatchBtn.style.background = `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`;

      swatchBtn.addEventListener("click", () => {
        userSettings.themeIndex = index;
        applySelectedColorTheme();
        saveUserSettings();
      });

      colorSwatchesGrid.appendChild(swatchBtn);
    });
  }

  settingsToggleBtn?.addEventListener("click", () => {
    const isCurrentlyOpen =
      settingsSidebar?.getAttribute("aria-hidden") === "false";
    setSidebarOpen(!isCurrentlyOpen);
  });

  closeSidebarBtn?.addEventListener("click", () => setSidebarOpen(false));

  document.addEventListener("click", (event) => {
    if (
      settingsSidebar?.getAttribute("aria-hidden") === "false" &&
      !settingsSidebar.contains(event.target) &&
      !settingsToggleBtn?.contains(event.target)
    ) {
      setSidebarOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setSidebarOpen(false);
    }
  });

  fontChoiceButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      userSettings.font = btn.dataset.font || defaultSettings.font;
      applySelectedFont();
      saveUserSettings();
    });
  });

  resetSettingsBtn?.addEventListener("click", () => {
    userSettings = { ...defaultSettings };
    applySelectedFont();
    applySelectedColorTheme();
    saveUserSettings();
  });

  createColorButtons();
  applySelectedFont();
  applySelectedColorTheme();

  // Step 5: Scroll to Top Button
  const scrollTopBtn = document.getElementById("scroll-to-top");
  if (scrollTopBtn) {
    function toggleScrollTopBtn() {
      const shouldShow = window.scrollY > 150;
      scrollTopBtn.classList.toggle("opacity-0", !shouldShow);
      scrollTopBtn.classList.toggle("invisible", !shouldShow);
      scrollTopBtn.classList.toggle("pointer-events-none", !shouldShow);
      scrollTopBtn.classList.toggle("opacity-100", shouldShow);
      scrollTopBtn.classList.toggle("visible", shouldShow);
      scrollTopBtn.classList.toggle("pointer-events-auto", shouldShow);
    }

    window.addEventListener("scroll", toggleScrollTopBtn, { passive: true });
    toggleScrollTopBtn();

    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
});
