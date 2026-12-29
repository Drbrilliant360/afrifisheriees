import { useEffect } from "react";
import { animate, createScope } from "animejs";

const hoverTargets =
  ".farm-btn, .controls button, .link, .primary, .services a";
const pressTargets =
  hoverTargets + ", .options button, .tabs button, .nav, .task";

// Each short-lived scope restores the original inline styles on completion or cancellation.
export function useButtonMotion(route) {
  useEffect(() => {
    const root = document.getElementById("root");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const hover = matchMedia("(hover: hover) and (pointer: fine)");
    const running = new Map();
    let disposed = false;
    function stop(target) {
      running.get(target)?.revert();
      running.delete(target);
    }
    function play(target, properties, duration = 180, hold = false) {
      if (!target || reduce.matches) return;
      stop(target);
      const scope = createScope({ root });
      running.set(target, scope);
      scope.add(() => {
        animate(target, {
          ...properties,
          duration,
          ease: "out(3)",
          onComplete: () => {
            if (!hold && running.get(target) === scope) stop(target);
          },
        });
      });
    }
    function point(event) {
      if (!hover.matches || event.pointerType !== "mouse" || reduce.matches)
        return;
      const button = event.target.closest(hoverTargets);
      if (
        !button ||
        (event.relatedTarget instanceof Node &&
          button.contains(event.relatedTarget)) ||
        button.disabled
      )
        return;
      const icon = button.querySelector("svg");
      if (!icon || button.matches(".playback")) return;
      const entering = event.type === "pointerover";
      if (!entering) {
        if (!running.has(icon)) return;
        const previous = getComputedStyle(icon).transform;
        stop(icon);
        if (previous === "none") return;
        const matrix = new DOMMatrix(previous);
        play(
          icon,
          { translateX: [matrix.e, 0], translateY: [matrix.f, 0] },
          150,
        );
        return;
      }
      const down = button.matches(".outlined");
      const left = button.matches(
        ".controls button[aria-label='Previous farm photo']",
      );
      const up = button.matches(".dashboard");
      const lift = button.matches(".primary, .services a");
      play(
        icon,
        {
          translateX: down || lift ? 0 : left ? -3 : 3,
          translateY: down ? 3 : up || lift ? -3 : 0,
        },
        180,
        true,
      );
    }
    function activate(event) {
      if (!event.detail || reduce.matches) return;
      const button = event.target.closest(pressTargets);
      if (!button || button.disabled) return;
      if (button.matches(".options button,.tabs button,.task")) {
        const wasSelected = button.getAttribute("aria-pressed");
        requestAnimationFrame(() => {
          if (
            disposed ||
            !button.isConnected ||
            button.getAttribute("aria-pressed") === wasSelected
          )
            return;
          if (button.matches(".task")) {
            play(button.querySelector(".box"), { scale: [0.8, 1.12, 1] }, 240);
          } else {
            play(button.querySelector("svg"), { scale: [0.84, 1] }, 180);
            play(
              button.closest("#products")?.querySelector(".block-pair"),
              { opacity: [0.65, 1], y: [6, 0] },
              220,
            );
            if (button.closest(".tabs")) play(button, { y: [2, 0] }, 160);
          }
        });
      } else {
        play(button, { scale: [0.975, 1] }, 160);
      }
    }
    function clear() {
      for (const target of running.keys()) stop(target);
    }
    root.addEventListener("pointerover", point);
    root.addEventListener("pointerout", point);
    root.addEventListener("click", activate, true);
    reduce.addEventListener("change", clear);
    window.addEventListener("blur", clear);
    return () => {
      disposed = true;
      root.removeEventListener("pointerover", point);
      root.removeEventListener("pointerout", point);
      root.removeEventListener("click", activate, true);
      reduce.removeEventListener("change", clear);
      window.removeEventListener("blur", clear);
      clear();
    };
  }, [route]);
}
