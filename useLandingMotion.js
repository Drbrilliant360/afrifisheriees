import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, createScope, stagger } from "animejs";

const preference = "(prefers-reduced-motion: reduce)";

export function useLandingMotion(count) {
  const root = useRef(null);
  const [photo, setPhoto] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia(preference).matches);
  const previous = useRef(0);
  const playing = visible && !paused && !reduced;

  useEffect(() => {
    const media = matchMedia(preference);
    const update = () => setReduced(media.matches);
    let onScreen = false;
    const check = () => setVisible(onScreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      check();
    });
    observer.observe(root.current.querySelector(".hero"));
    document.addEventListener("visibilitychange", check);
    media.addEventListener("change", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", check);
      media.removeEventListener("change", update);
    };
  }, []);

  useLayoutEffect(() => {
    if (reduced) return;
    const scope = createScope({ root });
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveal.unobserve(entry.target);
          const group = entry.target;
          const children = group.matches(".services,ol")
            ? [...group.children]
            : [group];
          scope.add(() => {
            animate(children, {
              opacity: [0, 1],
              translateY: [18, 0],
              delay: stagger(65),
              duration: 510,
              ease: "out(3)",
            });
          });
        }
      },
      { threshold: 0.06 },
    );
    root.current
      .querySelectorAll(
        ".services,#products h2,#products .options,#products .block-pair > *,#farm > img,#farm h2,#farm ol,footer .wrap",
      )
      .forEach((el) => reveal.observe(el));
    scope.add(() => {
      animate(
        ".hero-inner > .kicker,.hero-inner h1,.hero-inner > p,.hero-inner .actions",
        {
          opacity: [0, 1],
          translateY: [16, 0],
          delay: stagger(75),
          duration: 550,
          ease: "out(3)",
        },
      );
      animate(".reading", {
        scale: [0.94, 1],
        opacity: [0, 1],
        translateY: [12, 0],
        delay: 240,
        duration: 480,
        ease: "out(3)",
      });
      animate(".reading-row path[stroke]", {
        strokeDashoffset: [150, 0],
        delay: 480,
        duration: 950,
        ease: "out(3)",
      });
    });
    return () => {
      reveal.disconnect();
      scope.revert();
    };
  }, [reduced]);

  useLayoutEffect(() => {
    const last = previous.current;
    previous.current = photo;
    if (last === photo || reduced) return;
    // Keep the outgoing photo opaque until the incoming photo can be painted.
    const images = root.current.querySelectorAll(".scene img");
    const scope = createScope({ root });
    let cancelled = false;
    const outgoing = images[last];
    outgoing.style.opacity = "1";
    outgoing.style.zIndex = "2";
    images[photo]
      .decode()
      .then(() => {
        if (cancelled) return;
        scope.add(() => {
          animate(outgoing, { opacity: 0, duration: 780, ease: "inOut(2)" });
        });
      })
      .catch(() => {
        if (!cancelled) {
          setPaused(true);
          setPhoto(last);
        }
      });
    return () => {
      cancelled = true;
      scope.revert();
      outgoing.style.removeProperty("opacity");
      outgoing.style.removeProperty("z-index");
    };
  }, [photo, reduced]);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setPhoto((i) => (i + 1) % count), 7500);
    return () => clearTimeout(timer);
  }, [playing, photo, count]);

  const drift = useRef(null);
  useLayoutEffect(() => {
    if (reduced) return;
    const scope = createScope({ root }).add(() => {
      drift.current = animate(".scene-inner", {
        scale: [1, 1.065],
        duration: 13000,
        alternate: true,
        loop: true,
        autoplay: false,
        ease: "inOut(2)",
      });
    });
    return () => {
      drift.current = null;
      scope.revert();
    };
  }, [reduced]);
  useEffect(() => {
    if (playing) drift.current?.play();
    else drift.current?.pause();
  }, [playing]);
  function slide(direction) {
    setPaused(true);
    setPhoto((i) => (i + direction + count) % count);
  }
  return { root, photo, slide, paused, reduced, setPaused };
}
