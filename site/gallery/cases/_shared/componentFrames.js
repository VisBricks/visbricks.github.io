// A frame belongs to the chart node, so it follows the chart when it is moved or resized.
export function frameGalleryCharts(nodes) {
  for (const node of nodes) {
    if (node.galleryFrame || node.chartSpec) {
      node.galleryFrame = true;
    } else if (node.children) {
      frameGalleryCharts(node.children);
    }
  }
}

function frameAttributes(node) {
  const brown = node.galleryFrame === "light-brown";
  const plot = brown && node.chartSpec?.plotArea;
  const padding = 8;
  return {
    class: "gallery-component-frame",
    x: plot ? Number(plot.x) - padding : 0,
    y: plot ? Number(plot.y) - padding : 0,
    width: plot ? Number(plot.width) + 2 * padding : Number(node.width),
    height: plot ? Number(plot.height) + 2 * padding : Number(node.height),
    rx: 6, fill: brown ? "#f0e3d5" : "#fff", stroke: brown ? "#bc9f82" : "#ccd2cf", "stroke-width": 1,
    "vector-effect": "non-scaling-stroke", "pointer-events": "none",
    "aria-hidden": "true",
  };
}

export function renderGalleryFrame(h, node) {
  return node.galleryFrame ? [h("rect", frameAttributes(node))] : [];
}

export function galleryFrameMarkup(node) {
  if (!node.galleryFrame) return "";
  const attributes = Object.entries(frameAttributes(node)).map(([key, value]) => `${key}="${value}"`);
  return `<rect ${attributes.join(" ")} />`;
}
