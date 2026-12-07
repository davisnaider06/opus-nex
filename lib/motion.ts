export const EASE = { out: "expo.out", soft: "power3.out", inOut: "expo.inOut" };
export const DUR = { fast: 0.6, base: 1, slow: 1.6 };
export const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
