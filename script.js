(() => {
  "use strict";

  /* =========================================================
     Mobile menu
     ========================================================= */
  const menuToggle = document.getElementById("menu-toggle");
  const navbar = document.getElementById("navbar");

  const closeMenu = () => {
    if (!navbar) return;
    navbar.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  if (menuToggle && navbar) {
    menuToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = navbar.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });

    navbar.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (e) => {
      if (
        navbar.classList.contains("open") &&
        !navbar.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        closeMenu();
      }
    });
  }

  /* =========================================================
     Header scroll behavior, progress bar, back-to-top
     ========================================================= */
  const header = document.getElementById("header");
  const progress = document.getElementById("scrollProgress");
  const backToTop = document.getElementById("backToTop");
  let lastY = 0;

  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;

    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) {
      progress.style.width = (scrollable > 0 ? (y / scrollable) * 100 : 0) + "%";
    }

    if (header) {
      header.classList.toggle("header--scrolled", y > 20);
      const menuOpen = navbar && navbar.classList.contains("open");
      const canHide = window.innerWidth > 768 && !menuOpen;
      if (canHide && y > 240 && y > lastY) {
        header.classList.add("header--hidden");
      } else {
        header.classList.remove("header--hidden");
      }
    }

    if (backToTop) {
      backToTop.classList.toggle("show", y > 500);
    }

    lastY = y;
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* =========================================================
     Typing effect (hero subtitle)
     ========================================================= */
  const typingEl = document.getElementById("typing");
  const roles = ["Frontend Developer", "App Developer", "Ethical Hacker", "UI/UX Learner"];

  if (typingEl) {
    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    const tick = () => {
      const current = roles[roleIndex];
      typingEl.textContent = current.substring(0, charIndex);

      let speed = deleting ? 50 : 100;

      if (!deleting && charIndex < current.length) {
        charIndex++;
      } else if (!deleting && charIndex === current.length) {
        deleting = true;
        speed = 1400;
      } else if (deleting && charIndex > 0) {
        charIndex--;
      } else if (deleting && charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        speed = 300;
      }

      setTimeout(tick, speed);
    };

    tick();
  }

  /* =========================================================
     Portfolio filtering
     ========================================================= */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const portfolioItems = document.querySelectorAll(".portfolio-item");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.dataset.filter;
      portfolioItems.forEach((item) => {
        const show = filter === "all" || item.dataset.category === filter;
        item.classList.toggle("is-hidden", !show);
      });
    });
  });

  /* =========================================================
     EmailJS contact form
     ========================================================= */
  const contactForm = document.getElementById("contact-form");
  const formMessage = document.getElementById("form-message");

  if (window.emailjs) {
    emailjs.init({ publicKey: "SzkQKnyS-7IyV0ZlA" });
  }

  if (contactForm && formMessage) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const label = submitBtn ? submitBtn.textContent : "Send Message";

      const showMessage = (text, color) => {
        formMessage.textContent = text;
        formMessage.style.color = color;
        formMessage.classList.add("show");
      };

      if (!window.emailjs) {
        showMessage("Something went wrong. Please email me directly.", "#fca5a5");
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }

      emailjs
        .sendForm("Siyam_14321", "template_wx3mz8s", contactForm)
        .then(() => {
          showMessage("Message sent successfully! I'll get back to you soon.", "#86efac");
          contactForm.reset();
        })
        .catch((err) => {
          const reason =
            (err && err.text) || (err && err.message) || "Unknown error";
          const status = err && err.status ? ` [${err.status}]` : "";
          showMessage(`Failed to send: ${reason}. Please try again or email me directly.`, "#fca5a5");
          console.error("EmailJS error" + status + ":", reason, err);
        })
        .finally(() => {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = label;
          }
          setTimeout(() => formMessage.classList.remove("show"), 5000);
        });
    });
  }

  /* =========================================================
     Copy email to clipboard
     ========================================================= */
  const copyBtn = document.getElementById("copyEmail");

  if (copyBtn) {
    const originalHTML = copyBtn.innerHTML;

    const copyText = async (text) => {
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          return;
        } catch (err) {
          // Clipboard API blocked (e.g. document not focused) -> legacy fallback
        }
      }
      const temp = document.createElement("textarea");
      temp.value = text;
      temp.style.position = "fixed";
      temp.style.opacity = "0";
      document.body.appendChild(temp);
      temp.select();
      temp.setSelectionRange(0, text.length);
      const ok = document.execCommand("copy");
      temp.remove();
      if (!ok) {
        throw new Error("Copy command was rejected");
      }
    };

    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || "";
      try {
        await copyText(email);
        copyBtn.classList.add("copied");
        copyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied';
      } catch (err) {
        copyBtn.innerHTML = '<i class="fa-solid fa-xmark"></i> Failed';
        console.error("Copy failed:", err);
      }
      setTimeout(() => {
        copyBtn.classList.remove("copied");
        copyBtn.innerHTML = originalHTML;
      }, 1800);
    });
  }

  /* =========================================================
     Reveal on scroll
     ========================================================= */
  const revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* =========================================================
     Active nav link on scroll
     ========================================================= */
  const navLinks = document.querySelectorAll(".navbar a");
  const sections = document.querySelectorAll("main section[id]");

  if (sections.length) {
    const updateActiveNav = () => {
      const scrollPos = window.scrollY + 120;
      let currentId = sections[0].id;

      sections.forEach((section) => {
        if (scrollPos >= section.offsetTop) {
          currentId = section.id;
        }
      });

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atBottom) {
        currentId = sections[sections.length - 1].id;
      }

      navLinks.forEach((link) => {
        link.classList.toggle(
          "active",
          link.getAttribute("href") === "#" + currentId
        );
      });
    };

    window.addEventListener("scroll", updateActiveNav, { passive: true });
    window.addEventListener("load", updateActiveNav);
    updateActiveNav();
  }
})();
