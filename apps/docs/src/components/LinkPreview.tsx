"use client";

import { useEffect, useRef } from "react";

// One preview per article, even on dictionary pages with hundreds of links.
export function LinkPreview() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = ref.current!;
    const article = box.closest("article")!;
    const text = box.querySelector("p")!;
    const open = box.querySelector("a")!;
    let current: HTMLAnchorElement | null = null;
    let touch: HTMLAnchorElement | null = null;
    let timer: number;
    function link(target: EventTarget | null) {
      return target instanceof Element ? target.closest<HTMLAnchorElement>("a[data-preview]") : null;
    }
    function close() {
      clearTimeout(timer);
      box.hidden = true;
      current = null;
    }
    function show(a: HTMLAnchorElement, tapped = false) {
      clearTimeout(timer);
      current = a;
      text.textContent = a.dataset.preview!;
      open.href = a.href;
      open.hidden = !tapped;
      box.hidden = false;
      const rect = a.getBoundingClientRect();
      const { offsetWidth: w, offsetHeight: h } = box;
      box.style.left = Math.max(10, Math.min(rect.left, innerWidth - w - 10)) + "px";
      const below = rect.bottom + 8;
      box.style.top = Math.max(8, below + h < innerHeight ? below : rect.top - h - 8) + "px";
    }
    function hover(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      const a = link(e.target);
      if (a) show(a);
      else if (box.contains(e.target as Node)) clearTimeout(timer);
    }
    function leave(e: PointerEvent) {
      if (e.pointerType !== "touch" && (link(e.target) || box.contains(e.target as Node))) {
        clearTimeout(timer);
        timer = window.setTimeout(close, 180);
      }
    }
    function focus(e: FocusEvent) {
      const a = link(e.target);
      if (a && !touch) show(a);
      else if (!box.contains(e.target as Node) && !touch) close();
    }
    function down(e: PointerEvent) {
      touch = e.pointerType === "touch" ? link(e.target) : null;
      if (!box.contains(e.target as Node) && !link(e.target)) close();
    }
    function click(e: MouseEvent) {
      const a = link(e.target);
      if (a && a === touch && current !== a && e.detail > 0 &&
          !a.closest('[data-callout="lesson-nav"], sup, .footnotes')) {
        e.preventDefault();
        show(a, true);
      } else close();
      touch = null;
    }
    function key(e: KeyboardEvent) {
      touch = null;
      if (e.key === "Escape") close();
    }
    const controller = new AbortController();
    const { signal } = controller;
    article.addEventListener("pointerover", hover, { signal });
    article.addEventListener("pointerout", leave, { signal });
    document.addEventListener("focusin", focus, { signal });
    document.addEventListener("keydown", key, { signal });
    document.addEventListener("pointerdown", down, { signal });
    article.addEventListener("click", click, { signal, capture: true });
    window.addEventListener("resize", close, { signal });
    window.addEventListener("scroll", close, { signal, capture: true });
    return () => { controller.abort(); clearTimeout(timer); };
  }, []);
  return <div ref={ref} className="lesson-preview" hidden>
    <p aria-live="polite" />
    <a hidden>Open explanation →</a>
  </div>;
}
