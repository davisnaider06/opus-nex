export const EASE = { out: "expo.out", soft: "power3.out", inOut: "expo.inOut" };
export const DUR = { fast: 0.6, base: 1, slow: 1.6 };
export const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* celular, tablet e telas estreitas: rolagem 100% nativa (sem Lenis e sem travar seção). Mesma regra da variante "swipe" no globals.css */
export const isSwipe = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: coarse), (max-width: 767px), (prefers-reduced-motion: reduce)").matches;
