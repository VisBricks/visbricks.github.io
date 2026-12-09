import { configureShowcase } from "./configureCase.js";
export async function configureTrafficDashboard(context, definition, compose = true) {
 const { canvasNodes, findCanvasNode, renderChartNode, registerChartRelationship, executeComposition,
 createFacetFromFields, setSelection, nextTick, canvasRef, getCanvasNodeListBounds, viewPan, viewZoom, clamp, MIN_ZOOM, MAX_ZOOM } = context;
 if (!await configureShowcase(context, { ...definition, compositions: [] }, false)) return false;
 const nodes = new Map();
 for (const b of definition.blocks) {
  const n = canvasNodes.value.find(n => n.name === b.name);
  if (!n?.chartSpec) throw new Error(`Missing dashboard block: ${b.id}`);
  if (b.visual) n.chartSpec.markGroups = [{ id: `mark-group:${n.id}:${b.visual.role}`, chartId: n.id, role: b.visual.role, memberKeys: [], allowOverrides: true, sharedConfig: b.visual.config }];
  renderChartNode(n); registerChartRelationship(n); nodes.set(b.id, n);
 }
 if (compose) {
  for (const op of definition.compositions.filter(op => op.type === "concat")) {
   const target = nodes.get(op.target), source = nodes.get(op.source);
   setSelection([target.id, source.id]);
   if (!executeComposition("concat", false, op.sharedChannels, op.direction, op.position, target.id, source.id)) throw new Error(`Glyph ring concat failed: ${op.source}`);
  }
  const rings = definition.glyph.rings.map(id => nodes.get(id));
  setSelection(rings.map(n => n.id));
  if (!createFacetFromFields(rings[0].id, definition.glyph.facet)) throw new Error("Unable to facet the complete three-ring glyph");
  const root = canvasNodes.value.find(n => n.compositionSpec?.type === "facet");
  if (!root || root.children?.length !== definition.glyph.expectedGlyphs) throw new Error("Expected six complete host glyph cells");
  root.name = "Host temporal fingerprints · three rings per glyph";
  root.x = definition.glyph.frame.x; root.y = definition.glyph.frame.y;
 }
 setSelection([]); await nextTick(); await nextTick();
 const bounds = getCanvasNodeListBounds(canvasNodes.value), frame = canvasRef.value?.getBoundingClientRect();
 if (bounds && frame) { const z = clamp(Math.min((frame.width - 100) / bounds.width, (frame.height - 100) / bounds.height), MIN_ZOOM, MAX_ZOOM);
  viewZoom.value = z; viewPan.value = { x: (frame.width - bounds.width * z) / 2 - bounds.minX * z, y: (frame.height - bounds.height * z) / 2 - bounds.minY * z }; }
 return true;
}
