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
}
html[data-theme="dark"] {
  --bg: #1e1e1e; --bg2: #252525; --border: #3a3a3a; --text: #ddd;
  --text2: #888; --accent: #6ab0ff; --accent-bg: rgba(106,176,255,0.1);
  --hover: #2a2a2a; --card-shadow: rgba(0,0,0,0.2);
  --tag-bg: rgba(106,176,255,0.12); --tag-text: #6ab0ff;
}
html, body {
  margin: 0; padding: 0; width: 100%; height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: var(--bg); color: var(--text); overflow: hidden;
}
#app { display: flex; flex-direction: column; height: 100%; }

/* Tabs */
#tabs {
  display: flex; gap: 0; border-bottom: 1px solid var(--border);
  background: var(--bg2); padding: 0 12px; flex-shrink: 0; overflow-x: auto;
}
.tab {
  padding: 10px 18px; cursor: pointer; font-size: 13px; font-weight: 500;
  border-bottom: 2px solid transparent; color: var(--text2);
  white-space: nowrap; transition: color 0.15s, border-color 0.15s;
}
.tab:hover { color: var(--text); }
.tab.is-active { color: var(--accent); border-bottom-color: var(--accent); }

/* Content area */
#view-content { flex: 1; overflow: auto; padding: 16px; }

/* Table view */
.base-table {
  width: 100%; border-collapse: collapse; font-size: 13px;
}
.base-table th {
  text-align: left; padding: 8px 12px; border-bottom: 2px solid var(--border);
  font-weight: 600; font-size: 12px; color: var(--text2);
  text-transform: uppercase; letter-spacing: 0.03em;
  position: sticky; top: 0; background: var(--bg); z-index: 1;
  cursor: pointer; user-select: none;
}
.base-table th:hover { color: var(--text); }
.base-table th .sort-arrow { font-size: 10px; margin-left: 4px; opacity: 0.5; }
.base-table td {
  padding: 8px 12px; border-bottom: 1px solid var(--border);
  max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.base-table tr:hover td { background: var(--hover); }
.base-table .cell-name {
  font-weight: 500; color: var(--accent); cursor: pointer;
}
.base-table .cell-name:hover { text-decoration: underline; }
.base-table .cell-bool { font-size: 16px; }
.base-table .cell-tag {
  display: inline-block; padding: 2px 8px; border-radius: 10px;
  font-size: 11px; background: var(--tag-bg); color: var(--tag-text);
}

/* Cards view */
.cards-container { display: flex; gap: 16px; align-items: flex-start; overflow-x: auto; padding-bottom: 8px; }
.cards-column {
  min-width: 250px; max-width: 320px; flex-shrink: 0;
  background: var(--bg2); border-radius: 8px; border: 1px solid var(--border);
}
.cards-column-header {
  padding: 10px 14px; font-size: 13px; font-weight: 600; color: var(--text2);
  border-bottom: 1px solid var(--border); text-transform: uppercase;
  letter-spacing: 0.02em;
}
.cards-column-count {
  font-weight: 400; font-size: 11px; margin-left: 6px; opacity: 0.6;
}
.cards-column-body { padding: 8px; display: flex; flex-direction: column; gap: 6px; }
.card {
  background: var(--bg); border: 1px solid var(--border); border-radius: 6px;
  padding: 10px 12px; cursor: pointer; box-shadow: 0 1px 3px var(--card-shadow);
  transition: box-shadow 0.15s;
}
.card:hover { box-shadow: 0 2px 8px var(--card-shadow); }
.card-title { font-weight: 600; font-size: 13px; margin-bottom: 4px; color: var(--text); }
.card-props { font-size: 11px; color: var(--text2); line-height: 1.6; }
.card-prop-label { font-weight: 500; }

/* Loading / empty */
#loading { padding: 40px; text-align: center; color: var(--text2); font-size: 14px; }
.empty-msg { padding: 40px; text-align: center; color: var(--text2); font-size: 14px; }
</style>
<script type="module">
// ===================== STATE =====================
let baseDef = null;   // parsed YAML
let allPages = [];    // { name, props }
let currentView = 0;
let sortCol = null;
let sortDir = 1;      // 1 = ASC, -1 = DESC

// ===================== YAML PARSER (minimal) =====================
function parseYaml(text) {
  // Minimal YAML parser for base files - handles the subset used
  const lines = text.split("\\n");
  const root = {};
  const stack = [{ obj: root, indent: -1 }];

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (raw.trim() === "" || raw.trim().startsWith("#")) continue;
    const indent = raw.search(/\\S/);
    const content = raw.trim();

    // Pop stack to find parent
    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) stack.pop();
    const parent = stack[stack.length - 1];

    if (content.startsWith("- ")) {
      // Array item
      const val = content.substring(2).trim();
      const key = Object.keys(parent.obj).pop();
      if (key && Array.isArray(parent.obj[key])) {
        if (val.includes(": ")) {
          // Inline object in array
          const obj = {};
          parseInlineProps(val, obj);
          parent.obj[key].push(obj);
          stack.push({ obj, indent });
        } else {
          parent.obj[key].push(parseValue(val));
        }
      }
    } else if (content.includes(":")) {
      const colonIdx = content.indexOf(":");
      const key = content.substring(0, colonIdx).trim();
      const val = content.substring(colonIdx + 1).trim();
      if (val === "" || val === "|") {
        // Check next line to determine if array or object
        const nextLine = i + 1 < lines.length ? lines[i + 1] : "";
        const nextTrimmed = nextLine.trim();
        if (nextTrimmed.startsWith("- ")) {
          parent.obj[key] = [];
        } else {
          parent.obj[key] = {};
        }
        stack.push({ obj: parent.obj[key], indent });
      } else {
        parent.obj[key] = parseValue(val);
      }
    }
  }
  return root;
}
function parseInlineProps(str, obj) {
  // key: value pairs separated by newlines or within same line
  const parts = str.split(/,\\s*/);
  for (const p of parts) {
    const ci = p.indexOf(":");
    if (ci > 0) {
      obj[p.substring(0, ci).trim()] = parseValue(p.substring(ci + 1).trim());
    }
  }
}
function parseValue(v) {
  if (v === "true") return true;
  if (v === "false") return false;
  if (v === "null" || v === "~") return null;
  if (/^-?\\d+$/.test(v)) return parseInt(v);
  if (/^-?\\d+\\.\\d+$/.test(v)) return parseFloat(v);
  // Strip quotes
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'")))
    return v.slice(1, -1);
  return v;
}

// ===================== FRONTMATTER PARSER =====================
function parseFrontmatter(text) {
  if (!text.startsWith("---")) return {};
  const end = text.indexOf("---", 3);
  if (end === -1) return {};
  const fm = text.substring(3, end).trim();
  const props = {};
  for (const line of fm.split("\\n")) {
    const ci = line.indexOf(":");
    if (ci <= 0) continue;
    const key = line.substring(0, ci).trim();
    const val = line.substring(ci + 1).trim();
    props[key] = parseValue(val);
  }
  return props;
}

// ===================== FILTER ENGINE =====================
function matchFilter(filter, page) {
  if (!filter) return true;
  if (filter.and) return filter.and.every(f => matchSingle(f, page));
  if (filter.or) return filter.or.some(f => matchSingle(f, page));
  if (filter.not) return !filter.not.some(f => matchSingle(f, page));
  return matchSingle(filter, page);
}
function matchSingle(f, page) {
  if (typeof f === "object") return matchFilter(f, page);
  if (typeof f !== "string") return true;
  const s = f.trim();
  // file.inFolder
  const folderMatch = s.match(/^file\\.inFolder\\("(.+)"\\)$/);
  if (folderMatch) return page.name.startsWith(folderMatch[1] + "/");
  // file.ext
  const extMatch = s.match(/^file\\.ext\\s*==\\s*"(.+)"$/);
  if (extMatch) return page.name.endsWith("." + extMatch[1]) || extMatch[1] === "md";
  // property == value
  const eqMatch = s.match(/^(\\S+)\\s*==\\s*(.+)$/);
  if (eqMatch) {
    const prop = eqMatch[1];
    const val = parseValue(eqMatch[2].trim().replace(/^"|"$/g, ""));
    return page.props[prop] === val || String(page.props[prop]) === String(val);
  }
  // property != value
  const neqMatch = s.match(/^(\\S+)\\s*!=\\s*(.+)$/);
  if (neqMatch) {
    const prop = neqMatch[1];
    const val = parseValue(neqMatch[2].trim().replace(/^"|"$/g, ""));
    return page.props[prop] !== val && String(page.props[prop]) !== String(val);
  }
  return true;
}

// ===================== DATA LOADING =====================
async function loadData() {
  document.getElementById("view-content").innerHTML = '<div id="loading">Loading pages...</div>';
  try {
    const pages = await globalThis.silverbullet.syscall("space.listPages");
    const results = [];
    for (const p of pages) {
      try {
        const text = await globalThis.silverbullet.syscall("space.readPage", p.name);
        const props = parseFrontmatter(text);
        props["file.name"] = p.name;
        props["file.ext"] = "md";
        results.push({ name: p.name, props });
      } catch { /* skip unreadable */ }
    }
    allPages = results;
    renderCurrentView();
  } catch (e) {
    document.getElementById("view-content").innerHTML =
      '<div class="empty-msg">Failed to load pages: ' + e.message + '</div>';
  }
}

// ===================== FILTERING & SORTING =====================
function getFilteredPages(view) {
  // Apply global filters
  let pages = allPages.filter(p => matchFilter(baseDef.filters, p));
  // Apply view-specific filters
  if (view.filters) pages = pages.filter(p => matchFilter(view.filters, p));
  return pages;
}
function getPropValue(page, prop) {
  if (prop === "file.name") return page.name.split("/").pop();
  return page.props[prop] ?? "";
}
function getPropDisplay(prop) {
  if (baseDef.properties && baseDef.properties[prop]?.displayName)
    return baseDef.properties[prop].displayName;
  return prop;
}

// ===================== TABLE RENDER =====================
function renderTable(view) {
  const pages = getFilteredPages(view);
  const cols = view.order || Object.keys(baseDef.properties || {});
  if (cols.length === 0 && pages.length > 0) {
    // Auto-detect columns from first page
    for (const k of Object.keys(pages[0].props)) cols.push(k);
  }

  // Sort
  if (sortCol) {
    pages.sort((a, b) => {
      const av = getPropValue(a, sortCol), bv = getPropValue(b, sortCol);
      if (av < bv) return -1 * sortDir;
      if (av > bv) return 1 * sortDir;
      return 0;
    });
  }

  if (pages.length === 0) {
    return '<div class="empty-msg">No matching pages</div>';
  }

  let html = '<table class="base-table"><thead><tr>';
  for (const col of cols) {
    const arrow = sortCol === col ? (sortDir === 1 ? " \\u25b2" : " \\u25bc") : "";
    html += \`<th data-col="\${col}">\${escHtml(getPropDisplay(col))}<span class="sort-arrow">\${arrow}</span></th>\`;
  }
  html += '</tr></thead><tbody>';
  for (const p of pages) {
    html += '<tr>';
    for (const col of cols) {
      const val = getPropValue(p, col);
      if (col === "file.name") {
        html += \`<td class="cell-name" data-page="\${escHtml(p.name)}">\${escHtml(String(val))}</td>\`;
      } else if (typeof val === "boolean") {
        html += \`<td class="cell-bool">\${val ? "\\u2705" : "\\u274c"}</td>\`;
      } else {
        html += \`<td>\${escHtml(String(val ?? ""))}</td>\`;
      }
    }
    html += '</tr>';
  }
  html += '</tbody></table>';
  return html;
}

// ===================== CARDS RENDER =====================
function renderCards(view) {
  const pages = getFilteredPages(view);
  const cols = (view.order || []).filter(c => c !== "file.name");

  if (!view.groupBy) {
    // Flat card grid
    if (pages.length === 0) return '<div class="empty-msg">No matching pages</div>';
    let html = '<div class="cards-container"><div class="cards-column" style="min-width:100%;max-width:100%"><div class="cards-column-body">';
    for (const p of pages) html += renderCard(p, cols);
    html += '</div></div></div>';
    return html;
  }

  // Grouped cards (kanban-style)
  const groupProp = view.groupBy.property;
  const groups = new Map();
  for (const p of pages) {
    const gv = String(getPropValue(p, groupProp) || "(none)");
    if (!groups.has(gv)) groups.set(gv, []);
    groups.get(gv).push(p);
  }

  // Sort group keys
  const keys = [...groups.keys()].sort((a, b) => {
    const dir = view.groupBy.direction === "DESC" ? -1 : 1;
    return a < b ? -1 * dir : a > b ? 1 * dir : 0;
  });

  if (keys.length === 0) return '<div class="empty-msg">No matching pages</div>';

  let html = '<div class="cards-container">';
  for (const key of keys) {
    const items = groups.get(key);
    html += '<div class="cards-column">';
    html += \`<div class="cards-column-header">\${escHtml(key)}<span class="cards-column-count">\${items.length}</span></div>\`;
    html += '<div class="cards-column-body">';
    for (const p of items) html += renderCard(p, cols.filter(c => c !== groupProp));
    html += '</div></div>';
  }
  html += '</div>';
  return html;
}
function renderCard(page, props) {
  const title = page.name.split("/").pop();
  let html = \`<div class="card" data-page="\${escHtml(page.name)}">\`;
  html += \`<div class="card-title">\${escHtml(title)}</div>\`;
  if (props.length > 0) {
    html += '<div class="card-props">';
    for (const col of props) {
      const val = getPropValue(page, col);
      if (val === "" || val === undefined || val === null) continue;
      const display = typeof val === "boolean" ? (val ? "\\u2705" : "\\u274c") : String(val);
      html += \`<div><span class="card-prop-label">\${escHtml(getPropDisplay(col))}:</span> \${escHtml(display)}</div>\`;
    }
    html += '</div>';
  }
  html += '</div>';
  return html;
}

// ===================== VIEW RENDERING =====================
function renderCurrentView() {
  if (!baseDef || !baseDef.views || baseDef.views.length === 0) {
    document.getElementById("view-content").innerHTML = '<div class="empty-msg">No views defined</div>';
    return;
  }
  const view = baseDef.views[currentView] || baseDef.views[0];
  let html;
  switch (view.type) {
    case "cards": html = renderCards(view); break;
    case "table": default: html = renderTable(view); break;
  }
  document.getElementById("view-content").innerHTML = html;

  // Bind click handlers
  document.querySelectorAll(".cell-name, .card").forEach(el => {
    el.addEventListener("click", () => {
      const page = el.dataset.page || el.closest("[data-page]")?.dataset.page;
      if (page) globalThis.silverbullet.syscall("editor.navigate", { page });
    });
  });
  // Sort headers
  document.querySelectorAll(".base-table th").forEach(th => {
    th.addEventListener("click", () => {
      const col = th.dataset.col;
      if (sortCol === col) sortDir *= -1;
      else { sortCol = col; sortDir = 1; }
      renderCurrentView();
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
    tab.textContent = v.name || \`View \${i + 1}\`;
    tab.addEventListener("click", () => {
      currentView = i;
      sortCol = null; sortDir = 1;
      document.querySelectorAll(".tab").forEach(t => t.classList.remove("is-active"));
      tab.classList.add("is-active");
      renderCurrentView();
    });
    tabs.appendChild(tab);
  });
}

function escHtml(t) { const d = document.createElement("div"); d.textContent = t; return d.innerHTML; }

// ===================== FILE OPEN =====================
function openBase(data) {
  try {
    const text = new TextDecoder().decode(data);
    baseDef = parseYaml(text);
    currentView = 0;
    sortCol = null; sortDir = 1;
    renderTabs();
    loadData();
  } catch (e) {
    console.error("Failed to parse base:", e);
    document.getElementById("view-content").innerHTML =
      '<div class="empty-msg">Failed to parse .base file: ' + escHtml(e.message) + '</div>';
  }
}

globalThis.silverbullet.addEventListener("file-open", (event) => openBase(event.detail.data));
globalThis.silverbullet.addEventListener("file-update", (event) => openBase(event.detail.data));
</script>
</head>
<body>
  <div id="app">
    <div id="tabs"></div>
    <div id="view-content">
      <div id="loading">Loading...</div>
    </div>
  </div>
</body>
</html>
`,
  };
}
