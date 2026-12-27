// A winding sandy trail drawn behind a list of level nodes (Sekolah chapters, game levels), like a path
// across an island. Positions are measured from the real nodes, so it follows whatever layout CSS gives
// them and is redrawn when the list resizes. Decorative only (aria-hidden); the list stays the real UI.

const NS = "http://www.w3.org/2000/svg";

/** Smooth path through points (Catmull-Rom → cubic Bézier). Exported for tests. */
export function smoothPath(pts) {
  if (!pts.length) return "";
  if (pts.length === 1) return `M${pts[0][0]} ${pts[0][1]}`;
  let d = `M${r(pts[0][0])} ${r(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${r(c1[0])} ${r(c1[1])} ${r(c2[0])} ${r(c2[1])} ${r(p2[0])} ${r(p2[1])}`;
  }
  return d;
}
const r = (n) => Math.round(n * 10) / 10;

/**
 * Draw (and keep in sync) a trail behind `list`, through the centre of each `nodeSel` element.
 * `doneCount`: how many nodes from the start are completed — that part of the trail is coloured in.
 * Returns a cleanup function.
 */
export function mountTrail(list, nodeSel, { doneCount = 0 } = {}) {
  if (!list || typeof ResizeObserver === "undefined") return () => {};
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "trail");
  svg.setAttribute("aria-hidden", "true");
  list.classList.add("has-trail");
  list.prepend(svg);
  const draw = () => {
    if (!list.isConnected) return;
    const box = list.getBoundingClientRect();
    const pts = [...list.querySelectorAll(nodeSel)].map((n) => {
      const b = n.getBoundingClientRect();
      return [b.left - box.left + b.width / 2, b.top - box.top + b.height / 2];
    });
    if (pts.length < 2 || !box.width) { svg.innerHTML = ""; return; }
    svg.setAttribute("width", box.width);
    svg.setAttribute("height", box.height);
    svg.setAttribute("viewBox", `0 0 ${r(box.width)} ${r(box.height)}`);
    const all = smoothPath(pts);
    const done = doneCount > 0 ? smoothPath(pts.slice(0, Math.min(pts.length, doneCount + 1))) : "";
    svg.innerHTML = `<path class="tr-edge" d="${all}"/><path class="tr-sand" d="${all}"/>${done ? `<path class="tr-done" d="${done}"/>` : ""}<path class="tr-dash" d="${all}"/>`;
  };
  const ro = new ResizeObserver(() => requestAnimationFrame(draw));
  ro.observe(list);
  requestAnimationFrame(draw);
  // node entry animations move them for ~0.5 s; redraw once they settle
  const t = setTimeout(draw, 700);
  return () => { ro.disconnect(); clearTimeout(t); svg.remove(); list.classList.remove("has-trail"); };
}
