import { createApp } from "vue";
import Patcher from "../components/Patcher.vue";

// Mounts the browser patcher where a page authored `<!-- patcher -->`.
function mountPatcher(slot: HTMLElement, signal: AbortSignal) {
  const icons = JSON.parse(slot.dataset.icons ?? "{}");
  slot.removeAttribute("data-icons");
  const app = createApp(Patcher, { lang: slot.dataset.lang ?? "en", icons });
  app.mount(slot);
  signal.addEventListener("abort", () => app.unmount(), { once: true });
}

export function mountPatcherWhenVisible(slot: HTMLElement, signal: AbortSignal) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (signal.aborted || !entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      mountPatcher(slot, signal);
    },
    { rootMargin: "200px" },
  );
  observer.observe(slot);
  signal.addEventListener("abort", () => observer.disconnect(), { once: true });
}
