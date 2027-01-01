import { useEffect } from "react";

// Site-wide scroll fade-in: content below the fold starts transparent and slides up as it enters the viewport.
const TARGETS = [
  "main section .tk-container > *:not(h2)",
  "main section article",
  "main section figure",
  "main section img",
  "main .how-layout > *:not(h2)",
  "main [data-reveal]:not(h2)",
].join(",");
const SKIP = ".hero, .hero-media, .line-sim *, .app-sim *, .schedule-board *, [aria-hidden='true'] img, footer";

export function useScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const seen = new WeakSet<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        el.classList.add("reveal-in");
        el.classList.remove("reveal-pending");
        observer.unobserve(el);
        window.setTimeout(() => { el.classList.remove("reveal-in"); el.style.transitionDelay = ""; }, 1600);
      });
    }, { rootMargin: "0px 0px -8% 0px" });

    const scan = () => {
      const found = Array.from(document.querySelectorAll<HTMLElement>(TARGETS)).filter((el) => !seen.has(el) && !el.closest(SKIP));
      const set = new Set(found);
      found.forEach((el) => {
        seen.add(el);
        // Animate the outermost element only, so nested cards do not slide twice.
        for (let p = el.parentElement; p; p = p.parentElement) if (set.has(p)) return;
        if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
        const siblings = el.parentElement ? Array.from(el.parentElement.children).filter((c): c is HTMLElement => set.has(c as HTMLElement)) : [];
        const order = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = `${(order % 4) * 90}ms`;
        el.classList.add("reveal-pending");
        observer.observe(el);
      });
    };

    let timer = 0;
    const queue = () => { window.clearTimeout(timer); timer = window.setTimeout(scan, 60); };
    queue();
    const mutations = new MutationObserver(queue);
    const root = document.getElementById("root");
    if (root) mutations.observe(root, { childList: true, subtree: true });
    return () => { observer.disconnect(); mutations.disconnect(); window.clearTimeout(timer); };
  }, []);
}
