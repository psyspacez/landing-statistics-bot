if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove("fade-pending");
      entry.target.classList.add("reveal");
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll(".example, .faq .wrap, .footer-info").forEach((section) => {
    observer.observe(section);
    if (section.getBoundingClientRect().top >= window.innerHeight) {
      section.classList.add("fade-pending");
    }
  });
}
