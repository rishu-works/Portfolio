/* =========================================================
   Rishu Raj - Portfolio Script
   1. Mobile navigation toggle
   2. Smooth scrolling (with navbar offset)
   3. Navbar style + active link highlighting
   4. Scroll reveal + animated skill bars
   5. Interactive project cards
   6. Back-to-top button
   7. Dynamic copyright year
   8. Profile photo fallback
   9. Contact form validation + sending
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const navbar = document.getElementById("navbar");
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("navLinks");
  const allNavLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section");
  const backToTop = document.getElementById("backToTop");

  /* ---------- 1. MOBILE NAVIGATION TOGGLE ---------- */
  function closeMenu() {
    navLinks.classList.remove("open");
    hamburger.classList.remove("open");
    hamburger.setAttribute("aria-expanded", "false");
  }

  hamburger.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    hamburger.classList.toggle("open", isOpen);
    hamburger.setAttribute("aria-expanded", String(isOpen));
  });

  /* ---------- 2. SMOOTH SCROLLING ---------- */
  // CSS already has scroll-behavior: smooth; this adds an offset for the fixed navbar
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (id.length < 2) return; // ignore empty "#" placeholder links
      const target = document.querySelector(id);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - (id === "#home" ? 0 : 60);
      window.scrollTo({ top, behavior: "smooth" });
      closeMenu();
    });
  });

  /* ---------- 3. NAVBAR STYLE + ACTIVE LINK ---------- */
  // Highlights the nav link of the section currently in view
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          allNavLinks.forEach((l) =>
            l.classList.toggle("active", l.getAttribute("href") === "#" + entry.target.id)
          );
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => navObserver.observe(s));

  /* ---------- 4. SCROLL REVEAL + SKILL BARS ---------- */
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");

        // If this element has a skill bar, fill it to its data-level
        const fill = entry.target.querySelector(".bar-fill");
        if (fill) fill.style.width = fill.dataset.level + "%";

        obs.unobserve(entry.target); // animate only once
      });
    },
    { threshold: 0.15 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  /* ---------- 5. INTERACTIVE PROJECT CARDS ---------- */
  document.querySelectorAll(".project-card").forEach((card) => {
    // Click (or Enter/Space) toggles the extra details
    const toggle = (e) => {
      if (e.target.closest("a")) return; // let GitHub / Live Demo links work normally
      card.classList.toggle("open");
    };
    card.addEventListener("click", toggle);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle(e);
      }
    });

    // Spotlight effect follows the mouse
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - rect.left + "px");
      card.style.setProperty("--my", e.clientY - rect.top + "px");
    });
  });

  /* ---------- 3 + 6. SCROLL EVENTS (navbar background, back-to-top) ---------- */
  function onScroll() {
    navbar.classList.toggle("scrolled", window.scrollY > 30);
    backToTop.classList.toggle("show", window.scrollY > 500);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- 7. DYNAMIC COPYRIGHT YEAR ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- 8. PROFILE PHOTO FALLBACK ---------- */
  // If Rishu_pic.jpeg can't be found, show initials instead of a broken image
  const profileImg = document.getElementById("profileImg");
  const photoRing = profileImg.closest(".photo-ring");
  profileImg.addEventListener("error", () => photoRing.classList.add("no-photo"));
  if (profileImg.complete && profileImg.naturalWidth === 0) photoRing.classList.add("no-photo");

  /* ---------- 9. CONTACT FORM ---------- */
  const form = document.getElementById("contactForm");
  const statusBox = document.getElementById("formStatus");
  const submitBtn = document.getElementById("submitBtn");

  // Validation rules for each field. Return an error message, or "" if valid.
  const rules = {
    name: (v) => (v.trim().length < 2 ? "Please enter your name." : ""),
    email: (v) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Please enter a valid email address.",
    subject: (v) => (v.trim().length < 3 ? "Please enter a subject." : ""),
    message: (v) => (v.trim().length < 10 ? "Message should be at least 10 characters." : ""),
  };

  function validateField(name) {
    const input = form.elements[name];
    const message = rules[name](input.value);
    const wrapper = input.closest(".field");
    wrapper.classList.toggle("invalid", message !== "");
    form.querySelector(`.error[data-for="${name}"]`).textContent = message;
    return message === "";
  }

  // Validate live as the user types / leaves a field
  Object.keys(rules).forEach((name) => {
    form.elements[name].addEventListener("blur", () => validateField(name));
    form.elements[name].addEventListener("input", () => {
      if (form.elements[name].closest(".field").classList.contains("invalid")) validateField(name);
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    statusBox.className = "form-status";
    statusBox.textContent = "";

    // Check every field
    const allValid = Object.keys(rules).map(validateField).every(Boolean);
    if (!allValid) return;

    // Remind the developer if the access key hasn't been added yet
    if (form.elements["access_key"].value === "YOUR_ACCESS_KEY_HERE") {
      statusBox.classList.add("err");
      statusBox.textContent = "Form not set up yet: add your Web3Forms access key in index.html.";
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";

    try {
      // Web3Forms receives the data and emails it to the address linked to your key
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const result = await response.json();

      if (response.ok && result.success) {
        statusBox.classList.add("ok");
        statusBox.textContent = "Thank you! Your message has been sent.";
        form.reset();
      } else {
        throw new Error(result.message || "Something went wrong.");
      }
    } catch (error) {
      statusBox.classList.add("err");
      statusBox.textContent = "Could not send your message. Please try again or email me directly.";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send Message";
    }
  });
});
