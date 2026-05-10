export function baseViewer(): { html: string } {
  return {
    html: `
<html>
<head>
<style>
:root {
  --bg: #fff; --bg2: #f8f8f8; --border: #e0e0e0; --text: #333;
  --text2: #888; --accent: #4a9eff; --accent-bg: rgba(74,158,255,0.08);
  --hover: #f3f3f3; --card-shadow: rgba(0,0,0,0.06);
  --tag-bg: rgba(74,158,255,0.1); --tag-text: #4a9eff;
  --check-yes: #2a9d8f; --check-no: #ccc;
  --group-header-bg: var(--bg2);
  --summary-bg: var(--bg2);
}
html[data-theme="dark"] {
  --bg: #1e1e1e; --bg2: #252525; --border: #3a3a3a; --text: #ddd;
  --text2: #888; --accent: #6ab0ff; --accent-bg: rgba(106,176,255,0.1);
  --hover: #2a2a2a; --card-shadow: rgba(0,0,0,0.2);
  --tag-bg: rgba(106,176,255,0.12); --tag-text: #6ab0ff;
  --check-yes: #2a9d8f; --check-no: #555;
  --group-header-bg: #2a2a2a;
  --summary-bg: #252525;
}
html, body {
  margin: 0; padding: 0; width: 100%; height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: var(--bg); color: var(--text); overflow: hidden;
}
#app { display: flex; flex-direction: column; height: 100%; }

/* Header bar */
#header {
  display: flex; align-items: center; gap: 8px; padding: 8px 16px;
  border-bottom: 1px solid var(--border); background: var(--bg2); flex-shrink: 0;
}
#tabs {
  display: flex; gap: 0; flex: 1; overflow-x: auto;
}
.tab {
  padding: 6px 14px; cursor: pointer; font-size: 13px; font-weight: 500;
  border-bottom: 2px solid transparent; color: var(--text2);
  white-space: nowrap; transition: color 0.15s, border-color 0.15s;
  border-radius: 4px 4px 0 0;
}
.tab:hover { color: var(--text); background: var(--hover); }
.tab.is-active { color: var(--accent); border-bottom-color: var(--accent); }
.header-btn {
  display: flex; align-items: center; gap: 4px; padding: 4px 10px;
  border: 1px solid var(--border); border-radius: 4px; background: transparent;
  color: var(--text2); font-size: 12px; cursor: pointer; white-space: nowrap;
}
.header-btn:hover { background: var(--hover); color: var(--text); }
.header-btn.is-active { color: var(--accent); border-color: var(--accent); }
.header-btn svg { width: 14px; height: 14px; }
#result-count { font-size: 12px; color: var(--text2); margin-left: auto; white-space: nowrap; }

/* Search bar */
#search-row {
  padding: 6px 16px; border-bottom: 1px solid var(--border); display: none;
}
#search-row.is-visible { display: block; }
#search-input {
  width: 100%; border: 1px solid var(--border); border-radius: 4px;
  padding: 6px 10px; font-size: 13px; background: var(--bg);
  color: var(--text); outline: none; box-sizing: border-box;
}
#search-input:focus { border-color: var(--accent); }

/* Content */
#view-content { flex: 1; overflow: auto; }

/* Table */
.base-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.base-table th {
  text-align: left; padding: 8px 12px; border-bottom: 2px solid var(--border);
  font-weight: 600; font-size: 11px; color: var(--text2);
  text-transform: uppercase; letter-spacing: 0.04em;
  position: sticky; top: 0; background: var(--bg); z-index: 2;
  cursor: pointer; user-select: none; white-space: nowrap;
}
.base-table th:hover { color: var(--text); }
.base-table th .sort-arrow { font-size: 9px; margin-left: 3px; opacity: 0.6; }
.base-table td {
  padding: 6px 12px; border-bottom: 1px solid var(--border);
  max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  vertical-align: middle;
}
.base-table td[data-type="number"] { text-align: right; font-variant-numeric: tabular-nums; }
.base-table td[data-type="checkbox"] { text-align: center; }
.base-table tr:hover td { background: var(--hover); }
.cell-name { font-weight: 500; color: var(--accent); cursor: pointer; }
.cell-name:hover { text-decoration: underline; }
.cell-tag {
  display: inline-block; padding: 1px 8px; border-radius: 10px;
  font-size: 11px; background: var(--tag-bg); color: var(--tag-text); margin-right: 3px;
}
.cell-check { font-size: 15px; }

/* Table summary footer */
.base-table tfoot td {
  padding: 6px 12px; font-size: 11px; color: var(--text2);
  background: var(--summary-bg); position: sticky; bottom: 0;
  border-top: 2px solid var(--border); font-weight: 500;
}

/* Group header in table */
.group-header-row td {
  background: var(--group-header-bg); font-weight: 600; font-size: 12px;
  color: var(--text2); text-transform: uppercase; letter-spacing: 0.03em;
  padding: 10px 12px; border-bottom: 1px solid var(--border);
}
.group-count { font-weight: 400; font-size: 11px; opacity: 0.6; margin-left: 6px; }

/* Cards */
.cards-container { display: flex; gap: 16px; align-items: flex-start; padding: 16px; overflow-x: auto; }
.cards-column {
  min-width: 260px; max-width: 320px; flex-shrink: 0;
  background: var(--bg2); border-radius: 8px; border: 1px solid var(--border);
}
.cards-column-header {
  padding: 10px 14px; font-size: 12px; font-weight: 600; color: var(--text2);
  border-bottom: 1px solid var(--border); text-transform: uppercase;
  letter-spacing: 0.03em; display: flex; align-items: center; gap: 6px;
}
.cards-column-count {
  font-weight: 400; font-size: 11px; opacity: 0.5;
  background: var(--border); border-radius: 10px; padding: 0 6px;
}
.cards-column-body { padding: 8px; display: flex; flex-direction: column; gap: 6px; }
.card {
  background: var(--bg); border: 1px solid var(--border); border-radius: 6px;
  padding: 10px 12px; cursor: pointer; box-shadow: 0 1px 3px var(--card-shadow);
  transition: box-shadow 0.15s, transform 0.1s;
}
.card:hover { box-shadow: 0 2px 8px var(--card-shadow); transform: translateY(-1px); }
.card-title { font-weight: 600; font-size: 13px; margin-bottom: 4px; color: var(--text); }
.card-props { font-size: 11px; color: var(--text2); line-height: 1.7; }
.card-prop-label { font-weight: 500; color: var(--text2); }
.card-prop-value { color: var(--text); }

/* Cards flat (no groupBy) */
.cards-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 12px; padding: 16px;
}

/* List view */
.base-list { padding: 12px 16px; }
.list-item {
  display: flex; align-items: baseline; gap: 8px; padding: 6px 0;
  border-bottom: 1px solid var(--border); cursor: pointer; font-size: 13px;
}
.list-item:hover { background: var(--hover); margin: 0 -8px; padding-left: 8px; padding-right: 8px; }
.list-bullet { color: var(--text2); flex-shrink: 0; }
.list-name { font-weight: 500; color: var(--accent); }
.list-name:hover { text-decoration: underline; }
.list-props { display: flex; gap: 12px; font-size: 11px; color: var(--text2); margin-left: auto; }
.list-group-header {
  font-size: 12px; font-weight: 600; color: var(--text2); text-transform: uppercase;
  padding: 12px 0 4px; border-bottom: 2px solid var(--border); margin-top: 8px;
  letter-spacing: 0.03em;
}

/* Editable cells */
.base-table td.is-editable { cursor: text; }
.base-table td.is-editable:hover { background: var(--accent-bg); }
.cell-edit {
  border: none; outline: none; background: var(--accent-bg); color: var(--text);
  font: inherit; width: 100%; padding: 4px 6px; border-radius: 3px;
  box-sizing: border-box; box-shadow: 0 0 0 2px var(--accent);
}
.cell-edit:focus { background: var(--bg); }
.cell-checkbox { cursor: pointer; font-size: 16px; user-select: none; }
.cell-checkbox:hover { opacity: 0.7; }

/* Row actions */
.row-actions { opacity: 0; transition: opacity 0.1s; white-space: nowrap; }
tr:hover .row-actions { opacity: 1; }
.row-action-btn {
  background: none; border: none; cursor: pointer; color: var(--text2);
  font-size: 12px; padding: 2px 4px; border-radius: 3px;
}
.row-action-btn:hover { background: var(--hover); color: var(--accent); }
.row-action-btn.danger:hover { color: #e63946; }

/* Add row */
.add-row-bar {
  padding: 8px 16px; border-top: 1px solid var(--border);
  display: flex; gap: 8px; align-items: center; flex-shrink: 0;
}
.add-row-input {
  flex: 1; border: 1px solid var(--border); border-radius: 4px;
  padding: 6px 10px; font-size: 13px; background: var(--bg);
  color: var(--text); outline: none; box-sizing: border-box;
}
.add-row-input:focus { border-color: var(--accent); }
.add-row-btn {
  padding: 6px 14px; border: none; border-radius: 4px;
  background: var(--accent); color: white; font-size: 13px;
  cursor: pointer; font-weight: 500; white-space: nowrap;
}
.add-row-btn:hover { opacity: 0.9; }

/* Column resizer */
.col-resizer {
  position: absolute; right: -2px; top: 0; bottom: 0; width: 5px;
  cursor: col-resize; z-index: 3;
}
.col-resizer:hover, .col-resizer.is-dragging { background: var(--accent); opacity: 0.4; }
.base-table th { position: relative; }

/* Filter builder panel */
#filter-panel {
  border-bottom: 1px solid var(--border); padding: 10px 16px;
  background: var(--bg2); display: none; font-size: 13px;
}
#filter-panel.is-visible { display: block; }
.filter-row {
  display: flex; gap: 6px; align-items: center; margin-bottom: 6px; flex-wrap: wrap;
}
.filter-select, .filter-input {
  border: 1px solid var(--border); border-radius: 4px; padding: 4px 8px;
  font-size: 12px; background: var(--bg); color: var(--text); outline: none;
}
.filter-select:focus, .filter-input:focus { border-color: var(--accent); }
.filter-conjunction { font-size: 11px; font-weight: 600; color: var(--text2); padding: 0 4px; }
.filter-remove { cursor: pointer; color: var(--text2); font-size: 14px; padding: 2px 4px; border: none; background: none; }
.filter-remove:hover { color: #e63946; }
.filter-add-btn {
  font-size: 12px; color: var(--accent); background: none; border: 1px dashed var(--accent);
  border-radius: 4px; padding: 3px 10px; cursor: pointer;
}
.filter-add-btn:hover { background: var(--accent-bg); }

/* Sort panel */
#sort-panel {
  border-bottom: 1px solid var(--border); padding: 10px 16px;
  background: var(--bg2); display: none; font-size: 13px;
}
#sort-panel.is-visible { display: block; }
.sort-row {
  display: flex; gap: 6px; align-items: center; margin-bottom: 6px;
}
.sort-grip { cursor: grab; color: var(--text2); font-size: 14px; }

/* Properties panel */
#props-panel {
  border-bottom: 1px solid var(--border); padding: 10px 16px;
  background: var(--bg2); display: none; font-size: 13px;
}
#props-panel.is-visible { display: block; }
.prop-toggle {
  display: flex; align-items: center; gap: 8px; padding: 3px 0; cursor: pointer; font-size: 12px;
}
.prop-toggle input { cursor: pointer; }

/* View CRUD panel */
#view-panel {
  position: fixed; background: var(--menu-bg); border: 1px solid var(--menu-border);
  border-radius: 6px; box-shadow: 0 4px 16px rgba(0,0,0,0.15); z-index: 300;
  padding: 8px; min-width: 200px; display: none; font-size: 13px;
}
#view-panel.is-visible { display: block; }
.view-panel-item {
  padding: 6px 12px; cursor: pointer; border-radius: 4px; color: var(--menu-text);
}
.view-panel-item:hover { background: var(--menu-hover); }
.view-panel-input {
  width: 100%; border: 1px solid var(--border); border-radius: 4px; padding: 4px 8px;
  font-size: 12px; background: var(--bg); color: var(--text); outline: none;
  box-sizing: border-box; margin: 4px 0;
}

/* Date picker */
input[type="date"], input[type="datetime-local"] {
  border: 1px solid var(--border); border-radius: 3px; padding: 3px 6px;
  font-size: 12px; background: var(--bg); color: var(--text);
}

/* Card cover */
.card-cover {
  height: 80px; background-size: cover; background-position: center;
  border-radius: 5px 5px 0 0; margin: -10px -12px 8px;
  background-color: var(--bg2);
}

/* Empty / loading */
.msg { padding: 60px 40px; text-align: center; color: var(--text2); font-size: 14px; }
.msg-title { font-size: 16px; font-weight: 600; margin-bottom: 4px; }
</style>
<script src="https://cdn.jsdelivr.net/npm/js-yaml@4.1.0/dist/js-yaml.min.js"><\/script>
<script type="module">
// ===================== STATE =====================
let baseDef = null;
let allPages = [];
let currentView = 0;
let sortCol = null;
let sortDir = 1;
let searchText = "";
let searchVisible = false;
let uiFilters = [];      // [{prop, op, value}]
let uiSorts = [];         // [{prop, dir}]
let hiddenCols = new Set();
let colWidths = {};        // col -> px
let filterPanelVisible = false;
let sortPanelVisible = false;
let propsPanelVisible = false;

// ===================== FRONTMATTER =====================
function parseFrontmatter(text) {
  if (!text.startsWith("---")) return {};
  const end = text.indexOf("---", 3);
  if (end === -1) return {};
  try {
    return jsyaml.load(text.substring(3, end)) || {};
  } catch { return {}; }
}

// ===================== FILTER ENGINE =====================
function matchFilter(filter, page) {
  if (!filter) return true;
  if (Array.isArray(filter)) return filter.every(f => matchSingle(f, page));
  if (filter.and) return filter.and.every(f => matchSingle(f, page));
  if (filter.or) return filter.or.some(f => matchSingle(f, page));
  if (filter.not) return !filter.not.some(f => matchSingle(f, page));
  return matchSingle(filter, page);
}
function matchSingle(f, page) {
  if (typeof f === "object" && !Array.isArray(f)) return matchFilter(f, page);
  if (typeof f !== "string") return true;
  const s = f.trim();
  const m1 = s.match(/^file\\.inFolder\\("(.+)"\\)$/);
  if (m1) return page.name.startsWith(m1[1] + "/");
  const m2 = s.match(/^file\\.ext\\s*==\\s*"(.+)"$/);
  if (m2) return m2[1] === "md";
  const m3 = s.match(/^file\\.hasTag\\("(.+)"\\)$/);
  if (m3) { const tags = page.props.tags; return Array.isArray(tags) ? tags.includes(m3[1]) : tags === m3[1]; }
  const m4 = s.match(/^(.+?)\\s*==\\s*(.+)$/);
  if (m4) { const v = pv(m4[2]); return String(page.props[m4[1]]) === String(v) || page.props[m4[1]] === v; }
  const m5 = s.match(/^(.+?)\\s*!=\\s*(.+)$/);
  if (m5) { const v = pv(m5[2]); return String(page.props[m5[1]]) !== String(v) && page.props[m5[1]] !== v; }
  const m6 = s.match(/^(.+?)\\s*>\\s*(.+)$/);
  if (m6) return page.props[m6[1]] > pv(m6[2]);
  const m7 = s.match(/^(.+?)\\s*<\\s*(.+)$/);
  if (m7) return page.props[m7[1]] < pv(m7[2]);
  const m8 = s.match(/^(.+?)\\s*>=\\s*(.+)$/);
  if (m8) return page.props[m8[1]] >= pv(m8[2]);
  const m9 = s.match(/^(.+?)\\s*<=\\s*(.+)$/);
  if (m9) return page.props[m9[1]] <= pv(m9[2]);
  return true;
}
function pv(v) {
  v = v.trim().replace(/^["']|["']$/g, "");
  if (v === "true") return true;
  if (v === "false") return false;
  if (v === "null") return null;
  if (/^-?\\d+$/.test(v)) return parseInt(v);
  if (/^-?\\d+\\.\\d+$/.test(v)) return parseFloat(v);
  return v;
}

// ===================== DATA =====================
async function loadData() {
  document.getElementById("view-content").innerHTML = '<div class="msg">Loading pages...</div>';
  try {
    const pages = await globalThis.silverbullet.syscall("space.listPages");
    const results = [];
    // Read in batches to avoid overwhelming
    for (let i = 0; i < pages.length; i += 20) {
      const batch = pages.slice(i, i + 20);
      const texts = await Promise.all(batch.map(p =>
        globalThis.silverbullet.syscall("space.readPage", p.name).catch(() => null)
      ));
      for (let j = 0; j < batch.length; j++) {
        if (texts[j] === null) continue;
        const props = parseFrontmatter(texts[j]);
        props["file.name"] = batch[j].name;
        props["file.ext"] = "md";
        results.push({ name: batch[j].name, props });
      }
    }
    allPages = results;
    applyFormulas(allPages);
    renderCurrentView();
  } catch (e) {
    document.getElementById("view-content").innerHTML = '<div class="msg">Error: ' + esc(e.message) + '</div>';
  }
}

// ===================== EDITING =====================
async function updateProperty(pageName, prop, newVal) {
  try {
    const text = await globalThis.silverbullet.syscall("space.readPage", pageName);
    let newText;
    if (text.startsWith("---")) {
      const end = text.indexOf("---", 3);
      if (end === -1) return;
      const fmText = text.substring(3, end);
      const fm = jsyaml.load(fmText) || {};
      fm[prop] = newVal;
      newText = "---\\n" + jsyaml.dump(fm, { lineWidth: -1 }).trimEnd() + "\\n---" + text.substring(end + 3);
    } else {
      const fm = {};
      fm[prop] = newVal;
      newText = "---\\n" + jsyaml.dump(fm, { lineWidth: -1 }).trimEnd() + "\\n---\\n" + text;
    }
    await globalThis.silverbullet.syscall("space.writePage", pageName, newText);
    // Update local cache
    const page = allPages.find(p => p.name === pageName);
    if (page) page.props[prop] = newVal;
  } catch (e) {
    console.error("Failed to update property:", e);
  }
}

async function createPage(folder, name, props) {
  const pageName = folder ? folder + "/" + name : name;
  let fm = { ...props };
  const text = "---\\n" + jsyaml.dump(fm, { lineWidth: -1 }).trimEnd() + "\\n---\\n";
  try {
    await globalThis.silverbullet.syscall("space.writePage", pageName, text);
    // Add to local cache
    const pageProps = { ...fm, "file.name": pageName, "file.ext": "md" };
    allPages.push({ name: pageName, props: pageProps });
    renderCurrentView();
  } catch (e) {
    console.error("Failed to create page:", e);
  }
}

async function deletePage(pageName) {
  try {
    await globalThis.silverbullet.syscall("space.deletePage", pageName);
    allPages = allPages.filter(p => p.name !== pageName);
    renderCurrentView();
  } catch (e) {
    console.error("Failed to delete page:", e);
  }
}

function getFolder() {
  // Infer folder from filters
  if (!baseDef?.filters) return "";
  function findFolder(f) {
    if (Array.isArray(f)) {
      for (const item of f) { const r = findFolder(item); if (r) return r; }
    }
    if (typeof f === "object" && f !== null) {
      if (f.and) return findFolder(f.and);
      if (f.or) return findFolder(f.or);
    }
    if (typeof f === "string") {
      const m = f.match(/file\\.inFolder\\("(.+)"\\)/);
      if (m) return m[1];
    }
    return null;
  }
  return findFolder(baseDef.filters) || "";
}

// ===================== GETTERS =====================
function getFilteredPages(view) {
  let pages = allPages.filter(p => matchFilter(baseDef.filters, p));
  if (view.filters) pages = pages.filter(p => matchFilter(view.filters, p));
  // UI filters
  for (const f of uiFilters) {
    if (!f.prop || !f.op) continue;
    pages = pages.filter(p => {
      const v = p.props[f.prop];
      const fv = pv(f.value || "");
      switch (f.op) {
        case "==": return String(v) === String(fv) || v === fv;
        case "!=": return String(v) !== String(fv) && v !== fv;
        case ">": return v > fv;
        case "<": return v < fv;
        case "contains": return String(v || "").toLowerCase().includes(String(fv).toLowerCase());
        case "empty": return v === null || v === undefined || v === "";
        case "not empty": return v !== null && v !== undefined && v !== "";
        default: return true;
      }
    });
  }
  // Full text search
  if (searchText) {
    const q = searchText.toLowerCase();
    pages = pages.filter(p => {
      return p.name.toLowerCase().includes(q) ||
        Object.values(p.props).some(v => String(v).toLowerCase().includes(q));
    });
  }
  // UI sorts (applied before view sorts)
  if (uiSorts.length > 0) {
    pages.sort((a, b) => {
      for (const s of uiSorts) {
        const av = gv(a, s.prop), bv = gv(b, s.prop);
        const d = s.dir === "DESC" ? -1 : 1;
        if (av < bv) return -d; if (av > bv) return d;
      }
      return 0;
    });
  } else if (sortCol) {
    pages.sort((a, b) => {
      const av = gv(a, sortCol), bv = gv(b, sortCol);
      if (av < bv) return -sortDir; if (av > bv) return sortDir; return 0;
    });
  }
  if (view.limit) pages = pages.slice(0, view.limit);
  return pages;
}
function gv(page, prop) {
  if (prop === "file.name") return page.name.split("/").pop();
  if (prop === "file.path") return page.name;
  return page.props[prop] ?? "";
}
function dn(prop) {
  return baseDef.properties?.[prop]?.displayName || prop;
}
function esc(t) { const d = document.createElement("div"); d.textContent = t; return d.innerHTML; }
function renderPropValue(val, type) {
  if (val === null || val === undefined || val === "") return '<span style="opacity:0.3">—</span>';
  if (typeof val === "boolean") return val ? '<span class="cell-check" style="color:var(--check-yes)">\\u2705</span>' : '<span class="cell-check" style="color:var(--check-no)">\\u274c</span>';
  if (Array.isArray(val)) return val.map(v => '<span class="cell-tag">' + esc(String(v)) + '</span>').join(" ");
  return esc(String(val));
}
function detectType(val) {
  if (typeof val === "boolean") return "checkbox";
  if (typeof val === "number") return "number";
  return "text";
}

// ===================== TABLE =====================
function renderTable(view) {
  let pages = getFilteredPages(view);
  const cols = view.order || Object.keys(baseDef.properties || {});
  if (cols.length === 0 && pages.length > 0) {
    const keys = new Set();
    for (const p of pages) for (const k of Object.keys(p.props)) if (k !== "file.ext") keys.add(k);
    cols.push(...keys);
  }
  // Sort
  if (sortCol) {
    pages.sort((a, b) => {
      const av = gv(a, sortCol), bv = gv(b, sortCol);
      if (av < bv) return -sortDir; if (av > bv) return sortDir; return 0;
    });
  }
  // GroupBy
  if (view.groupBy) return renderGroupedTable(pages, cols, view);

  document.getElementById("result-count").textContent = pages.length + " results";
  if (pages.length === 0) return '<div class="msg"><div class="msg-title">No results</div>No pages match the current filters</div>';

  return buildTable(pages, cols, view);
}

function renderGroupedTable(pages, cols, view) {
  const gp = view.groupBy.property;
  const groups = new Map();
  for (const p of pages) {
    const k = String(gv(p, gp) || "(none)");
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(p);
  }
  const keys = [...groups.keys()].sort((a, b) => {
    const d = view.groupBy.direction === "DESC" ? -1 : 1;
    return a < b ? -d : a > b ? d : 0;
  });
  document.getElementById("result-count").textContent = pages.length + " results";
  if (keys.length === 0) return '<div class="msg">No results</div>';

  const filteredCols = cols.filter(c => c !== gp);
  let html = '';
  for (const key of keys) {
    const items = groups.get(key);
    html += '<table class="base-table">';
    html += '<thead><tr><td colspan="' + filteredCols.length + '" class="group-header-row"><td style="background:var(--group-header-bg);font-weight:600;font-size:12px;color:var(--text2);text-transform:uppercase;letter-spacing:0.03em;padding:10px 12px">' + esc(dn(gp)) + ': ' + esc(key) + '<span class="group-count">' + items.length + '</span></td></tr>';
    html += '<tr>';
    for (const col of filteredCols) {
      const arrow = sortCol === col ? (sortDir === 1 ? " \\u25b2" : " \\u25bc") : "";
      html += '<th data-col="' + esc(col) + '">' + esc(dn(col)) + '<span class="sort-arrow">' + arrow + '</span></th>';
    }
    html += '</tr></thead><tbody>';
    for (const p of items) html += buildRow(p, filteredCols);
    html += '</tbody>';
    // Summary
    html += buildSummaryFooter(items, filteredCols, view);
    html += '</table>';
  }
  return html;
}

function getVisibleCols(cols) {
  return cols.filter(c => !hiddenCols.has(c));
}
function buildTable(pages, cols, view) {
  const visCols = getVisibleCols(cols);
  let html = '<table class="base-table"><thead><tr>';
  for (const col of visCols) {
    const arrow = sortCol === col ? (sortDir === 1 ? " \\u25b2" : " \\u25bc") : "";
    const w = colWidths[col] ? 'style="width:' + colWidths[col] + 'px;min-width:' + colWidths[col] + 'px"' : '';
    html += '<th data-col="' + esc(col) + '" ' + w + '>' + esc(dn(col)) + '<span class="sort-arrow">' + arrow + '</span><div class="col-resizer" data-col="' + esc(col) + '"></div></th>';
  }
  html += '<th style="width:1px"></th></tr></thead><tbody>';
  for (const p of pages) html += buildRow(p, visCols);
  html += '</tbody>';
  html += buildSummaryFooter(pages, visCols, view);
  html += '</table>';
  return html;
}

function buildRow(p, cols) {
  let html = '<tr data-page="' + esc(p.name) + '">';
  for (const col of cols) {
    const val = gv(p, col);
    const type = detectType(val);
    if (col === "file.name") {
      html += '<td><span class="cell-name" data-page="' + esc(p.name) + '">' + esc(String(val)) + '</span></td>';
    } else if (typeof val === "boolean") {
      html += '<td data-type="checkbox" data-col="' + esc(col) + '"><span class="cell-checkbox" data-page="' + esc(p.name) + '" data-col="' + esc(col) + '" data-val="' + val + '">' + (val ? "\\u2705" : "\\u274c") + '</span></td>';
    } else {
      html += '<td class="is-editable" data-type="' + type + '" data-page="' + esc(p.name) + '" data-col="' + esc(col) + '" data-val="' + esc(String(val ?? "")) + '">' + renderPropValue(val, type) + '</td>';
    }
  }
  html += '<td style="width:1px;padding:2px"><span class="row-actions"><button class="row-action-btn danger" data-delete="' + esc(p.name) + '" title="Delete page">\\u2716</button></span></td>';
  html += '</tr>';
  return html;
}

function buildSummaryFooter(pages, cols, view) {
  if (pages.length === 0) return '';
  // Auto-detect numeric columns for summary
  const numCols = cols.filter(c => {
    return pages.some(p => typeof gv(p, c) === "number");
  });
  if (numCols.length === 0) return '<tfoot><tr><td colspan="' + cols.length + '" style="padding:6px 12px;font-size:11px;color:var(--text2);background:var(--summary-bg);border-top:2px solid var(--border)">' + pages.length + ' rows</td></tr></tfoot>';

  let html = '<tfoot><tr>';
  for (const col of cols) {
    if (numCols.includes(col)) {
      const vals = pages.map(p => gv(p, col)).filter(v => typeof v === "number");
      const sum = vals.reduce((a, b) => a + b, 0);
      const avg = vals.length > 0 ? (sum / vals.length).toFixed(1) : "—";
      html += '<td style="font-size:11px;color:var(--text2);background:var(--summary-bg);border-top:2px solid var(--border);text-align:right">\\u03a3 ' + sum + ' &nbsp; \\u00d8 ' + avg + '</td>';
    } else if (col === cols[0]) {
      html += '<td style="font-size:11px;color:var(--text2);background:var(--summary-bg);border-top:2px solid var(--border)">' + pages.length + ' rows</td>';
    } else {
      html += '<td style="background:var(--summary-bg);border-top:2px solid var(--border)"></td>';
    }
  }
  html += '</tr></tfoot>';
  return html;
}

// ===================== CARDS =====================
function renderCards(view) {
  const pages = getFilteredPages(view);
  const cols = (view.order || []).filter(c => c !== "file.name");
  document.getElementById("result-count").textContent = pages.length + " results";
  if (pages.length === 0) return '<div class="msg"><div class="msg-title">No results</div></div>';

  if (!view.groupBy) {
    let html = '<div class="cards-grid">';
    for (const p of pages) html += buildCard(p, cols);
    html += '</div>';
    return html;
  }

  const gp = view.groupBy.property;
  const groups = new Map();
  for (const p of pages) {
    const k = String(gv(p, gp) || "(none)");
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(p);
  }
  const keys = [...groups.keys()].sort((a, b) => {
    const d = view.groupBy.direction === "DESC" ? -1 : 1;
    return a < b ? -d : a > b ? d : 0;
  });

  let html = '<div class="cards-container">';
  for (const key of keys) {
    const items = groups.get(key);
    html += '<div class="cards-column">';
    html += '<div class="cards-column-header">' + esc(key) + '<span class="cards-column-count">' + items.length + '</span></div>';
    html += '<div class="cards-column-body">';
    for (const p of items) html += buildCard(p, cols.filter(c => c !== gp));
    html += '</div></div>';
  }
  html += '</div>';
  return html;
}

function buildCard(page, props) {
  const title = page.name.split("/").pop();
  let html = '<div class="card" data-page="' + esc(page.name) + '">';
  // Cover image
  const cover = page.props.cover || page.props.image || page.props.banner;
  if (cover) html += '<div class="card-cover" style="background-image:url(' + esc(String(cover)) + ')"></div>';
  html += '<div class="card-title">' + esc(title) + '</div>';
  if (props.length > 0) {
    html += '<div class="card-props">';
    for (const col of props) {
      const val = gv(page, col);
      if (val === "" || val === undefined || val === null) continue;
      html += '<div><span class="card-prop-label">' + esc(dn(col)) + ':</span> <span class="card-prop-value">' + renderPropValue(val) + '</span></div>';
    }
    html += '</div>';
  }
  html += '</div>';
  return html;
}

// ===================== LIST =====================
function renderList(view) {
  const pages = getFilteredPages(view);
  const cols = (view.order || []).filter(c => c !== "file.name");
  document.getElementById("result-count").textContent = pages.length + " results";
  if (pages.length === 0) return '<div class="msg"><div class="msg-title">No results</div></div>';

  if (view.groupBy) {
    const gp = view.groupBy.property;
    const groups = new Map();
    for (const p of pages) {
      const k = String(gv(p, gp) || "(none)");
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(p);
    }
    const keys = [...groups.keys()].sort((a, b) => {
      const d = view.groupBy.direction === "DESC" ? -1 : 1;
      return a < b ? -d : a > b ? d : 0;
    });
    let html = '<div class="base-list">';
    for (const key of keys) {
      html += '<div class="list-group-header">' + esc(key) + ' <span class="group-count">' + groups.get(key).length + '</span></div>';
      for (const p of groups.get(key)) html += buildListItem(p, cols.filter(c => c !== gp));
    }
    html += '</div>';
    return html;
  }

  let html = '<div class="base-list">';
  for (const p of pages) html += buildListItem(p, cols);
  html += '</div>';
  return html;
}

function buildListItem(page, props) {
  const title = page.name.split("/").pop();
  let html = '<div class="list-item" data-page="' + esc(page.name) + '">';
  html += '<span class="list-bullet">\\u2022</span>';
  html += '<span class="list-name">' + esc(title) + '</span>';
  if (props.length > 0) {
    html += '<span class="list-props">';
    for (const col of props) {
      const val = gv(page, col);
      if (val === "" || val === undefined || val === null) continue;
      html += '<span>' + esc(dn(col)) + ': ' + renderPropValue(val) + '</span>';
    }
    html += '</span>';
  }
  html += '</div>';
  return html;
}

// ===================== FORMULA PROPERTIES =====================
function evalFormula(formula, page) {
  try {
    const fn = new Function(...Object.keys(page.props), "return " + formula);
    return fn(...Object.values(page.props));
  } catch { return ""; }
}
function applyFormulas(pages) {
  if (!baseDef.formulas) return;
  for (const p of pages) {
    for (const [key, expr] of Object.entries(baseDef.formulas)) {
      p.props[key] = evalFormula(String(expr), p);
    }
  }
}

// ===================== FILTER BUILDER =====================
function renderFilterPanel() {
  const panel = document.getElementById("filter-panel");
  const allProps = getAllProps();
  let html = '';
  uiFilters.forEach((f, i) => {
    if (i > 0) html += '<span class="filter-conjunction">AND</span>';
    html += '<div class="filter-row">';
    html += '<select class="filter-select" data-fi="' + i + '" data-field="prop"><option value="">Property...</option>';
    for (const p of allProps) html += '<option value="' + esc(p) + '"' + (f.prop === p ? ' selected' : '') + '>' + esc(dn(p)) + '</option>';
    html += '</select>';
    html += '<select class="filter-select" data-fi="' + i + '" data-field="op">';
    for (const op of ["==","!=",">","<","contains","empty","not empty"]) html += '<option value="' + op + '"' + (f.op === op ? ' selected' : '') + '>' + op + '</option>';
    html += '</select>';
    if (f.op !== "empty" && f.op !== "not empty") {
      html += '<input class="filter-input" data-fi="' + i + '" data-field="value" value="' + esc(f.value || "") + '" placeholder="Value..." />';
    }
    html += '<button class="filter-remove" data-fi="' + i + '">\\u2716</button>';
    html += '</div>';
  });
  html += '<button class="filter-add-btn" id="filter-add">+ Add filter</button>';
  panel.innerHTML = html;
  // Bind
  panel.querySelectorAll(".filter-select, .filter-input").forEach(el => {
    el.addEventListener("change", (e) => {
      const i = parseInt(el.dataset.fi);
      uiFilters[i][el.dataset.field] = el.value;
      renderCurrentView();
      renderFilterPanel();
    });
    if (el.tagName === "INPUT") el.addEventListener("input", (e) => {
      const i = parseInt(el.dataset.fi);
      uiFilters[i].value = el.value;
      renderCurrentView();
    });
  });
  panel.querySelectorAll(".filter-remove").forEach(el => {
    el.addEventListener("click", () => {
      uiFilters.splice(parseInt(el.dataset.fi), 1);
      renderCurrentView();
      renderFilterPanel();
    });
  });
  document.getElementById("filter-add")?.addEventListener("click", () => {
    uiFilters.push({ prop: "", op: "==", value: "" });
    renderFilterPanel();
  });
}

// ===================== SORT BUILDER =====================
function renderSortPanel() {
  const panel = document.getElementById("sort-panel");
  const allProps = getAllProps();
  let html = '';
  uiSorts.forEach((s, i) => {
    html += '<div class="sort-row">';
    html += '<span class="sort-grip">\\u2630</span>';
    html += '<select class="filter-select" data-si="' + i + '" data-field="prop"><option value="">Property...</option>';
    for (const p of allProps) html += '<option value="' + esc(p) + '"' + (s.prop === p ? ' selected' : '') + '>' + esc(dn(p)) + '</option>';
    html += '</select>';
    html += '<select class="filter-select" data-si="' + i + '" data-field="dir">';
    html += '<option value="ASC"' + (s.dir !== "DESC" ? ' selected' : '') + '>ASC</option>';
    html += '<option value="DESC"' + (s.dir === "DESC" ? ' selected' : '') + '>DESC</option>';
    html += '</select>';
    html += '<button class="filter-remove" data-si="' + i + '">\\u2716</button>';
    html += '</div>';
  });
  html += '<button class="filter-add-btn" id="sort-add">+ Add sort</button>';
  panel.innerHTML = html;
  panel.querySelectorAll(".filter-select").forEach(el => {
    el.addEventListener("change", () => {
      const i = parseInt(el.dataset.si);
      uiSorts[i][el.dataset.field] = el.value;
      renderCurrentView();
    });
  });
  panel.querySelectorAll(".filter-remove").forEach(el => {
    el.addEventListener("click", () => {
      uiSorts.splice(parseInt(el.dataset.si), 1);
      renderCurrentView();
      renderSortPanel();
    });
  });
  document.getElementById("sort-add")?.addEventListener("click", () => {
    uiSorts.push({ prop: "", dir: "ASC" });
    renderSortPanel();
  });
}

// ===================== PROPERTIES VISIBILITY =====================
function renderPropsPanel() {
  const panel = document.getElementById("props-panel");
  const allProps = getAllProps();
  let html = '';
  for (const p of allProps) {
    const checked = !hiddenCols.has(p) ? "checked" : "";
    html += '<label class="prop-toggle"><input type="checkbox" data-col="' + esc(p) + '" ' + checked + ' /> ' + esc(dn(p)) + '</label>';
  }
  panel.innerHTML = html;
  panel.querySelectorAll("input[type=checkbox]").forEach(el => {
    el.addEventListener("change", () => {
      if (el.checked) hiddenCols.delete(el.dataset.col);
      else hiddenCols.add(el.dataset.col);
      renderCurrentView();
    });
  });
}

function getAllProps() {
  const props = new Set();
  if (baseDef.properties) for (const k of Object.keys(baseDef.properties)) props.add(k);
  for (const p of allPages) for (const k of Object.keys(p.props)) if (k !== "file.ext") props.add(k);
  if (baseDef.formulas) for (const k of Object.keys(baseDef.formulas)) props.add(k);
  return [...props];
}

// ===================== VIEW CRUD =====================
function showViewMenu(anchorEl) {
  const panel = document.getElementById("view-panel");
  const rect = anchorEl.getBoundingClientRect();
  panel.style.left = rect.left + "px";
  panel.style.top = (rect.bottom + 4) + "px";
  let html = '';
  // View types
  for (const t of ["table", "cards", "list"]) {
    html += '<div class="view-panel-item" data-add-view="' + t + '">+ New ' + t + ' view</div>';
  }
  if (baseDef.views?.length > 1) {
    html += '<div style="height:1px;background:var(--border);margin:4px 0"></div>';
    html += '<div class="view-panel-item" data-rename-view="1">Rename current view</div>';
    html += '<div class="view-panel-item" style="color:#e63946" data-delete-view="1">Delete current view</div>';
  }
  panel.innerHTML = html;
  panel.classList.add("is-visible");
  panel.querySelectorAll("[data-add-view]").forEach(el => {
    el.addEventListener("click", () => {
      const type = el.dataset.addView;
      const name = prompt("View name:", "New " + type + " view");
      if (!name) { panel.classList.remove("is-visible"); return; }
      const view = { type, name, order: getAllProps().filter(p => p !== "file.ext") };
      if (!baseDef.views) baseDef.views = [];
      baseDef.views.push(view);
      currentView = baseDef.views.length - 1;
      renderTabs();
      renderCurrentView();
      saveBaseDef();
      panel.classList.remove("is-visible");
    });
  });
  panel.querySelector("[data-rename-view]")?.addEventListener("click", () => {
    const view = baseDef.views[currentView];
    const name = prompt("View name:", view.name || "");
    if (name) { view.name = name; renderTabs(); saveBaseDef(); }
    panel.classList.remove("is-visible");
  });
  panel.querySelector("[data-delete-view]")?.addEventListener("click", () => {
    if (!confirm("Delete this view?")) { panel.classList.remove("is-visible"); return; }
    baseDef.views.splice(currentView, 1);
    currentView = Math.min(currentView, baseDef.views.length - 1);
    renderTabs();
    renderCurrentView();
    saveBaseDef();
    panel.classList.remove("is-visible");
  });
  // Close on outside click
  setTimeout(() => {
    const close = (e) => {
      if (!panel.contains(e.target)) { panel.classList.remove("is-visible"); window.removeEventListener("click", close); }
    };
    window.addEventListener("click", close);
  }, 0);
}

function saveBaseDef() {
  // Write back the .base file
  const yaml = jsyaml.dump(baseDef, { lineWidth: -1, noRefs: true });
  const data = new TextEncoder().encode(yaml);
  globalThis.silverbullet.sendMessage("file-changed");
  globalThis.silverbullet.sendMessage("file-saved", { data });
}

// ===================== COLUMN RESIZE BINDING =====================
function bindColumnResize() {
  document.querySelectorAll(".col-resizer").forEach(resizer => {
    resizer.addEventListener("mousedown", (e) => {
      e.preventDefault(); e.stopPropagation();
      const col = resizer.dataset.col;
      const th = resizer.closest("th");
      const startX = e.clientX;
      const startW = th.offsetWidth;
      resizer.classList.add("is-dragging");
      function onMove(ev) {
        const newW = Math.max(60, startW + (ev.clientX - startX));
        colWidths[col] = newW;
        th.style.width = newW + "px";
        th.style.minWidth = newW + "px";
      }
      function onUp() {
        resizer.classList.remove("is-dragging");
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      }
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    });
  });
}

// ===================== RENDER =====================
function renderCurrentView() {
  if (!baseDef?.views?.length) {
    document.getElementById("view-content").innerHTML = '<div class="msg"><div class="msg-title">No views defined</div>This .base file has no views section.</div>';
    return;
  }
  const view = baseDef.views[currentView] || baseDef.views[0];
  let html;
  switch (view.type) {
    case "cards": html = renderCards(view); break;
    case "list": html = renderList(view); break;
    case "table": default: html = renderTable(view); break;
  }
  document.getElementById("view-content").innerHTML = html;
  bindClicks();
  bindColumnResize();
}

function bindClicks() {
  // Navigate on page name click
  document.querySelectorAll(".cell-name").forEach(el => {
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      if (el.dataset.page) globalThis.silverbullet.syscall("editor.navigate", { page: el.dataset.page });
    });
  });
  // Navigate on card/list click
  document.querySelectorAll(".card, .list-item").forEach(el => {
    el.addEventListener("click", () => {
      const page = el.dataset.page;
      if (page) globalThis.silverbullet.syscall("editor.navigate", { page });
    });
  });
  // Sort on header click
  document.querySelectorAll(".base-table th[data-col]").forEach(th => {
    th.addEventListener("click", () => {
      const col = th.dataset.col;
      if (sortCol === col) sortDir *= -1;
      else { sortCol = col; sortDir = 1; }
      renderCurrentView();
    });
  });
  // Inline edit on cell click
  document.querySelectorAll("td.is-editable").forEach(td => {
    td.addEventListener("click", (e) => {
      if (td.querySelector(".cell-edit")) return; // already editing
      const page = td.dataset.page;
      const col = td.dataset.col;
      const val = td.dataset.val;
      const type = td.dataset.type;
      const input = document.createElement("input");
      input.className = "cell-edit";
      // Detect date values
      const isDate = /^\\d{4}-\\d{2}-\\d{2}$/.test(val);
      const isDateTime = /^\\d{4}-\\d{2}-\\d{2}T/.test(val);
      if (isDate) input.type = "date";
      else if (isDateTime) input.type = "datetime-local";
      else if (type === "number") input.type = "number";
      else input.type = "text";
      input.value = val;
      td.innerHTML = "";
      td.appendChild(input);
      input.focus();
      input.select();
      function finish() {
        let newVal = input.value;
        if (type === "number" && newVal !== "") newVal = parseFloat(newVal);
        else if (newVal === "") newVal = null;
        if (String(newVal) !== String(val)) {
          updateProperty(page, col, newVal).then(() => renderCurrentView());
        } else {
          renderCurrentView();
        }
      }
      input.addEventListener("blur", finish);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); input.blur(); }
        if (e.key === "Escape") { e.preventDefault(); renderCurrentView(); }
        if (e.key === "Tab") {
          e.preventDefault();
          input.blur();
          // Focus next editable cell
          setTimeout(() => {
            const cells = [...document.querySelectorAll("td.is-editable")];
            const idx = cells.findIndex(c => c.dataset.page === page && c.dataset.col === col);
            if (idx >= 0 && idx < cells.length - 1) cells[idx + 1].click();
          }, 50);
        }
        e.stopPropagation();
      });
    });
  });
  // Checkbox toggle
  document.querySelectorAll(".cell-checkbox").forEach(el => {
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      const page = el.dataset.page;
      const col = el.dataset.col;
      const cur = el.dataset.val === "true";
      updateProperty(page, col, !cur).then(() => renderCurrentView());
    });
  });
  // Delete button
  document.querySelectorAll("[data-delete]").forEach(el => {
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      const page = el.dataset.delete;
      if (confirm("Delete " + page + "?")) {
        deletePage(page);
      }
    });
  });
}

function renderTabs() {
  const tabs = document.getElementById("tabs");
  tabs.innerHTML = "";
  if (!baseDef?.views) return;
  baseDef.views.forEach((v, i) => {
    const tab = document.createElement("div");
    tab.className = "tab" + (i === currentView ? " is-active" : "");
    tab.textContent = v.name || "View " + (i + 1);
    tab.addEventListener("click", () => {
      currentView = i; sortCol = null; sortDir = 1;
      document.querySelectorAll(".tab").forEach(t => t.classList.remove("is-active"));
      tab.classList.add("is-active");
      renderCurrentView();
    });
    tabs.appendChild(tab);
  });
}

// ===================== OPEN =====================
function openBase(data) {
  try {
    const text = new TextDecoder().decode(data);
    baseDef = jsyaml.load(text);
    if (!baseDef) baseDef = {};
    if (!baseDef.views) baseDef.views = [];
    if (!baseDef.properties) baseDef.properties = {};
    if (!baseDef.filters) baseDef.filters = {};
    currentView = 0; sortCol = null; sortDir = 1; searchText = "";
    renderTabs();
    loadData();
  } catch (e) {
    console.error("Failed to parse base:", e);
    document.getElementById("view-content").innerHTML =
      '<div class="msg">Failed to parse .base file: ' + esc(e.message) + '</div>';
  }
}

globalThis.silverbullet.addEventListener("file-open", (event) => openBase(event.detail.data));
globalThis.silverbullet.addEventListener("file-update", (event) => openBase(event.detail.data));

// Panel toggles
function togglePanel(id, renderFn) {
  const panel = document.getElementById(id);
  const isVis = panel.classList.contains("is-visible");
  // Close all panels
  document.querySelectorAll("#filter-panel, #sort-panel, #props-panel").forEach(p => p.classList.remove("is-visible"));
  document.querySelectorAll("#btn-filter, #btn-sort, #btn-props").forEach(b => b.classList.remove("is-active"));
  if (!isVis) {
    panel.classList.add("is-visible");
    renderFn();
    return true;
  }
  return false;
}
document.getElementById("btn-filter").addEventListener("click", () => {
  const active = togglePanel("filter-panel", renderFilterPanel);
  document.getElementById("btn-filter").classList.toggle("is-active", active);
});
document.getElementById("btn-sort").addEventListener("click", () => {
  const active = togglePanel("sort-panel", renderSortPanel);
  document.getElementById("btn-sort").classList.toggle("is-active", active);
});
document.getElementById("btn-props").addEventListener("click", () => {
  const active = togglePanel("props-panel", renderPropsPanel);
  document.getElementById("btn-props").classList.toggle("is-active", active);
});
document.getElementById("btn-views").addEventListener("click", (e) => {
  showViewMenu(e.target.closest(".header-btn"));
});

// Search toggle
document.getElementById("btn-search").addEventListener("click", () => {
  searchVisible = !searchVisible;
  document.getElementById("search-row").classList.toggle("is-visible", searchVisible);
  document.getElementById("btn-search").classList.toggle("is-active", searchVisible);
  if (searchVisible) document.getElementById("search-input").focus();
  else { searchText = ""; document.getElementById("search-input").value = ""; renderCurrentView(); }
});
document.getElementById("search-input").addEventListener("input", (e) => {
  searchText = e.target.value;
  renderCurrentView();
});

// Add row
document.getElementById("btn-add-row").addEventListener("click", () => {
  const input = document.getElementById("new-page-name");
  const name = input.value.trim();
  if (!name) return;
  const folder = getFolder();
  // Build default props from the current view's groupBy if any
  const view = baseDef?.views?.[currentView];
  const defaultProps = {};
  if (view?.groupBy?.property && view?.filters) {
    // Try to infer default group value from view filters
    const findEq = (f) => {
      if (typeof f === "string") {
        const m = f.match(/^(\\S+)\\s*==\\s*(.+)$/);
        if (m) return [m[1], pv(m[2].replace(/^["']|["']$/g, ""))];
      }
      if (typeof f === "object" && f !== null) {
        if (f.and) for (const i of f.and) { const r = findEq(i); if (r) return r; }
        if (f.or) for (const i of f.or) { const r = findEq(i); if (r) return r; }
      }
      return null;
    };
    const eq = findEq(view.filters);
    if (eq) defaultProps[eq[0]] = eq[1];
  }
  createPage(folder, name, defaultProps);
  input.value = "";
});
document.getElementById("new-page-name").addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); document.getElementById("btn-add-row").click(); }
});
</script>
</head>
<body>
  <div id="app">
    <div id="header">
      <div id="tabs"></div>
      <button class="header-btn" id="btn-views" title="Manage views">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="9" x2="9" y2="21"/></svg>
        Views
      </button>
      <button class="header-btn" id="btn-filter" title="Filter">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
        Filter
      </button>
      <button class="header-btn" id="btn-sort" title="Sort">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="16" y2="12"/><line x1="4" y1="18" x2="12" y2="18"/></svg>
        Sort
      </button>
      <button class="header-btn" id="btn-props" title="Properties">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        Properties
      </button>
      <button class="header-btn" id="btn-search" title="Search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        Search
      </button>
      <span id="result-count"></span>
    </div>
    <div id="filter-panel"></div>
    <div id="sort-panel"></div>
    <div id="props-panel"></div>
    <div id="search-row">
      <input id="search-input" type="text" placeholder="Search all properties..." />
    </div>
    <div id="view-panel"></div>
    <div id="view-content">
      <div class="msg">Loading...</div>
    </div>
    <div class="add-row-bar">
      <input id="new-page-name" class="add-row-input" type="text" placeholder="New page name..." />
      <button id="btn-add-row" class="add-row-btn">+ Add</button>
    </div>
  </div>
</body>
</html>
`,
  };
}
