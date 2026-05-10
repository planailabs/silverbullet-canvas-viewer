export function viewer(): { html: string } {
  return {
    html: `
<html>
<head>
<style>
:root {
  --canvas-bg: #f5f5f5;
  --group-border: #c0c0c0;
  --group-bg: rgba(200, 200, 200, 0.15);
  --group-label-color: #666;
  --node-bg: #ffffff;
  --node-border: #ddd;
  --node-shadow: rgba(0,0,0,0.08);
  --node-title-color: #333;
  --node-meta-color: #888;
  --edge-color: #888;
  --edge-hover: #555;
  --text-color: #333;
  --link-color: #4a9eff;
  --accent: #4a9eff;
  --accent-bg: rgba(74, 158, 255, 0.1);
  --toolbar-bg: rgba(255,255,255,0.95);
  --toolbar-border: #ddd;
  --toolbar-text: #333;
  --zoom-text: #666;
  --menu-bg: #fff;
  --menu-border: #ddd;
  --menu-hover: #f0f0f0;
  --menu-text: #333;
  --drag-shadow: rgba(0,0,0,0.15);
  --grid-dot: rgba(0,0,0,0.08);
  --snap-color: #e63946;
}
html[data-theme="dark"] {
  --canvas-bg: #1e1e1e;
  --group-border: #444;
  --group-bg: rgba(80, 80, 80, 0.15);
  --group-label-color: #999;
  --node-bg: #2d2d2d;
  --node-border: #444;
  --node-shadow: rgba(0,0,0,0.3);
  --node-title-color: #e0e0e0;
  --node-meta-color: #888;
  --edge-color: #666;
  --edge-hover: #aaa;
  --text-color: #ddd;
  --link-color: #6ab0ff;
  --accent: #6ab0ff;
  --accent-bg: rgba(106, 176, 255, 0.1);
  --toolbar-bg: rgba(40,40,40,0.95);
  --toolbar-border: #555;
  --toolbar-text: #ddd;
  --zoom-text: #999;
  --menu-bg: #2d2d2d;
  --menu-border: #444;
  --menu-hover: #3a3a3a;
  --menu-text: #ddd;
  --drag-shadow: rgba(0,0,0,0.4);
  --grid-dot: rgba(255,255,255,0.06);
  --snap-color: #ff6b6b;
}
html, body {
  margin: 0; padding: 0; width: 100%; height: 100%;
  overflow: hidden;
  background: var(--canvas-bg);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
#canvas-viewport {
  width: 100%; height: 100%; overflow: hidden; position: relative; cursor: grab;
  background-image: radial-gradient(var(--grid-dot) 1px, transparent 1px);
  background-size: 20px 20px;
}
#canvas-viewport.is-panning { cursor: grabbing; }
#canvas-world { position: absolute; transform-origin: 0 0; }

/* Snap lines */
#snap-lines { position: absolute; top: 0; left: 0; pointer-events: none; overflow: visible; z-index: 60; }
#snap-lines line { stroke: var(--snap-color); stroke-width: 1; stroke-dasharray: 4 3; opacity: 0.8; }
#snap-lines circle { fill: var(--snap-color); opacity: 0.8; }

/* Empty placeholder */
#canvas-placeholder {
  position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%);
  text-align: center; color: var(--node-meta-color); font-size: 14px;
  pointer-events: none; display: none;
}
#canvas-placeholder .placeholder-title { font-size: 18px; font-weight: 600; margin-bottom: 8px; }
#canvas-placeholder kbd {
  background: var(--node-bg); border: 1px solid var(--node-border); border-radius: 3px;
  padding: 2px 6px; font-size: 12px; font-family: inherit;
}

/* Edges */
#edges-layer { position: absolute; top: 0; left: 0; pointer-events: none; overflow: visible; }
#edges-layer path.edge-display { fill: none; stroke: var(--edge-color); stroke-width: 2; pointer-events: none; }
#edges-layer path.edge-display.is-selected { stroke: var(--accent); stroke-width: 3; }
#edges-layer path.edge-interaction { fill: none; stroke: transparent; stroke-width: 16; pointer-events: stroke; cursor: pointer; }
#edges-layer polygon.edge-arrow { fill: var(--edge-color); pointer-events: none; }
#edges-layer polygon.edge-arrow.is-selected { fill: var(--accent); }
#edges-layer .edge-label { font-size: 12px; fill: var(--text-color); text-anchor: middle; pointer-events: none; }
/* Temp edge while connecting */
#edges-layer path.edge-temp { fill: none; stroke: var(--accent); stroke-width: 2; stroke-dasharray: 6 3; pointer-events: none; }

/* Nodes shared */
.canvas-node {
  position: absolute; box-sizing: border-box; user-select: none;
}
.canvas-node.is-selected { outline: 2px solid var(--accent); outline-offset: 1px; }
.canvas-node.is-dragging { box-shadow: 0 4px 16px var(--drag-shadow); z-index: 50 !important; opacity: 0.9; }

/* Groups */
.canvas-group {
  border: 2px dashed var(--group-border); border-radius: 8px; background: var(--group-bg);
}
.canvas-group-label {
  position: absolute; top: -10px; left: 12px; background: var(--canvas-bg);
  padding: 0 8px; font-size: 13px; font-weight: 600; color: var(--group-label-color);
  letter-spacing: 0.02em; text-transform: uppercase; white-space: nowrap;
}
.canvas-group-label[contenteditable="true"] {
  outline: 1px solid var(--accent); border-radius: 2px; min-width: 40px;
}

/* File nodes */
.canvas-node-file {
  background: var(--node-bg); border: 1px solid var(--node-border); border-radius: 6px;
  box-shadow: 0 1px 4px var(--node-shadow); overflow: hidden; display: flex; flex-direction: column;
}
.canvas-node-file .node-header { padding: 10px 12px 6px; border-bottom: 1px solid var(--node-border); flex-shrink: 0; }
.canvas-node-file .node-title { font-size: 13px; font-weight: 600; color: var(--node-title-color); margin: 0; line-height: 1.3; word-break: break-word; }
.canvas-node-file .node-path { font-size: 11px; color: var(--node-meta-color); margin-top: 2px; font-family: monospace; word-break: break-all; }
.canvas-node-file .node-body { padding: 8px 12px; flex: 1; overflow: hidden; font-size: 12px; color: var(--text-color); line-height: 1.5; }
.canvas-node-file .node-body p { margin: 0 0 4px; }
.canvas-node-file .node-icon { display: inline-block; width: 14px; height: 14px; margin-right: 4px; vertical-align: -2px; opacity: 0.5; }

/* Text nodes */
.canvas-node-text {
  background: var(--node-bg); border: 1px solid var(--node-border); border-radius: 6px;
  box-shadow: 0 1px 4px var(--node-shadow); padding: 12px; overflow: hidden;
  font-size: 13px; color: var(--text-color); line-height: 1.5;
}
.canvas-node-text.is-editing { overflow: auto; }
.canvas-node-text .text-edit {
  width: 100%; height: 100%; border: none; outline: none; resize: none;
  background: transparent; color: var(--text-color); font: inherit; line-height: inherit;
}
.canvas-node-text h1, .canvas-node-text h2, .canvas-node-text h3 { margin: 0 0 4px; color: var(--node-title-color); }
.canvas-node-text h1 { font-size: 18px; } .canvas-node-text h2 { font-size: 15px; } .canvas-node-text h3 { font-size: 13px; }
.canvas-node-text p { margin: 0 0 6px; }
.canvas-node-text ul, .canvas-node-text ol { margin: 0 0 6px; padding-left: 20px; }
.canvas-node-text code { background: rgba(128,128,128,0.15); padding: 1px 4px; border-radius: 3px; font-size: 12px; }

/* Link nodes */
.canvas-node-link {
  background: var(--node-bg); border: 1px solid var(--node-border); border-radius: 6px;
  box-shadow: 0 1px 4px var(--node-shadow); overflow: hidden;
  display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 12px;
}
.canvas-node-link .link-icon { font-size: 24px; margin-bottom: 8px; opacity: 0.5; }
.canvas-node-link .link-url { font-size: 12px; color: var(--link-color); text-decoration: none; text-align: center; word-break: break-all; }

/* Color variants */
.canvas-color-1 { border-color: #e63946 !important; }
.canvas-color-2 { border-color: #f4a261 !important; }
.canvas-color-3 { border-color: #e9c46a !important; }
.canvas-color-4 { border-color: #2a9d8f !important; }
.canvas-color-5 { border-color: #264653 !important; }
.canvas-color-6 { border-color: #7b2cbf !important; }

/* Resize handles */
.resize-handle {
  position: absolute; background: var(--accent); border: 1px solid white;
  width: 8px; height: 8px; border-radius: 2px; z-index: 10; display: none;
}
.canvas-node.is-selected .resize-handle { display: block; }
.rh-tl { top: -4px; left: -4px; cursor: nwse-resize; }
.rh-tr { top: -4px; right: -4px; cursor: nesw-resize; }
.rh-bl { bottom: -4px; left: -4px; cursor: nesw-resize; }
.rh-br { bottom: -4px; right: -4px; cursor: nwse-resize; }
.rh-t { top: -4px; left: 50%; margin-left: -4px; cursor: ns-resize; }
.rh-b { bottom: -4px; left: 50%; margin-left: -4px; cursor: ns-resize; }
.rh-l { top: 50%; margin-top: -4px; left: -4px; cursor: ew-resize; }
.rh-r { top: 50%; margin-top: -4px; right: -4px; cursor: ew-resize; }

/* Connection points */
.conn-point {
  position: absolute; width: 12px; height: 12px; border-radius: 50%;
  background: var(--accent); border: 2px solid white; z-index: 11;
  cursor: crosshair; opacity: 0; transition: opacity 0.15s;
}
.canvas-node:hover .conn-point, .canvas-node.is-selected .conn-point { opacity: 0.7; }
.conn-point:hover { opacity: 1 !important; transform: scale(1.3); }
.cp-top { top: -6px; left: 50%; margin-left: -6px; }
.cp-bottom { bottom: -6px; left: 50%; margin-left: -6px; }
.cp-left { left: -6px; top: 50%; margin-top: -6px; }
.cp-right { right: -6px; top: 50%; margin-top: -6px; }

/* Rubber band selection */
#selection-rect {
  position: fixed; border: 1px solid var(--accent); background: var(--accent-bg);
  pointer-events: none; z-index: 200; display: none;
}

/* Context menu */
#context-menu {
  position: fixed; background: var(--menu-bg); border: 1px solid var(--menu-border);
  border-radius: 6px; box-shadow: 0 4px 16px rgba(0,0,0,0.15); z-index: 300;
  padding: 4px 0; min-width: 160px; display: none; font-size: 13px;
}
.ctx-item {
  padding: 6px 16px; cursor: pointer; color: var(--menu-text);
  display: flex; align-items: center; gap: 8px;
}
.ctx-item:hover { background: var(--menu-hover); }
.ctx-item.danger { color: #e63946; }
.ctx-sep { height: 1px; background: var(--menu-border); margin: 4px 0; }

/* Toolbar */
#toolbar {
  position: fixed; bottom: 12px; left: 50%; transform: translateX(-50%);
  display: flex; gap: 4px; padding: 4px; background: var(--toolbar-bg);
  border: 1px solid var(--toolbar-border); border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.12); z-index: 100; user-select: none;
}
.tb-btn {
  display: flex; align-items: center; justify-content: center;
  width: 32px; height: 32px; border: none; background: transparent;
  border-radius: 6px; cursor: pointer; color: var(--toolbar-text);
  font-size: 16px; transition: background 0.15s;
}
.tb-btn:hover { background: rgba(128,128,128,0.15); }
.tb-btn.is-active { background: var(--accent-bg); color: var(--accent); }
.tb-btn svg { width: 18px; height: 18px; }
#zoom-level {
  display: flex; align-items: center; padding: 0 8px; font-size: 12px;
  color: var(--zoom-text); min-width: 40px; justify-content: center;
}
.tb-sep { width: 1px; background: var(--toolbar-border); margin: 4px 2px; }

/* Drag-to-add buttons */
.tb-drag {
  display: flex; align-items: center; gap: 6px;
  padding: 4px 10px; border: 1px dashed var(--toolbar-border); border-radius: 6px;
  cursor: grab; color: var(--toolbar-text); font-size: 12px; font-weight: 500;
  background: transparent; transition: background 0.15s, border-color 0.15s;
  user-select: none; white-space: nowrap;
}
.tb-drag:hover { background: rgba(128,128,128,0.1); border-color: var(--accent); }
.tb-drag:active { cursor: grabbing; }
.tb-drag svg { width: 14px; height: 14px; flex-shrink: 0; }
#drag-ghost {
  position: fixed; pointer-events: none; z-index: 400;
  background: var(--node-bg); border: 2px dashed var(--accent); border-radius: 6px;
  opacity: 0.7; display: none; padding: 12px 16px; font-size: 13px;
  color: var(--text-color); box-shadow: 0 4px 16px var(--drag-shadow);
}

/* Picker overlay */
#picker-overlay {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.3); z-index: 500; display: none;
  align-items: flex-start; justify-content: center; padding-top: 20vh;
}
#picker-overlay.is-visible { display: flex; }
#picker-box {
  background: var(--menu-bg); border: 1px solid var(--menu-border);
  border-radius: 8px; box-shadow: 0 8px 32px rgba(0,0,0,0.2);
  width: 400px; max-height: 360px; display: flex; flex-direction: column;
  overflow: hidden;
}
#picker-input {
  border: none; border-bottom: 1px solid var(--menu-border); padding: 12px 16px;
  font-size: 14px; background: transparent; color: var(--text-color);
  outline: none; width: 100%; box-sizing: border-box;
}
#picker-list {
  flex: 1; overflow-y: auto; padding: 4px 0;
}
.picker-item {
  padding: 8px 16px; cursor: pointer; font-size: 13px; color: var(--menu-text);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.picker-item:hover, .picker-item.is-active { background: var(--menu-hover); }
.picker-item .picker-path { color: var(--node-meta-color); font-size: 11px; margin-left: 8px; }

/* Minimap */
#minimap {
  position: fixed; bottom: 56px; right: 12px; width: 180px; height: 120px;
  background: var(--toolbar-bg); border: 1px solid var(--toolbar-border);
  border-radius: 6px; box-shadow: 0 2px 8px rgba(0,0,0,0.12);
  z-index: 100; overflow: hidden;
}
#minimap-canvas { width: 100%; height: 100%; }

/* Animated zoom */
#canvas-world.is-animating { transition: transform 0.3s cubic-bezier(0.16,1,0.3,1); }

/* Zoomed out: hide labels & text content */
#canvas-viewport.is-zoomed-out .canvas-group-label { display: none; }
#canvas-viewport.is-zoomed-out .node-body { display: none; }
#canvas-viewport.is-zoomed-out .canvas-node-text { font-size: 0; }
#canvas-viewport.is-zoomed-out .node-path { display: none; }

/* Read-only overlay */
#canvas-viewport.is-readonly { cursor: default; }
#canvas-viewport.is-readonly .conn-point,
#canvas-viewport.is-readonly .resize-handle { display: none !important; }

/* Export overlay */
#export-overlay {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5); z-index: 600; display: none;
  align-items: center; justify-content: center;
}
#export-overlay.is-visible { display: flex; }
#export-box {
  background: var(--menu-bg); border-radius: 8px; padding: 24px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.3); text-align: center; max-width: 400px;
}
#export-box canvas { max-width: 100%; border: 1px solid var(--menu-border); border-radius: 4px; margin: 12px 0; }
#export-box button {
  padding: 8px 20px; border: none; border-radius: 4px; cursor: pointer;
  font-size: 13px; margin: 4px;
}
#export-download { background: var(--accent); color: white; }
#export-close { background: var(--menu-border); color: var(--menu-text); }
</style>

<script type="module">
// ===================== STATE =====================
const S = {
  canvas: null,
  zoom: 1, panX: 0, panY: 0,
  isPanning: false, startX: 0, startY: 0, startPanX: 0, startPanY: 0,
  bounds: { minX: 0, minY: 0, maxX: 0, maxY: 0 },
  // Edit state
  selected: new Set(),       // node IDs
  selectedEdges: new Set(),  // edge IDs
  dragging: null,            // { nodeIds, startPositions: [{id, x, y}], mx, my }
  resizing: null,            // { nodeId, handle, startRect, mx, my }
  connecting: null,          // { fromNode, fromSide, mx, my }
  rubberBand: null,          // { x, y } viewport coords of start
  editing: null,             // { nodeId, field } - inline editing
  dirty: false,
  nodeEls: new Map(),        // id -> DOM element
  edgeEls: new Map(),        // id -> { inter, disp, arrow, label }
  // Undo/redo
  undoStack: [],
  redoStack: [],
  // Snapping
  snapEnabled: true,
  snapGrid: 20,
  snapThreshold: 8,
  clipboard: null,           // { nodes, edges } for copy/paste
  dragCreate: null,          // { type, label } - dragging from toolbar to create
};

let idCounter = 0;
function genId() { return "n" + Date.now().toString(36) + (idCounter++).toString(36); }

// ===================== TRANSFORM =====================
function applyTransform() {
  document.getElementById("canvas-world").style.transform =
    \`translate(\${S.panX}px, \${S.panY}px) scale(\${S.zoom})\`;
  document.getElementById("zoom-level").textContent = Math.round(S.zoom * 100) + "%";
  updateZoomClass();
  updateMinimap();
}
function zoomTo(z, cx, cy) {
  const old = S.zoom;
  z = Math.max(0.05, Math.min(5, z));
  S.panX = cx - (cx - S.panX) * (z / old);
  S.panY = cy - (cy - S.panY) * (z / old);
  S.zoom = z;
  applyTransform();
}
function fitToContent() {
  const vp = document.getElementById("canvas-viewport");
  const b = S.bounds; const pad = 60;
  const cw = b.maxX - b.minX + pad * 2;
  const ch = b.maxY - b.minY + pad * 2;
  if (cw <= 0 || ch <= 0) return;
  S.zoom = Math.min(vp.clientWidth / cw, vp.clientHeight / ch, 1);
  S.panX = (vp.clientWidth - cw * S.zoom) / 2 - (b.minX - pad) * S.zoom;
  S.panY = (vp.clientHeight - ch * S.zoom) / 2 - (b.minY - pad) * S.zoom;
  applyTransform();
}
function viewportToWorld(vx, vy) {
  return { x: (vx - S.panX) / S.zoom, y: (vy - S.panY) / S.zoom };
}

// ===================== DIRTY / SAVE =====================
function markDirty() {
  if (!S.dirty) {
    S.dirty = true;
    globalThis.silverbullet.sendMessage("file-changed");
  }
}
function serializeCanvas() {
  const c = S.canvas;
  return new TextEncoder().encode(JSON.stringify(c, null, "\\t"));
}
function doSave() {
  if (!S.canvas) return;
  globalThis.silverbullet.sendMessage("file-saved", { data: serializeCanvas() });
  S.dirty = false;
}
// SilverBullet asks us to save
globalThis.silverbullet.addEventListener("request-save", () => doSave());

// ===================== UNDO / REDO =====================
function saveSnapshot() {
  S.undoStack.push(JSON.stringify(S.canvas));
  if (S.undoStack.length > 50) S.undoStack.shift();
  S.redoStack.length = 0;
}
function undo() {
  if (S.undoStack.length === 0) return;
  S.redoStack.push(JSON.stringify(S.canvas));
  const prev = JSON.parse(S.undoStack.pop());
  S.canvas = prev;
  renderCanvas(prev);
  markDirty();
}
function redo() {
  if (S.redoStack.length === 0) return;
  S.undoStack.push(JSON.stringify(S.canvas));
  const next = JSON.parse(S.redoStack.pop());
  S.canvas = next;
  renderCanvas(next);
  markDirty();
}

// ===================== SNAPPING =====================
function snapValue(val, others, threshold) {
  // Snap to grid
  const gridSnap = Math.round(val / S.snapGrid) * S.snapGrid;
  if (Math.abs(val - gridSnap) < threshold) return { val: gridSnap, snapped: true, target: gridSnap };
  // Snap to other objects
  for (const o of others) {
    if (Math.abs(val - o) < threshold) return { val: o, snapped: true, target: o };
  }
  return { val, snapped: false, target: null };
}
function getSnapTargets(draggedIds) {
  const xs = [], ys = [];
  for (const n of S.canvas.nodes) {
    if (draggedIds.has(n.id)) continue;
    xs.push(n.x, n.x + n.width, n.x + n.width / 2);
    ys.push(n.y, n.y + n.height, n.y + n.height / 2);
  }
  return { xs, ys };
}
function snapNode(node, targets) {
  if (!S.snapEnabled) return { lines: [] };
  const th = S.snapThreshold;
  const lines = [];
  // Try snapping left, center, right
  const edges = [
    { val: node.x, type: "left" },
    { val: node.x + node.width / 2, type: "cx" },
    { val: node.x + node.width, type: "right" },
  ];
  for (const e of edges) {
    const r = snapValue(e.val, targets.xs, th);
    if (r.snapped) {
      const delta = r.val - e.val;
      node.x += delta;
      lines.push({ axis: "x", pos: r.val });
      break;
    }
  }
  // Try snapping top, center, bottom
  const vedges = [
    { val: node.y, type: "top" },
    { val: node.y + node.height / 2, type: "cy" },
    { val: node.y + node.height, type: "bottom" },
  ];
  for (const e of vedges) {
    const r = snapValue(e.val, targets.ys, th);
    if (r.snapped) {
      const delta = r.val - e.val;
      node.y += delta;
      lines.push({ axis: "y", pos: r.val });
      break;
    }
  }
  return { lines };
}
function drawSnapLines(lines) {
  const svg = document.getElementById("snap-lines");
  svg.innerHTML = "";
  const ns = "http://www.w3.org/2000/svg";
  const b = S.bounds;
  const ext = 5000;
  for (const l of lines) {
    const line = document.createElementNS(ns, "line");
    if (l.axis === "x") {
      line.setAttribute("x1", l.pos); line.setAttribute("y1", b.minY - ext);
      line.setAttribute("x2", l.pos); line.setAttribute("y2", b.maxY + ext);
    } else {
      line.setAttribute("x1", b.minX - ext); line.setAttribute("y1", l.pos);
      line.setAttribute("x2", b.maxX + ext); line.setAttribute("y2", l.pos);
    }
    svg.appendChild(line);
  }
}
function clearSnapLines() { document.getElementById("snap-lines").innerHTML = ""; }

// ===================== COPY / PASTE =====================
function copySelected() {
  if (S.selected.size === 0) return;
  const nodeIds = new Set(S.selected);
  const nodes = S.canvas.nodes.filter(n => nodeIds.has(n.id)).map(n => ({ ...n }));
  const edges = S.canvas.edges.filter(e => nodeIds.has(e.fromNode) && nodeIds.has(e.toNode)).map(e => ({ ...e }));
  S.clipboard = { nodes, edges };
}
function pasteClipboard() {
  if (!S.clipboard || S.clipboard.nodes.length === 0) return;
  saveSnapshot();
  const idMap = {};
  const offset = 40;
  clearSelection();
  for (const n of S.clipboard.nodes) {
    const newId = genId();
    idMap[n.id] = newId;
    const clone = { ...n, id: newId, x: n.x + offset, y: n.y + offset };
    S.canvas.nodes.push(clone);
    const el = createNodeEl(clone);
    document.getElementById("canvas-world").appendChild(el);
    S.nodeEls.set(newId, el);
    selectNode(newId, true);
  }
  for (const e of S.clipboard.edges) {
    const ne = { ...e, id: genId(), fromNode: idMap[e.fromNode], toNode: idMap[e.toNode] };
    S.canvas.edges.push(ne);
    renderEdge(ne);
  }
  // Update clipboard offsets for next paste
  S.clipboard.nodes = S.clipboard.nodes.map(n => ({ ...n, x: n.x + offset, y: n.y + offset }));
  recomputeBounds();
  markDirty();
}
function duplicateSelected() {
  copySelected();
  pasteClipboard();
}

// ===================== ZOOM TO SELECTION =====================
function zoomToSelection() {
  if (S.selected.size === 0) return;
  let minX=Infinity, minY=Infinity, maxX=-Infinity, maxY=-Infinity;
  for (const id of S.selected) {
    const n = nodeById(id);
    if (!n) continue;
    minX=Math.min(minX,n.x); minY=Math.min(minY,n.y);
    maxX=Math.max(maxX,n.x+n.width); maxY=Math.max(maxY,n.y+n.height);
  }
  const vp = document.getElementById("canvas-viewport");
  const pad = 60;
  const cw = maxX-minX+pad*2, ch = maxY-minY+pad*2;
  S.zoom = Math.min(vp.clientWidth/cw, vp.clientHeight/ch, 2);
  S.panX = (vp.clientWidth-cw*S.zoom)/2-(minX-pad)*S.zoom;
  S.panY = (vp.clientHeight-ch*S.zoom)/2-(minY-pad)*S.zoom;
  applyTransform();
}

// ===================== HELPERS =====================
function escapeHtml(t) { const d = document.createElement("div"); d.textContent = t; return d.innerHTML; }
function fileTitle(p) {
  if (!p) return "Untitled";
  return p.split("/").pop().replace(/\\.md$/, "").replace(/[-_]/g, " ").replace(/\\b\\w/g, c => c.toUpperCase());
}
function renderBasicMarkdown(text) {
  if (!text) return "";
  let h = text.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  h = h.replace(/^### (.+)$/gm,"<h3>$1</h3>");
  h = h.replace(/^## (.+)$/gm,"<h2>$1</h2>");
  h = h.replace(/^# (.+)$/gm,"<h1>$1</h1>");
  h = h.replace(/\\*\\*(.+?)\\*\\*/g,"<strong>$1</strong>");
  h = h.replace(/\\*(.+?)\\*/g,"<em>$1</em>");
  h = h.replace(/\`([^\`]+)\`/g,"<code>$1</code>");
  h = h.replace(/\\[([^\\]]+)\\]\\(([^)]+)\\)/g,'<a href="$2">$1</a>');
  h = h.replace(/^- (.+)$/gm,"<li>$1</li>");
  h = h.replace(/(<li>.*<\\/li>)/s,"<ul>$1</ul>");
  h = h.split(/\\n\\n+/).map(p => {
    if (p.startsWith("<h") || p.startsWith("<ul")) return p;
    return "<p>" + p.replace(/\\n/g,"<br>") + "</p>";
  }).join("");
  return h;
}
function getCanvasColor(n) {
  const c = {"1":"#e63946","2":"#f4a261","3":"#e9c46a","4":"#2a9d8f","5":"#264653","6":"#7b2cbf"};
  return c[String(n)] || "#888";
}
function nodeById(id) { return S.canvas?.nodes.find(n => n.id === id); }
function edgeById(id) { return S.canvas?.edges.find(e => e.id === id); }

// ===================== EDGE GEOMETRY =====================
function getNodeSidePoint(node, side) {
  const x = node.x, y = node.y, w = node.width, h = node.height;
  switch(side) {
    case "top": return {x:x+w/2, y:y};
    case "bottom": return {x:x+w/2, y:y+h};
    case "left": return {x:x, y:y+h/2};
    case "right": return {x:x+w, y:y+h/2};
    default: return {x:x+w/2, y:y+h/2};
  }
}
function edgePath(from, fromSide, to, toSide) {
  const p1 = getNodeSidePoint(from, fromSide);
  const p2 = getNodeSidePoint(to, toSide);
  const dist = Math.max(Math.abs(p2.x-p1.x), Math.abs(p2.y-p1.y), 50);
  const cv = dist * 0.4;
  const cp1 = {...p1}, cp2 = {...p2};
  if(fromSide==="top") cp1.y-=cv; else if(fromSide==="bottom") cp1.y+=cv;
  else if(fromSide==="left") cp1.x-=cv; else if(fromSide==="right") cp1.x+=cv;
  if(toSide==="top") cp2.y-=cv; else if(toSide==="bottom") cp2.y+=cv;
  else if(toSide==="left") cp2.x-=cv; else if(toSide==="right") cp2.x+=cv;
  return {
    path: \`M \${p1.x} \${p1.y} C \${cp1.x} \${cp1.y}, \${cp2.x} \${cp2.y}, \${p2.x} \${p2.y}\`,
    start: p1, end: p2,
    mid: { x:(p1.x+p2.x)/2, y:(p1.y+p2.y)/2 },
    arrowAngle: Math.atan2(p2.y-cp2.y, p2.x-cp2.x),
  };
}
function arrowPolygon(tip, angle, size) {
  size = size || 8;
  const a1 = angle + Math.PI*0.8, a2 = angle - Math.PI*0.8;
  return \`\${tip.x},\${tip.y} \${tip.x+Math.cos(a1)*size},\${tip.y+Math.sin(a1)*size} \${tip.x+Math.cos(a2)*size},\${tip.y+Math.sin(a2)*size}\`;
}

// ===================== MINIMAP =====================
function updateMinimap() {
  const canvas = document.getElementById("minimap-canvas");
  const vpRect = document.getElementById("canvas-viewport").getBoundingClientRect();
  const ctx = canvas.getContext("2d");
  const b = S.bounds; const pad = 20;
  const cw = b.maxX-b.minX+pad*2, ch = b.maxY-b.minY+pad*2;
  if (cw<=0||ch<=0) return;
  const scale = Math.min(canvas.width/cw, canvas.height/ch);
  const ox = (canvas.width-cw*scale)/2-(b.minX-pad)*scale;
  const oy = (canvas.height-ch*scale)/2-(b.minY-pad)*scale;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if (!S.canvas) return;
  for (const n of S.canvas.nodes) {
    ctx.fillStyle = n.type==="group"?"rgba(128,128,128,0.2)":"rgba(100,150,255,0.4)";
    ctx.strokeStyle = n.type==="group"?"rgba(128,128,128,0.4)":"rgba(100,150,255,0.6)";
    ctx.lineWidth = 1;
    if (n.type==="group") ctx.strokeRect(ox+n.x*scale,oy+n.y*scale,n.width*scale,n.height*scale);
    else ctx.fillRect(ox+n.x*scale,oy+n.y*scale,n.width*scale,n.height*scale);
  }
  ctx.strokeStyle = "rgba(74,158,255,0.8)"; ctx.lineWidth = 2;
  ctx.strokeRect(ox+(-S.panX/S.zoom)*scale, oy+(-S.panY/S.zoom)*scale,
    (vpRect.width/S.zoom)*scale, (vpRect.height/S.zoom)*scale);
}

// ===================== SELECTION =====================
function clearSelection() {
  for (const id of S.selected) {
    S.nodeEls.get(id)?.classList.remove("is-selected");
  }
  S.selected.clear();
  for (const id of S.selectedEdges) {
    const els = S.edgeEls.get(id);
    if (els) { els.disp.classList.remove("is-selected"); els.arrow.classList.remove("is-selected"); }
  }
  S.selectedEdges.clear();
}
function selectNode(id, add) {
  if (!add) clearSelection();
  S.selected.add(id);
  S.nodeEls.get(id)?.classList.add("is-selected");
}
function selectEdge(id, add) {
  if (!add) clearSelection();
  S.selectedEdges.add(id);
  const els = S.edgeEls.get(id);
  if (els) { els.disp.classList.add("is-selected"); els.arrow.classList.add("is-selected"); }
}
function isSelected(id) { return S.selected.has(id); }

// ===================== NODE DOM CREATION =====================
function addResizeHandles(el) {
  for (const cls of ["rh-tl","rh-tr","rh-bl","rh-br","rh-t","rh-b","rh-l","rh-r"]) {
    const h = document.createElement("div");
    h.className = "resize-handle " + cls;
    h.dataset.handle = cls.replace("rh-","");
    el.appendChild(h);
  }
}
function addConnPoints(el) {
  for (const side of ["top","bottom","left","right"]) {
    const cp = document.createElement("div");
    cp.className = "conn-point cp-" + side;
    cp.dataset.side = side;
    el.appendChild(cp);
  }
}

function createNodeEl(node) {
  const el = document.createElement("div");
  el.className = "canvas-node";
  el.dataset.nodeId = node.id;
  el.style.left = node.x + "px";
  el.style.top = node.y + "px";
  el.style.width = node.width + "px";
  el.style.height = node.height + "px";
  if (node.color) el.classList.add("canvas-color-" + node.color);

  switch (node.type) {
    case "group": {
      el.classList.add("canvas-group");
      if (node.label) {
        const label = document.createElement("div");
        label.className = "canvas-group-label";
        label.textContent = node.label;
        el.appendChild(label);
      }
      break;
    }
    case "file": {
      el.classList.add("canvas-node-file");
      const header = document.createElement("div");
      header.className = "node-header";
      const title = document.createElement("div");
      title.className = "node-title";
      title.innerHTML = '<svg class="node-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>' + escapeHtml(fileTitle(node.file));
      header.appendChild(title);
      const path = document.createElement("div");
      path.className = "node-path";
      path.textContent = node.file || "";
      header.appendChild(path);
      el.appendChild(header);
      const body = document.createElement("div");
      body.className = "node-body";
      el.appendChild(body);
      if (node.file) loadFileContent(node.file, body);
      break;
    }
    case "text": {
      el.classList.add("canvas-node-text");
      el.innerHTML = renderBasicMarkdown(node.text || "");
      break;
    }
    case "link": {
      el.classList.add("canvas-node-link");
      const icon = document.createElement("div");
      icon.className = "link-icon";
      icon.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';
      el.appendChild(icon);
      const url = document.createElement("a");
      url.className = "link-url";
      url.textContent = node.url || "";
      url.href = node.url || "#";
      url.target = "_blank";
      el.appendChild(url);
      break;
    }
  }

  addResizeHandles(el);
  addConnPoints(el);
  return el;
}

function updateNodePosition(node) {
  const el = S.nodeEls.get(node.id);
  if (!el) return;
  el.style.left = node.x + "px";
  el.style.top = node.y + "px";
  el.style.width = node.width + "px";
  el.style.height = node.height + "px";
}

// ===================== EDGE DOM CREATION =====================
function renderEdge(edge) {
  const ns = "http://www.w3.org/2000/svg";
  const from = nodeById(edge.fromNode), to = nodeById(edge.toNode);
  if (!from || !to) return;
  const svg = document.getElementById("edges-layer");
  const ep = edgePath(from, edge.fromSide||"right", to, edge.toSide||"left");

  const inter = document.createElementNS(ns, "path");
  inter.setAttribute("class","edge-interaction");
  inter.setAttribute("d", ep.path);
  inter.dataset.edgeId = edge.id;

  const disp = document.createElementNS(ns, "path");
  disp.setAttribute("class","edge-display");
  disp.setAttribute("d", ep.path);
  if (edge.color) disp.style.stroke = getCanvasColor(edge.color);

  const arrow = document.createElementNS(ns, "polygon");
  arrow.setAttribute("class","edge-arrow");
  arrow.setAttribute("points", arrowPolygon(ep.end, ep.arrowAngle));

  svg.appendChild(inter);
  svg.appendChild(disp);
  svg.appendChild(arrow);

  let label = null;
  if (edge.label) {
    label = document.createElementNS(ns, "text");
    label.setAttribute("class","edge-label");
    label.setAttribute("x", ep.mid.x);
    label.setAttribute("y", ep.mid.y - 6);
    label.textContent = edge.label;
    svg.appendChild(label);
  }

  S.edgeEls.set(edge.id, { inter, disp, arrow, label });
}

function updateEdge(edge) {
  const els = S.edgeEls.get(edge.id);
  if (!els) return;
  const from = nodeById(edge.fromNode), to = nodeById(edge.toNode);
  if (!from || !to) return;
  const ep = edgePath(from, edge.fromSide||"right", to, edge.toSide||"left");
  els.inter.setAttribute("d", ep.path);
  els.disp.setAttribute("d", ep.path);
  els.arrow.setAttribute("points", arrowPolygon(ep.end, ep.arrowAngle));
  if (els.label) {
    els.label.setAttribute("x", ep.mid.x);
    els.label.setAttribute("y", ep.mid.y - 6);
  }
}

function updateEdgesForNode(nodeId) {
  if (!S.canvas) return;
  for (const edge of S.canvas.edges) {
    if (edge.fromNode === nodeId || edge.toNode === nodeId) updateEdge(edge);
  }
}

function removeEdgeEls(edgeId) {
  const els = S.edgeEls.get(edgeId);
  if (els) {
    els.inter.remove(); els.disp.remove(); els.arrow.remove();
    if (els.label) els.label.remove();
    S.edgeEls.delete(edgeId);
  }
}

// ===================== RENDER =====================
function renderCanvas(data) {
  S.canvas = data;
  if (!data.edges) data.edges = [];
  const world = document.getElementById("canvas-world");
  const svg = document.getElementById("edges-layer");
  const snaps = document.getElementById("snap-lines");
  world.innerHTML = "";
  svg.innerHTML = "";
  snaps.innerHTML = "";
  world.appendChild(svg);
  world.appendChild(snaps);
  // Placeholder
  const ph = document.getElementById("canvas-placeholder");
  if (ph) ph.style.display = data.nodes.length === 0 ? "block" : "none";
  S.nodeEls.clear();
  S.edgeEls.clear();
  S.selected.clear();
  S.selectedEdges.clear();

  let minX=Infinity, minY=Infinity, maxX=-Infinity, maxY=-Infinity;
  for (const n of data.nodes) {
    minX=Math.min(minX,n.x); minY=Math.min(minY,n.y);
    maxX=Math.max(maxX,n.x+n.width); maxY=Math.max(maxY,n.y+n.height);
  }
  if (!isFinite(minX)) { minX=0; minY=0; maxX=800; maxY=600; }
  S.bounds = { minX, minY, maxX, maxY };

  // Render groups first (behind)
  const groups = data.nodes.filter(n => n.type === "group");
  const others = data.nodes.filter(n => n.type !== "group");
  for (const node of [...groups, ...others]) {
    const el = createNodeEl(node);
    world.appendChild(el);
    S.nodeEls.set(node.id, el);
  }

  // Edges
  for (const edge of data.edges) renderEdge(edge);

  fitToContent();
}

function recomputeBounds() {
  let minX=Infinity, minY=Infinity, maxX=-Infinity, maxY=-Infinity;
  for (const n of S.canvas.nodes) {
    minX=Math.min(minX,n.x); minY=Math.min(minY,n.y);
    maxX=Math.max(maxX,n.x+n.width); maxY=Math.max(maxY,n.y+n.height);
  }
  if (!isFinite(minX)) { minX=0; minY=0; maxX=800; maxY=600; }
  S.bounds = { minX, minY, maxX, maxY };
}

// ===================== FILE CONTENT =====================
async function loadFileContent(filePath, bodyEl) {
  try {
    const pageName = filePath.replace(/\\.md$/, "");
    const text = await globalThis.silverbullet.syscall("space.readPage", pageName);
    if (text) {
      let content = text;
      if (content.startsWith("---")) {
        const end = content.indexOf("---", 3);
        if (end !== -1) content = content.substring(end + 3).trim();
      }
      bodyEl.innerHTML = renderBasicMarkdown(content.substring(0, 300));
    }
  } catch { bodyEl.innerHTML = '<span style="opacity:0.4;font-style:italic">Preview unavailable</span>'; }
}

// ===================== EDITING: ADD / DELETE =====================
function addNode(type, x, y, extra) {
  saveSnapshot();
  const node = {
    id: genId(), type, x: Math.round(x), y: Math.round(y),
    width: type==="group"?400:250, height: type==="group"?300:150,
    ...extra,
  };
  S.canvas.nodes.push(node);
  const el = createNodeEl(node);
  document.getElementById("canvas-world").appendChild(el);
  S.nodeEls.set(node.id, el);
  clearSelection();
  selectNode(node.id);
  recomputeBounds();
  markDirty();
  return node;
}
function deleteSelected() {
  if (!S.canvas) return;
  saveSnapshot();
  // Delete selected edges
  for (const eid of S.selectedEdges) {
    removeEdgeEls(eid);
    S.canvas.edges = S.canvas.edges.filter(e => e.id !== eid);
  }
  S.selectedEdges.clear();
  // Delete selected nodes and their edges
  for (const nid of S.selected) {
    S.nodeEls.get(nid)?.remove();
    S.nodeEls.delete(nid);
    S.canvas.nodes = S.canvas.nodes.filter(n => n.id !== nid);
    // Remove connected edges
    const connected = S.canvas.edges.filter(e => e.fromNode === nid || e.toNode === nid);
    for (const e of connected) removeEdgeEls(e.id);
    S.canvas.edges = S.canvas.edges.filter(e => e.fromNode !== nid && e.toNode !== nid);
  }
  S.selected.clear();
  recomputeBounds();
  markDirty();
}
function addEdge(fromNode, fromSide, toNode, toSide) {
  const edge = { id: genId(), fromNode, fromSide, toNode, toSide };
  S.canvas.edges.push(edge);
  renderEdge(edge);
  markDirty();
  return edge;
}

// ===================== CONTEXT MENU =====================
function showContextMenu(x, y, items) {
  const menu = document.getElementById("context-menu");
  menu.innerHTML = "";
  for (const item of items) {
    if (item === "---") {
      const sep = document.createElement("div");
      sep.className = "ctx-sep";
      menu.appendChild(sep);
    } else {
      const el = document.createElement("div");
      el.className = "ctx-item" + (item.danger ? " danger" : "");
      el.textContent = item.label;
      el.addEventListener("click", () => { hideContextMenu(); item.action(); });
      menu.appendChild(el);
    }
  }
  menu.style.left = x + "px";
  menu.style.top = y + "px";
  menu.style.display = "block";
  // Clamp to viewport
  requestAnimationFrame(() => {
    const r = menu.getBoundingClientRect();
    if (r.right > window.innerWidth) menu.style.left = (window.innerWidth - r.width - 4) + "px";
    if (r.bottom > window.innerHeight) menu.style.top = (window.innerHeight - r.height - 4) + "px";
  });
}
function hideContextMenu() { document.getElementById("context-menu").style.display = "none"; }

// ===================== INLINE EDITING =====================
function startEditText(nodeId) {
  const node = nodeById(nodeId);
  if (!node || node.type !== "text") return;
  const el = S.nodeEls.get(nodeId);
  if (!el) return;
  S.editing = { nodeId, field: "text" };
  el.classList.add("is-editing");
  el.innerHTML = "";
  const ta = document.createElement("textarea");
  ta.className = "text-edit";
  ta.value = node.text || "";
  el.appendChild(ta);
  ta.focus();
  ta.addEventListener("blur", () => finishEditText(nodeId));
  ta.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { ta.blur(); }
    e.stopPropagation();
  });
  ta.addEventListener("mousedown", (e) => e.stopPropagation());
}
function finishEditText(nodeId) {
  const node = nodeById(nodeId);
  const el = S.nodeEls.get(nodeId);
  if (!node || !el) return;
  const ta = el.querySelector(".text-edit");
  if (ta) {
    const newText = ta.value;
    if (newText !== node.text) { node.text = newText; markDirty(); }
  }
  el.classList.remove("is-editing");
  el.innerHTML = renderBasicMarkdown(node.text || "");
  // Re-add handles
  addResizeHandles(el);
  addConnPoints(el);
  S.editing = null;
}
function startEditLabel(nodeId) {
  const node = nodeById(nodeId);
  if (!node || node.type !== "group") return;
  const el = S.nodeEls.get(nodeId);
  const label = el?.querySelector(".canvas-group-label");
  if (!label) return;
  S.editing = { nodeId, field: "label" };
  label.contentEditable = "true";
  label.focus();
  // Select all text
  const range = document.createRange();
  range.selectNodeContents(label);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  label.addEventListener("blur", () => finishEditLabel(nodeId), { once: true });
  label.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); label.blur(); }
    e.stopPropagation();
  });
  label.addEventListener("mousedown", (e) => e.stopPropagation());
}
function finishEditLabel(nodeId) {
  const node = nodeById(nodeId);
  const el = S.nodeEls.get(nodeId);
  const label = el?.querySelector(".canvas-group-label");
  if (!node || !label) return;
  label.contentEditable = "false";
  const newLabel = label.textContent.trim();
  if (newLabel !== node.label) { node.label = newLabel; markDirty(); }
  S.editing = null;
}

// ===================== INTERACTION HANDLERS =====================
function initInteraction() {
  const vp = document.getElementById("canvas-viewport");

  // --- Wheel zoom ---
  vp.addEventListener("wheel", (e) => {
    e.preventDefault();
    const r = vp.getBoundingClientRect();
    zoomTo(S.zoom * (e.deltaY > 0 ? 0.9 : 1.1), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });

  // --- Mouse down ---
  vp.addEventListener("mousedown", (e) => {
    hideContextMenu();
    if (e.button === 2) return; // right click handled by contextmenu
    if (e.button !== 0) return;
    if (S.editing) return;

    const r = vp.getBoundingClientRect();
    const mx = e.clientX - r.left, my = e.clientY - r.top;

    // Check if we hit a connection point
    const cp = e.target.closest(".conn-point");
    if (cp) {
      const nodeEl = cp.closest(".canvas-node");
      S.connecting = { fromNode: nodeEl.dataset.nodeId, fromSide: cp.dataset.side, mx, my };
      e.stopPropagation();
      return;
    }

    // Check if we hit a resize handle
    const rh = e.target.closest(".resize-handle");
    if (rh) {
      const nodeEl = rh.closest(".canvas-node");
      const nodeId = nodeEl.dataset.nodeId;
      const node = nodeById(nodeId);
      saveSnapshot();
      S.resizing = {
        nodeId, handle: rh.dataset.handle,
        startRect: { x: node.x, y: node.y, w: node.width, h: node.height },
        mx: e.clientX, my: e.clientY,
      };
      e.stopPropagation();
      return;
    }

    // Check if we hit a node
    const nodeEl = e.target.closest(".canvas-node");
    if (nodeEl) {
      const nodeId = nodeEl.dataset.nodeId;
      if (e.shiftKey) {
        if (isSelected(nodeId)) { S.selected.delete(nodeId); nodeEl.classList.remove("is-selected"); }
        else selectNode(nodeId, true);
      } else {
        if (!isSelected(nodeId)) selectNode(nodeId, false);
      }
      // Start drag
      const positions = [];
      for (const id of S.selected) {
        const n = nodeById(id);
        if (n) positions.push({ id, x: n.x, y: n.y });
      }
      S.dragging = { nodeIds: [...S.selected], startPositions: positions, mx: e.clientX, my: e.clientY, snapshotSaved: false };
      e.stopPropagation();
      return;
    }

    // Check if we hit an edge interaction path
    const edgePath = e.target.closest(".edge-interaction");
    if (edgePath) {
      const edgeId = edgePath.dataset.edgeId;
      selectEdge(edgeId, e.shiftKey);
      e.stopPropagation();
      return;
    }

    // Empty space click - clear selection or start rubber band
    if (!e.shiftKey) clearSelection();
    // Start rubber band
    S.rubberBand = { x: e.clientX, y: e.clientY };
    // Also start panning
    S.isPanning = true;
    S.startX = e.clientX; S.startY = e.clientY;
    S.startPanX = S.panX; S.startPanY = S.panY;
    vp.classList.add("is-panning");
  });

  // --- Mouse move ---
  window.addEventListener("mousemove", (e) => {
    // Dragging nodes
    if (S.dragging) {
      if (!S.dragging.snapshotSaved) { saveSnapshot(); S.dragging.snapshotSaved = true; }
      const dx = (e.clientX - S.dragging.mx) / S.zoom;
      const dy = (e.clientY - S.dragging.my) / S.zoom;
      const dragSet = new Set(S.dragging.nodeIds);
      const targets = S.snapEnabled ? getSnapTargets(dragSet) : null;
      let allLines = [];
      for (const sp of S.dragging.startPositions) {
        const node = nodeById(sp.id);
        if (!node) continue;
        node.x = Math.round(sp.x + dx);
        node.y = Math.round(sp.y + dy);
        if (targets && S.dragging.startPositions.length === 1) {
          const { lines } = snapNode(node, targets);
          allLines.push(...lines);
        }
        updateNodePosition(node);
        updateEdgesForNode(node.id);
        S.nodeEls.get(node.id)?.classList.add("is-dragging");
      }
      if (allLines.length > 0) drawSnapLines(allLines);
      else clearSnapLines();
      return;
    }

    // Resizing
    if (S.resizing) {
      const r = S.resizing;
      const dx = (e.clientX - r.mx) / S.zoom;
      const dy = (e.clientY - r.my) / S.zoom;
      const node = nodeById(r.nodeId);
      if (!node) return;
      const h = r.handle;
      let nx = r.startRect.x, ny = r.startRect.y, nw = r.startRect.w, nh = r.startRect.h;
      if (h.includes("r")) { nw = Math.max(60, r.startRect.w + dx); }
      if (h.includes("l")) { nw = Math.max(60, r.startRect.w - dx); nx = r.startRect.x + (r.startRect.w - nw); }
      if (h.includes("b")) { nh = Math.max(40, r.startRect.h + dy); }
      if (h.includes("t")) { nh = Math.max(40, r.startRect.h - dy); ny = r.startRect.y + (r.startRect.h - nh); }
      node.x = Math.round(nx); node.y = Math.round(ny);
      node.width = Math.round(nw); node.height = Math.round(nh);
      updateNodePosition(node);
      updateEdgesForNode(node.id);
      return;
    }

    // Connecting
    if (S.connecting) {
      const vpr = vp.getBoundingClientRect();
      const mx = e.clientX - vpr.left, my = e.clientY - vpr.top;
      drawTempEdge(S.connecting.fromNode, S.connecting.fromSide, mx, my);
      return;
    }

    // Rubber band
    if (S.rubberBand && !S.isPanning) {
      const sr = document.getElementById("selection-rect");
      const x1 = Math.min(S.rubberBand.x, e.clientX);
      const y1 = Math.min(S.rubberBand.y, e.clientY);
      const x2 = Math.max(S.rubberBand.x, e.clientX);
      const y2 = Math.max(S.rubberBand.y, e.clientY);
      sr.style.left = x1+"px"; sr.style.top = y1+"px";
      sr.style.width = (x2-x1)+"px"; sr.style.height = (y2-y1)+"px";
      sr.style.display = "block";
      // Select nodes within
      const w1 = viewportToWorld(x1 - vp.getBoundingClientRect().left, y1 - vp.getBoundingClientRect().top);
      const w2 = viewportToWorld(x2 - vp.getBoundingClientRect().left, y2 - vp.getBoundingClientRect().top);
      clearSelection();
      for (const n of S.canvas.nodes) {
        if (n.x+n.width > w1.x && n.x < w2.x && n.y+n.height > w1.y && n.y < w2.y) {
          selectNode(n.id, true);
        }
      }
      return;
    }

    // Panning
    if (S.isPanning) {
      const dx = e.clientX - S.startX, dy = e.clientY - S.startY;
      // If moved enough, switch from rubber band to pan
      if (S.rubberBand && (Math.abs(dx) > 3 || Math.abs(dy) > 3)) {
        // If shift is held, do rubber band selection instead
        if (e.shiftKey) {
          S.isPanning = false;
          vp.classList.remove("is-panning");
          return;
        }
        S.rubberBand = null;
      }
      S.panX = S.startPanX + dx;
      S.panY = S.startPanY + dy;
      applyTransform();
    }
  });

  // --- Mouse up ---
  window.addEventListener("mouseup", (e) => {
    // Finish drag
    if (S.dragging) {
      let moved = false;
      for (const sp of S.dragging.startPositions) {
        const n = nodeById(sp.id);
        if (n && (n.x !== sp.x || n.y !== sp.y)) moved = true;
        S.nodeEls.get(sp.id)?.classList.remove("is-dragging");
      }
      clearSnapLines();
      if (moved) {
        snapIntoGroups(S.dragging.nodeIds);
        recomputeBounds();
        markDirty();
      }
      S.dragging = null;
      return;
    }
    // Finish resize
    if (S.resizing) {
      const r = S.resizing;
      const node = nodeById(r.nodeId);
      if (node && (node.x !== r.startRect.x || node.y !== r.startRect.y ||
          node.width !== r.startRect.w || node.height !== r.startRect.h)) {
        recomputeBounds(); markDirty();
      }
      S.resizing = null;
      return;
    }
    // Finish connecting
    if (S.connecting) {
      clearTempEdge();
      const target = document.elementFromPoint(e.clientX, e.clientY);
      const cp = target?.closest(".conn-point");
      const nodeEl = cp ? cp.closest(".canvas-node") : target?.closest(".canvas-node");
      if (nodeEl && nodeEl.dataset.nodeId !== S.connecting.fromNode) {
        const toSide = cp ? cp.dataset.side : autoSide(S.connecting.fromNode, nodeEl.dataset.nodeId);
        addEdge(S.connecting.fromNode, S.connecting.fromSide, nodeEl.dataset.nodeId, toSide);
      }
      S.connecting = null;
      return;
    }
    // Finish rubber band
    if (S.rubberBand) {
      document.getElementById("selection-rect").style.display = "none";
      S.rubberBand = null;
    }
    S.isPanning = false;
    vp.classList.remove("is-panning");
  });

  // --- Double click ---
  vp.addEventListener("dblclick", (e) => {
    const nodeEl = e.target.closest(".canvas-node");
    if (nodeEl) {
      const node = nodeById(nodeEl.dataset.nodeId);
      if (!node) return;
      if (node.type === "text") { startEditText(node.id); e.stopPropagation(); return; }
      if (node.type === "group") { startEditLabel(node.id); e.stopPropagation(); return; }
      if (node.type === "file" && node.file) {
        const pageName = node.file.replace(/\\.md$/, "");
        globalThis.silverbullet.syscall("editor.navigate", { page: pageName });
        return;
      }
    }
    // Double click on edge -> edit label
    const edgeInteraction = e.target.closest(".edge-interaction");
    if (edgeInteraction) {
      const edgeId = edgeInteraction.dataset.edgeId;
      const edge = edgeById(edgeId);
      if (edge) {
        const newLabel = prompt("Edge label:", edge.label || "");
        if (newLabel !== null) {
          saveSnapshot();
          edge.label = newLabel || undefined;
          // Rebuild edge visuals
          removeEdgeEls(edge.id);
          renderEdge(edge);
          markDirty();
        }
      }
      return;
    }
    // Double click empty space -> add text node
    const r = vp.getBoundingClientRect();
    const w = viewportToWorld(e.clientX - r.left, e.clientY - r.top);
    const node = addNode("text", w.x - 125, w.y - 75, { text: "" });
    startEditText(node.id);
  });

  // --- Context menu ---
  vp.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    const nodeEl = e.target.closest(".canvas-node");
    const r = vp.getBoundingClientRect();
    const w = viewportToWorld(e.clientX - r.left, e.clientY - r.top);

    if (nodeEl) {
      const nodeId = nodeEl.dataset.nodeId;
      if (!isSelected(nodeId)) selectNode(nodeId, false);
      const node = nodeById(nodeId);
      const items = [];
      if (node.type === "text") {
        items.push({ label: "Edit text", action: () => startEditText(nodeId) });
        items.push({ label: "Convert to file...", action: () => convertTextToFile(nodeId) });
      }
      if (node.type === "group") items.push({ label: "Edit label", action: () => startEditLabel(nodeId) });
      // Follow connections
      const conns = S.canvas.edges.filter(e => e.fromNode === nodeId || e.toNode === nodeId);
      if (conns.length > 0) items.push({ label: "Follow connection", action: followConnection });
      items.push({ label: "Change color...", action: () => cycleColor(nodeId) });
      items.push({ label: "Duplicate", action: duplicateSelected });
      if (S.selected.size > 0) items.push({ label: "Zoom to selection", action: zoomToSelection });
      items.push("---");
      items.push({ label: "Delete", danger: true, action: deleteSelected });
      showContextMenu(e.clientX, e.clientY, items);
    } else {
      // Check edge
      const edgePath = e.target.closest(".edge-interaction");
      if (edgePath) {
        const eid = edgePath.dataset.edgeId;
        selectEdge(eid, false);
        showContextMenu(e.clientX, e.clientY, [
          { label: "Edit label...", action: () => {
            const edge = edgeById(eid);
            if (!edge) return;
            const newLabel = prompt("Edge label:", edge.label || "");
            if (newLabel !== null) { saveSnapshot(); edge.label = newLabel || undefined; removeEdgeEls(edge.id); renderEdge(edge); markDirty(); }
          }},
          "---",
          { label: "Delete edge", danger: true, action: deleteSelected },
        ]);
        return;
      }
      // Empty space
      showContextMenu(e.clientX, e.clientY, [
        { label: "Add text card", action: () => { const n = addNode("text", w.x, w.y, { text: "" }); snapIntoGroups([n.id]); startEditText(n.id); }},
        { label: "Add document...", action: () => { showPicker("page", (file) => { if (file) { const n = addNode("file", w.x, w.y, { file }); snapIntoGroups([n.id]); } }); }},
        { label: "Add link...", action: () => { showPicker("url", (url) => { if (url) { const n = addNode("link", w.x, w.y, { url }); snapIntoGroups([n.id]); } }); }},
        { label: "Add group", action: () => addNode("group", w.x, w.y, { label: "Group" }) },
        "---",
        { label: "Auto-layout", action: autoLayout },
        { label: "Jump to group...", action: jumpToGroup },
        { label: "Export as PNG", action: exportPNG },
      ]);
    }
  });

  // --- Keyboard ---
  window.addEventListener("keydown", (e) => {
    if (S.editing) return;
    const mod = e.ctrlKey || e.metaKey;
    // Delete
    if (e.key === "Delete" || e.key === "Backspace") {
      if (S.selected.size > 0 || S.selectedEdges.size > 0) { deleteSelected(); e.preventDefault(); }
    }
    // Escape
    if (e.key === "Escape") { clearSelection(); hideContextMenu(); }
    // Select all
    if (e.key === "a" && mod) { e.preventDefault(); for (const n of S.canvas.nodes) selectNode(n.id, true); }
    // Undo / Redo
    if (e.key === "z" && mod && !e.shiftKey) { e.preventDefault(); undo(); }
    if ((e.key === "z" && mod && e.shiftKey) || (e.key === "y" && mod)) { e.preventDefault(); redo(); }
    // Copy / Paste / Duplicate
    if (e.key === "c" && mod) { e.preventDefault(); copySelected(); }
    if (e.key === "v" && mod) { e.preventDefault(); pasteClipboard(); }
    if (e.key === "d" && mod) { e.preventDefault(); duplicateSelected(); }
    // Arrow nudge
    if (["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key) && S.selected.size > 0) {
      e.preventDefault();
      const step = e.shiftKey ? 20 : S.snapEnabled ? S.snapGrid : 1;
      saveSnapshot();
      for (const id of S.selected) {
        const n = nodeById(id);
        if (!n) continue;
        if (e.key === "ArrowUp") n.y -= step;
        if (e.key === "ArrowDown") n.y += step;
        if (e.key === "ArrowLeft") n.x -= step;
        if (e.key === "ArrowRight") n.x += step;
        updateNodePosition(n);
        updateEdgesForNode(n.id);
      }
      recomputeBounds(); markDirty();
    }
    // Zoom to selection / fit
    if (e.key === "f" && mod) { e.preventDefault(); if (S.selected.size > 0) zoomToSelection(); else fitToContentAnimated(); }
    // Jump to group
    if (e.key === "g" && mod) { e.preventDefault(); jumpToGroup(); }
    // Follow connection
    if (e.key === "Enter" && S.selected.size === 1 && !mod) { followConnection(); }
    // Export
    if (e.key === "e" && mod && e.shiftKey) { e.preventDefault(); exportPNG(); }
  });

  // --- Touch support (pan/zoom only for now) ---
  let lastTouches = null;
  vp.addEventListener("touchstart", (e) => {
    if (e.touches.length === 1) {
      S.isPanning = true;
      S.startX = e.touches[0].clientX; S.startY = e.touches[0].clientY;
      S.startPanX = S.panX; S.startPanY = S.panY;
    }
    lastTouches = Array.from(e.touches);
  }, { passive: true });
  vp.addEventListener("touchmove", (e) => {
    e.preventDefault();
    if (e.touches.length === 1 && S.isPanning) {
      S.panX = S.startPanX + (e.touches[0].clientX - S.startX);
      S.panY = S.startPanY + (e.touches[0].clientY - S.startY);
      applyTransform();
    } else if (e.touches.length === 2 && lastTouches?.length === 2) {
      const prev = Math.hypot(lastTouches[0].clientX-lastTouches[1].clientX, lastTouches[0].clientY-lastTouches[1].clientY);
      const cur = Math.hypot(e.touches[0].clientX-e.touches[1].clientX, e.touches[0].clientY-e.touches[1].clientY);
      const r = vp.getBoundingClientRect();
      zoomTo(S.zoom*(cur/prev), (e.touches[0].clientX+e.touches[1].clientX)/2-r.left, (e.touches[0].clientY+e.touches[1].clientY)/2-r.top);
    }
    lastTouches = Array.from(e.touches);
  }, { passive: false });
  vp.addEventListener("touchend", () => { S.isPanning = false; lastTouches = null; });

  // --- Toolbar ---
  document.getElementById("btn-zoom-in").addEventListener("click", () => zoomTo(S.zoom*1.25, vp.clientWidth/2, vp.clientHeight/2));
  document.getElementById("btn-zoom-out").addEventListener("click", () => zoomTo(S.zoom/1.25, vp.clientWidth/2, vp.clientHeight/2));
  document.getElementById("btn-fit").addEventListener("click", fitToContentAnimated);
  document.getElementById("btn-export").addEventListener("click", exportPNG);
  document.getElementById("btn-100").addEventListener("click", () => zoomTo(1, vp.clientWidth/2, vp.clientHeight/2));
  document.getElementById("btn-layout").addEventListener("click", autoLayout);
  document.getElementById("btn-undo").addEventListener("click", undo);
  document.getElementById("btn-redo").addEventListener("click", redo);
  document.getElementById("btn-snap").addEventListener("click", () => {
    S.snapEnabled = !S.snapEnabled;
    document.getElementById("btn-snap").classList.toggle("is-active", S.snapEnabled);
  });

  // --- Drag-to-create from toolbar ---
  document.querySelectorAll(".tb-drag").forEach(btn => {
    btn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      const type = btn.dataset.createType;
      const ghost = document.getElementById("drag-ghost");
      ghost.textContent = btn.dataset.createLabel || type;
      ghost.style.display = "block";
      ghost.style.left = e.clientX + "px";
      ghost.style.top = e.clientY + "px";
      S.dragCreate = { type };

      function onMove(ev) {
        ghost.style.left = (ev.clientX - 40) + "px";
        ghost.style.top = (ev.clientY - 20) + "px";
      }
      function onUp(ev) {
        ghost.style.display = "none";
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
        if (!S.dragCreate) return;
        const vpr = vp.getBoundingClientRect();
        const wx = ev.clientX - vpr.left;
        const wy = ev.clientY - vpr.top;
        // Only create if dropped on the canvas area
        if (wx >= 0 && wy >= 0 && wx <= vpr.width && wy <= vpr.height) {
          const w = viewportToWorld(wx, wy);
          const t = S.dragCreate.type;
          if (t === "text") {
            const n = addNode("text", w.x - 125, w.y - 75, { text: "" });
            snapIntoGroups([n.id]);
            startEditText(n.id);
          } else if (t === "group") {
            addNode("group", w.x - 200, w.y - 150, { label: "Group" });
          } else if (t === "file") {
            showPicker("page", (file) => {
              if (file) {
                const n = addNode("file", w.x - 125, w.y - 75, { file });
                snapIntoGroups([n.id]);
              }
            });
          } else if (t === "link") {
            showPicker("url", (url) => {
              if (url) {
                const n = addNode("link", w.x - 125, w.y - 75, { url });
                snapIntoGroups([n.id]);
              }
            });
          }
        }
        S.dragCreate = null;
      }
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    });
  });

  // Close context menu on click elsewhere
  window.addEventListener("click", (e) => {
    if (!e.target.closest("#context-menu")) hideContextMenu();
  });
}

// ===================== TEMP EDGE (while connecting) =====================
function drawTempEdge(fromNodeId, fromSide, viewX, viewY) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.getElementById("edges-layer");
  clearTempEdge();
  const from = nodeById(fromNodeId);
  if (!from) return;
  const p1 = getNodeSidePoint(from, fromSide);
  const w = viewportToWorld(viewX, viewY);
  const dist = Math.max(Math.abs(w.x-p1.x), Math.abs(w.y-p1.y), 50);
  const cv = dist * 0.4;
  const cp1 = {...p1};
  if(fromSide==="top") cp1.y-=cv; else if(fromSide==="bottom") cp1.y+=cv;
  else if(fromSide==="left") cp1.x-=cv; else if(fromSide==="right") cp1.x+=cv;
  const d = \`M \${p1.x} \${p1.y} C \${cp1.x} \${cp1.y}, \${w.x} \${w.y}, \${w.x} \${w.y}\`;
  const path = document.createElementNS(ns, "path");
  path.setAttribute("class", "edge-temp");
  path.setAttribute("d", d);
  path.id = "temp-edge";
  svg.appendChild(path);
}
function clearTempEdge() {
  document.getElementById("temp-edge")?.remove();
}
function autoSide(fromId, toId) {
  const from = nodeById(fromId), to = nodeById(toId);
  if (!from || !to) return "left";
  const fcx = from.x + from.width/2, fcy = from.y + from.height/2;
  const tcx = to.x + to.width/2, tcy = to.y + to.height/2;
  const dx = tcx - fcx, dy = tcy - fcy;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? "left" : "right";
  return dy > 0 ? "top" : "bottom";
}

// ===================== PICKER (page/url) =====================
function showPicker(mode, callback) {
  // mode: "page" or "url"
  const overlay = document.getElementById("picker-overlay");
  const input = document.getElementById("picker-input");
  const list = document.getElementById("picker-list");
  overlay.classList.add("is-visible");
  input.value = "";
  input.placeholder = mode === "page" ? "Search pages..." : "Enter URL (https://...)";
  list.innerHTML = "";
  input.focus();
  let items = [];
  let activeIdx = 0;

  function close() {
    overlay.classList.remove("is-visible");
    input.removeEventListener("input", onInput);
    input.removeEventListener("keydown", onKey);
    overlay.removeEventListener("click", onOverlayClick);
  }
  function select(value) { close(); callback(value); }

  function renderList(filter) {
    list.innerHTML = "";
    const filtered = filter
      ? items.filter(i => i.toLowerCase().includes(filter.toLowerCase()))
      : items;
    activeIdx = 0;
    filtered.slice(0, 50).forEach((item, idx) => {
      const el = document.createElement("div");
      el.className = "picker-item" + (idx === 0 ? " is-active" : "");
      el.textContent = item;
      el.addEventListener("click", () => select(mode === "page" ? item + ".md" : item));
      list.appendChild(el);
    });
  }

  function onInput() {
    const v = input.value;
    if (mode === "url") {
      // For URL, no list - just type
      list.innerHTML = "";
      return;
    }
    renderList(v);
  }

  function onKey(e) {
    const children = list.querySelectorAll(".picker-item");
    if (e.key === "Escape") { close(); e.preventDefault(); return; }
    if (e.key === "Enter") {
      e.preventDefault();
      if (mode === "url") {
        if (input.value.trim()) select(input.value.trim());
      } else {
        const active = list.querySelector(".picker-item.is-active");
        if (active) select(active.textContent + ".md");
        else if (input.value.trim()) select(input.value.trim() + ".md");
      }
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      children.forEach(c => c.classList.remove("is-active"));
      if (e.key === "ArrowDown") activeIdx = Math.min(activeIdx + 1, children.length - 1);
      else activeIdx = Math.max(activeIdx - 1, 0);
      children[activeIdx]?.classList.add("is-active");
      children[activeIdx]?.scrollIntoView({ block: "nearest" });
    }
  }

  function onOverlayClick(e) {
    if (e.target === overlay) close();
  }

  input.addEventListener("input", onInput);
  input.addEventListener("keydown", onKey);
  overlay.addEventListener("click", onOverlayClick);

  if (mode === "page") {
    // Load pages list
    globalThis.silverbullet.syscall("space.listPages").then(pages => {
      items = pages.map(p => p.name).sort();
      renderList("");
    }).catch(() => { items = []; });
  }
}

// ===================== COLOR CYCLING =====================
function cycleColor(nodeId) {
  const node = nodeById(nodeId);
  if (!node) return;
  const cur = parseInt(node.color) || 0;
  const next = cur >= 6 ? 0 : cur + 1;
  const el = S.nodeEls.get(nodeId);
  if (el) {
    for (let i = 0; i <= 6; i++) el.classList.remove("canvas-color-" + i);
    if (next > 0) el.classList.add("canvas-color-" + next);
  }
  if (next === 0) delete node.color;
  else node.color = String(next);
  markDirty();
}

// ===================== SNAP INTO GROUP (kanban list) =====================
function snapIntoGroups(movedIds) {
  if (!S.canvas) return;
  const groups = S.canvas.nodes.filter(n => n.type === "group");
  if (groups.length === 0) return;

  const innerPad = 20;
  const gap = 20;
  const labelPad = 20; // extra top for group label

  // For each moved node, find the best overlapping group
  for (const id of movedIds) {
    const node = nodeById(id);
    if (!node || node.type === "group") continue;
    const cx = node.x + node.width / 2;
    const cy = node.y + node.height / 2;
    // Find group whose bounds contain the node center
    const target = groups.find(g =>
      cx >= g.x && cx <= g.x + g.width && cy >= g.y && cy <= g.y + g.height
    );
    if (!target) continue;
    // Snap node width to fit group
    node.width = target.width - innerPad * 2;
    node.x = target.x + innerPad;
  }

  // Re-stack all children inside each group
  for (const g of groups) {
    const children = S.canvas.nodes.filter(n =>
      n.type !== "group" && n.id !== g.id &&
      n.x + n.width / 2 >= g.x && n.x + n.width / 2 <= g.x + g.width &&
      n.y + n.height / 2 >= g.y && n.y + n.height / 2 <= g.y + g.height
    );
    if (children.length === 0) continue;

    // Sort by Y position to preserve order
    children.sort((a, b) => a.y - b.y);

    let cy = labelPad + innerPad;
    for (const c of children) {
      c.x = g.x + innerPad;
      c.width = g.width - innerPad * 2;
      c.y = g.y + cy;
      cy += c.height + gap;
    }

    // Grow group if needed
    const neededHeight = cy + innerPad;
    if (neededHeight > g.height) g.height = neededHeight;
  }

  // Update DOM
  for (const n of S.canvas.nodes) {
    updateNodePosition(n);
    updateEdgesForNode(n.id);
  }
  recomputeBounds();
}

// ===================== AUTO-LAYOUT =====================
function autoLayout() {
  if (!S.canvas || S.canvas.nodes.length === 0) return;
  const gap = 20;
  const groups = S.canvas.nodes.filter(n => n.type === "group");
  const nonGroups = S.canvas.nodes.filter(n => n.type !== "group");

  if (groups.length > 0) {
    // Re-stack children inside each group, keeping group position and size
    const innerPad = 20;
    const labelPad = 20;
    for (const g of groups) {
      const children = nonGroups.filter(n => {
        const cx = n.x + n.width / 2, cy = n.y + n.height / 2;
        return cx >= g.x && cx <= g.x + g.width && cy >= g.y && cy <= g.y + g.height;
      });
      if (children.length === 0) continue;
      children.sort((a, b) => a.y - b.y);
      let cy = g.y + innerPad + labelPad;
      for (const c of children) {
        c.x = g.x + innerPad;
        c.width = g.width - innerPad * 2;
        c.y = cy;
        cy += c.height + gap;
      }
    }

    // Stack orphans vertically below all groups
    const orphans = nonGroups.filter(n => {
      return !groups.some(g => {
        const cx = n.x + n.width / 2, cy = n.y + n.height / 2;
        return cx >= g.x && cx <= g.x + g.width && cy >= g.y && cy <= g.y + g.height;
      });
    });
    if (orphans.length > 0) {
      let maxX = 0;
      for (const g of groups) maxX = Math.max(maxX, g.x + g.width);
      let oy = 0;
      for (const n of orphans) {
        n.x = maxX + gap;
        n.y = oy;
        oy += n.height + gap;
      }
    }
  } else {
    // No groups: simple grid layout
    const cols = Math.ceil(Math.sqrt(nonGroups.length));
    let col = 0, row = 0;
    let rowHeight = 0;
    let x = 0, y = 0;
    const maxWidths = [];

    // First pass: compute column widths
    for (let i = 0; i < nonGroups.length; i++) {
      const c = i % cols;
      maxWidths[c] = Math.max(maxWidths[c] || 0, nonGroups[i].width);
    }

    for (let i = 0; i < nonGroups.length; i++) {
      const n = nonGroups[i];
      col = i % cols;
      if (col === 0 && i > 0) { y += rowHeight + gap; rowHeight = 0; }
      x = 0;
      for (let c = 0; c < col; c++) x += maxWidths[c] + gap;
      n.x = x;
      n.y = y;
      rowHeight = Math.max(rowHeight, n.height);
    }
  }

  // Update DOM
  for (const n of S.canvas.nodes) {
    updateNodePosition(n);
    updateEdgesForNode(n.id);
  }
  recomputeBounds();
  markDirty();
  fitToContent();
}

// ===================== EXPORT PNG =====================
function exportPNG() {
  const b = S.bounds;
  const pad = 40;
  const w = b.maxX - b.minX + pad * 2;
  const h = b.maxY - b.minY + pad * 2;
  const scale = 2; // HD export
  const canvas = document.createElement("canvas");
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--canvas-bg").trim() || "#f5f5f5";
  ctx.fillRect(0, 0, w, h);
  const ox = -b.minX + pad;
  const oy = -b.minY + pad;
  // Draw groups
  for (const n of S.canvas.nodes.filter(n => n.type === "group")) {
    ctx.strokeStyle = "#c0c0c0"; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
    ctx.strokeRect(n.x + ox, n.y + oy, n.width, n.height);
    ctx.setLineDash([]);
    if (n.label) {
      ctx.font = "600 13px sans-serif"; ctx.fillStyle = "#888";
      ctx.fillText(n.label.toUpperCase(), n.x + ox + 12, n.y + oy - 2);
    }
  }
  // Draw non-group nodes
  for (const n of S.canvas.nodes.filter(n => n.type !== "group")) {
    const color = n.color ? getCanvasColor(n.color) : "#ddd";
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--node-bg").trim() || "#fff";
    ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.setLineDash([]);
    roundRect(ctx, n.x + ox, n.y + oy, n.width, n.height, 6);
    ctx.fill(); ctx.stroke();
    // Title
    ctx.font = "600 13px sans-serif";
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--node-title-color").trim() || "#333";
    let title = "";
    if (n.type === "file") title = fileTitle(n.file);
    else if (n.type === "text") title = (n.text || "").substring(0, 60);
    else if (n.type === "link") title = n.url || "";
    ctx.fillText(title, n.x + ox + 10, n.y + oy + 22, n.width - 20);
  }
  // Draw edges
  ctx.strokeStyle = "#888"; ctx.lineWidth = 2; ctx.setLineDash([]);
  for (const edge of S.canvas.edges) {
    const from = nodeById(edge.fromNode), to = nodeById(edge.toNode);
    if (!from || !to) continue;
    const ep = edgePath(from, edge.fromSide || "right", to, edge.toSide || "left");
    const path = new Path2D(ep.path);
    ctx.save(); ctx.translate(ox, oy); ctx.stroke(path); ctx.restore();
  }
  // Show export overlay
  const overlay = document.getElementById("export-overlay");
  const preview = document.getElementById("export-preview");
  preview.width = canvas.width / 2;
  preview.height = canvas.height / 2;
  const pctx = preview.getContext("2d");
  pctx.drawImage(canvas, 0, 0, preview.width, preview.height);
  overlay.classList.add("is-visible");
  document.getElementById("export-download").onclick = () => {
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "canvas.png";
    a.click();
  };
  document.getElementById("export-close").onclick = () => overlay.classList.remove("is-visible");
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// ===================== CONVERT TEXT TO FILE =====================
async function convertTextToFile(nodeId) {
  const node = nodeById(nodeId);
  if (!node || node.type !== "text") return;
  showPicker("page", async (file) => {
    if (!file) return;
    saveSnapshot();
    // Write the text content as page
    const text = node.text || "";
    try {
      await globalThis.silverbullet.syscall("space.writePage", file.replace(/\\.md$/, ""), text);
    } catch (e) { console.error("Failed to write page:", e); }
    // Convert node type
    node.type = "file";
    node.file = file;
    delete node.text;
    // Rebuild node element
    const el = S.nodeEls.get(nodeId);
    if (el) el.remove();
    const newEl = createNodeEl(node);
    document.getElementById("canvas-world").appendChild(newEl);
    S.nodeEls.set(nodeId, newEl);
    markDirty();
  });
}

// ===================== JUMP TO GROUP =====================
function jumpToGroup() {
  const groups = S.canvas.nodes.filter(n => n.type === "group");
  if (groups.length === 0) return;
  const items = groups.map(g => ({ label: g.label || g.id, action: () => {
    const vp = document.getElementById("canvas-viewport");
    const pad = 40;
    const cw = g.width + pad * 2, ch = g.height + pad * 2;
    S.zoom = Math.min(vp.clientWidth / cw, vp.clientHeight / ch, 1.5);
    S.panX = (vp.clientWidth - cw * S.zoom) / 2 - (g.x - pad) * S.zoom;
    S.panY = (vp.clientHeight - ch * S.zoom) / 2 - (g.y - pad) * S.zoom;
    animateTransform();
  }}));
  // Show as context menu at center
  showContextMenu(window.innerWidth / 2 - 80, window.innerHeight / 2 - 60, items);
}

// ===================== FOLLOW CONNECTION =====================
function followConnection() {
  if (S.selected.size !== 1) return;
  const nodeId = [...S.selected][0];
  const outgoing = S.canvas.edges.filter(e => e.fromNode === nodeId);
  const incoming = S.canvas.edges.filter(e => e.toNode === nodeId);
  const targets = [];
  for (const e of outgoing) {
    const n = nodeById(e.toNode);
    if (n) targets.push({ label: (n.type === "file" ? fileTitle(n.file) : n.type === "text" ? (n.text || "").substring(0, 30) : n.id) + " \\u2192", action: () => {
      clearSelection(); selectNode(e.toNode); zoomToSelection();
    }});
  }
  for (const e of incoming) {
    const n = nodeById(e.fromNode);
    if (n) targets.push({ label: "\\u2190 " + (n.type === "file" ? fileTitle(n.file) : n.type === "text" ? (n.text || "").substring(0, 30) : n.id), action: () => {
      clearSelection(); selectNode(e.fromNode); zoomToSelection();
    }});
  }
  if (targets.length === 0) return;
  if (targets.length === 1) { targets[0].action(); return; }
  showContextMenu(window.innerWidth / 2 - 80, window.innerHeight / 2 - 60, targets);
}

// ===================== ANIMATED ZOOM =====================
function animateTransform() {
  const world = document.getElementById("canvas-world");
  world.classList.add("is-animating");
  applyTransform();
  setTimeout(() => world.classList.remove("is-animating"), 350);
}
function fitToContentAnimated() {
  const vp = document.getElementById("canvas-viewport");
  const b = S.bounds; const pad = 60;
  const cw = b.maxX - b.minX + pad * 2;
  const ch = b.maxY - b.minY + pad * 2;
  if (cw <= 0 || ch <= 0) return;
  S.zoom = Math.min(vp.clientWidth / cw, vp.clientHeight / ch, 1);
  S.panX = (vp.clientWidth - cw * S.zoom) / 2 - (b.minX - pad) * S.zoom;
  S.panY = (vp.clientHeight - ch * S.zoom) / 2 - (b.minY - pad) * S.zoom;
  animateTransform();
}

// ===================== ZOOM-OUT LABEL HIDING =====================
function updateZoomClass() {
  const vp = document.getElementById("canvas-viewport");
  vp.classList.toggle("is-zoomed-out", S.zoom < 0.3);
}

// ===================== FILE OPEN =====================
function openCanvas(data) {
  try {
    const text = new TextDecoder().decode(data);
    const canvas = JSON.parse(text);
    renderCanvas(canvas);
  } catch (e) {
    console.error("Failed to parse canvas:", e);
    document.getElementById("canvas-world").innerHTML =
      '<div style="padding:40px;color:var(--text-color)">Failed to parse canvas: ' + escapeHtml(e.message) + '</div>';
  }
}
globalThis.silverbullet.addEventListener("file-open", (event) => openCanvas(event.detail.data));
globalThis.silverbullet.addEventListener("file-update", (event) => openCanvas(event.detail.data));

// Init
initInteraction();
const minimapCanvas = document.getElementById("minimap-canvas");
minimapCanvas.width = 180;
minimapCanvas.height = 120;
</script>
</head>
<body>
  <div id="canvas-viewport">
    <div id="canvas-world">
      <svg id="edges-layer" xmlns="http://www.w3.org/2000/svg"></svg>
      <svg id="snap-lines" xmlns="http://www.w3.org/2000/svg"></svg>
    </div>
    <div id="canvas-placeholder">
      <div class="placeholder-title">Empty canvas</div>
      <div>Double-click or right-click to add cards</div>
      <div style="margin-top:8px"><kbd>Ctrl+Z</kbd> undo &nbsp; <kbd>Ctrl+C/V</kbd> copy/paste &nbsp; <kbd>Del</kbd> delete</div>
    </div>
  </div>
  <div id="selection-rect"></div>
  <div id="context-menu"></div>
  <div id="toolbar">
    <button class="tb-btn" id="btn-zoom-out" title="Zoom out">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
    </button>
    <div id="zoom-level">100%</div>
    <button class="tb-btn" id="btn-zoom-in" title="Zoom in">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
    </button>
    <div class="tb-sep"></div>
    <button class="tb-btn" id="btn-fit" title="Fit to content">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
    </button>
    <button class="tb-btn" id="btn-100" title="Reset to 100%">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
    </button>
    <div class="tb-sep"></div>
    <button class="tb-btn" id="btn-layout" title="Auto-layout">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
    </button>
    <div class="tb-sep"></div>
    <button class="tb-btn" id="btn-undo" title="Undo (Ctrl+Z)">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
    </button>
    <button class="tb-btn" id="btn-redo" title="Redo (Ctrl+Shift+Z)">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
    </button>
    <div class="tb-sep"></div>
    <button class="tb-btn is-active" id="btn-snap" title="Toggle snap to grid">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 3v18h18"/><circle cx="9" cy="15" r="1.5"/><circle cx="15" cy="9" r="1.5"/><circle cx="15" cy="15" r="1.5"/></svg>
    </button>
    <button class="tb-btn" id="btn-export" title="Export as PNG (Ctrl+Shift+E)">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
    </button>
    <div class="tb-sep"></div>
    <div class="tb-drag" data-create-type="text" data-create-label="Text card" title="Drag to add a text card">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="12" y2="17"/></svg>
      Text
    </div>
    <div class="tb-drag" data-create-type="file" data-create-label="Document" title="Drag to add a document reference">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
      Doc
    </div>
    <div class="tb-drag" data-create-type="link" data-create-label="Web link" title="Drag to add a web link">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
      Link
    </div>
    <div class="tb-drag" data-create-type="group" data-create-label="Group" title="Drag to add a group">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" stroke-dasharray="4 2"/></svg>
      Group
    </div>
  </div>
  <div id="drag-ghost"></div>
  <div id="export-overlay">
    <div id="export-box">
      <div style="font-weight:600;font-size:16px;margin-bottom:8px">Export Canvas</div>
      <canvas id="export-preview"></canvas>
      <div>
        <button id="export-download">Download PNG</button>
        <button id="export-close">Close</button>
      </div>
    </div>
  </div>
  <div id="picker-overlay">
    <div id="picker-box">
      <input id="picker-input" type="text" autocomplete="off" />
      <div id="picker-list"></div>
    </div>
  </div>
  <div id="minimap"><canvas id="minimap-canvas"></canvas></div>
</body>
</html>
`,
  };
}
