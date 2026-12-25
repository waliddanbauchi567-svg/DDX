document.addEventListener("DOMContentLoaded", () => {

  // =====================================
  // 1. VIDEO PROTECTION AND LOADING
  // =====================================

  const allVideos = Array.from(
    document.querySelectorAll("video")
  );

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const pageIsVisible = () => !document.hidden;

  // Apply video protection before loading any video source.
  function lockDDXVideo(video) {

    if (!video) return;

    video.controls = false;
    video.removeAttribute("controls");

    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");

    video.setAttribute(
      "controlslist",
      "nodownload noplaybackrate nofullscreen"
    );

    video.setAttribute("disablepictureinpicture", "");
    video.setAttribute("disableremoteplayback", "");

    video.disablePictureInPicture = true;

    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;

  }

  // Lock all videos immediately.
  allVideos.forEach(video => {

    lockDDXVideo(video);

    // Keep controls disabled if the browser changes video state.
    video.addEventListener("loadedmetadata", () => {
      lockDDXVideo(video);
    });

    video.addEventListener("play", () => {
      lockDDXVideo(video);
    });

    video.addEventListener("contextmenu", event => {
      event.preventDefault();
    });

  });

  // Fallback protection for browsers that still dispatch
  // interaction events directly to video elements.
  const videoInteractionEvents = [
    "pointerdown",
    "pointerup",
    "touchstart",
    "touchend",
    "click",
    "dblclick",
    "contextmenu"
  ];

  videoInteractionEvents.forEach(eventName => {

    document.addEventListener(eventName, event => {

      const target = event.target;

      if (
        target instanceof Element &&
        target.closest("video")
      ) {

        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();

      }

    }, true);

  });

  function loadVideo(video) {

    if (!video || video.dataset.loaded === "true") {
      return;
    }

    // Reapply protection before assigning the source.
    lockDDXVideo(video);

    const videoURL = video.dataset.src;

    if (!videoURL) return;

    video.src = videoURL;
    video.dataset.loaded = "true";

    video.load();

  }

  function playVideo(video) {

    if (!video || !pageIsVisible() || reducedMotion) {
      return;
    }

    lockDDXVideo(video);

    loadVideo(video);

    const playback = video.play();

    if (playback !== undefined) {

      playback.catch(error => {

        if (error.name !== "AbortError") {
          console.warn("Video playback issue:", error);
        }

      });

    }

  }

  function pauseVideo(video) {

    if (!video) return;

    if (!video.paused) {
      video.pause();
    }

  }

  // =====================================
  // 2. HERO VIDEO
  // =====================================

  const heroVideo = document.getElementById("heroVideo");

  if (heroVideo) {

    lockDDXVideo(heroVideo);

    loadVideo(heroVideo);

    const startHeroVideo = () => {
      playVideo(heroVideo);
    };

    heroVideo.addEventListener(
      "loadeddata",
      startHeroVideo,
      { once: true }
    );

    if (!reducedMotion) {
      startHeroVideo();
    }

    const heroObserver = new IntersectionObserver(entries => {

      entries.forEach(entry => {

        if (entry.isIntersecting) {

          if (!reducedMotion) {
            playVideo(heroVideo);
          }

        } else {

          pauseVideo(heroVideo);

        }

      });

    }, {
      threshold: 0.05
    });

    heroObserver.observe(heroVideo);

  }

  // =====================================
  // 3. CAPABILITY VIDEOS
  // =====================================

  const capabilityVideos = document.querySelectorAll(
    ".card-video"
  );

  if (capabilityVideos.length > 0) {

    const capabilityObserver = new IntersectionObserver(entries => {

      entries.forEach(entry => {

        const video = entry.target;

        if (entry.isIntersecting) {

          loadVideo(video);

          if (!reducedMotion) {
            playVideo(video);
          }

        } else {

          pauseVideo(video);

        }

      });

    }, {
      rootMargin: "300px 0px",
      threshold: 0.05
    });

    capabilityVideos.forEach(video => {
      lockDDXVideo(video);
      capabilityObserver.observe(video);
    });

  }

  // =====================================
  // 4. NAVIGATION MENU
  // =====================================

  const menuToggle = document.getElementById("menuToggle");
  const menuClose = document.getElementById("menuClose");
  const menuOverlay = document.getElementById("menuOverlay");

  const menuLinks = document.querySelectorAll(
    ".menu-links a"
  );

  function openMenu() {

    if (!menuOverlay || !menuToggle) return;

    menuOverlay.classList.add("active");
    menuOverlay.setAttribute("aria-hidden", "false");

    document.body.classList.add("menu-open");

    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close navigation");

  }

  function closeMenu() {

    if (!menuOverlay || !menuToggle) return;

    menuOverlay.classList.remove("active");
    menuOverlay.setAttribute("aria-hidden", "true");

    document.body.classList.remove("menu-open");

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");

  }

  if (menuToggle && menuOverlay && menuClose) {

    menuToggle.addEventListener("click", () => {

      if (menuOverlay.classList.contains("active")) {
        closeMenu();
      } else {
        openMenu();
      }

    });

    menuClose.addEventListener("click", closeMenu);

    menuLinks.forEach(link => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", event => {

      if (event.key === "Escape") {
        closeMenu();
      }

    });

  }

  // =====================================
  // 5. NAVBAR SCROLL EFFECT
  // =====================================

  const navbar = document.getElementById("navbar");

  function updateNavbar() {

    if (!navbar) return;

    if (window.scrollY > 80) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }

  }

  window.addEventListener("scroll", updateNavbar, {
    passive: true
  });

  updateNavbar();

  // =====================================
  // 6. DRAMATIC INTRODUCTION ANIMATION
  // =====================================

  const introSection = document.querySelector(
    ".intro-section"
  );

  if (introSection) {

    const introObserver = new IntersectionObserver(entries => {

      entries.forEach(entry => {

        if (entry.isIntersecting) {

          introSection.classList.add("visible");

          introObserver.unobserve(introSection);

        }

      });

    }, {
      threshold: 0.08,
      rootMargin: "0px 0px -40px 0px"
    });

    introObserver.observe(introSection);

  }

  // =====================================
  // 7. GENERAL SCROLL REVEAL
  // =====================================

  const revealElements = document.querySelectorAll(
    ".reveal"
  );

  const revealObserver = new IntersectionObserver(entries => {

    entries.forEach(entry => {

      if (entry.isIntersecting) {

        entry.target.classList.add("visible");

        revealObserver.unobserve(entry.target);

      }

    });

  }, {
    threshold: 0.12,
    rootMargin: "0px 0px -40px 0px"
  });

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });

  // =====================================
  // 8. STAGGERED CAPABILITY CARD ANIMATION
  // =====================================

  const capabilityCards = document.querySelectorAll(
    ".capability-card"
  );

  const cardObserver = new IntersectionObserver(entries => {

    entries.forEach(entry => {

      if (entry.isIntersecting) {

        const card = entry.target;

        const index = Array.from(capabilityCards).indexOf(card);

        window.setTimeout(() => {
          card.classList.add("visible");
        }, index * 220);

        cardObserver.unobserve(card);

      }

    });

  }, {
    threshold: 0.15
  });

  capabilityCards.forEach(card => {
    cardObserver.observe(card);
  });

  // =====================================
  // 9. SHOWCASE CAROUSEL
  // =====================================

  const sliderTrack = document.getElementById(
    "sliderTrack"
  );

  const slides = Array.from(
    document.querySelectorAll(".showcase-slide")
  );

  const showcaseVideos = slides.map(slide =>
    slide.querySelector(".showcase-video")
  );

  const paginationDots = Array.from(
    document.querySelectorAll(".pagination-dot")
  );

  const playButton = document.getElementById(
    "playButton"
  );

  const playIcon = document.getElementById(
    "playIcon"
  );

  const showcaseSection = document.getElementById(
    "showcase"
  );

  let currentSlide = 0;
  let autoPlaying = true;
  let sliderInterval = null;
  let showcaseIsVisible = false;

  function updateSliderPosition() {

    if (!sliderTrack || slides.length === 0) {
      return;
    }

    const current = slides[currentSlide];

    const offset =
      current.offsetLeft - sliderTrack.offsetLeft;

    sliderTrack.style.transform =
      `translateX(-${offset}px)`;

  }

  function updatePagination() {

    slides.forEach((slide, index) => {

      slide.classList.toggle(
        "active",
        index === currentSlide
      );

    });

    paginationDots.forEach((dot, index) => {

      dot.classList.toggle(
        "active",
        index === currentSlide
      );

    });

  }

  // Load the current slide and prepare the next one.
  function manageShowcaseVideos() {

    showcaseVideos.forEach((video, index) => {

      if (!video) return;

      lockDDXVideo(video);

      if (index === currentSlide) {

        loadVideo(video);

        if (showcaseIsVisible && !reducedMotion) {
          playVideo(video);
        } else {
          pauseVideo(video);
        }

      } else if (
        index === (currentSlide + 1) % slides.length
      ) {

        // Prepare the next slide without playing it.
        loadVideo(video);
        pauseVideo(video);

      } else {

        pauseVideo(video);

      }

    });

  }

  function updateSlider() {

    updateSliderPosition();
    updatePagination();
    manageShowcaseVideos();

  }

  function nextSlide() {

    currentSlide++;

    if (currentSlide >= slides.length) {
      currentSlide = 0;
    }

    updateSlider();

  }

  function stopSlider() {

    if (sliderInterval !== null) {

      clearInterval(sliderInterval);
      sliderInterval = null;

    }

    autoPlaying = false;

    if (playIcon) {
      playIcon.textContent = "▶";
    }

    if (playButton) {
      playButton.setAttribute(
        "aria-label",
        "Play showcase"
      );
    }

  }

  function startSlider() {

    stopSlider();

    if (slides.length <= 1 || reducedMotion) {
      return;
    }

    autoPlaying = true;

    if (playIcon) {
      playIcon.textContent = "Ⅱ";
    }

    if (playButton) {
      playButton.setAttribute(
        "aria-label",
        "Pause showcase"
      );
    }

    if (showcaseIsVisible && pageIsVisible()) {

      sliderInterval = window.setInterval(() => {

        nextSlide();

      }, 4000);

    }

  }

  function updateSliderPlayback() {

    if (!showcaseIsVisible || !pageIsVisible()) {

      if (sliderInterval !== null) {
        clearInterval(sliderInterval);
        sliderInterval = null;
      }

      showcaseVideos.forEach(pauseVideo);

      return;

    }

    manageShowcaseVideos();

    if (autoPlaying && !reducedMotion && sliderInterval === null) {

      sliderInterval = window.setInterval(() => {

        nextSlide();

      }, 4000);

    }

  }

  if (slides.length > 0 && sliderTrack) {

    // Pagination controls.
    paginationDots.forEach(dot => {

      dot.addEventListener("click", () => {

        const selectedSlide = Number(
          dot.dataset.slide
        );

        if (
          Number.isInteger(selectedSlide) &&
          selectedSlide >= 0 &&
          selectedSlide < slides.length
        ) {

          currentSlide = selectedSlide;

          updateSlider();

          if (autoPlaying) {
            startSlider();
          }

        }

      });

    });

    // Play and pause control.
    if (playButton) {

      playButton.addEventListener("click", () => {

        if (autoPlaying) {

          stopSlider();

          showcaseVideos.forEach(pauseVideo);

        } else {

          startSlider();
          manageShowcaseVideos();

        }

      });

    }

    // Track whether the showcase is actually visible.
    if (showcaseSection) {

      const showcaseObserver = new IntersectionObserver(entries => {

        entries.forEach(entry => {

          showcaseIsVisible = entry.isIntersecting;

          updateSliderPlayback();

        });

      }, {
        threshold: 0.1
      });

      showcaseObserver.observe(showcaseSection);

    }

    window.addEventListener("resize", updateSliderPosition, {
      passive: true
    });

    updateSlider();

  }

  // =====================================
  // 10. PAGE VISIBILITY MANAGEMENT
  // =====================================

  document.addEventListener("visibilitychange", () => {

    if (document.hidden) {

      allVideos.forEach(pauseVideo);

      if (sliderInterval !== null) {

        clearInterval(sliderInterval);
        sliderInterval = null;

      }

    } else {

      if (heroVideo) {

        const heroRect = heroVideo.getBoundingClientRect();

        const heroVisible =
          heroRect.bottom > 0 &&
          heroRect.top < window.innerHeight;

        if (heroVisible && !reducedMotion) {
          playVideo(heroVideo);
        }

      }

      if (showcaseIsVisible) {
        updateSliderPlayback();
      }

      capabilityVideos.forEach(video => {

        const rect = video.getBoundingClientRect();

        const visible =
          rect.bottom > 0 &&
          rect.top < window.innerHeight;

        if (visible && !reducedMotion) {
          playVideo(video);
        }

      });

    }

  });

  // =====================================
  // 11. SMOOTH INTERNAL NAVIGATION
  // =====================================

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {

    anchor.addEventListener("click", event => {

      const targetId = anchor.getAttribute("href");

      if (!targetId || targetId === "#") {
        return;
      }

      const target = document.querySelector(targetId);

      if (!target) {
        return;
      }

      event.preventDefault();

      target.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start"
      });

    });

  });

  // =====================================
  // 12. DYNAMIC COPYRIGHT YEAR
  // =====================================

  const copyright = document.querySelector(
    ".copyright"
  );

  if (copyright) {

    copyright.textContent =
      `© ${new Date().getFullYear()} DDX. ALL RIGHTS RESERVED.`;

  }

  // =====================================
  // 13. VIDEO ERROR REPORTING
  // =====================================

  allVideos.forEach(video => {

    video.addEventListener("error", () => {

      console.error(
        "Video could not be loaded:",
        video.currentSrc || video.dataset.src
      );

    });

  });

  console.log("DDX experience initialized successfully.");

});