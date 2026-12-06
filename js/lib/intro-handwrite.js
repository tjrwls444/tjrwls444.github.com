import {
  DEFAULT_HANDWRITE,
  buildHandwritePlan,
  buildPathDrawnFill,
  buildPathStrokePrepare,
} from "./intro-handwrite.logic.js";

/**
 * @param {SVGElement} path
 * @param {Record<string, string>} styles
 */
const applyPathStyles = (path, styles) => {
  Object.entries(styles).forEach(([key, value]) => {
    path.style[key] = value;
  });
};

/**
 * @param {ParentNode} root
 * @returns {SVGPathElement[]}
 */
export const collectIntroTaglinePaths = (root) =>
  [...root.querySelectorAll("[data-intro-tagline-mount] svg path")].filter(
    (node) => node instanceof SVGPathElement
  );

/**
 * @param {SVGPathElement[]} paths
 * @param {number} [strokeWidth]
 * @returns {number[]}
 */
export const prepareIntroHandwritePaths = (
  paths,
  strokeWidth = DEFAULT_HANDWRITE.strokeWidth
) =>
  paths.map((path) => {
    const length = path.getTotalLength();
    path.setAttribute("vector-effect", "non-scaling-stroke");
    applyPathStyles(path, buildPathStrokePrepare(length, strokeWidth));
    path.style.fillOpacity = "0";
    path.style.strokeOpacity = "1";
    return length;
  });

/**
 * @param {SVGPathElement} path
 * @param {{ delayMs: number, durationMs: number, length: number, fillMs: number }} step
 * @returns {Promise<void>}
 */
const animateStrokeThenFill = (path, step) =>
  new Promise((resolve) => {
    const settle = () => {
      applyPathStyles(path, buildPathDrawnFill());
      path.style.fillOpacity = "";
      path.style.strokeOpacity = "";
      resolve();
    };

    const strokeAnim = path.animate(
      [
        { strokeDashoffset: step.length },
        { strokeDashoffset: 0 },
      ],
      {
        delay: step.delayMs,
        duration: step.durationMs,
        easing: "cubic-bezier(0.37, 0, 0.18, 1)",
        fill: "forwards",
      }
    );

    strokeAnim.finished
      .then(() => {
        path.style.fill = "currentColor";
        const fillAnim = path.animate(
          [
            { fillOpacity: 0, strokeOpacity: 1 },
            { fillOpacity: 1, strokeOpacity: 0 },
          ],
          {
            duration: step.fillMs,
            easing: "ease-out",
            fill: "forwards",
          }
        );
        return fillAnim.finished;
      })
      .then(settle)
      .catch(settle);
  });

/**
 * 마운트 직후 획을 숨겨 reveal 전에 글자가 보이지 않게 한다.
 * @param {ParentNode} root
 */
export const prepIntroHandwriteBeforeReveal = (root) => {
  const paths = collectIntroTaglinePaths(root);
  if (paths.length === 0) return;
  prepareIntroHandwritePaths(paths);
};

/**
 * 한 획씩 stroke → fill 손글씨 연출. 완료까지 await.
 * @param {ParentNode} root
 * @param {{ reducedMotion?: boolean }} [options]
 * @returns {Promise<boolean>} path 연출 성공 여부
 */
export const playIntroHandwrite = async (root, options = {}) => {
  const paths = collectIntroTaglinePaths(root);
  if (paths.length === 0) return false;

  if (options.reducedMotion) {
    paths.forEach((path) => {
      applyPathStyles(path, buildPathDrawnFill());
      path.style.fillOpacity = "";
      path.style.strokeOpacity = "";
    });
    return true;
  }

  const lengths = prepareIntroHandwritePaths(paths);
  const plan = buildHandwritePlan(lengths);
  await Promise.all(
    plan.steps.map((step) => animateStrokeThenFill(paths[step.index], step))
  );
  return true;
};
