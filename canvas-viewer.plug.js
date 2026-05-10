function b(e){let t=atob(e),n=t.length,o=new Uint8Array(n);for(let a=0;a<n;a++)o[a]=t.charCodeAt(a);return o}function h(e){typeof e=="string"&&(e=new TextEncoder().encode(e));let t="",n=e.byteLength;for(let o=0;o<n;o++)t+=String.fromCharCode(e[o]);return btoa(t)}var k=new Uint8Array(16),x=class{constructor(e="",t=1e3){this.prefix=e,this.maxCaptureSize=t,this.prefix=e,this.originalConsole={log:console.log.bind(console),info:console.info.bind(console),warn:console.warn.bind(console),error:console.error.bind(console),debug:console.debug.bind(console)},this.patchConsole()}originalConsole;logBuffer=[];patchConsole(){let e=t=>(...n)=>{let o=this.prefix?[this.prefix,...n]:n;this.originalConsole[t](...o),this.captureLog(t,n)};console.log=e("log"),console.info=e("info"),console.warn=e("warn"),console.error=e("error"),console.debug=e("debug")}captureLog(e,t){let n={level:e,timestamp:Date.now(),message:t.map(o=>{if(typeof o=="string")return o;try{return JSON.stringify(o)}catch{return String(o)}}).join(" ")};this.logBuffer.push(n),this.logBuffer.length>this.maxCaptureSize&&this.logBuffer.shift()}async postToServer(e,t){if(this.logBuffer.length>0){let o=[...this.logBuffer];this.logBuffer=[];try{if(!(await fetch(e,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(o.map(s=>({...s,source:t})))})).ok)throw new Error("Failed to post logs to server")}catch(a){console.warn("Could not post logs to server",a.message),this.logBuffer.unshift(...o)}}}},p;function f(e=""){return p=new x(e),p}var i=e=>{throw new Error("Not initialized yet")},c=typeof window>"u"&&typeof globalThis.WebSocketPair>"u",l=new Map,d=0;c&&(globalThis.syscall=async(e,...t)=>await new Promise((n,o)=>{d++,l.set(d,{resolve:n,reject:o}),i({type:"sys",id:d,name:e,args:t})}));function g(e,t,n){c&&(i=n,self.addEventListener("message",o=>{(async()=>{let a=o.data;switch(a.type){case"inv":{let s=e[a.name];if(!s)throw new Error(`Function not loaded: ${a.name}`);try{let r=await Promise.resolve(s(...a.args||[]));i({type:"invr",id:a.id,result:r})}catch(r){console.error("An exception was thrown as a result of invoking function",a.name,"error:",r.message),i({type:"invr",id:a.id,error:r.message})}}break;case"sysr":{let s=a.id,r=l.get(s);if(!r)throw Error("Invalid request id");l.delete(s),a.error?r.reject(new Error(a.error)):r.resolve(a.result)}break}})().catch(console.error)}),i({type:"manifest",manifest:t}),f(`[${t.name} plug]`))}async function y(e,t){if(typeof e!="string"){let n=new Uint8Array(await e.arrayBuffer()),o=n.length>0?h(n):void 0;t={method:e.method,headers:Object.fromEntries(e.headers.entries()),base64Body:o},e=e.url}return syscall("sandboxFetch.fetch",e,t)}globalThis.nativeFetch=globalThis.fetch;function w(){globalThis.fetch=async(e,t)=>{let n=t?.body?h(new Uint8Array(await new Response(t.body).arrayBuffer())):void 0,o=await y(e,t&&{method:t.method,headers:t.headers,base64Body:n});return new Response(o.base64Body?b(o.base64Body):null,{status:o.status,headers:o.headers})}}c&&w();function m(){return{html:`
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
  --selection-color: rgba(74, 158, 255, 0.1);
  --toolbar-bg: rgba(255,255,255,0.95);
  --toolbar-border: #ddd;
  --toolbar-text: #333;
  --zoom-text: #666;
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
  --toolbar-bg: rgba(40,40,40,0.95);
  --toolbar-border: #555;
  --toolbar-text: #ddd;
  --zoom-text: #999;
}
html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--canvas-bg);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

#canvas-viewport {
  width: 100%;
  height: 100%;
  overflow: hidden;
  position: relative;
  cursor: grab;
}
#canvas-viewport:active {
  cursor: grabbing;
}

#canvas-world {
  position: absolute;
  transform-origin: 0 0;
}

/* Edges SVG layer */
#edges-layer {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  overflow: visible;
}
#edges-layer path.edge-display {
  fill: none;
  stroke: var(--edge-color);
  stroke-width: 2;
  pointer-events: none;
}
#edges-layer path.edge-interaction {
  fill: none;
  stroke: transparent;
  stroke-width: 16;
  pointer-events: stroke;
  cursor: pointer;
}
#edges-layer path.edge-interaction:hover + path.edge-display,
#edges-layer path.edge-interaction:hover ~ path.edge-display {
  stroke: var(--edge-hover);
  stroke-width: 3;
}
#edges-layer polygon.edge-arrow {
  fill: var(--edge-color);
  pointer-events: none;
}
#edges-layer .edge-label {
  font-size: 12px;
  fill: var(--text-color);
  text-anchor: middle;
  pointer-events: none;
}

/* Group nodes */
.canvas-group {
  position: absolute;
  border: 2px dashed var(--group-border);
  border-radius: 8px;
  background: var(--group-bg);
  box-sizing: border-box;
}
.canvas-group-label {
  position: absolute;
  top: -10px;
  left: 12px;
  background: var(--canvas-bg);
  padding: 0 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--group-label-color);
  letter-spacing: 0.02em;
  text-transform: uppercase;
  white-space: nowrap;
}

/* File nodes */
.canvas-node-file {
  position: absolute;
  background: var(--node-bg);
  border: 1px solid var(--node-border);
  border-radius: 6px;
  box-shadow: 0 1px 4px var(--node-shadow);
  box-sizing: border-box;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.canvas-node-file .node-header {
  padding: 10px 12px 6px;
  border-bottom: 1px solid var(--node-border);
  flex-shrink: 0;
}
.canvas-node-file .node-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--node-title-color);
  margin: 0;
  line-height: 1.3;
  word-break: break-word;
}
.canvas-node-file .node-path {
  font-size: 11px;
  color: var(--node-meta-color);
  margin-top: 2px;
  font-family: monospace;
  word-break: break-all;
}
.canvas-node-file .node-body {
  padding: 8px 12px;
  flex: 1;
  overflow: hidden;
  font-size: 12px;
  color: var(--text-color);
  line-height: 1.5;
}
.canvas-node-file .node-body p {
  margin: 0 0 4px;
}
.canvas-node-file .node-icon {
  display: inline-block;
  width: 14px;
  height: 14px;
  margin-right: 4px;
  vertical-align: -2px;
  opacity: 0.5;
}

/* Text nodes */
.canvas-node-text {
  position: absolute;
  background: var(--node-bg);
  border: 1px solid var(--node-border);
  border-radius: 6px;
  box-shadow: 0 1px 4px var(--node-shadow);
  box-sizing: border-box;
  padding: 12px;
  overflow: hidden;
  font-size: 13px;
  color: var(--text-color);
  line-height: 1.5;
}
.canvas-node-text h1, .canvas-node-text h2, .canvas-node-text h3 {
  margin: 0 0 4px;
  color: var(--node-title-color);
}
.canvas-node-text h1 { font-size: 18px; }
.canvas-node-text h2 { font-size: 15px; }
.canvas-node-text h3 { font-size: 13px; }
.canvas-node-text p { margin: 0 0 6px; }
.canvas-node-text ul, .canvas-node-text ol { margin: 0 0 6px; padding-left: 20px; }
.canvas-node-text li { margin-bottom: 2px; }
.canvas-node-text code {
  background: rgba(128,128,128,0.15);
  padding: 1px 4px;
  border-radius: 3px;
  font-size: 12px;
}
.canvas-node-text a { color: var(--link-color); }

/* Link nodes */
.canvas-node-link {
  position: absolute;
  background: var(--node-bg);
  border: 1px solid var(--node-border);
  border-radius: 6px;
  box-shadow: 0 1px 4px var(--node-shadow);
  box-sizing: border-box;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12px;
}
.canvas-node-link .link-icon {
  font-size: 24px;
  margin-bottom: 8px;
  opacity: 0.5;
}
.canvas-node-link .link-url {
  font-size: 12px;
  color: var(--link-color);
  text-decoration: none;
  text-align: center;
  word-break: break-all;
}

/* Color variants for nodes */
.canvas-color-1 { border-color: #e63946 !important; }
.canvas-color-2 { border-color: #f4a261 !important; }
.canvas-color-3 { border-color: #e9c46a !important; }
.canvas-color-4 { border-color: #2a9d8f !important; }
.canvas-color-5 { border-color: #264653 !important; }
.canvas-color-6 { border-color: #7b2cbf !important; }

/* Toolbar */
#toolbar {
  position: fixed;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 4px;
  padding: 4px;
  background: var(--toolbar-bg);
  border: 1px solid var(--toolbar-border);
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.12);
  z-index: 100;
  user-select: none;
}
.tb-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  color: var(--toolbar-text);
  font-size: 16px;
  transition: background 0.15s;
}
.tb-btn:hover {
  background: rgba(128,128,128,0.15);
}
.tb-btn svg {
  width: 18px;
  height: 18px;
}
#zoom-level {
  display: flex;
  align-items: center;
  padding: 0 8px;
  font-size: 12px;
  color: var(--zoom-text);
  min-width: 40px;
  justify-content: center;
}
.tb-sep {
  width: 1px;
  background: var(--toolbar-border);
  margin: 4px 2px;
}

/* Minimap */
#minimap {
  position: fixed;
  bottom: 56px;
  right: 12px;
  width: 180px;
  height: 120px;
  background: var(--toolbar-bg);
  border: 1px solid var(--toolbar-border);
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.12);
  z-index: 100;
  overflow: hidden;
}
#minimap-canvas {
  width: 100%;
  height: 100%;
}
#minimap-viewport {
  position: absolute;
  border: 2px solid var(--link-color);
  background: rgba(74, 158, 255, 0.08);
  pointer-events: none;
}
</style>

<script type="module">
// ---- Panzoom (same lib as image-viewer) ----
// Minimal pan/zoom implementation instead - lighter weight and tailored for canvas
const state = {
  canvas: null,
  zoom: 1,
  panX: 0,
  panY: 0,
  isPanning: false,
  startX: 0,
  startY: 0,
  startPanX: 0,
  startPanY: 0,
  bounds: { minX: 0, minY: 0, maxX: 0, maxY: 0 },
};

function applyTransform() {
  const world = document.getElementById("canvas-world");
  world.style.transform = \`translate(\${state.panX}px, \${state.panY}px) scale(\${state.zoom})\`;
  document.getElementById("zoom-level").textContent = Math.round(state.zoom * 100) + "%";
  updateMinimap();
}

function zoomTo(newZoom, cx, cy) {
  const oldZoom = state.zoom;
  newZoom = Math.max(0.05, Math.min(5, newZoom));
  // Zoom towards the point (cx, cy) in viewport coordinates
  state.panX = cx - (cx - state.panX) * (newZoom / oldZoom);
  state.panY = cy - (cy - state.panY) * (newZoom / oldZoom);
  state.zoom = newZoom;
  applyTransform();
}

function fitToContent() {
  const vp = document.getElementById("canvas-viewport");
  const b = state.bounds;
  const pad = 60;
  const contentW = b.maxX - b.minX + pad * 2;
  const contentH = b.maxY - b.minY + pad * 2;
  const scaleX = vp.clientWidth / contentW;
  const scaleY = vp.clientHeight / contentH;
  state.zoom = Math.min(scaleX, scaleY, 1);
  state.panX = (vp.clientWidth - contentW * state.zoom) / 2 - (b.minX - pad) * state.zoom;
  state.panY = (vp.clientHeight - contentH * state.zoom) / 2 - (b.minY - pad) * state.zoom;
  applyTransform();
}

// ---- Markdown rendering (basic) ----
function renderBasicMarkdown(text) {
  if (!text) return "";
  let html = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  // Headers
  html = html.replace(/^### (.+)$/gm, "<h3>$1</h3>");
  html = html.replace(/^## (.+)$/gm, "<h2>$1</h2>");
  html = html.replace(/^# (.+)$/gm, "<h1>$1</h1>");
  // Bold/italic
  html = html.replace(/\\*\\*(.+?)\\*\\*/g, "<strong>$1</strong>");
  html = html.replace(/\\*(.+?)\\*/g, "<em>$1</em>");
  // Code
  html = html.replace(/\`([^\`]+)\`/g, "<code>$1</code>");
  // Links
  html = html.replace(/\\[([^\\]]+)\\]\\(([^)]+)\\)/g, '<a href="$2">$1</a>');
  // Lists
  html = html.replace(/^- (.+)$/gm, "<li>$1</li>");
  html = html.replace(/(<li>.*<\\/li>)/s, "<ul>$1</ul>");
  // Paragraphs
  html = html.split(/\\n\\n+/).map(p => {
    if (p.startsWith("<h") || p.startsWith("<ul")) return p;
    return "<p>" + p.replace(/\\n/g, "<br>") + "</p>";
  }).join("");
  return html;
}

// ---- Edge path calculation ----
function getNodeSidePoint(node, side) {
  const x = node.x, y = node.y, w = node.width, h = node.height;
  switch (side) {
    case "top":    return { x: x + w/2, y: y };
    case "bottom": return { x: x + w/2, y: y + h };
    case "left":   return { x: x, y: y + h/2 };
    case "right":  return { x: x + w, y: y + h/2 };
    default:       return { x: x + w/2, y: y + h/2 };
  }
}

function edgePath(from, fromSide, to, toSide) {
  const p1 = getNodeSidePoint(from, fromSide);
  const p2 = getNodeSidePoint(to, toSide);
  const dx = Math.abs(p2.x - p1.x);
  const dy = Math.abs(p2.y - p1.y);
  const dist = Math.max(dx, dy, 50);
  const curvature = dist * 0.4;

  // Control points extend outward from the side
  const cp1 = { ...p1 }, cp2 = { ...p2 };
  switch (fromSide) {
    case "top":    cp1.y -= curvature; break;
    case "bottom": cp1.y += curvature; break;
    case "left":   cp1.x -= curvature; break;
    case "right":  cp1.x += curvature; break;
  }
  switch (toSide) {
    case "top":    cp2.y -= curvature; break;
    case "bottom": cp2.y += curvature; break;
    case "left":   cp2.x -= curvature; break;
    case "right":  cp2.x += curvature; break;
  }

  return {
    path: \`M \${p1.x} \${p1.y} C \${cp1.x} \${cp1.y}, \${cp2.x} \${cp2.y}, \${p2.x} \${p2.y}\`,
    start: p1,
    end: p2,
    mid: {
      x: (p1.x + p2.x) / 2,
      y: (p1.y + p2.y) / 2,
    },
    // Arrow direction at endpoint
    arrowAngle: Math.atan2(p2.y - cp2.y, p2.x - cp2.x),
  };
}

function arrowPolygon(tip, angle, size) {
  size = size || 8;
  const a1 = angle + Math.PI * 0.8;
  const a2 = angle - Math.PI * 0.8;
  const p1 = { x: tip.x + Math.cos(a1) * size, y: tip.y + Math.sin(a1) * size };
  const p2 = { x: tip.x + Math.cos(a2) * size, y: tip.y + Math.sin(a2) * size };
  return \`\${tip.x},\${tip.y} \${p1.x},\${p1.y} \${p2.x},\${p2.y}\`;
}

// ---- Minimap ----
function updateMinimap() {
  const canvas = document.getElementById("minimap-canvas");
  const vpRect = document.getElementById("canvas-viewport").getBoundingClientRect();
  const ctx = canvas.getContext("2d");
  const b = state.bounds;
  const pad = 20;
  const cw = b.maxX - b.minX + pad * 2;
  const ch = b.maxY - b.minY + pad * 2;
  if (cw <= 0 || ch <= 0) return;

  const scale = Math.min(canvas.width / cw, canvas.height / ch);
  const ox = (canvas.width - cw * scale) / 2 - (b.minX - pad) * scale;
  const oy = (canvas.height - ch * scale) / 2 - (b.minY - pad) * scale;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw nodes
  const data = state.canvas;
  if (!data) return;

  for (const node of data.nodes) {
    ctx.fillStyle = node.type === "group" ? "rgba(128,128,128,0.2)" : "rgba(100,150,255,0.4)";
    ctx.strokeStyle = node.type === "group" ? "rgba(128,128,128,0.4)" : "rgba(100,150,255,0.6)";
    ctx.lineWidth = 1;
    const nx = ox + node.x * scale;
    const ny = oy + node.y * scale;
    const nw = node.width * scale;
    const nh = node.height * scale;
    if (node.type === "group") {
      ctx.strokeRect(nx, ny, nw, nh);
    } else {
      ctx.fillRect(nx, ny, nw, nh);
    }
  }

  // Draw viewport rectangle
  const vx = ox + (-state.panX / state.zoom) * scale;
  const vy = oy + (-state.panY / state.zoom) * scale;
  const vw = (vpRect.width / state.zoom) * scale;
  const vh = (vpRect.height / state.zoom) * scale;
  ctx.strokeStyle = "rgba(74, 158, 255, 0.8)";
  ctx.lineWidth = 2;
  ctx.strokeRect(vx, vy, vw, vh);
}

// ---- File title extraction ----
function fileTitle(filePath) {
  if (!filePath) return "Untitled";
  const name = filePath.split("/").pop().replace(/\\.md$/, "");
  return name
    .replace(/[-_]/g, " ")
    .replace(/\\b\\w/g, c => c.toUpperCase());
}

// ---- Render canvas ----
function renderCanvas(data) {
  state.canvas = data;
  const world = document.getElementById("canvas-world");
  const edgesLayer = document.getElementById("edges-layer");

  world.innerHTML = "";
  edgesLayer.innerHTML = "";
  world.appendChild(edgesLayer);

  const nodesById = {};
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  // Compute bounds
  for (const node of data.nodes) {
    nodesById[node.id] = node;
    minX = Math.min(minX, node.x);
    minY = Math.min(minY, node.y);
    maxX = Math.max(maxX, node.x + node.width);
    maxY = Math.max(maxY, node.y + node.height);
  }
  state.bounds = { minX, minY, maxX, maxY };

  // Set SVG size to cover all content
  const svgPad = 200;
  edgesLayer.setAttribute("width", maxX - minX + svgPad * 2);
  edgesLayer.setAttribute("height", maxY - minY + svgPad * 2);
  edgesLayer.style.left = (minX - svgPad) + "px";
  edgesLayer.style.top = (minY - svgPad) + "px";

  // Render groups first (behind other nodes)
  for (const node of data.nodes) {
    if (node.type !== "group") continue;
    const el = document.createElement("div");
    el.className = "canvas-group";
    if (node.color) el.classList.add("canvas-color-" + node.color);
    el.style.left = node.x + "px";
    el.style.top = node.y + "px";
    el.style.width = node.width + "px";
    el.style.height = node.height + "px";
    if (node.label) {
      const label = document.createElement("div");
      label.className = "canvas-group-label";
      label.textContent = node.label;
      el.appendChild(label);
    }
    world.appendChild(el);
  }

  // Render file nodes
  for (const node of data.nodes) {
    if (node.type !== "file") continue;
    const el = document.createElement("div");
    el.className = "canvas-node-file";
    if (node.color) el.classList.add("canvas-color-" + node.color);
    el.style.left = node.x + "px";
    el.style.top = node.y + "px";
    el.style.width = node.width + "px";
    el.style.height = node.height + "px";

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

    // Try to load file content via syscall
    if (node.file) {
      loadFileContent(node.file, body);
    }

    el.addEventListener("dblclick", (e) => {
      e.stopPropagation();
      if (node.file) {
        const pageName = node.file.replace(/\\.md$/, "");
        globalThis.silverbullet.syscall("editor.navigate", { page: pageName });
      }
    });

    world.appendChild(el);
  }

  // Render text nodes
  for (const node of data.nodes) {
    if (node.type !== "text") continue;
    const el = document.createElement("div");
    el.className = "canvas-node-text";
    if (node.color) el.classList.add("canvas-color-" + node.color);
    el.style.left = node.x + "px";
    el.style.top = node.y + "px";
    el.style.width = node.width + "px";
    el.style.height = node.height + "px";
    el.innerHTML = renderBasicMarkdown(node.text || "");
    world.appendChild(el);
  }

  // Render link nodes
  for (const node of data.nodes) {
    if (node.type !== "link") continue;
    const el = document.createElement("div");
    el.className = "canvas-node-link";
    if (node.color) el.classList.add("canvas-color-" + node.color);
    el.style.left = node.x + "px";
    el.style.top = node.y + "px";
    el.style.width = node.width + "px";
    el.style.height = node.height + "px";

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

    world.appendChild(el);
  }

  // Render edges
  if (data.edges && data.edges.length > 0) {
    const ns = "http://www.w3.org/2000/svg";
    for (const edge of data.edges) {
      const fromNode = nodesById[edge.fromNode];
      const toNode = nodesById[edge.toNode];
      if (!fromNode || !toNode) continue;

      const fromSide = edge.fromSide || "right";
      const toSide = edge.toSide || "left";
      const ep = edgePath(fromNode, fromSide, toNode, toSide);

      // Offset path coordinates relative to SVG origin
      const ofsX = -(minX - svgPad);
      const ofsY = -(minY - svgPad);

      // Interaction path (wide invisible hit area)
      const interPath = document.createElementNS(ns, "path");
      interPath.setAttribute("class", "edge-interaction");
      interPath.setAttribute("d", ep.path);
      interPath.setAttribute("transform", \`translate(\${ofsX}, \${ofsY})\`);
      edgesLayer.appendChild(interPath);

      // Display path
      const dispPath = document.createElementNS(ns, "path");
      dispPath.setAttribute("class", "edge-display");
      dispPath.setAttribute("d", ep.path);
      dispPath.setAttribute("transform", \`translate(\${ofsX}, \${ofsY})\`);
      if (edge.color) {
        dispPath.style.stroke = getCanvasColor(edge.color);
      }
      edgesLayer.appendChild(dispPath);

      // Arrow at endpoint
      const arrow = document.createElementNS(ns, "polygon");
      arrow.setAttribute("class", "edge-arrow");
      arrow.setAttribute("points", arrowPolygon(ep.end, ep.arrowAngle));
      arrow.setAttribute("transform", \`translate(\${ofsX}, \${ofsY})\`);
      edgesLayer.appendChild(arrow);

      // Edge label
      if (edge.label) {
        const label = document.createElementNS(ns, "text");
        label.setAttribute("class", "edge-label");
        label.setAttribute("x", ep.mid.x + ofsX);
        label.setAttribute("y", ep.mid.y + ofsY - 6);
        label.textContent = edge.label;
        edgesLayer.appendChild(label);
      }
    }
  }

  // Fit to content
  fitToContent();
}

function getCanvasColor(colorNum) {
  const colors = {
    "1": "#e63946", "2": "#f4a261", "3": "#e9c46a",
    "4": "#2a9d8f", "5": "#264653", "6": "#7b2cbf"
  };
  return colors[String(colorNum)] || "#888";
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

async function loadFileContent(filePath, bodyEl) {
  try {
    const pageName = filePath.replace(/\\.md$/, "");
    const text = await globalThis.silverbullet.syscall("space.readPage", pageName);
    if (text) {
      // Strip frontmatter
      let content = text;
      if (content.startsWith("---")) {
        const endIdx = content.indexOf("---", 3);
        if (endIdx !== -1) {
          content = content.substring(endIdx + 3).trim();
        }
      }
      // Truncate and render
      const preview = content.substring(0, 300);
      bodyEl.innerHTML = renderBasicMarkdown(preview);
    }
  } catch (e) {
    // File not accessible, show placeholder
    bodyEl.innerHTML = '<span style="opacity:0.4; font-style:italic;">File preview unavailable</span>';
  }
}

// ---- Pan & zoom event handlers ----
function initInteraction() {
  const vp = document.getElementById("canvas-viewport");

  // Mouse wheel zoom
  vp.addEventListener("wheel", (e) => {
    e.preventDefault();
    const rect = vp.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    zoomTo(state.zoom * delta, cx, cy);
  }, { passive: false });

  // Pan with mouse drag
  vp.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    state.isPanning = true;
    state.startX = e.clientX;
    state.startY = e.clientY;
    state.startPanX = state.panX;
    state.startPanY = state.panY;
  });
  window.addEventListener("mousemove", (e) => {
    if (!state.isPanning) return;
    state.panX = state.startPanX + (e.clientX - state.startX);
    state.panY = state.startPanY + (e.clientY - state.startY);
    applyTransform();
  });
  window.addEventListener("mouseup", () => {
    state.isPanning = false;
  });

  // Touch pan & pinch zoom
  let lastTouches = null;
  vp.addEventListener("touchstart", (e) => {
    if (e.touches.length === 1) {
      state.isPanning = true;
      state.startX = e.touches[0].clientX;
      state.startY = e.touches[0].clientY;
      state.startPanX = state.panX;
      state.startPanY = state.panY;
    }
    lastTouches = Array.from(e.touches);
  }, { passive: true });

  vp.addEventListener("touchmove", (e) => {
    e.preventDefault();
    if (e.touches.length === 1 && state.isPanning) {
      state.panX = state.startPanX + (e.touches[0].clientX - state.startX);
      state.panY = state.startPanY + (e.touches[0].clientY - state.startY);
      applyTransform();
    } else if (e.touches.length === 2 && lastTouches && lastTouches.length === 2) {
      const prevDist = Math.hypot(
        lastTouches[0].clientX - lastTouches[1].clientX,
        lastTouches[0].clientY - lastTouches[1].clientY
      );
      const curDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const rect = vp.getBoundingClientRect();
      const cx = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
      const cy = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top;
      zoomTo(state.zoom * (curDist / prevDist), cx, cy);
    }
    lastTouches = Array.from(e.touches);
  }, { passive: false });

  vp.addEventListener("touchend", () => {
    state.isPanning = false;
    lastTouches = null;
  });

  // Toolbar buttons
  document.getElementById("btn-zoom-in").addEventListener("click", () => {
    const vp = document.getElementById("canvas-viewport");
    zoomTo(state.zoom * 1.25, vp.clientWidth / 2, vp.clientHeight / 2);
  });
  document.getElementById("btn-zoom-out").addEventListener("click", () => {
    const vp = document.getElementById("canvas-viewport");
    zoomTo(state.zoom / 1.25, vp.clientWidth / 2, vp.clientHeight / 2);
  });
  document.getElementById("btn-fit").addEventListener("click", () => {
    fitToContent();
  });
  document.getElementById("btn-100").addEventListener("click", () => {
    const vp = document.getElementById("canvas-viewport");
    zoomTo(1, vp.clientWidth / 2, vp.clientHeight / 2);
  });
}

// ---- File open handler ----
function openCanvas(data) {
  try {
    const text = new TextDecoder().decode(data);
    const canvas = JSON.parse(text);
    renderCanvas(canvas);
  } catch (e) {
    console.error("Failed to parse canvas:", e);
    document.getElementById("canvas-world").innerHTML =
      '<div style="padding: 40px; color: var(--text-color);">Failed to parse canvas file: ' + escapeHtml(e.message) + '</div>';
  }
}

globalThis.silverbullet.addEventListener("file-open", (event) => openCanvas(event.detail.data));
globalThis.silverbullet.addEventListener("file-update", (event) => openCanvas(event.detail.data));

// Init
initInteraction();

// Minimap canvas sizing
const minimapCanvas = document.getElementById("minimap-canvas");
minimapCanvas.width = 180;
minimapCanvas.height = 120;
<\/script>
</head>
<body>
  <div id="canvas-viewport">
    <div id="canvas-world">
      <svg id="edges-layer" xmlns="http://www.w3.org/2000/svg"></svg>
    </div>
  </div>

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
  </div>

  <div id="minimap">
    <canvas id="minimap-canvas"></canvas>
  </div>
</body>
</html>
`}}var v={CanvasViewer:m},u={name:"canvas-viewer",functions:{CanvasViewer:{path:"./viewer.ts:viewer",editor:["canvas"]}},assets:{}},Y={manifest:u,functionMapping:v};g(v,u,self.postMessage);export{Y as plug};
//# sourceMappingURL=canvas-viewer.plug.js.map
