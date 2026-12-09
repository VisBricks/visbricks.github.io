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
  return {
    class: "gallery-component-frame",
    x: 0, y: 0, width: Number(node.width), height: Number(node.height), rx: 6,
    fill: "#fff", stroke: "#ccd2cf", "stroke-width": 1,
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
