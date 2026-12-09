import { configureShowcase } from "./configureCase.js";
import { frameGalleryCharts } from "./componentFrames.js";
export async function configureHierarchyProfiles(context, definition, compose = true) {
 const { canvasNodes, canvasRef, chartDrilldown, nextTick, nodeLocalToSelectionScopePoint, compositionDropZoneAtPoint,
 enterNestedDropLevel, commitCompositionDrop, toSelectionScopePoint, updateNestedPosition, updateNestedChildScale,
 closeNestedPositionEditor, editingCompositionId, nestedDropPath, axisBindingTarget, scheduleNestedChildLayout,
 renderChartNode, registerChartRelationship, setSelection, getCanvasNodeListBounds, viewZoom, viewPan, clamp, MIN_ZOOM, MAX_ZOOM } = context;
 const base = { ...definition, compositions: [] };
 if (!await configureShowcase(context, base, false)) return false;
 const tree = canvasNodes.value.find(n => n.name === definition.blocks[0].name);
 const profile = canvasNodes.value.find(n => n.name === definition.blocks[1].name);
 if (!tree?.chartSpec || !profile?.chartSpec) throw new Error("VA profile blocks unavailable");
 tree.chartSpec.markGroups = [{ id: `mark-group:${tree.id}:node`, chartId: tree.id, role: "node", memberKeys: [], allowOverrides: true,
  sharedConfig: { treeDirection: "right", nodeLabelsVisible: true, leafLabelsVisible: true, size: 4 } }];
 const mapping = profile.chartSpec.profileColorMapping;
 if (mapping) {
  delete profile.chartSpec.profileColorMapping;
  profile.chartSpec.markGroups = [{ id: `mark-group:${profile.id}:bar`, chartId: profile.id, role: "bar", memberKeys: [], allowOverrides: true,
   sharedConfig: { colorMapping: mapping, opacity: 1 } }];
 }
 renderChartNode(tree); registerChartRelationship(tree); renderChartNode(profile); registerChartRelationship(profile);
 await nextTick();
 if (compose) {
  const plot = tree.chartSpec.plotArea;
  if (!plot) throw new Error("Hierarchy plot unavailable");
  const portal = nodeLocalToSelectionScopePoint(tree, { x: plot.x + plot.width / 2, y: plot.y + plot.height / 2 });
  const enter = compositionDropZoneAtPoint(portal, profile.id);
  if (!enter || !enterNestedDropLevel(enter)) throw new Error("Unable to enter hierarchy node level");
  await nextTick();
  const element = canvasRef.value?.querySelector(`[data-node-id="${tree.id}"]`);
  const mark = element?.querySelector(`[data-chart-id="${tree.id}"][data-mark-role="node"] circle`);
  const rect = mark?.getBoundingClientRect();
  if (!rect) throw new Error("Hierarchy node target unavailable");
  const point = toSelectionScopePoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
  const zone = compositionDropZoneAtPoint(point, profile.id);
  if (zone?.type !== "nested" || zone.nestedTargets?.length !== definition.profileCount || !commitCompositionDrop(zone, profile.id)) {
   throw new Error(`Unable to nest profiles on ${definition.profileCount} hierarchy nodes (${zone?.nestedTargets?.length ?? 0} available)`);
  }
  updateNestedPosition({ offset: definition.nestedOffset, retainParent: true });
  updateNestedChildScale(profile.id, definition.profileDiameter / 360);
  closeNestedPositionEditor(); editingCompositionId.value = null;
  scheduleNestedChildLayout(); await nextTick(); await nextTick();
 }
 setSelection([]); chartDrilldown.value = null; nestedDropPath.value = []; axisBindingTarget.value = null;
 const bounds = getCanvasNodeListBounds(canvasNodes.value);
 const frame = canvasRef.value?.getBoundingClientRect();
 if (bounds && frame) {
  const z = clamp(Math.min((frame.width - 100) / bounds.width, (frame.height - 100) / bounds.height), MIN_ZOOM, MAX_ZOOM);
  viewZoom.value = z; viewPan.value = { x: (frame.width - bounds.width * z) / 2 - bounds.minX * z, y: (frame.height - bounds.height * z) / 2 - bounds.minY * z };
 }
 frameGalleryCharts(canvasNodes.value);
 return true;
}
