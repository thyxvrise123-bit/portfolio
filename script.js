/* ===========================================================
   Douch Chanrithy | Portfolio
   -----------------------------------------------------------
   Edit the CONFIG below to personalize your site.
   =========================================================== */
const CONFIG = {
  contactEmail: "your.email@example.com", // <- put your real email here
  // Add your GitHub/demo link for each project (leave "" to hide the button)
  projectLinks: {
    "Smart City System": "",
    "Kibo-RPC Project": "",
    "Study Schedule Website": "",
    "Programming Practice": "",
  },
  typedTitles: [
    "Computer Science Student",
    "Arduino & Robotics Enthusiast",
    "Python & C++ Programmer",
    "Web Developer",
  ],
};

document.addEventListener("DOMContentLoaded", () => {
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ---------- Footer year ---------- */
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Profile photo fallback ---------- */
  const img = $("#profileImg");
  const frame = $(".photo-frame");
  const showFallback = () => frame.classList.add("no-photo");
  img.addEventListener("error", showFallback);
  if (img.complete && img.naturalWidth === 0) showFallback();

  /* ---------- Mobile menu ---------- */
  const menuToggle = $("#menuToggle");
  const navLinks = $("#navLinks");
  const closeMenu = () => {
    navLinks.classList.remove("open");
    menuToggle.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  };
  menuToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuToggle.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  $$(".nav-link").forEach((l) => l.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());

  /* ---------- Typing effect ---------- */
  const typedEl = $("#typed");
  let titleIdx = 0, charIdx = 0, deleting = false;
  function type() {
    const word = CONFIG.typedTitles[titleIdx];
    typedEl.textContent = word.slice(0, charIdx);
    if (!deleting && charIdx < word.length) {
      charIdx++;
      setTimeout(type, 70);
    } else if (!deleting) {
      deleting = true;
      setTimeout(type, 1600);
    } else if (charIdx > 0) {
      charIdx--;
      setTimeout(type, 35);
    } else {
      deleting = false;
      titleIdx = (titleIdx + 1) % CONFIG.typedTitles.length;
      setTimeout(type, 350);
    }
  }
  type();

  /* ---------- Scroll: navbar, progress bar, back-to-top, active link ---------- */
  const navbar = $("#navbar");
  const progress = $("#scrollProgress");
  const toTop = $("#toTop");
  const sections = $$("main section[id]");
  const links = $$(".nav-link");

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    navbar.classList.toggle("scrolled", y > 30);
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    toTop.classList.toggle("show", y > 600);

    let current = sections[0].id;
    sections.forEach((s) => {
      if (y >= s.offsetTop - 140) current = s.id;
    });
    links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + current));
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- Reveal on scroll + skill bars + counters ---------- */
  function animateCount(el) {
    const target = +el.dataset.count;
    let n = 0;
    const step = () => {
      n += 1;
      el.textContent = n;
      if (n < target) setTimeout(step, 180);
    };
    step();
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add("visible");

        const bar = $(".bar-fill", el);
        if (bar) bar.style.width = bar.dataset.level + "%";

        $$("[data-count]", el).forEach(animateCount);
        observer.unobserve(el);
      });
    },
    { threshold: 0.15 }
  );
  $$(".reveal").forEach((el, i) => {
    el.style.transitionDelay = (i % 3) * 0.08 + "s";
    observer.observe(el);
  });

  /* ---------- Project filters ---------- */
  const filterBtns = $$(".filter-btn");
  const cards = $$(".project-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const f = btn.dataset.filter;
      cards.forEach((c) => {
        const show = f === "all" || c.dataset.category === f;
        c.classList.toggle("hide", !show);
      });
    });
  });

  /* ---------- Contact form (validates, then opens your email app) ---------- */
  const form = $("#contactForm");
  const status = $("#formStatus");

  function setError(input, msg) {
    const field = input.closest(".field");
    field.classList.toggle("invalid", !!msg);
    $(".error", field).textContent = msg || "";
  }

  function validate() {
    let ok = true;
    const name = form.name, email = form.email, message = form.message;

    if (name.value.trim().length < 2) { setError(name, "Please enter your name."); ok = false; }
    else setError(name, "");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { setError(email, "Please enter a valid email."); ok = false; }
    else setError(email, "");

    if (message.value.trim().length < 10) { setError(message, "Message should be at least 10 characters."); ok = false; }
    else setError(message, "");

    return ok;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    status.textContent = "";
    if (!validate()) return;

    const subject = encodeURIComponent(`Portfolio message from ${form.name.value.trim()}`);
    const body = encodeURIComponent(
      `${form.message.value.trim()}\n\n— ${form.name.value.trim()} (${form.email.value.trim()})`
    );
    window.location.href = `mailto:${CONFIG.contactEmail}?subject=${subject}&body=${body}`;
    status.textContent = "Opening your email app… thank you for reaching out!";
    form.reset();
  });

  // Keep email links in sync with CONFIG
  $$('a[href^="mailto:"]').forEach((a) => {
    if (a.closest("form")) return;
    a.href = "mailto:" + CONFIG.contactEmail;
    if (!a.getAttribute("aria-label")) a.textContent = CONFIG.contactEmail;
  });

  /* ---------- Spotlight hover effect ---------- */
  $$(".skill-card, .project-card, .stat-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  /* ---------- Project detail modal ---------- */
  const DETAILS = {
    "Smart City System": [
      "Arduino-based smart lighting",
      "Traffic safety system for safer roads",
      "Built with microcontroller and sensor integration",
    ],
    "Kibo-RPC Project": [
      "Autonomous robot programming for space robotics",
      "Written in Java using the Kibo-RPC API",
      "Developed in Android Studio and tested in the Astrobee simulation",
    ],
    "Study Schedule Website": [
      "Personal study planning website",
      "Built from scratch with HTML, CSS and JavaScript",
      "Helps organize subjects, tasks and time",
    ],
    "Programming Practice": [
      "Exercises in Python and C++",
      "Focus on object-oriented programming",
      "Strengthens problem-solving and algorithmic thinking",
    ],
  };

  const modal = $("#projectModal");
  let lastFocus = null;

  function openModal(card) {
    const title = $("h3", card).textContent;
    lastFocus = document.activeElement;
    $("#modalTitle").textContent = title;
    $("#modalDesc").textContent = $("p", card).textContent;
    $("#modalTags").innerHTML = $(".tags", card).innerHTML;
    $("#modalList").innerHTML = (DETAILS[title] || []).map((t) => `<li>${t}</li>`).join("");
    const thumb = $("#modalThumb");
    const src = $(".project-thumb", card);
    thumb.className = "modal-thumb " + [...src.classList].find((c) => c.startsWith("thumb-"));
    thumb.textContent = $("span", src).textContent;
    const repo = $("#modalRepo");
    const url = CONFIG.projectLinks[title];
    repo.hidden = !url;
    if (url) repo.href = url;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    $(".modal-close", modal).focus();
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastFocus) lastFocus.focus();
  }

  $$(".project-link").forEach((link) =>
    link.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(link.closest(".project-card"));
    })
  );
  $$("[data-close]", modal).forEach((el) => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });
});
