"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.js
var main_exports = {};
__export(main_exports, {
  default: () => ArravaStudioPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian10 = require("obsidian");

// src/constants.js
var VIEW_TYPE = "arrava-home-view";
var POSTS_DIR = "src/content/posts";
var IMAGES_DIR = "src/assets/images";
var REDNOTES_VIEW_TYPE = "arrava-rednotes-view";
var REDNOTES_JSON_PATH = "src/data/rednotes.json";
var REDNOTES_IMAGES_DIR = "public/images/rednotes";
var REDNOTES_IMAGE_PREFIX = "/images/rednotes/";
var LEDGER_VIEW_TYPE = "arrava-ledger-view";
var LEDGER_JSON_PATH = "src/data/ledger.json";
var REDNOTE_CATEGORIES = ["\u5B66\u4E60", "\u5F00\u53D1", "\u65E5\u5E38", "\u5DE5\u5177", "\u968F\u60F3"];
var REDNOTE_EMOJIS = ["\u2728", "\u{1F4DA}", "\u{1F4A1}", "\u{1F525}", "\u{1F33F}", "\u2615", "\u{1F4DD}", "\u2764\uFE0F", "\u{1F606}", "\u{1F979}", "\u{1F64C}", "\u{1F319}"];
var REDNOTE_DEFAULT_AUTHOR_NAME = "Arrava";
var REDNOTE_DEFAULT_AUTHOR_AVATAR = "/images/avatar.jpg";
var REDNOTE_COMMENT_IDENTITIES = [
  { key: "author", label: "\u535A\u4E3B\uFF08\u4F5C\u8005\uFF09" },
  { key: "friend", label: "\u597D\u53CB" },
  { key: "reader", label: "\u8BFB\u8005" },
  { key: "guest", label: "\u8DEF\u4EBA" }
];
var HEALTH_META = {
  "missing-cover": { label: "\u7F3A\u5C11\u5C01\u9762", color: "#fbbf24" },
  "missing-description": { label: "\u7F3A\u5C11 description", color: "#60a5fa" },
  "broken-cover": { label: "cover \u8DEF\u5F84\u5931\u6548\uFF08\u56FE\u7247\u88AB\u5220\u6216\u6539\u540D\uFF09", color: "#f87171" },
  "invalid-date": { label: "published \u65E5\u671F\u683C\u5F0F\u5F02\u5E38", color: "#c084fc" }
};
var PILL_PALETTE = [
  "#3b82f6",
  // 蓝
  "#8b5cf6",
  // 紫
  "#ec4899",
  // 粉
  "#f97316",
  // 橙
  "#f59e0b",
  // 琥珀
  "#10b981",
  // 绿
  "#14b8a6",
  // 青绿
  "#06b6d4",
  // 青
  "#6366f1",
  // 靛
  "#ef4444",
  // 红
  "#84cc16",
  // 柠檬绿
  "#d946ef"
  // 洋红
];
var PLANNER_VIEW_TYPE = "arrava-planner-view";
var PLANNER_JSON_PATH = "src/data/planner.json";
var PLANNER_STATUS_ORDER = ["scheduled", "doing", "soon", "overdue", "done"];
var PLANNER_STATUS_LABELS = {
  scheduled: "\u5DF2\u6392\u671F",
  doing: "\u8FDB\u884C\u4E2D",
  soon: "\u5373\u5C06\u5230\u671F",
  overdue: "\u5DF2\u5EF6\u671F",
  done: "\u5DF2\u5B8C\u6210"
};
var PLANNER_STATUS_COLORS = {
  scheduled: "#1e5f74",
  doing: "#0f766e",
  soon: "#d97706",
  overdue: "#dc2626",
  done: "#16a34a"
};
var PLANNER_PRIORITY_LABELS = {
  high: "\u9AD8\u4F18\u5148\u7EA7",
  medium: "\u4E2D\u4F18\u5148\u7EA7",
  low: "\u4F4E\u4F18\u5148\u7EA7"
};
var PLANNER_PRIORITY_COLORS = {
  high: "#ef4444",
  medium: "#f59e0b",
  low: "#10b981"
};
var PLANNER_KANBAN_COLUMNS = [
  { key: "todo", label: "\u672A\u5F00\u59CB", target: "scheduled", statuses: ["scheduled", "soon"] },
  { key: "doing", label: "\u8FDB\u884C\u4E2D", target: "doing", statuses: ["doing", "overdue"] },
  { key: "done", label: "\u5DF2\u5B8C\u6210", target: "done", statuses: ["done"] }
];
var BODY_TEMPLATES = {
  blank: {
    label: "\u7A7A\u767D\u6B63\u6587",
    body: ""
  },
  tutorial: {
    label: "\u6280\u672F\u6559\u7A0B\u6846\u67B6\uFF08\u80CC\u666F / \u6B65\u9AA4 / \u603B\u7ED3\uFF09",
    body: `## \u80CC\u666F

\u5728\u8FD9\u91CC\u5199\u6E05\u695A\u95EE\u9898\u80CC\u666F\u4E0E\u52A8\u673A\u3002

:::note
\u8865\u5145\u8BF4\u660E\uFF1A\u53EF\u4EE5\u5728\u8FD9\u91CC\u653E\u524D\u7F6E\u77E5\u8BC6\u6216\u6CE8\u610F\u4E8B\u9879\u3002
:::

## \u6B65\u9AA4

1. \u51C6\u5907\u73AF\u5883
2. \u5B9E\u73B0\u6838\u5FC3\u529F\u80FD
3. \u9A8C\u8BC1\u7ED3\u679C

## \u603B\u7ED3

\u56DE\u987E\u5173\u952E\u70B9\u4E0E\u540E\u7EED\u53EF\u4F18\u5316\u7684\u65B9\u5411\u3002
`
  },
  reading: {
    label: "\u8BFB\u4E66\u7B14\u8BB0\u6846\u67B6",
    body: `## \u6838\u5FC3\u89C2\u70B9

- \u89C2\u70B9\u4E00
- \u89C2\u70B9\u4E8C

## \u6458\u5F55\u4E0E\u601D\u8003

> \u5728\u8FD9\u91CC\u6458\u5F55\u539F\u6587\uFF0C\u5E76\u5199\u4E0B\u81EA\u5DF1\u7684\u7406\u89E3\u3002

:::tip
\u53EF\u4EE5\u8BB0\u5F55\u4E00\u4E2A\u8BA9\u4F60\u5370\u8C61\u6700\u6DF1\u7684\u6848\u4F8B\u3002
:::

## \u884C\u52A8\u6E05\u5355

- [ ] \u5F85\u5B9E\u8DF5\u7684\u4E8B\u9879
`
  },
  experiment: {
    label: "\u5B9E\u9A8C\u8BB0\u5F55\u6846\u67B6",
    body: `## \u5B9E\u9A8C\u76EE\u6807

\u8981\u9A8C\u8BC1\u7684\u5047\u8BBE\u4E0E\u76EE\u6807\u3002

## \u73AF\u5883\u4E0E\u914D\u7F6E

- \u73AF\u5883\uFF1A
- \u7248\u672C\uFF1A
- \u5173\u952E\u914D\u7F6E\uFF1A

## \u8FC7\u7A0B\u8BB0\u5F55

:::warning
\u6CE8\u610F\u8BB0\u5F55\u5F02\u5E38\u73B0\u8C61\u4E0E\u5931\u8D25\u5C1D\u8BD5\u3002
:::

## \u7ED3\u679C\u4E0E\u5206\u6790

\u5728\u8FD9\u91CC\u586B\u5199\u6570\u636E\u4E0E\u7ED3\u8BBA\u3002

## \u7ED3\u8BBA

\u603B\u7ED3\u5B9E\u9A8C\u7ED3\u8BBA\u4E0E\u540E\u7EED\u8BA1\u5212\u3002
`
  }
};

// src/utils/path.js
var import_obsidian = require("obsidian");
function resolveImageUrl(app, mdFile, rawPath) {
  if (!rawPath || typeof rawPath !== "string") return "";
  if (/^https?:\/\//.test(rawPath)) return rawPath;
  const clean = rawPath.replace(/^["']|["']$/g, "").trim();
  const dirParts = mdFile.parent ? mdFile.parent.path.split("/").filter(Boolean) : [];
  for (const part of clean.split("/")) {
    if (part === "..") dirParts.pop();
    else if (part !== "." && part !== "") dirParts.push(part);
  }
  const target = app.vault.getAbstractFileByPath((0, import_obsidian.normalizePath)(dirParts.join("/")));
  return target instanceof import_obsidian.TFile ? app.vault.getResourcePath(target) : "";
}
function getRelativePath(fromDir, toPath) {
  const fromParts = fromDir.split("/").filter(Boolean);
  const toParts = toPath.split("/").filter(Boolean);
  let i = 0;
  while (i < fromParts.length && i < toParts.length && fromParts[i] === toParts[i]) i++;
  const ups = new Array(fromParts.length - i).fill("..");
  return [...ups, ...toParts.slice(i)].join("/");
}
function getDisplayFolder(file) {
  const rel = file.parent?.path || "";
  if (rel.startsWith("src/content/")) return rel.slice("src/content/".length);
  return rel || "posts";
}
function getPostRoute(file) {
  const folder = getDisplayFolder(file);
  return `/${folder}/${file.basename}`;
}
function rednoteVaultPathToWeb(vaultPath) {
  const clean = (0, import_obsidian.normalizePath)(String(vaultPath || "").trim());
  if (!clean) return "";
  if (clean.startsWith("public/")) return `/${clean.slice("public/".length)}`;
  return clean.startsWith("/") ? clean : `/${clean}`;
}
function rednoteWebPathToVault(webPath) {
  const clean = String(webPath || "").trim();
  if (!clean || /^https?:\/\//i.test(clean)) return "";
  if (clean.startsWith("/")) return (0, import_obsidian.normalizePath)(`public${clean}`);
  return (0, import_obsidian.normalizePath)(`public/${clean}`);
}
function resolveRednoteImageUrl(app, webPath) {
  const clean = String(webPath || "").trim();
  if (/^https?:\/\//i.test(clean)) return clean;
  const vaultPath = rednoteWebPathToVault(clean);
  if (!vaultPath) return "";
  const file = app.vault.getAbstractFileByPath(vaultPath);
  return file instanceof import_obsidian.TFile ? app.vault.getResourcePath(file) : "";
}

// src/editor/banner.js
function syncEditorBanners(plugin) {
  plugin.app.workspace.iterateAllLeaves((leaf) => {
    const view = leaf.view;
    if (!view || view.getViewType() !== "markdown" || !view.file) return;
    const file = view.file;
    const cache = plugin.app.metadataCache.getFileCache(file);
    const rawCover = cache?.frontmatter?.cover || cache?.frontmatter?.image || "";
    const coverUrl = resolveImageUrl(plugin.app, file, rawCover);
    const containers = view.contentEl.querySelectorAll(".cm-scroller, .markdown-preview-view");
    containers.forEach((scroller) => {
      let banner = scroller.querySelector(":scope > .arrava-editor-banner");
      if (!coverUrl) {
        banner?.remove();
        scroller.classList.remove("arrava-has-banner");
        return;
      }
      scroller.classList.add("arrava-has-banner");
      if (!banner) {
        banner = document.createElement("div");
        banner.className = "arrava-editor-banner";
        const img2 = document.createElement("img");
        img2.alt = "cover banner";
        banner.appendChild(img2);
        scroller.insertBefore(banner, scroller.firstChild);
      }
      const img = banner.querySelector("img");
      if (img && img.getAttribute("src") !== coverUrl) {
        img.setAttribute("src", coverUrl);
      }
    });
  });
}
function removeAllBanners() {
  document.querySelectorAll(".arrava-editor-banner").forEach((el) => el.remove());
  document.querySelectorAll(".arrava-has-banner").forEach((el) => el.classList.remove("arrava-has-banner"));
}

// src/utils/code.js
function parseLineRanges(spec) {
  const set = /* @__PURE__ */ new Set();
  if (!spec) return set;
  for (const part of spec.split(",")) {
    const m = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!m) continue;
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : a;
    for (let i = Math.min(a, b); i <= Math.max(a, b); i++) set.add(i);
  }
  return set;
}
function parseCodeMeta(headerLine) {
  const m = (headerLine || "").trim().match(/^```(\S*)(.*)$/);
  if (!m) return null;
  const lang = m[1] || "";
  const rest = m[2] || "";
  const titleMatch = rest.match(/title="([^"]+)"/);
  const collapseMatch = rest.match(/collapse=\{([^}]+)\}/);
  const restNoCollapse = rest.replace(/collapse=\{[^}]+\}/g, "");
  const hlMatch = restNoCollapse.match(/\{([^}]+)\}/);
  if (!titleMatch && !collapseMatch && !hlMatch) return null;
  return {
    lang,
    title: titleMatch ? titleMatch[1] : "",
    highlights: parseLineRanges(hlMatch ? hlMatch[1] : ""),
    collapses: parseLineRanges(collapseMatch ? collapseMatch[1] : "")
  };
}

// src/editor/callout-and-code.js
var CALLOUT_LABELS = {
  note: "NOTE",
  tip: "TIP",
  important: "IMPORTANT",
  warning: "WARNING",
  caution: "CAUTION"
};
function registerCalloutAndCode(plugin) {
  plugin.registerMarkdownPostProcessor((el, ctx) => {
    el.querySelectorAll("p").forEach((p) => {
      const raw = p.textContent || "";
      const m = raw.trim().match(/^:::(note|tip|important|warning|caution)(?:\[([^\]]*)\])?\s*\n([\s\S]*?)\n?:::$/i);
      if (!m) return;
      const type = m[1].toLowerCase();
      const customTitle = m[2] || CALLOUT_LABELS[type] || type.toUpperCase();
      const bodyText = m[3].trim();
      const box = document.createElement("div");
      box.className = `arrava-callout arrava-callout-${type}`;
      const titleEl = document.createElement("div");
      titleEl.className = "arrava-callout-title";
      titleEl.textContent = customTitle;
      const bodyEl = document.createElement("div");
      bodyEl.className = "arrava-callout-body";
      bodyEl.textContent = bodyText;
      box.appendChild(titleEl);
      box.appendChild(bodyEl);
      p.replaceWith(box);
    });
    const pre = el.querySelector("pre");
    if (!pre || !ctx.getSectionInfo) return;
    const info = ctx.getSectionInfo(el);
    if (!info) return;
    const lines = info.text.split(/\r?\n/);
    const headerLine = lines[info.lineStart] || "";
    const meta = parseCodeMeta(headerLine);
    if (!meta) return;
    const codeEl = pre.querySelector("code");
    const rawCode = (codeEl ? codeEl.textContent : pre.textContent || "").replace(/\n$/, "");
    const codeLines = rawCode.split(/\r?\n/);
    const wrap = document.createElement("div");
    wrap.className = "arrava-ec-wrap";
    const header = document.createElement("div");
    header.className = "arrava-ec-header";
    const titleSpan = document.createElement("span");
    titleSpan.textContent = meta.title || meta.lang || "code";
    const langSpan = document.createElement("span");
    langSpan.className = "arrava-ec-lang";
    langSpan.textContent = meta.lang;
    header.appendChild(titleSpan);
    header.appendChild(langSpan);
    wrap.appendChild(header);
    const body = document.createElement("div");
    body.className = "arrava-ec-body";
    const makeLineEl = (text, num) => {
      const row = document.createElement("div");
      row.className = `arrava-ec-line ${meta.highlights.has(num) ? "is-highlight" : ""}`;
      const ln = document.createElement("span");
      ln.className = "arrava-ec-ln";
      ln.textContent = String(num);
      const content = document.createElement("span");
      content.textContent = text || " ";
      row.appendChild(ln);
      row.appendChild(content);
      return row;
    };
    let i = 0;
    while (i < codeLines.length) {
      const lineNum = i + 1;
      if (meta.collapses.has(lineNum)) {
        const start = lineNum;
        const details = document.createElement("details");
        details.className = "arrava-ec-collapse";
        const inner = [];
        while (i < codeLines.length && meta.collapses.has(i + 1)) {
          inner.push(makeLineEl(codeLines[i], i + 1));
          i++;
        }
        const end = i;
        const summary = document.createElement("summary");
        summary.textContent = `\u5C55\u5F00\u7B2C ${start}\u2013${end} \u884C\uFF08${end - start + 1} \u884C\u5DF2\u6298\u53E0\uFF09`;
        details.appendChild(summary);
        inner.forEach((n) => details.appendChild(n));
        body.appendChild(details);
      } else {
        body.appendChild(makeLineEl(codeLines[i], lineNum));
        i++;
      }
    }
    wrap.appendChild(body);
    pre.replaceWith(wrap);
  });
}
function registerSnippetCommands(plugin) {
  const snippets = [
    {
      id: "snippet-note",
      name: "\u63D2\u5165\u63D0\u793A\u6846 :::note",
      build: (sel) => `:::note
${sel || "\u5728\u8FD9\u91CC\u5199\u63D0\u793A\u5185\u5BB9"}
:::
`
    },
    {
      id: "snippet-tip",
      name: "\u63D2\u5165\u63D0\u793A\u6846 :::tip",
      build: (sel) => `:::tip
${sel || "\u5728\u8FD9\u91CC\u5199\u6280\u5DE7\u5185\u5BB9"}
:::
`
    },
    {
      id: "snippet-warning",
      name: "\u63D2\u5165\u63D0\u793A\u6846 :::warning",
      build: (sel) => `:::warning
${sel || "\u5728\u8FD9\u91CC\u5199\u8B66\u544A\u5185\u5BB9"}
:::
`
    },
    {
      id: "snippet-code-title",
      name: "\u63D2\u5165\u5E26\u6807\u9898\u4EE3\u7801\u5757 (Expressive Code)",
      build: (sel) => `\`\`\`ts title="src/example.ts" {1-2}
${sel || "// code here"}
\`\`\`
`
    },
    {
      id: "snippet-code-collapse",
      name: "\u63D2\u5165\u53EF\u6298\u53E0\u4EE3\u7801\u5757 (Expressive Code)",
      build: (sel) => `\`\`\`python title="demo.py" collapse={2-5}
${sel || "# code here"}
\`\`\`
`
    }
  ];
  for (const s of snippets) {
    plugin.addCommand({
      id: s.id,
      name: s.name,
      editorCallback: (editor) => {
        const selected = editor.getSelection();
        editor.replaceSelection(s.build(selected));
      }
    });
  }
}

// src/editor/live-preview.js
var import_view = require("@codemirror/view");
var import_state = require("@codemirror/state");
var CodeTitleWidget = class extends import_view.WidgetType {
  constructor(title, lang) {
    super();
    this.title = title;
    this.lang = lang;
  }
  eq(other) {
    return other.title === this.title && other.lang === this.lang;
  }
  toDOM() {
    const bar = document.createElement("div");
    bar.className = "arrava-lp-code-title";
    const name = document.createElement("span");
    name.textContent = this.title || this.lang || "code";
    const lang = document.createElement("span");
    lang.className = "arrava-lp-code-title-lang";
    lang.textContent = this.lang || "";
    bar.appendChild(name);
    bar.appendChild(lang);
    return bar;
  }
  ignoreEvent() {
    return true;
  }
};
function buildLiveDecorations(view) {
  const builder = new import_state.RangeSetBuilder();
  const doc = view.state.doc;
  let inCallout = null;
  let codeMeta = null;
  let codeLineIndex = 0;
  for (let i = 1; i <= doc.lines; i++) {
    const line = doc.line(i);
    const text = line.text;
    const trimmed = text.trim();
    if (trimmed.startsWith("```")) {
      if (!codeMeta) {
        const parsed = parseCodeMeta(trimmed);
        codeMeta = parsed || { lang: "", title: "", highlights: /* @__PURE__ */ new Set(), collapses: /* @__PURE__ */ new Set() };
        codeLineIndex = 0;
        if (codeMeta.title) {
          builder.add(
            line.from,
            line.from,
            import_view.Decoration.widget({
              widget: new CodeTitleWidget(codeMeta.title, codeMeta.lang),
              side: -1
            })
          );
        }
      } else {
        codeMeta = null;
        codeLineIndex = 0;
      }
      continue;
    }
    if (codeMeta) {
      codeLineIndex++;
      const cls = [];
      if (codeMeta.highlights.has(codeLineIndex)) cls.push("arrava-lp-code-hl");
      if (codeMeta.collapses.has(codeLineIndex)) cls.push("arrava-lp-code-collapse");
      if (cls.length) {
        builder.add(line.from, line.from, import_view.Decoration.line({ class: cls.join(" ") }));
      }
      continue;
    }
    if (!inCallout) {
      const openMatch = trimmed.match(/^:::(note|tip|important|warning|caution)(?:\[[^\]]*\])?\s*$/i);
      if (openMatch) {
        inCallout = openMatch[1].toLowerCase();
        builder.add(
          line.from,
          line.from,
          import_view.Decoration.line({
            class: `arrava-lp-callout arrava-lp-callout-start arrava-lp-${inCallout}`
          })
        );
      }
    } else {
      if (trimmed === ":::") {
        builder.add(
          line.from,
          line.from,
          import_view.Decoration.line({
            class: `arrava-lp-callout arrava-lp-callout-end arrava-lp-${inCallout}`
          })
        );
        inCallout = null;
      } else {
        builder.add(
          line.from,
          line.from,
          import_view.Decoration.line({
            class: `arrava-lp-callout arrava-lp-${inCallout}`
          })
        );
      }
    }
  }
  return builder.finish();
}
var arravaLivePreviewPlugin = import_view.ViewPlugin.fromClass(
  class {
    constructor(view) {
      this.decorations = buildLiveDecorations(view);
    }
    update(update) {
      if (update.docChanged || update.viewportChanged) {
        this.decorations = buildLiveDecorations(update.view);
      }
    }
  },
  { decorations: (v) => v.decorations }
);

// src/modals/common-modals.js
var import_obsidian2 = require("obsidian");
var MoveRenamePostModal = class extends import_obsidian2.Modal {
  constructor(app, file, onSubmit) {
    super(app);
    this.file = file;
    this.onSubmit = onSubmit;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.createEl("h3", { text: "\u91CD\u547D\u540D / \u79FB\u52A8\u6587\u7AE0" });
    const parentPath = this.file.parent?.path || "";
    const currentSub = parentPath.startsWith(POSTS_DIR + "/") ? parentPath.slice(POSTS_DIR.length + 1) : "";
    const nameInput = contentEl.createEl("input", {
      type: "text",
      placeholder: "\u6587\u4EF6\u540D\uFF08\u4E0D\u542B .md\uFF09"
    });
    nameInput.value = this.file.basename;
    nameInput.style.cssText = "width:100%;margin-bottom:8px;";
    const folderInput = contentEl.createEl("input", {
      type: "text",
      placeholder: "\u5B50\u6587\u4EF6\u5939\uFF08\u7559\u7A7A\u8868\u793A posts \u6839\u76EE\u5F55\uFF0C\u5982 notes\uFF09"
    });
    folderInput.value = currentSub;
    folderInput.style.cssText = "width:100%;margin-bottom:8px;";
    const preview = contentEl.createDiv();
    preview.style.cssText = "font-size:11px;color:var(--text-muted);margin-bottom:12px;word-break:break-all;";
    const getTarget = () => {
      const name = nameInput.value.trim().replace(/\.md$/i, "");
      const sub = folderInput.value.trim().replace(/^\/+|\/+$/g, "");
      return { name, sub, path: `${POSTS_DIR}/${sub ? sub + "/" : ""}${name}.md` };
    };
    const updatePreview = () => {
      const { path } = getTarget();
      preview.textContent = `\u76EE\u6807\u8DEF\u5F84\uFF1A${path}`;
    };
    nameInput.oninput = updatePreview;
    folderInput.oninput = updatePreview;
    updatePreview();
    const actions = contentEl.createDiv();
    actions.style.cssText = "display:flex;justify-content:flex-end;gap:8px;";
    const cancel = actions.createEl("button", { text: "\u53D6\u6D88" });
    cancel.onclick = () => this.close();
    const ok = actions.createEl("button", { text: "\u786E\u8BA4\u79FB\u52A8", cls: "mod-cta" });
    ok.onclick = () => {
      const { name, sub } = getTarget();
      if (!name) return new import_obsidian2.Notice("\u8BF7\u8F93\u5165\u6587\u4EF6\u540D");
      if (/[\\/:*?"<>|]/.test(name)) return new import_obsidian2.Notice("\u6587\u4EF6\u540D\u5305\u542B\u975E\u6CD5\u5B57\u7B26");
      if (sub.split("/").some((p) => p === ".." || p === ".")) {
        return new import_obsidian2.Notice("\u5B50\u6587\u4EF6\u5939\u8DEF\u5F84\u65E0\u6548");
      }
      this.onSubmit(name, sub);
      this.close();
    };
  }
  onClose() {
    this.contentEl.empty();
  }
};
var ConfirmModal = class extends import_obsidian2.Modal {
  constructor(app, opts) {
    super(app);
    this.opts = opts;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.createEl("h3", { text: this.opts.title || "\u786E\u8BA4" });
    contentEl.createEl("p", { text: this.opts.message || "" });
    const actions = contentEl.createDiv();
    actions.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:16px;";
    const cancel = actions.createEl("button", { text: "\u53D6\u6D88" });
    cancel.onclick = () => this.close();
    const ok = actions.createEl("button", {
      text: this.opts.confirmText || "\u786E\u8BA4",
      cls: this.opts.danger ? "mod-warning" : "mod-cta"
    });
    ok.onclick = () => {
      this.close();
      this.opts.onConfirm?.();
    };
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/modals/cover-picker-modal.js
var import_obsidian3 = require("obsidian");
var CoverPickerModal = class extends import_obsidian3.FuzzySuggestModal {
  constructor(app, files, onChoose) {
    super(app);
    this.files = files;
    this.onChoose = onChoose;
  }
  getItems() {
    return this.files;
  }
  getItemText(file) {
    return file.path;
  }
  onChooseItem(file) {
    this.onChoose(file);
  }
};

// src/modals/new-post-modal.js
var import_obsidian4 = require("obsidian");

// src/utils/frontmatter.js
function formatDate(val) {
  if (!val) return "";
  const str = String(val).slice(0, 10).replace(/-/g, "/");
  return str.replace(/\/0(\d)/g, "/$1");
}
function toDateInputString(val) {
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, "0");
    const d = String(val.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  return String(val || "").trim();
}
function isValidPublishedDate(val) {
  if (val instanceof Date) return !Number.isNaN(val.getTime());
  const s = String(val || "").trim();
  if (!s) return false;
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ]\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)?$/);
  if (!m) return false;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(y, mo - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d;
}
function addDaysISO(iso, days) {
  const [y, m, d] = String(iso || "").split("-").map(Number);
  const dt = new Date(y || (/* @__PURE__ */ new Date()).getFullYear(), (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  return toDateInputString(dt);
}
function slugifyTitle(text) {
  return String(text || "").trim().toLowerCase().replace(/\s+/g, "-").replace(/[^\p{L}\p{N}._-]+/gu, "").replace(/-+/g, "-").replace(/^[-._]+|[-._]+$/g, "");
}
function buildPostFrontmatter(data) {
  const lines = ["---"];
  lines.push(`title: ${JSON.stringify(data.title)}`);
  lines.push(`published: ${data.published}`);
  if (data.updated) lines.push(`updated: ${data.updated}`);
  lines.push(`draft: ${data.draft ? "true" : "false"}`);
  lines.push(`description: ${JSON.stringify(data.description || "")}`);
  if (data.cover) lines.push(`cover: ${JSON.stringify(data.cover)}`);
  lines.push(`tags: [${(data.tags || []).map((t) => JSON.stringify(t)).join(", ")}]`);
  if (data.category) lines.push(`category: ${JSON.stringify(data.category)}`);
  if (data.lang) lines.push(`lang: ${JSON.stringify(data.lang)}`);
  lines.push("---");
  return lines.join("\n");
}

// src/utils/ui.js
function pillColorFor(text) {
  const str = String(text || "");
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = hash * 31 + str.charCodeAt(i) >>> 0;
  }
  return PILL_PALETTE[hash % PILL_PALETTE.length];
}

// src/modals/new-post-modal.js
var newPostDraftCache = null;
function getNewPostDraft() {
  return newPostDraftCache;
}
function clearNewPostDraft() {
  newPostDraftCache = null;
}
var NewPostModal = class extends import_obsidian4.Modal {
  constructor(app, onSubmit, draft) {
    super(app);
    this.onSubmit = onSubmit;
    this.draft = draft || {};
    this.created = false;
    this.tags = Array.isArray(this.draft.tags) ? [...this.draft.tags] : [];
    this.slugTouched = Boolean(this.draft.slugTouched);
  }
  onOpen() {
    this.modalEl.addClass("arrava-newpost-modal");
    const { contentEl } = this;
    const app = this.app;
    const d = this.draft;
    const today = toDateInputString(/* @__PURE__ */ new Date());
    const postFiles = app.vault.getMarkdownFiles().filter((f) => f.path.startsWith(POSTS_DIR + "/"));
    const categorySet = /* @__PURE__ */ new Set();
    const tagCounts = /* @__PURE__ */ new Map();
    for (const f of postFiles) {
      const fm = app.metadataCache.getFileCache(f)?.frontmatter || {};
      const cat = String(fm.category || "").trim();
      if (cat) categorySet.add(cat);
      if (Array.isArray(fm.tags)) {
        for (const t of fm.tags) {
          const s = String(t || "").trim();
          if (s) tagCounts.set(s, (tagCounts.get(s) || 0) + 1);
        }
      }
    }
    const categories = [...categorySet].sort((a, b) => a.localeCompare(b));
    const commonTags = [...tagCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t]) => t);
    const folders = app.vault.getAllLoadedFiles().filter((f) => f instanceof import_obsidian4.TFolder && f.path.startsWith(POSTS_DIR + "/")).map((f) => f.path.slice(POSTS_DIR.length + 1)).sort((a, b) => a.localeCompare(b));
    const imageFiles = app.vault.getFiles().filter((f) => f.path.startsWith(IMAGES_DIR + "/") && /\.(png|jpe?g|webp|gif)$/i.test(f.name)).sort((a, b) => a.path.localeCompare(b.path));
    contentEl.createEl("h3", { text: "\u65B0\u5EFA\u535A\u5BA2\u6587\u7AE0" });
    const layout = contentEl.createDiv("arrava-newpost-layout");
    const formCol = layout.createDiv("arrava-newpost-form");
    const previewCol = layout.createDiv("arrava-newpost-preview");
    const makeSection = (title) => {
      const sec = formCol.createDiv("arrava-newpost-section");
      sec.createDiv({ cls: "arrava-newpost-section-title", text: title });
      return sec;
    };
    const makeField = (labelText, parent) => {
      const field = parent.createDiv("arrava-newpost-field");
      field.createEl("label", { text: labelText, cls: "arrava-newpost-label" });
      return field;
    };
    const basicSec = makeSection("\u57FA\u7840\u4FE1\u606F");
    const titleField = makeField("\u6807\u9898\uFF08title\uFF09*", basicSec);
    const titleInput = titleField.createEl("input", {
      type: "text",
      cls: "arrava-input",
      placeholder: "\u6587\u7AE0\u6807\u9898"
    });
    titleInput.value = d.title || "";
    const slugField = makeField("\u6587\u4EF6\u540D\uFF08slug\uFF09", basicSec);
    const slugInput = slugField.createEl("input", {
      type: "text",
      cls: "arrava-input",
      placeholder: "my-note\uFF08\u7531\u6807\u9898\u81EA\u52A8\u751F\u6210\uFF0C\u53EF\u624B\u52A8\u4FEE\u6539\uFF09"
    });
    slugInput.value = d.slug || "";
    const slugHint = slugField.createDiv("arrava-newpost-hint");
    const folderField = makeField("\u5B58\u653E\u76EE\u5F55\uFF08\u5B50\u6587\u4EF6\u5939\uFF09", basicSec);
    const folderSelect = folderField.createEl("select", { cls: "dropdown" });
    folderSelect.createEl("option", { value: "", text: "posts\uFF08\u6839\u76EE\u5F55\uFF09" });
    folders.forEach((f) => folderSelect.createEl("option", { value: f, text: f }));
    folderSelect.createEl("option", { value: "__new__", text: "\uFF0B \u65B0\u5EFA\u5B50\u6587\u4EF6\u5939\u2026" });
    const folderNewWrap = folderField.createDiv("arrava-newpost-subfield hidden");
    const folderNewInput = folderNewWrap.createEl("input", {
      type: "text",
      cls: "arrava-input",
      placeholder: "\u5B50\u6587\u4EF6\u5939\u8DEF\u5F84\uFF08\u5982 notes \u6216 notes/astro\uFF09"
    });
    const cachedFolder = String(d.subFolder || "");
    const folderIsNew = Boolean(d.folderIsNew) || Boolean(cachedFolder) && !folders.includes(cachedFolder);
    if (folderIsNew) {
      folderSelect.value = "__new__";
      folderNewInput.value = cachedFolder;
      folderNewWrap.removeClass("hidden");
    } else {
      folderSelect.value = cachedFolder;
    }
    const descField = makeField("\u6458\u8981\uFF08description\uFF09", basicSec);
    const descInput = descField.createEl("textarea", {
      cls: "arrava-input",
      attr: { rows: "3", placeholder: "\u5199\u4E00\u6BB5 40\uFF5E100 \u5B57\u7684\u6458\u8981\uFF0C\u65B9\u4FBF\u9996\u9875\u5361\u7247\u5C55\u793A\u4E0E\u641C\u7D22\u7D22\u5F15" }
    });
    descInput.value = d.description || "";
    const descCount = descField.createDiv("arrava-newpost-hint");
    const catSec = makeSection("\u5206\u7C7B\u4E0E\u6807\u7B7E");
    const catField = makeField("\u5206\u7C7B\uFF08category\uFF09", catSec);
    const catSelect = catField.createEl("select", { cls: "dropdown" });
    catSelect.createEl("option", { value: "", text: "\uFF08\u4E0D\u8BBE\u7F6E\u5206\u7C7B\uFF09" });
    categories.forEach((c) => catSelect.createEl("option", { value: c, text: c }));
    catSelect.createEl("option", { value: "__new__", text: "\uFF0B \u65B0\u5EFA\u5206\u7C7B\u2026" });
    const catNewWrap = catField.createDiv("arrava-newpost-subfield hidden");
    const catNewInput = catNewWrap.createEl("input", {
      type: "text",
      cls: "arrava-input",
      placeholder: "\u8F93\u5165\u65B0\u5206\u7C7B\u540D\u79F0"
    });
    const defaultCategory = d.category !== void 0 ? String(d.category || "") : categories.includes("\u968F\u7B14") ? "\u968F\u7B14" : "";
    const catIsNew = Boolean(d.categoryIsNew) || Boolean(defaultCategory) && !categories.includes(defaultCategory);
    if (catIsNew) {
      catSelect.value = "__new__";
      catNewInput.value = defaultCategory;
      catNewWrap.removeClass("hidden");
    } else {
      catSelect.value = defaultCategory;
    }
    const tagsField = makeField("\u6807\u7B7E\uFF08tags\uFF09", catSec);
    const tagsBox = tagsField.createDiv("arrava-tags-box");
    const tagsList = tagsBox.createDiv("arrava-tags-list");
    const tagsInput = tagsBox.createEl("input", {
      type: "text",
      cls: "arrava-tags-input",
      attr: { placeholder: "\u8F93\u5165\u6807\u7B7E\u540E\u6309\u56DE\u8F66\u6216\u9017\u53F7\u6DFB\u52A0" }
    });
    const tagSuggestWrap = tagsField.createDiv("arrava-tag-suggestions");
    const publishSec = makeSection("\u53D1\u5E03\u63A7\u5236");
    const pubField = makeField("\u53D1\u5E03\u65E5\u671F\uFF08published\uFF09", publishSec);
    const pubInput = pubField.createEl("input", { type: "date", cls: "arrava-input" });
    pubInput.value = d.published || today;
    const draftRow = publishSec.createDiv("arrava-newpost-switch-row");
    const draftSwitch = draftRow.createEl("label", { cls: "arrava-switch" });
    const draftInput = draftSwitch.createEl("input", { type: "checkbox" });
    draftSwitch.createEl("span", { cls: "arrava-switch-slider" });
    draftRow.createSpan({
      cls: "arrava-newpost-switch-text",
      text: "\u8349\u7A3F\u72B6\u6001\uFF08draft\uFF0C\u9ED8\u8BA4\u5F00\u542F\uFF0C\u9632\u6B62\u8BEF\u53D1\u5E03\uFF09"
    });
    draftInput.checked = d.draft !== void 0 ? Boolean(d.draft) : true;
    const mediaSec = makeSection("\u5C01\u9762\u4E0E\u6B63\u6587\u6A21\u677F");
    const coverField = makeField("\u5C01\u9762\u56FE\uFF08cover\uFF0C\u53EF\u9009\uFF09", mediaSec);
    const coverInput = coverField.createEl("input", {
      type: "text",
      cls: "arrava-input",
      placeholder: "\u7559\u7A7A\uFF0C\u6216\u4ECE\u4E0B\u65B9\u56FE\u5E93\u9009\u62E9 / \u62D6\u5165\u672C\u5730\u56FE\u7247 / \u624B\u52A8\u586B\u5199\u8DEF\u5F84"
    });
    coverInput.value = d.cover || "";
    const coverBox = coverField.createDiv("arrava-cover-box");
    const coverPreview = coverBox.createDiv("arrava-cover-preview");
    const coverClear = coverBox.createEl("button", {
      type: "button",
      cls: "arrava-cover-clear",
      text: "\u6E05\u9664\u5C01\u9762"
    });
    const coverHint = coverField.createDiv("arrava-newpost-hint");
    const thumbWrap = coverField.createDiv("arrava-cover-grid");
    if (imageFiles.length === 0) {
      coverField.createDiv({
        cls: "arrava-newpost-hint",
        text: `\u6682\u65E0\u56FE\u7247\uFF0C\u628A\u56FE\u7247\u653E\u5165 ${IMAGES_DIR} \u540E\u91CD\u65B0\u6253\u5F00\u6B64\u5F39\u7A97\u5373\u53EF\u9009\u62E9`
      });
    }
    const thumbs = [];
    for (const img of imageFiles) {
      const thumbBtn = thumbWrap.createEl("button", {
        type: "button",
        cls: "arrava-cover-thumb",
        attr: { title: img.path }
      });
      thumbBtn.createEl("img", {
        attr: { src: app.vault.getResourcePath(img), alt: img.name, loading: "lazy" }
      });
      thumbBtn.onclick = () => {
        coverInput.value = getRelativePath(getPostDir(), img.path);
        refresh();
      };
      thumbs.push({ img, btn: thumbBtn });
    }
    const tplField = makeField("\u6B63\u6587\u8D77\u59CB\u6A21\u677F", mediaSec);
    const tplSelect = tplField.createEl("select", { cls: "dropdown" });
    for (const [key, tpl] of Object.entries(BODY_TEMPLATES)) {
      tplSelect.createEl("option", { value: key, text: tpl.label });
    }
    tplSelect.value = d.template && BODY_TEMPLATES[d.template] ? d.template : "blank";
    const more = formCol.createEl("details", { cls: "arrava-newpost-more" });
    more.createEl("summary", { text: "\u66F4\u591A\u8BBE\u7F6E\uFF08updated / lang\uFF09" });
    const moreBody = more.createDiv("arrava-newpost-more-body");
    const updField = makeField("\u66F4\u65B0\u65E5\u671F\uFF08updated\uFF0C\u53EF\u9009\uFF09", moreBody);
    const updInput = updField.createEl("input", { type: "date", cls: "arrava-input" });
    updInput.value = d.updated || "";
    const langField = makeField("\u8BED\u8A00\uFF08lang\uFF0C\u53EF\u9009\uFF0C\u7559\u7A7A\u8DDF\u968F\u7AD9\u70B9\uFF09", moreBody);
    const langInput = langField.createEl("input", {
      type: "text",
      cls: "arrava-input",
      placeholder: "zh_CN"
    });
    langInput.value = d.lang || "";
    const cardBlock = previewCol.createDiv("arrava-preview-block");
    cardBlock.createDiv({ cls: "arrava-preview-block-title", text: "Home \u5361\u7247\u9884\u89C8" });
    const previewCardHost = cardBlock.createDiv("arrava-preview-card-host");
    const pathBlock = previewCol.createDiv("arrava-preview-block");
    pathBlock.createDiv({ cls: "arrava-preview-block-title", text: "\u843D\u5730\u8DEF\u5F84\u4E0E\u8DEF\u7531" });
    const previewFileEl = pathBlock.createDiv("arrava-preview-path");
    const previewRouteEl = pathBlock.createDiv("arrava-preview-path");
    const fmBlock = previewCol.createDiv("arrava-preview-block");
    const fmDetails = fmBlock.createEl("details", { cls: "arrava-preview-fm", attr: { open: "" } });
    fmDetails.createEl("summary", { text: "Frontmatter \u9884\u89C8\uFF08\u53EA\u8BFB\uFF09" });
    const fmPre = fmDetails.createEl("pre", { cls: "arrava-preview-yaml" });
    const footer = contentEl.createDiv("arrava-newpost-footer");
    const statusEl = footer.createDiv("arrava-newpost-status");
    const actions = footer.createDiv("arrava-newpost-actions");
    const cancelBtn = actions.createEl("button", { type: "button", text: "\u53D6\u6D88" });
    const createBtn = actions.createEl("button", { type: "button", text: "\u786E\u8BA4\u521B\u5EFA", cls: "mod-cta" });
    const getSubFolder = () => {
      if (folderSelect.value === "__new__") {
        return folderNewInput.value.trim().replace(/^\/+|\/+$/g, "");
      }
      return folderSelect.value;
    };
    const getPostDir = () => {
      const sub = getSubFolder();
      return sub ? (0, import_obsidian4.normalizePath)(`${POSTS_DIR}/${sub}`) : POSTS_DIR;
    };
    const getCategory = () => {
      if (catSelect.value === "__new__") return catNewInput.value.trim();
      return catSelect.value;
    };
    const getData = () => {
      const title = titleInput.value.trim();
      const slug = slugInput.value.trim();
      const sub = getSubFolder();
      const dir = sub ? (0, import_obsidian4.normalizePath)(`${POSTS_DIR}/${sub}`) : POSTS_DIR;
      const path = (0, import_obsidian4.normalizePath)(`${dir}/${slug || "untitled"}.md`);
      const route = `/${["posts", sub, slug].filter(Boolean).join("/")}`;
      const cover = coverInput.value.trim();
      return {
        title,
        slug,
        subFolder: sub,
        folderIsNew: folderSelect.value === "__new__",
        dir,
        path,
        route,
        description: descInput.value.trim(),
        category: getCategory(),
        categoryIsNew: catSelect.value === "__new__",
        tags: [...this.tags],
        published: pubInput.value,
        draft: draftInput.checked,
        updated: updInput.value,
        lang: langInput.value.trim(),
        cover,
        template: tplSelect.value
      };
    };
    const validate = (data) => {
      const errors = [];
      const titleValid = Boolean(data.title);
      const slugValid = /^[\p{L}\p{N}][\p{L}\p{N}._-]*$/u.test(data.slug);
      const sub = data.subFolder;
      const folderValid = !sub || !sub.split("/").some((p) => !p || p === "." || p === "..") && !/[\\:*?"<>|]/.test(sub);
      const categoryValid = !(catSelect.value === "__new__" && !data.category);
      const publishedValid = isValidPublishedDate(data.published);
      const updatedValid = !data.updated || isValidPublishedDate(data.updated);
      const coverUrl = data.cover ? resolveImageUrl(app, { parent: { path: data.dir } }, data.cover) : "";
      const coverValid = !data.cover || Boolean(coverUrl);
      const collision = Boolean(app.vault.getAbstractFileByPath(data.path));
      if (!titleValid) errors.push("\u8BF7\u586B\u5199\u6587\u7AE0\u6807\u9898");
      if (!slugValid) errors.push("\u6587\u4EF6\u540D\uFF08slug\uFF09\u4E0D\u5408\u6CD5\uFF1A\u4EC5\u5141\u8BB8\u4E2D\u6587\u3001\u5B57\u6BCD\u3001\u6570\u5B57\u3001-\u3001_\u3001.\uFF0C\u4E14\u4E0D\u80FD\u5305\u542B\u7A7A\u683C\u3001\u659C\u6760\u3001\u5192\u53F7\u3001\u95EE\u53F7\u7B49\u5B57\u7B26");
      if (!folderValid) errors.push("\u5B58\u653E\u76EE\u5F55\u4E0D\u5408\u6CD5");
      if (!categoryValid) errors.push("\u8BF7\u8F93\u5165\u65B0\u5206\u7C7B\u540D\u79F0");
      if (!publishedValid) errors.push("published \u65E5\u671F\u683C\u5F0F\u5F02\u5E38");
      if (!updatedValid) errors.push("updated \u65E5\u671F\u683C\u5F0F\u5F02\u5E38");
      if (!coverValid) errors.push("\u5C01\u9762\u8DEF\u5F84\u65E0\u6548\uFF1A\u672A\u627E\u5230\u56FE\u7247");
      if (collision) errors.push(`\u76EE\u6807\u6587\u4EF6\u5DF2\u5B58\u5728\uFF1A${data.path}`);
      return { errors, titleValid, slugValid, folderValid, categoryValid, publishedValid, updatedValid, coverUrl, coverValid, collision };
    };
    let lastDir = getPostDir();
    let titleAttempted = false;
    const rebaseCover = () => {
      const newDir = getPostDir();
      if (newDir === lastDir) return;
      const raw = coverInput.value.trim();
      if (raw && !/^https?:\/\//.test(raw)) {
        const oldVaultPath = raw.startsWith("/") ? (0, import_obsidian4.normalizePath)(raw.slice(1)) : (0, import_obsidian4.normalizePath)(`${lastDir}/${raw}`);
        if (app.vault.getAbstractFileByPath(oldVaultPath)) {
          coverInput.value = getRelativePath(newDir, oldVaultPath);
        }
      }
      lastDir = newDir;
    };
    const addTag = (rawTag) => {
      const tag = String(rawTag || "").trim().replace(/^#/, "");
      if (!tag) return;
      if (!this.tags.some((t) => t === tag)) this.tags.push(tag);
      refresh();
    };
    const removeTag = (tag) => {
      this.tags = this.tags.filter((t) => t !== tag);
      refresh();
    };
    const renderTags = () => {
      tagsList.empty();
      for (const tag of this.tags) {
        const chip = tagsList.createSpan({ cls: "arrava-tag-chip" });
        chip.createSpan({ text: `#${tag}` });
        const x = chip.createEl("button", {
          type: "button",
          cls: "arrava-tag-remove",
          text: "\xD7",
          attr: { "aria-label": `\u79FB\u9664\u6807\u7B7E ${tag}` }
        });
        x.onclick = (e) => {
          e.stopPropagation();
          removeTag(tag);
        };
      }
      tagSuggestWrap.empty();
      if (commonTags.length > 0) {
        tagSuggestWrap.createSpan({ cls: "arrava-newpost-hint", text: "\u5E38\u7528\u6807\u7B7E\uFF1A" });
        for (const tag of commonTags) {
          const selected = this.tags.includes(tag);
          const btn = tagSuggestWrap.createEl("button", {
            type: "button",
            cls: `arrava-tag-suggestion ${selected ? "is-selected" : ""}`,
            text: `#${tag}`
          });
          btn.onclick = () => {
            if (this.tags.includes(tag)) removeTag(tag);
            else addTag(tag);
            tagsInput.focus();
          };
        }
      }
    };
    const attachmentDir = (() => {
      const cfg = app.vault.getConfig?.("attachmentFolderPath");
      if (typeof cfg === "string" && cfg && cfg !== "/" && cfg !== "." && cfg !== "./") {
        return (0, import_obsidian4.normalizePath)(cfg.startsWith("/") ? cfg.slice(1) : cfg);
      }
      return IMAGES_DIR;
    })();
    coverBox.addEventListener("dragover", (e) => {
      e.preventDefault();
      coverBox.addClass("is-dragover");
    });
    coverBox.addEventListener("dragleave", () => coverBox.removeClass("is-dragover"));
    coverBox.addEventListener("drop", async (e) => {
      e.preventDefault();
      coverBox.removeClass("is-dragover");
      const file = Array.from(e.dataTransfer?.files || []).find(
        (f) => f.type.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(f.name)
      );
      if (!file) return new import_obsidian4.Notice("\u8BF7\u62D6\u5165\u56FE\u7247\u6587\u4EF6\uFF08png / jpg / webp / gif\uFF09");
      try {
        const buf = await file.arrayBuffer();
        if (!app.vault.getAbstractFileByPath(attachmentDir)) {
          await app.vault.createFolder(attachmentDir);
        }
        const safeBase = file.name.replace(/[\\/:*?"<>|]/g, "-").replace(/\s+/g, "-");
        let target = (0, import_obsidian4.normalizePath)(`${attachmentDir}/${safeBase}`);
        let i = 1;
        while (app.vault.getAbstractFileByPath(target)) {
          const dot = safeBase.lastIndexOf(".");
          const stem = dot > 0 ? safeBase.slice(0, dot) : safeBase;
          const ext = dot > 0 ? safeBase.slice(dot) : "";
          target = (0, import_obsidian4.normalizePath)(`${attachmentDir}/${stem}-${i}${ext}`);
          i++;
        }
        await app.vault.createBinary(target, buf);
        coverInput.value = getRelativePath(getPostDir(), target);
        refresh();
        new import_obsidian4.Notice(`\u5C01\u9762\u5DF2\u4FDD\u5B58\uFF1A${target}`);
      } catch (err) {
        new import_obsidian4.Notice(`\u5C01\u9762\u4FDD\u5B58\u5931\u8D25\uFF1A${err?.message || "\u672A\u77E5\u9519\u8BEF"}`);
      }
    });
    const renderPreviewCard = (data, coverUrl, health) => {
      previewCardHost.empty();
      const card = previewCardHost.createDiv("arrava-card arrava-preview-card");
      const coverWrap = card.createDiv("arrava-card-cover-wrap");
      if (coverUrl) {
        coverWrap.createEl("img", { attr: { src: coverUrl, alt: data.title }, cls: "arrava-card-cover" });
      } else {
        coverWrap.createDiv({
          cls: "arrava-preview-cover-placeholder",
          text: data.cover ? "\u672A\u627E\u5230\u56FE\u7247" : "\u65E0\u5C01\u9762"
        });
      }
      if (health.length > 0) {
        const dots = coverWrap.createDiv("arrava-health-dots");
        for (const code of health) {
          const meta = HEALTH_META[code];
          if (!meta) continue;
          const dot = dots.createSpan({ cls: "arrava-health-dot" });
          dot.style.setProperty("--dot-color", meta.color);
          dot.setAttribute("data-tip", meta.label);
          dot.setAttribute("aria-label", meta.label);
        }
      }
      const body = card.createDiv("arrava-card-body");
      body.createDiv({ cls: "arrava-card-title", text: data.title || "\u6587\u7AE0\u6807\u9898\u9884\u89C8" });
      const pills = body.createDiv("arrava-card-pills");
      const catPill = pills.createSpan({
        cls: "arrava-pill arrava-pill-cat",
        text: data.category || "\u672A\u5206\u7C7B"
      });
      catPill.style.setProperty("--pill-color", pillColorFor(`cat:${data.category || "\u672A\u5206\u7C7B"}`));
      for (const tag of data.tags) {
        const tagPill = pills.createSpan({ cls: "arrava-pill arrava-pill-tag", text: `#${tag}` });
        tagPill.style.setProperty("--pill-color", pillColorFor(`tag:${tag}`));
      }
      const pathFieldPreview = body.createDiv("arrava-card-field");
      pathFieldPreview.createDiv({ cls: "arrava-card-label", text: "Path" });
      pathFieldPreview.createDiv({ cls: "arrava-card-value", text: data.route });
      const dateFieldPreview = body.createDiv("arrava-card-field");
      dateFieldPreview.createDiv({ cls: "arrava-card-label", text: "Date" });
      dateFieldPreview.createDiv({
        cls: "arrava-card-value",
        text: formatDate(data.published) || "-"
      });
      const draftField = body.createDiv("arrava-card-field");
      draftField.createDiv({ cls: "arrava-card-label", text: "Draft" });
      const draftPreviewBtn = draftField.createEl("button", {
        type: "button",
        cls: `arrava-draft-btn ${data.draft ? "is-checked" : ""}`,
        attr: { title: data.draft ? "\u8349\u7A3F" : "\u5DF2\u53D1\u5E03" }
      });
      if (data.draft) (0, import_obsidian4.setIcon)(draftPreviewBtn, "check");
    };
    const refresh = () => {
      const data = getData();
      const v = validate(data);
      const len = data.description.length;
      descCount.textContent = `${len} \u5B57 \xB7 \u5EFA\u8BAE 40\uFF5E100 \u5B57`;
      descCount.toggleClass("is-warn", len > 0 && (len < 40 || len > 100));
      if (!v.slugValid) {
        slugHint.textContent = "\u4EC5\u5141\u8BB8\u4E2D\u6587\u3001\u5B57\u6BCD\u3001\u6570\u5B57\u3001-\u3001_\u3001.\uFF0C\u4E0D\u80FD\u5305\u542B\u7A7A\u683C\u3001\u659C\u6760\u3001\u5192\u53F7\u3001\u95EE\u53F7\u7B49\u5B57\u7B26";
        slugHint.addClass("is-error");
      } else {
        slugHint.textContent = `\u5C06\u751F\u6210\uFF1A${data.path}`;
        slugHint.removeClass("is-error");
      }
      slugField.toggleClass("is-invalid", !v.slugValid);
      folderNewWrap.toggleClass("hidden", folderSelect.value !== "__new__");
      catNewWrap.toggleClass("hidden", catSelect.value !== "__new__");
      titleField.toggleClass("is-invalid", !v.titleValid && titleAttempted);
      if (catSelect.value === "__new__" && !data.category) catField.addClass("is-invalid");
      else catField.removeClass("is-invalid");
      if (folderSelect.value === "__new__" && !data.subFolder) folderField.addClass("is-invalid");
      else folderField.removeClass("is-invalid");
      if (!v.publishedValid) pubField.addClass("is-invalid");
      else pubField.removeClass("is-invalid");
      if (!v.updatedValid) updField.addClass("is-invalid");
      else updField.removeClass("is-invalid");
      coverHint.removeClass("is-error");
      coverPreview.empty();
      if (!data.cover) {
        coverPreview.createDiv({
          cls: "arrava-preview-cover-placeholder",
          text: "\u672A\u9009\u62E9\u5C01\u9762\uFF08\u53EF\u7559\u7A7A\uFF09"
        });
        coverHint.textContent = "\u652F\u6301\u4ECE\u56FE\u5E93\u9009\u62E9\u3001\u62D6\u52A8\u672C\u5730\u56FE\u7247\u5230\u6B64\u5904\uFF0C\u6216\u76F4\u63A5\u586B\u5199\u76F8\u5BF9\u8DEF\u5F84";
      } else if (!v.coverValid) {
        coverPreview.createDiv({ cls: "arrava-cover-invalid", text: "\u672A\u627E\u5230\u56FE\u7247" });
        coverHint.textContent = `\u672A\u627E\u5230\u56FE\u7247\uFF1A${data.cover}`;
        coverHint.addClass("is-error");
      } else {
        coverPreview.createEl("img", { attr: { src: v.coverUrl, alt: "\u5C01\u9762\u9884\u89C8" } });
        coverHint.textContent = `\u5C01\u9762\uFF1A${data.cover}`;
      }
      coverClear.toggleClass("hidden", !data.cover);
      coverField.toggleClass("is-invalid", !v.coverValid);
      thumbs.forEach(({ img, btn }) => {
        const rel = getRelativePath(data.dir, img.path);
        btn.toggleClass("is-selected", data.cover === rel);
      });
      renderTags();
      previewFileEl.setText(`\u5C06\u521B\u5EFA\u6587\u4EF6\uFF1A${data.path}`);
      previewRouteEl.setText(`\u5BF9\u5E94\u535A\u5BA2\u8DEF\u7531\uFF1A${data.route}`);
      fmPre.setText(buildPostFrontmatter(data));
      const health = [];
      if (!data.cover) health.push("missing-cover");
      if (!data.description) health.push("missing-description");
      if (data.cover && !v.coverValid) health.push("broken-cover");
      if (!v.publishedValid) health.push("invalid-date");
      renderPreviewCard(data, v.coverUrl, health);
      if (v.errors.length > 0) {
        statusEl.setText(
          data.title ? v.errors[0] : "\u586B\u5199\u6807\u9898\u540E\u5373\u53EF\u521B\u5EFA\uFF1B\u672A\u586B\u6807\u9898\u65F6\u70B9\u51FB\u521B\u5EFA\u4F1A\u81EA\u52A8\u805A\u7126\u6807\u9898\u6846"
        );
        statusEl.toggleClass("is-error", Boolean(data.title));
      } else {
        statusEl.setText("\u51C6\u5907\u5C31\u7EEA\uFF0C\u53EF\u4EE5\u521B\u5EFA");
        statusEl.removeClass("is-error");
      }
      const hasBlockingErrors = !v.slugValid || !v.folderValid || !v.categoryValid || !v.publishedValid || !v.updatedValid || !v.coverValid || v.collision;
      createBtn.disabled = Boolean(data.title) && hasBlockingErrors;
      createBtn.toggleClass(
        "is-collision",
        v.collision
      );
      if (data.title && v.collision) {
        statusEl.setText(`\u76EE\u6807\u6587\u4EF6\u5DF2\u5B58\u5728\uFF0C\u8BF7\u4FEE\u6539 slug \u6216\u5B58\u653E\u76EE\u5F55\uFF1A${data.path}`);
        statusEl.addClass("is-error");
      }
      return { data, v };
    };
    titleInput.oninput = () => {
      if (!this.slugTouched) {
        slugInput.value = slugifyTitle(titleInput.value);
      }
      refresh();
    };
    slugInput.oninput = () => {
      this.slugTouched = true;
      refresh();
    };
    slugInput.onblur = () => {
      if (slugInput.value.trim()) {
        slugInput.value = slugifyTitle(slugInput.value);
      }
      refresh();
    };
    folderSelect.onchange = () => {
      if (folderSelect.value === "__new__") {
        folderNewWrap.removeClass("hidden");
        folderNewInput.focus();
      } else {
        folderNewWrap.addClass("hidden");
      }
      rebaseCover();
      refresh();
    };
    folderNewInput.oninput = () => {
      rebaseCover();
      refresh();
    };
    catSelect.onchange = () => {
      if (catSelect.value === "__new__") {
        catNewWrap.removeClass("hidden");
        catNewInput.focus();
      } else {
        catNewWrap.addClass("hidden");
      }
      refresh();
    };
    catNewInput.oninput = refresh;
    descInput.oninput = refresh;
    coverInput.oninput = refresh;
    pubInput.oninput = refresh;
    pubInput.onchange = refresh;
    updInput.oninput = refresh;
    updInput.onchange = refresh;
    langInput.oninput = refresh;
    draftInput.onchange = refresh;
    tplSelect.onchange = refresh;
    coverClear.onclick = () => {
      coverInput.value = "";
      refresh();
    };
    tagsInput.addEventListener("keydown", (e) => {
      if (e.isComposing) return;
      if (e.key === "Enter" || e.key === "," || e.key === "\uFF0C") {
        e.preventDefault();
        if (tagsInput.value.trim()) {
          addTag(tagsInput.value);
          tagsInput.value = "";
        }
      } else if (e.key === "Backspace" && !tagsInput.value && this.tags.length > 0) {
        this.tags.pop();
        refresh();
      }
    });
    tagsInput.addEventListener("input", () => {
      if (/[,，]$/.test(tagsInput.value)) {
        addTag(tagsInput.value.replace(/[,，]+$/, ""));
        tagsInput.value = "";
      }
    });
    tagsInput.addEventListener("blur", () => {
      if (tagsInput.value.trim()) {
        addTag(tagsInput.value);
        tagsInput.value = "";
      }
    });
    tagsBox.addEventListener("click", () => tagsInput.focus());
    let submitting = false;
    const handleCreate = async () => {
      if (submitting) return;
      titleAttempted = true;
      const { data, v } = refresh();
      if (!data.title) {
        titleInput.focus();
        statusEl.setText("\u8BF7\u5148\u586B\u5199\u6587\u7AE0\u6807\u9898");
        statusEl.addClass("is-error");
        return;
      }
      if (v.errors.length > 0) {
        statusEl.setText(v.errors[0]);
        statusEl.addClass("is-error");
        if (!v.slugValid || v.collision) slugInput.focus();
        else if (!v.folderValid) folderNewInput.focus();
        else if (!v.categoryValid) catNewInput.focus();
        else if (!v.publishedValid) pubInput.focus();
        else if (!v.updatedValid) updInput.focus();
        else if (!v.coverValid) coverInput.focus();
        return;
      }
      submitting = true;
      createBtn.disabled = true;
      createBtn.setText("\u521B\u5EFA\u4E2D\u2026");
      try {
        await this.onSubmit(data);
        this.created = true;
        newPostDraftCache = null;
        this.close();
      } catch (err) {
        submitting = false;
        createBtn.disabled = false;
        createBtn.setText("\u786E\u8BA4\u521B\u5EFA");
        statusEl.setText(`\u521B\u5EFA\u5931\u8D25\uFF1A${err?.message || err}`);
        statusEl.addClass("is-error");
        new import_obsidian4.Notice(`\u521B\u5EFA\u5931\u8D25\uFF1A${err?.message || err}`);
      }
    };
    createBtn.onclick = handleCreate;
    cancelBtn.onclick = () => this.close();
    contentEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleCreate();
      }
    });
    this.getCachedState = () => ({
      title: titleInput.value,
      slug: slugInput.value,
      slugTouched: this.slugTouched,
      subFolder: getSubFolder(),
      folderIsNew: folderSelect.value === "__new__",
      description: descInput.value,
      category: getCategory(),
      categoryIsNew: catSelect.value === "__new__",
      tags: [...this.tags],
      published: pubInput.value,
      draft: draftInput.checked,
      updated: updInput.value,
      lang: langInput.value,
      cover: coverInput.value,
      template: tplSelect.value
    });
    refresh();
    titleInput.focus();
  }
  onClose() {
    if (!this.created && this.getCachedState) {
      const state = this.getCachedState();
      const hasContent = Boolean(state.title || state.description || state.cover) || state.tags.length > 0;
      if (hasContent) {
        newPostDraftCache = state;
        new import_obsidian4.Notice("\u5DF2\u6682\u5B58\u672A\u521B\u5EFA\u7684\u8349\u7A3F\uFF0C\u4E0B\u6B21\u65B0\u5EFA\u65F6\u4F1A\u81EA\u52A8\u6062\u590D");
      }
    }
    this.contentEl.empty();
  }
};

// src/views/home-view.js
var import_obsidian5 = require("obsidian");
var ArravaHomeView = class extends import_obsidian5.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.sortBy = "date-desc";
    this.groupBy = "folder";
    this.filterMode = "all";
    this.activeTag = "";
    this.activeCategory = "";
    this.searchQuery = "";
    this.showSearch = false;
    this.openPopover = null;
    this.props = {
      path: true,
      date: true,
      draft: true
    };
  }
  getViewType() {
    return VIEW_TYPE;
  }
  getDisplayText() {
    return "Home";
  }
  getIcon() {
    return "layout-grid";
  }
  async onOpen() {
    this.registerEvent(this.app.vault.on("create", () => this.render()));
    this.registerEvent(this.app.vault.on("delete", () => this.render()));
    this.registerEvent(this.app.vault.on("rename", () => this.render()));
    this.registerEvent(this.app.metadataCache.on("changed", () => this.render()));
    this.registerDomEvent(document, "click", (e) => {
      if (this.openPopover && !e.target.closest(".arrava-popover-anchor")) {
        this.openPopover = null;
        this.render();
      }
    });
    this.render();
  }
  getFilteredPosts() {
    const q = this.searchQuery.trim().toLowerCase();
    const files = this.app.vault.getMarkdownFiles().filter((f) => f.path.startsWith(POSTS_DIR + "/"));
    let items = files.map((file) => {
      const fm = this.app.metadataCache.getFileCache(file)?.frontmatter || {};
      const cover = String(fm.cover || fm.image || "").trim();
      const coverUrl = cover ? resolveImageUrl(this.app, file, cover) : "";
      const description = String(fm.description || "").trim();
      const dateValid = isValidPublishedDate(fm.published);
      const health = [];
      if (!cover) health.push("missing-cover");
      if (!description) health.push("missing-description");
      if (cover && !coverUrl) health.push("broken-cover");
      if (!dateValid) health.push("invalid-date");
      return {
        file,
        title: String(fm.title || file.basename),
        date: fm.published || fm.date || "",
        dateKey: (toDateInputString(fm.published || fm.date) || "0000-00-00").slice(0, 10),
        draft: Boolean(fm.draft),
        category: String(fm.category || "\u672A\u5206\u7C7B"),
        tags: Array.isArray(fm.tags) ? fm.tags.map(String) : [],
        cover,
        coverUrl,
        description,
        dateValid,
        health,
        folder: getDisplayFolder(file),
        route: getPostRoute(file)
      };
    });
    if (this.filterMode === "draft") items = items.filter((i) => i.draft);
    else if (this.filterMode === "published") items = items.filter((i) => !i.draft);
    else if (this.filterMode === "has-cover") items = items.filter((i) => Boolean(i.cover));
    else if (this.filterMode === "no-cover") items = items.filter((i) => i.health.includes("missing-cover"));
    else if (this.filterMode === "no-description") items = items.filter((i) => i.health.includes("missing-description"));
    else if (this.filterMode === "broken-cover") items = items.filter((i) => i.health.includes("broken-cover"));
    else if (this.filterMode === "invalid-date") items = items.filter((i) => i.health.includes("invalid-date"));
    if (this.activeTag) {
      const tagLower = this.activeTag.toLowerCase();
      items = items.filter((i) => i.tags.some((t) => t.toLowerCase() === tagLower));
    }
    if (this.activeCategory) {
      items = items.filter((i) => i.category === this.activeCategory);
    }
    if (q) {
      items = items.filter((i) => {
        const hay = `${i.title} ${i.route} ${i.category} ${i.tags.join(" ")}`.toLowerCase();
        return hay.includes(q);
      });
    }
    items.sort((a, b) => {
      if (this.sortBy === "date-desc") return b.dateKey.localeCompare(a.dateKey);
      if (this.sortBy === "date-asc") return a.dateKey.localeCompare(b.dateKey);
      if (this.sortBy === "title-asc") return a.title.localeCompare(b.title);
      return b.title.localeCompare(a.title);
    });
    return items;
  }
  renderToolbar(container, totalCount) {
    const bar = container.createDiv("arrava-toolbar");
    const left = bar.createDiv("arrava-toolbar-left");
    const titleBtn = left.createDiv("arrava-view-title");
    const gridIcon = titleBtn.createSpan();
    (0, import_obsidian5.setIcon)(gridIcon, "layout-grid");
    titleBtn.createSpan({ text: "Posts" });
    left.createSpan({ text: `${totalCount} \u4E2A\u7ED3\u679C`, cls: "arrava-result-count" });
    const activeFilters = [];
    if (this.activeCategory) {
      activeFilters.push({
        label: `\u5206\u7C7B\uFF1A${this.activeCategory}`,
        clear: () => {
          this.activeCategory = "";
        }
      });
    }
    if (this.activeTag) {
      activeFilters.push({
        label: `#${this.activeTag}`,
        clear: () => {
          this.activeTag = "";
        }
      });
    }
    if (activeFilters.length > 0) {
      const chips = left.createDiv("arrava-filter-chips");
      activeFilters.forEach((f) => {
        const chip = chips.createEl("button", {
          cls: "arrava-filter-chip",
          text: `${f.label} \xD7`,
          attr: { title: "\u70B9\u51FB\u6E05\u9664\u8BE5\u7B5B\u9009" }
        });
        chip.onclick = (e) => {
          e.stopPropagation();
          f.clear();
          this.render();
        };
      });
    }
    const right = bar.createDiv("arrava-toolbar-right");
    const makeMenuBtn = (id, iconName, label, active, options, onSelect) => {
      const anchor = right.createDiv("arrava-popover-anchor");
      const btn = anchor.createEl("button", {
        cls: `arrava-tool-btn ${active || this.openPopover === id ? "is-active" : ""}`
      });
      const ic = btn.createSpan();
      (0, import_obsidian5.setIcon)(ic, iconName);
      btn.createSpan({ text: label });
      btn.onclick = (e) => {
        e.stopPropagation();
        this.openPopover = this.openPopover === id ? null : id;
        this.render();
      };
      if (this.openPopover === id) {
        const pop = anchor.createDiv("arrava-popover");
        options.forEach((opt) => {
          const item = pop.createEl("button", {
            cls: `arrava-popover-item ${opt.selected ? "is-selected" : ""}`
          });
          item.createSpan({ text: opt.label });
          if (opt.selected) {
            const check = item.createSpan();
            (0, import_obsidian5.setIcon)(check, "check");
          }
          item.onclick = (e) => {
            e.stopPropagation();
            onSelect(opt.value);
            this.openPopover = null;
            this.render();
          };
        });
      }
    };
    makeMenuBtn(
      "sort",
      "arrow-up-down",
      "\u6392\u5E8F",
      this.sortBy !== "date-desc",
      [
        { value: "date-desc", label: "\u65E5\u671F\uFF1A\u65B0 \u2192 \u65E7", selected: this.sortBy === "date-desc" },
        { value: "date-asc", label: "\u65E5\u671F\uFF1A\u65E7 \u2192 \u65B0", selected: this.sortBy === "date-asc" },
        { value: "title-asc", label: "\u6807\u9898\uFF1AA \u2192 Z", selected: this.sortBy === "title-asc" },
        { value: "title-desc", label: "\u6807\u9898\uFF1AZ \u2192 A", selected: this.sortBy === "title-desc" }
      ],
      (v) => this.sortBy = v
    );
    makeMenuBtn(
      "group",
      "rows-3",
      "\u5206\u7EC4",
      this.groupBy !== "folder",
      [
        { value: "folder", label: "\u6309\u6587\u4EF6\u5939", selected: this.groupBy === "folder" },
        { value: "category", label: "\u6309\u5206\u7C7B", selected: this.groupBy === "category" },
        { value: "none", label: "\u4E0D\u5206\u7EC4", selected: this.groupBy === "none" }
      ],
      (v) => this.groupBy = v
    );
    makeMenuBtn(
      "filter",
      "list-filter",
      "\u7B5B\u9009",
      this.filterMode !== "all",
      [
        { value: "all", label: "\u5168\u90E8\u6587\u7AE0", selected: this.filterMode === "all" },
        { value: "draft", label: "\u4EC5\u8349\u7A3F", selected: this.filterMode === "draft" },
        { value: "published", label: "\u4EC5\u5DF2\u53D1\u5E03", selected: this.filterMode === "published" },
        { value: "has-cover", label: "\u4EC5\u6709\u5C01\u9762", selected: this.filterMode === "has-cover" },
        { value: "no-cover", label: "\u65E0\u5C01\u9762", selected: this.filterMode === "no-cover" },
        { value: "no-description", label: "\u65E0\u7B80\u4ECB", selected: this.filterMode === "no-description" },
        { value: "broken-cover", label: "\u8DEF\u5F84\u5931\u6548", selected: this.filterMode === "broken-cover" },
        { value: "invalid-date", label: "\u65E5\u671F\u5F02\u5E38", selected: this.filterMode === "invalid-date" }
      ],
      (v) => this.filterMode = v
    );
    makeMenuBtn(
      "props",
      "list",
      "\u5C5E\u6027",
      false,
      [
        { value: "path", label: "\u663E\u793A Path", selected: this.props.path },
        { value: "date", label: "\u663E\u793A Date", selected: this.props.date },
        { value: "draft", label: "\u663E\u793A Draft", selected: this.props.draft }
      ],
      (v) => {
        this.props[v] = !this.props[v];
      }
    );
    const plannerBtn = right.createEl("button", { type: "button", cls: "arrava-tool-btn" });
    const plannerIcon = plannerBtn.createSpan();
    (0, import_obsidian5.setIcon)(plannerIcon, "calendar-range");
    plannerBtn.createSpan({ text: "Planner" });
    plannerBtn.onclick = () => this.plugin.activatePlannerTab();
    const rednotesBtn = right.createEl("button", { type: "button", cls: "arrava-tool-btn" });
    const rednotesIcon = rednotesBtn.createSpan();
    (0, import_obsidian5.setIcon)(rednotesIcon, "notebook-pen");
    rednotesBtn.createSpan({ text: "RedNotes" });
    rednotesBtn.onclick = () => this.plugin.activateRedNotesTab();
    const ledgerBtn = right.createEl("button", { type: "button", cls: "arrava-tool-btn" });
    const ledgerIcon = ledgerBtn.createSpan();
    (0, import_obsidian5.setIcon)(ledgerIcon, "wallet");
    ledgerBtn.createSpan({ text: "Ledger" });
    ledgerBtn.onclick = () => this.plugin.activateLedgerTab();
    const searchWrap = right.createDiv("arrava-search-wrap");
    if (this.showSearch) {
      const input = searchWrap.createEl("input", {
        type: "text",
        placeholder: "\u641C\u6807\u9898\u3001\u8DEF\u5F84\u3001\u6807\u7B7E...",
        cls: "arrava-search-input"
      });
      input.value = this.searchQuery;
      input.oninput = () => {
        this.searchQuery = input.value;
        this.renderCardsOnly();
      };
      input.onkeydown = (e) => {
        if (e.key === "Escape") {
          this.searchQuery = "";
          this.showSearch = false;
          this.render();
        }
      };
      setTimeout(() => input.focus(), 0);
    }
    const searchBtn = searchWrap.createEl("button", {
      cls: `arrava-tool-btn ${this.showSearch ? "is-active" : ""}`
    });
    const sIcon = searchBtn.createSpan();
    (0, import_obsidian5.setIcon)(sIcon, "search");
    searchBtn.createSpan({ text: "\u641C\u7D22" });
    searchBtn.onclick = () => {
      this.showSearch = !this.showSearch;
      if (!this.showSearch) this.searchQuery = "";
      this.render();
    };
    const newBtn = right.createEl("button", { cls: "arrava-tool-btn is-primary" });
    const pIcon = newBtn.createSpan();
    (0, import_obsidian5.setIcon)(pIcon, "plus");
    newBtn.createSpan({ text: "\u65B0\u5EFA" });
    newBtn.onclick = () => this.plugin.openNewPostModal();
  }
  renderGroups(container, items) {
    container.empty();
    if (items.length === 0) {
      container.createDiv({ text: "\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u6587\u7AE0", cls: "arrava-empty" });
      return;
    }
    const groupMap = /* @__PURE__ */ new Map();
    for (const item of items) {
      const key = this.groupBy === "folder" ? item.folder : this.groupBy === "category" ? item.category : "__all__";
      if (!groupMap.has(key)) groupMap.set(key, []);
      groupMap.get(key).push(item);
    }
    for (const [groupKey, list] of groupMap.entries()) {
      const groupEl = container.createDiv("arrava-group");
      if (this.groupBy !== "none") {
        const header = groupEl.createDiv("arrava-group-header");
        header.createSpan({
          text: this.groupBy === "folder" ? "\u6587\u4EF6\u5939" : "\u5206\u7C7B",
          cls: "arrava-group-prefix"
        });
        header.createSpan({ text: groupKey, cls: "arrava-group-name" });
      }
      const grid = groupEl.createDiv("arrava-card-grid");
      for (const item of list) {
        const card = grid.createDiv("arrava-card");
        card.onclick = () => {
          this.app.workspace.getLeaf("tab").openFile(item.file);
        };
        card.addEventListener("contextmenu", (e) => {
          e.preventDefault();
          e.stopPropagation();
          const menu = new import_obsidian5.Menu();
          menu.addItem(
            (mi) => mi.setTitle("\u6253\u5F00\u7F16\u8F91").setIcon("pencil").onClick(() => this.app.workspace.getLeaf("tab").openFile(item.file))
          );
          menu.addSeparator();
          menu.addItem(
            (mi) => mi.setTitle("\u66F4\u6362\u5C01\u9762").setIcon("image").onClick(() => this.plugin.pickCoverForFile(item.file))
          );
          menu.addItem(
            (mi) => mi.setTitle("\u590D\u5236\u6587\u7AE0\u8DEF\u7531").setIcon("copy").onClick(() => this.plugin.copyPostRoute(item.route))
          );
          menu.addItem(
            (mi) => mi.setTitle(item.draft ? "\u5207\u6362\u4E3A\u5DF2\u53D1\u5E03" : "\u5207\u6362\u4E3A\u8349\u7A3F").setIcon(item.draft ? "send" : "file-pen-line").onClick(() => this.plugin.togglePostDraft(item.file))
          );
          menu.addItem(
            (mi) => mi.setTitle("\u91CD\u547D\u540D / \u79FB\u52A8\u5230\u5B50\u6587\u4EF6\u5939").setIcon("folder-input").onClick(() => this.plugin.renameOrMovePost(item.file))
          );
          menu.addItem(
            (mi) => mi.setTitle("\u5728\u6587\u4EF6\u7BA1\u7406\u5668\u4E2D\u5B9A\u4F4D").setIcon("folder-open").onClick(() => this.plugin.revealPostInExplorer(item.file))
          );
          menu.addSeparator();
          menu.addItem(
            (mi) => mi.setTitle("\u5220\u9664\u6587\u7AE0").setIcon("trash-2").onClick(() => this.plugin.deletePost(item.file))
          );
          menu.showAtMouseEvent(e);
        });
        const coverWrap = card.createDiv("arrava-card-cover-wrap");
        const coverUrl = item.coverUrl;
        if (coverUrl) {
          coverWrap.createEl("img", {
            attr: { src: coverUrl, alt: item.title },
            cls: "arrava-card-cover"
          });
        }
        if (item.health.length > 0) {
          const dots = coverWrap.createDiv("arrava-health-dots");
          item.health.forEach((code) => {
            const meta = HEALTH_META[code];
            if (!meta) return;
            const dot = dots.createSpan({ cls: "arrava-health-dot" });
            dot.style.setProperty("--dot-color", meta.color);
            dot.setAttribute("data-tip", meta.label);
            dot.setAttribute("aria-label", meta.label);
          });
        }
        const body = card.createDiv("arrava-card-body");
        body.createDiv({ text: item.title, cls: "arrava-card-title" });
        const pills = body.createDiv("arrava-card-pills");
        const catPill = pills.createEl("button", {
          cls: `arrava-pill arrava-pill-cat ${this.activeCategory === item.category ? "is-active" : ""}`,
          text: item.category,
          attr: { title: `\u6309\u5206\u7C7B\u7B5B\u9009\uFF1A${item.category}` }
        });
        catPill.style.setProperty("--pill-color", pillColorFor(`cat:${item.category}`));
        catPill.onclick = (e) => {
          e.stopPropagation();
          this.setCategoryFilter(item.category);
        };
        for (const tag of item.tags) {
          const tagPill = pills.createEl("button", {
            cls: `arrava-pill arrava-pill-tag ${this.activeTag.toLowerCase() === tag.toLowerCase() ? "is-active" : ""}`,
            text: `#${tag}`,
            attr: { title: `\u6309\u6807\u7B7E\u7B5B\u9009\uFF1A#${tag}` }
          });
          tagPill.style.setProperty("--pill-color", pillColorFor(`tag:${tag}`));
          tagPill.onclick = (e) => {
            e.stopPropagation();
            this.setTagFilter(tag);
          };
        }
        if (this.props.path) {
          const f = body.createDiv("arrava-card-field");
          f.createDiv({ text: "Path", cls: "arrava-card-label" });
          f.createDiv({ text: item.route, cls: "arrava-card-value" });
        }
        if (this.props.date) {
          const f = body.createDiv("arrava-card-field");
          f.createDiv({ text: "Date", cls: "arrava-card-label" });
          f.createDiv({ text: formatDate(item.date) || "-", cls: "arrava-card-value" });
        }
        if (this.props.draft) {
          const f = body.createDiv("arrava-card-field");
          f.createDiv({ text: "Draft", cls: "arrava-card-label" });
          const btn = f.createEl("button", {
            cls: `arrava-draft-btn ${item.draft ? "is-checked" : ""}`,
            attr: { title: item.draft ? "\u70B9\u51FB\u53D6\u6D88\u8349\u7A3F" : "\u70B9\u51FB\u8BBE\u4E3A\u8349\u7A3F" }
          });
          if (item.draft) (0, import_obsidian5.setIcon)(btn, "check");
          btn.onclick = async (e) => {
            e.stopPropagation();
            await this.app.fileManager.processFrontMatter(item.file, (fm) => {
              fm.draft = !Boolean(fm.draft);
            });
          };
        }
      }
    }
  }
  renderCardsOnly() {
    const items = this.getFilteredPosts();
    const countEl = this.contentEl.querySelector(".arrava-result-count");
    if (countEl) countEl.textContent = `${items.length} \u4E2A\u7ED3\u679C`;
    if (this.groupsContainer) this.renderGroups(this.groupsContainer, items);
  }
  setTagFilter(tag) {
    this.activeTag = this.activeTag === tag ? "" : tag;
    this.render();
  }
  setCategoryFilter(category) {
    this.activeCategory = this.activeCategory === category ? "" : category;
    this.render();
  }
  render() {
    const container = this.contentEl;
    container.empty();
    container.addClass("arrava-home-view");
    const items = this.getFilteredPosts();
    this.renderToolbar(container, items.length);
    this.groupsContainer = container.createDiv("arrava-groups-container");
    this.renderGroups(this.groupsContainer, items);
  }
};

// src/views/planner-view.js
var import_obsidian7 = require("obsidian");

// src/modals/planner-modals.js
var import_obsidian6 = require("obsidian");
var PlannerTaskModal = class extends import_obsidian6.Modal {
  constructor(app, opts) {
    super(app);
    this.opts = opts;
  }
  onOpen() {
    this.modalEl.addClass("arrava-planner-modal");
    const { contentEl } = this;
    const tracks = this.opts.tracks || [];
    const task = this.opts.task || null;
    const isEdit = Boolean(task);
    const today = toDateInputString(/* @__PURE__ */ new Date());
    contentEl.createEl("h3", { text: isEdit ? "\u7F16\u8F91\u4EFB\u52A1" : "\u65B0\u5EFA\u4EFB\u52A1" });
    const makeField = (label, parent = contentEl) => {
      const f = parent.createDiv("arrava-newpost-field");
      f.createEl("label", { text: label, cls: "arrava-newpost-label" });
      return f;
    };
    const trackField = makeField("\u6240\u5C5E\u8F68\u9053");
    const trackSel = trackField.createEl("select", { cls: "dropdown" });
    tracks.forEach((t, i) => trackSel.createEl("option", { value: String(i), text: t.name }));
    trackSel.value = String(Math.max(0, Number(this.opts.trackIndex ?? 0)));
    const titleField = makeField("\u6807\u9898 *");
    const titleInput = titleField.createEl("input", {
      type: "text",
      cls: "arrava-input",
      placeholder: "\u4EFB\u52A1\u6807\u9898"
    });
    titleInput.value = task?.title || "";
    const metaField = makeField("\u7B80\u77ED\u5907\u6CE8\uFF08meta\uFF09");
    const metaInput = metaField.createEl("input", {
      type: "text",
      cls: "arrava-input",
      placeholder: "\u5982\uFF1A\u5DF2\u5B8C\u6210 / Vercel / \u5468\u4E94\u622A\u7A3F"
    });
    metaInput.value = task?.meta || "";
    const descField = makeField("\u63CF\u8FF0");
    const descInput = descField.createEl("textarea", {
      cls: "arrava-input",
      attr: { rows: "3", placeholder: "\u4EFB\u52A1\u8BE6\u7EC6\u8BF4\u660E\u2026" }
    });
    descInput.value = task?.description || "";
    const row1 = contentEl.createDiv("arrava-planner-form-row");
    const statusField = makeField("\u72B6\u6001", row1);
    const statusSel = statusField.createEl("select", { cls: "dropdown" });
    PLANNER_STATUS_ORDER.forEach(
      (key) => statusSel.createEl("option", { value: key, text: PLANNER_STATUS_LABELS[key] })
    );
    statusSel.value = task?.status || "scheduled";
    const priorityField = makeField("\u4F18\u5148\u7EA7", row1);
    const prioritySel = priorityField.createEl("select", { cls: "dropdown" });
    Object.entries(PLANNER_PRIORITY_LABELS).forEach(
      ([key, label]) => prioritySel.createEl("option", { value: key, text: label })
    );
    prioritySel.value = task?.priority || "medium";
    const row2 = contentEl.createDiv("arrava-planner-form-row");
    const startField = makeField("\u5F00\u59CB\u65E5\u671F", row2);
    const startInput = startField.createEl("input", { type: "date", cls: "arrava-input" });
    startInput.value = task?.startDate || today;
    const endField = makeField("\u7ED3\u675F\u65E5\u671F", row2);
    const endInput = endField.createEl("input", { type: "date", cls: "arrava-input" });
    endInput.value = task?.endDate || addDaysISO(today, 3);
    const row3 = contentEl.createDiv("arrava-planner-form-row");
    const hoursField = makeField("\u9884\u4F30\u5DE5\u65F6\uFF08\u5C0F\u65F6\uFF09", row3);
    const hoursInput = hoursField.createEl("input", {
      type: "number",
      cls: "arrava-input",
      attr: { min: "0", step: "0.5" }
    });
    hoursInput.value = String(task?.hours ?? 4);
    const hrefField = makeField("\u5173\u8054\u94FE\u63A5\uFF08href\uFF0C\u53EF\u9009\uFF09", row3);
    const hrefInput = hrefField.createEl("input", {
      type: "text",
      cls: "arrava-input",
      placeholder: "/posts/xxx/ \u6216 https://\u2026"
    });
    hrefInput.value = task?.href || "";
    const tagsField = makeField("\u6807\u7B7E\uFF08\u7528\u9017\u53F7\u5206\u9694\uFF0C\u53EF\u9009\uFF09");
    const tagsInput = tagsField.createEl("input", {
      type: "text",
      cls: "arrava-input",
      placeholder: "\u5982\uFF1A\u524D\u7AEF, Astro, \u5199\u4F5C"
    });
    tagsInput.value = (Array.isArray(task?.tags) ? task.tags : []).join(", ");
    const checklistField = makeField("\u5B50\u6E05\u5355\uFF08\u6BCF\u884C\u4E00\u9879\uFF0C\u5DF2\u5B8C\u6210\u9879\u4EE5 [x] \u5F00\u5934\uFF09");
    const checklistInput = checklistField.createEl("textarea", {
      cls: "arrava-input",
      attr: { rows: "4", placeholder: "[x] \u5DF2\u5B8C\u6210\u7684\u5B50\u9879\n[ ] \u5F85\u5B8C\u6210\u7684\u5B50\u9879" }
    });
    checklistInput.value = (Array.isArray(task?.checklist) ? task.checklist : []).map((item) => `${item.done ? "[x]" : "[ ]"} ${item.text || ""}`).join("\n");
    const actions = contentEl.createDiv("arrava-planner-modal-actions");
    if (isEdit) {
      const delBtn = actions.createEl("button", { type: "button", text: "\u5220\u9664\u4EFB\u52A1", cls: "mod-warning" });
      delBtn.onclick = () => {
        new ConfirmModal(this.app, {
          title: "\u5220\u9664\u4EFB\u52A1",
          message: `\u786E\u5B9A\u8981\u5220\u9664\u4EFB\u52A1\u300C${task.title || task.id}\u300D\u5417\uFF1F`,
          confirmText: "\u5220\u9664",
          danger: true,
          onConfirm: async () => {
            try {
              await this.opts.onDelete?.({ taskId: task.id });
              this.close();
            } catch (err) {
              new import_obsidian6.Notice(`\u5220\u9664\u5931\u8D25\uFF1A${err?.message || err}`);
            }
          }
        }).open();
      };
    }
    actions.createDiv("arrava-planner-modal-spacer");
    const cancelBtn = actions.createEl("button", { type: "button", text: "\u53D6\u6D88" });
    cancelBtn.onclick = () => this.close();
    const saveBtn = actions.createEl("button", { type: "button", text: isEdit ? "\u4FDD\u5B58\u4FEE\u6539" : "\u521B\u5EFA\u4EFB\u52A1", cls: "mod-cta" });
    saveBtn.onclick = async () => {
      const title = titleInput.value.trim();
      if (!title) {
        titleInput.focus();
        new import_obsidian6.Notice("\u8BF7\u8F93\u5165\u4EFB\u52A1\u6807\u9898");
        return;
      }
      const hours = Number(hoursInput.value);
      if (!Number.isFinite(hours) || hours < 0) {
        hoursInput.focus();
        new import_obsidian6.Notice("\u9884\u4F30\u5DE5\u65F6\u9700\u4E3A\u975E\u8D1F\u6570\u5B57");
        return;
      }
      const startDate = startInput.value || today;
      const endDate = endInput.value || startDate;
      const tags = tagsInput.value.split(/[,，]/).map((s) => s.trim().replace(/^#/, "")).filter(Boolean).filter((v, i, arr) => arr.indexOf(v) === i);
      const checklist = checklistInput.value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line) => {
        const m = line.match(/^[-*]?\s*\[([ xX])\]\s*(.*)$/);
        if (m) {
          return { text: m[2].trim() || "(\u7A7A\u6E05\u5355\u9879)", done: m[1].toLowerCase() === "x" };
        }
        return { text: line, done: false };
      });
      const nextTask = {
        ...task || {},
        title,
        meta: metaInput.value.trim() || void 0,
        description: descInput.value.trim() || void 0,
        status: statusSel.value,
        startDate,
        endDate,
        hours,
        href: hrefInput.value.trim() || void 0,
        priority: prioritySel.value,
        tags,
        checklist
      };
      saveBtn.disabled = true;
      try {
        await this.opts.onSubmit({
          trackIndex: Number(trackSel.value),
          task: nextTask,
          isEdit
        });
        this.close();
      } catch (err) {
        saveBtn.disabled = false;
        new import_obsidian6.Notice(`\u4FDD\u5B58\u5931\u8D25\uFF1A${err?.message || err}`);
      }
    };
  }
  onClose() {
    this.contentEl.empty();
  }
};
var PlannerTrackModal = class extends import_obsidian6.Modal {
  constructor(app, opts) {
    super(app);
    this.opts = opts;
  }
  onOpen() {
    this.modalEl.addClass("arrava-planner-modal");
    const { contentEl } = this;
    const track = this.opts.track || null;
    const isEdit = Boolean(track);
    contentEl.createEl("h3", { text: isEdit ? "\u7F16\u8F91\u5206\u7EC4 / \u8F68\u9053" : "\u65B0\u5EFA\u5206\u7EC4 / \u8F68\u9053" });
    const makeField = (label) => {
      const f = contentEl.createDiv("arrava-newpost-field");
      f.createEl("label", { text: label, cls: "arrava-newpost-label" });
      return f;
    };
    const nameField = makeField("\u8F68\u9053\u540D\u79F0 *");
    const nameInput = nameField.createEl("input", { type: "text", cls: "arrava-input", placeholder: "\u5982\uFF1A\u4E13\u680F\u5199\u4F5C" });
    nameInput.value = track?.name || "";
    const subtitleField = makeField("\u526F\u6807\u9898");
    const subtitleInput = subtitleField.createEl("input", {
      type: "text",
      cls: "arrava-input",
      placeholder: "\u5982\uFF1AMarkdown \xB7 \u5185\u5BB9\u96C6\u5408"
    });
    subtitleInput.value = track?.subtitle || "";
    const categoryField = makeField("\u5206\u7C7B");
    const catSel = categoryField.createEl("select", { cls: "dropdown" });
    (this.opts.categories || []).forEach((c) => catSel.createEl("option", { value: c.key, text: c.label }));
    if (track?.category && !(this.opts.categories || []).some((c) => c.key === track.category)) {
      catSel.createEl("option", { value: track.category, text: track.category });
    }
    catSel.value = track?.category || this.opts.categories?.[0]?.key || "blog";
    const actions = contentEl.createDiv("arrava-planner-modal-actions");
    actions.createDiv("arrava-planner-modal-spacer");
    const cancelBtn = actions.createEl("button", { type: "button", text: "\u53D6\u6D88" });
    cancelBtn.onclick = () => this.close();
    const saveBtn = actions.createEl("button", { type: "button", text: isEdit ? "\u4FDD\u5B58\u4FEE\u6539" : "\u521B\u5EFA\u8F68\u9053", cls: "mod-cta" });
    saveBtn.onclick = async () => {
      const name = nameInput.value.trim();
      if (!name) {
        nameInput.focus();
        new import_obsidian6.Notice("\u8BF7\u8F93\u5165\u8F68\u9053\u540D\u79F0");
        return;
      }
      saveBtn.disabled = true;
      try {
        await this.opts.onSubmit({
          name,
          subtitle: subtitleInput.value.trim(),
          category: catSel.value || "blog",
          trackIndex: this.opts.trackIndex ?? null,
          isEdit
        });
        this.close();
      } catch (err) {
        saveBtn.disabled = false;
        new import_obsidian6.Notice(`${isEdit ? "\u4FDD\u5B58" : "\u521B\u5EFA"}\u5931\u8D25\uFF1A${err?.message || err}`);
      }
    };
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/views/planner-view.js
var ArravaPlannerView = class extends import_obsidian7.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.data = null;
    this.viewMode = "list";
    this.groupBy = "track";
    this.filters = {
      status: "all",
      priority: "all",
      tag: "all",
      q: "",
      onlyIncomplete: false
    };
    this.dragTaskId = null;
    this.saving = false;
    this.lastRaw = null;
    this.lastSavedAt = null;
    this.saveStatusEl = null;
    this.countEl = null;
    this.bodyEl = null;
  }
  getViewType() {
    return PLANNER_VIEW_TYPE;
  }
  getDisplayText() {
    return "Planner";
  }
  getIcon() {
    return "calendar-range";
  }
  async onOpen() {
    this.registerEvent(
      this.app.vault.on("modify", (file) => {
        if (file?.path === PLANNER_JSON_PATH) this.handleExternalModify();
      })
    );
    await this.reloadFromDisk();
  }
  async reloadFromDisk(showNotice = false) {
    try {
      const exists = await this.app.vault.adapter.exists(PLANNER_JSON_PATH);
      if (!exists) throw new Error(`\u672A\u627E\u5230 ${PLANNER_JSON_PATH}`);
      const raw = await this.app.vault.adapter.read(PLANNER_JSON_PATH);
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.tracks)) {
        throw new Error("planner.json \u683C\u5F0F\u4E0D\u6B63\u786E\uFF1A\u7F3A\u5C11 tracks \u6570\u7EC4");
      }
      this.data = parsed;
      this.lastRaw = raw;
      this.render();
      if (showNotice) new import_obsidian7.Notice("\u5DF2\u91CD\u65B0\u52A0\u8F7D planner.json");
    } catch (err) {
      if (!this.data) {
        this.data = { title: "\u8FD1\u671F\u8BA1\u5212\u770B\u677F", filters: [], tracks: [] };
        this.render();
      }
      new import_obsidian7.Notice(`\u8BFB\u53D6 planner.json \u5931\u8D25\uFF1A${err?.message || err}`);
    }
  }
  async handleExternalModify() {
    if (this.saving) return;
    try {
      const raw = await this.app.vault.adapter.read(PLANNER_JSON_PATH);
      if (raw === this.lastRaw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.tracks)) return;
      this.data = parsed;
      this.lastRaw = raw;
      this.render();
      new import_obsidian7.Notice("\u68C0\u6D4B\u5230 planner.json \u88AB\u5916\u90E8\u4FEE\u6539\uFF0C\u5DF2\u81EA\u52A8\u5237\u65B0");
    } catch {
    }
  }
  async persist() {
    if (!this.data) return;
    this.saving = true;
    this.updateSaveStatus("\u4FDD\u5B58\u4E2D\u2026");
    try {
      const json = JSON.stringify(this.data, null, 4) + "\n";
      await this.app.vault.adapter.write(PLANNER_JSON_PATH, json);
      this.lastRaw = json;
      this.lastSavedAt = /* @__PURE__ */ new Date();
      this.updateSaveStatus(`\u6700\u8FD1\u4FDD\u5B58\uFF1A${this.lastSavedAt.toLocaleTimeString("zh-CN", { hour12: false })}`);
    } catch (err) {
      this.updateSaveStatus("\u4FDD\u5B58\u5931\u8D25");
      new import_obsidian7.Notice(`\u4FDD\u5B58 planner.json \u5931\u8D25\uFF1A${err?.message || err}`);
    } finally {
      this.saving = false;
    }
  }
  updateSaveStatus(text) {
    if (this.saveStatusEl) this.saveStatusEl.setText(text);
  }
  ensureShape() {
    if (!this.data) this.data = { title: "\u8FD1\u671F\u8BA1\u5212\u770B\u677F", filters: [], tracks: [] };
    if (!Array.isArray(this.data.tracks)) this.data.tracks = [];
    if (!Array.isArray(this.data.filters)) this.data.filters = [];
    for (const track of this.data.tracks) {
      if (!Array.isArray(track.tasks)) track.tasks = [];
    }
  }
  collectTags() {
    const set = /* @__PURE__ */ new Set();
    for (const track of this.data?.tracks || []) {
      for (const task of track.tasks || []) {
        if (Array.isArray(task.tags)) {
          for (const t of task.tags) {
            const s = String(t || "").trim();
            if (s) set.add(s);
          }
        }
      }
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }
  getFilteredItems() {
    this.ensureShape();
    const out = [];
    const q = String(this.filters.q || "").trim().toLowerCase();
    (this.data.tracks || []).forEach((track, trackIndex) => {
      (track.tasks || []).forEach((task, taskIndex) => {
        const priority = task.priority || "medium";
        if (this.filters.status !== "all" && task.status !== this.filters.status) return;
        if (this.filters.priority !== "all" && priority !== this.filters.priority) return;
        if (this.filters.tag !== "all") {
          const tags = Array.isArray(task.tags) ? task.tags.map(String) : [];
          if (this.filters.tag === "__none__") {
            if (tags.length > 0) return;
          } else if (!tags.some((t) => t === this.filters.tag)) {
            return;
          }
        }
        if (this.filters.onlyIncomplete && task.status === "done") return;
        if (q) {
          const hay = [
            task.title,
            task.meta,
            task.description,
            Array.isArray(task.tags) ? task.tags.join(" ") : "",
            task.href,
            track.name,
            track.subtitle
          ].filter(Boolean).join(" ").toLowerCase();
          if (!hay.includes(q)) return;
        }
        out.push({ trackIndex, track, taskIndex, task });
      });
    });
    return out;
  }
  findTaskById(taskId) {
    for (let ti = 0; ti < (this.data?.tracks || []).length; ti++) {
      const track = this.data.tracks[ti];
      for (let idx = 0; idx < (track.tasks || []).length; idx++) {
        if (track.tasks[idx].id === taskId) {
          return { trackIndex: ti, track, taskIndex: idx, task: track.tasks[idx] };
        }
      }
    }
    return null;
  }
  nextTaskId() {
    let max = 0;
    for (const track of this.data?.tracks || []) {
      for (const task of track.tasks || []) {
        const m = String(task.id || "").match(/^t(\d+)$/);
        if (m) max = Math.max(max, Number(m[1]));
      }
    }
    return `t${max + 1}`;
  }
  render() {
    const container = this.contentEl;
    container.empty();
    container.addClass("arrava-planner-view");
    const toolbar = container.createDiv("arrava-planner-toolbar");
    this.renderToolbar(toolbar);
    this.bodyEl = container.createDiv("arrava-planner-body");
    this.renderBody();
  }
  renderToolbar(toolbar) {
    this.ensureShape();
    const row1 = toolbar.createDiv("arrava-planner-toolbar-row");
    const titleEl = row1.createDiv("arrava-planner-title");
    const titleIcon = titleEl.createSpan();
    (0, import_obsidian7.setIcon)(titleIcon, "calendar-range");
    titleEl.createSpan({ text: "Planner \u5DE5\u4F5C\u53F0" });
    this.countEl = row1.createSpan({ cls: "arrava-planner-count" });
    const segment = row1.createDiv("arrava-planner-segment");
    [
      ["list", "\u5217\u8868 / \u5206\u7EC4"],
      ["kanban", "\u770B\u677F"]
    ].forEach(([mode, label]) => {
      const btn = segment.createEl("button", {
        type: "button",
        cls: `arrava-planner-seg-btn ${this.viewMode === mode ? "is-active" : ""}`,
        text: label
      });
      btn.onclick = () => {
        if (this.viewMode === mode) return;
        this.viewMode = mode;
        this.render();
      };
    });
    const homeBtn = row1.createEl("button", { type: "button", cls: "arrava-tool-btn", text: "\u2190 Posts" });
    homeBtn.onclick = () => this.plugin.activateHomeTab();
    const row2 = toolbar.createDiv("arrava-planner-toolbar-row");
    if (this.viewMode === "list") {
      const groupSel = row2.createEl("select", { cls: "dropdown arrava-planner-filter", attr: { title: "\u5217\u8868\u5206\u7EC4\u65B9\u5F0F" } });
      groupSel.createEl("option", { value: "track", text: "\u6309\u8F68\u9053 / \u9636\u6BB5\u5206\u7EC4" });
      groupSel.createEl("option", { value: "status", text: "\u6309\u72B6\u6001\u5206\u7EC4" });
      groupSel.value = this.groupBy;
      groupSel.onchange = () => {
        this.groupBy = groupSel.value;
        this.renderBody();
      };
    }
    const statusSel = row2.createEl("select", { cls: "dropdown arrava-planner-filter", attr: { title: "\u6309\u72B6\u6001\u7B5B\u9009" } });
    statusSel.createEl("option", { value: "all", text: "\u5168\u90E8\u72B6\u6001" });
    PLANNER_STATUS_ORDER.forEach(
      (key) => statusSel.createEl("option", { value: key, text: PLANNER_STATUS_LABELS[key] })
    );
    statusSel.value = this.filters.status;
    statusSel.onchange = () => {
      this.filters.status = statusSel.value;
      this.renderBody();
    };
    const prioritySel = row2.createEl("select", { cls: "dropdown arrava-planner-filter", attr: { title: "\u6309\u4F18\u5148\u7EA7\u7B5B\u9009" } });
    prioritySel.createEl("option", { value: "all", text: "\u5168\u90E8\u4F18\u5148\u7EA7" });
    Object.entries(PLANNER_PRIORITY_LABELS).forEach(
      ([key, label]) => prioritySel.createEl("option", { value: key, text: label })
    );
    prioritySel.value = this.filters.priority;
    prioritySel.onchange = () => {
      this.filters.priority = prioritySel.value;
      this.renderBody();
    };
    const tagSel = row2.createEl("select", { cls: "dropdown arrava-planner-filter", attr: { title: "\u6309\u6807\u7B7E\u7B5B\u9009" } });
    tagSel.createEl("option", { value: "all", text: "\u5168\u90E8\u6807\u7B7E" });
    const tags = this.collectTags();
    tags.forEach((tag) => tagSel.createEl("option", { value: tag, text: `#${tag}` }));
    tagSel.createEl("option", { value: "__none__", text: "\u65E0\u6807\u7B7E" });
    if (!Array.from(tagSel.options).some((o) => o.value === this.filters.tag)) {
      this.filters.tag = "all";
    }
    tagSel.value = this.filters.tag;
    tagSel.onchange = () => {
      this.filters.tag = tagSel.value;
      this.renderBody();
    };
    const searchInput = row2.createEl("input", {
      type: "text",
      cls: "arrava-planner-search",
      placeholder: "\u641C\u7D22\u6807\u9898 / \u63CF\u8FF0 / \u6807\u7B7E / \u8F68\u9053\u2026",
      attr: { "aria-label": "\u641C\u7D22\u4EFB\u52A1" }
    });
    searchInput.value = this.filters.q;
    searchInput.oninput = () => {
      this.filters.q = searchInput.value;
      this.renderBody();
    };
    const onlyLabel = row2.createEl("label", { cls: "arrava-planner-checkbox-label" });
    const onlyInput = onlyLabel.createEl("input", { type: "checkbox" });
    onlyInput.checked = this.filters.onlyIncomplete;
    onlyLabel.createSpan({ text: "\u4EC5\u770B\u672A\u5B8C\u6210" });
    onlyInput.onchange = () => {
      this.filters.onlyIncomplete = onlyInput.checked;
      this.renderBody();
    };
    const actions = row2.createDiv("arrava-planner-actions");
    const makeActionBtn = (icon, label, primary = false) => {
      const btn = actions.createEl("button", {
        type: "button",
        cls: `arrava-tool-btn ${primary ? "is-primary" : ""}`
      });
      const ic = btn.createSpan();
      (0, import_obsidian7.setIcon)(ic, icon);
      btn.createSpan({ text: label });
      return btn;
    };
    const addTaskBtn = makeActionBtn("plus", "\u65B0\u5EFA\u4EFB\u52A1", true);
    addTaskBtn.onclick = () => this.openTaskModal(null, null);
    const addTrackBtn = makeActionBtn("folder-plus", "\u65B0\u5EFA\u8F68\u9053");
    addTrackBtn.onclick = () => this.openTrackModal();
    const saveBtn = makeActionBtn("save", "\u4FDD\u5B58");
    saveBtn.onclick = async () => {
      await this.persist();
      new import_obsidian7.Notice("\u5DF2\u4FDD\u5B58 planner.json");
    };
    const reloadBtn = makeActionBtn("refresh-cw", "\u91CD\u65B0\u52A0\u8F7D JSON");
    reloadBtn.onclick = () => this.reloadFromDisk(true);
    this.saveStatusEl = row2.createSpan({
      cls: "arrava-planner-save-status",
      text: this.lastSavedAt ? `\u6700\u8FD1\u4FDD\u5B58\uFF1A${this.lastSavedAt.toLocaleTimeString("zh-CN", { hour12: false })}` : "\u5DF2\u8BFB\u53D6 JSON"
    });
  }
  renderBody() {
    if (!this.bodyEl) return;
    this.bodyEl.empty();
    this.ensureShape();
    const items = this.getFilteredItems();
    const total = (this.data.tracks || []).reduce((n, t) => n + (t.tasks || []).length, 0);
    if (this.countEl) this.countEl.setText(`${items.length} / ${total} \u4E2A\u4EFB\u52A1`);
    if (this.viewMode === "kanban") this.renderKanban(items);
    else this.renderList(items);
  }
  renderList(items) {
    const body = this.bodyEl;
    if (this.groupBy === "track") {
      if ((this.data.tracks || []).length === 0) {
        body.createDiv({ cls: "arrava-planner-empty", text: "\u6682\u65E0\u8F68\u9053\uFF0C\u70B9\u51FB\u300C\u65B0\u5EFA\u8F68\u9053\u300D\u5F00\u59CB\u89C4\u5212" });
        return;
      }
      this.data.tracks.forEach((track, trackIndex) => {
        const groupItems = items.filter((i) => i.trackIndex === trackIndex);
        this.renderGroup(body, {
          kind: "track",
          key: trackIndex,
          name: track.name,
          subtitle: track.subtitle || "",
          category: track.category || ""
        }, groupItems);
      });
    } else {
      PLANNER_STATUS_ORDER.forEach((status) => {
        const groupItems = items.filter((i) => i.task.status === status);
        this.renderGroup(body, {
          kind: "status",
          key: status,
          name: PLANNER_STATUS_LABELS[status] || status,
          color: PLANNER_STATUS_COLORS[status]
        }, groupItems);
      });
    }
  }
  renderGroup(parent, group, groupItems) {
    const details = parent.createEl("details", { cls: "arrava-planner-group", attr: { open: "" } });
    const summary = details.createEl("summary", { cls: "arrava-planner-group-summary" });
    if (group.color) {
      const dot = summary.createSpan({ cls: "arrava-planner-group-dot" });
      dot.style.background = group.color;
    }
    summary.createSpan({ cls: "arrava-planner-group-name", text: group.name });
    if (group.kind === "track") {
      if (group.subtitle) summary.createSpan({ cls: "arrava-planner-group-sub", text: group.subtitle });
      if (group.category) summary.createSpan({ cls: "arrava-planner-group-cat", text: group.category });
    }
    summary.createSpan({ cls: "arrava-planner-group-count", text: String(groupItems.length) });
    if (group.kind === "track") {
      const groupActions = summary.createSpan({ cls: "arrava-planner-group-actions" });
      const makeGroupAction = (icon, title, handler) => {
        const btn = groupActions.createEl("button", {
          type: "button",
          cls: "arrava-planner-icon-btn",
          attr: { title }
        });
        (0, import_obsidian7.setIcon)(btn, icon);
        btn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          handler();
        };
        btn.onmousedown = (e) => e.stopPropagation();
        return btn;
      };
      makeGroupAction("plus", "\u5728\u6B64\u8F68\u9053\u65B0\u5EFA\u4EFB\u52A1", () => this.openTaskModal(group.key, null));
      makeGroupAction("pencil", "\u7F16\u8F91\u8F68\u9053", () => this.openTrackModal(group.key));
      makeGroupAction("trash-2", "\u5220\u9664\u8F68\u9053", () => this.deleteTrack(group.key));
    }
    const list = details.createDiv("arrava-planner-task-list");
    if (groupItems.length === 0) {
      list.createDiv({ cls: "arrava-planner-empty", text: "\u6682\u65E0\u4EFB\u52A1" });
    } else {
      groupItems.forEach((item) => list.appendChild(this.createTaskCard(item, null)));
    }
    if (group.kind === "track" || group.kind === "status") {
      list.addEventListener("dragover", (e) => {
        if (!this.dragTaskId) return;
        e.preventDefault();
        list.addClass("is-dragover");
      });
      list.addEventListener("dragleave", () => list.removeClass("is-dragover"));
      list.addEventListener("drop", (e) => {
        e.preventDefault();
        list.removeClass("is-dragover");
        const sourceId = this.dragTaskId || e.dataTransfer?.getData("text/plain");
        this.dragTaskId = null;
        if (sourceId) this.handleDropOnGroup(group.kind, group.key, sourceId);
      });
    }
  }
  renderKanban(items) {
    const wrap = this.bodyEl.createDiv("arrava-planner-kanban");
    for (const col of PLANNER_KANBAN_COLUMNS) {
      const colEl = wrap.createDiv("arrava-planner-column");
      const head = colEl.createDiv("arrava-planner-column-head");
      head.createSpan({ cls: "arrava-planner-column-title", text: col.label });
      const colItems = items.filter((i) => col.statuses.includes(i.task.status));
      head.createSpan({ cls: "arrava-planner-column-count", text: String(colItems.length) });
      const list = colEl.createDiv("arrava-planner-column-list");
      if (colItems.length === 0) {
        list.createDiv({ cls: "arrava-planner-empty", text: "\u6682\u65E0\u4EFB\u52A1" });
      } else {
        colItems.forEach((item) => list.appendChild(this.createTaskCard(item, col.target)));
      }
      colEl.addEventListener("dragover", (e) => {
        if (!this.dragTaskId) return;
        e.preventDefault();
        colEl.addClass("is-dragover");
      });
      colEl.addEventListener("dragleave", () => colEl.removeClass("is-dragover"));
      colEl.addEventListener("drop", (e) => {
        e.preventDefault();
        e.stopPropagation();
        colEl.removeClass("is-dragover");
        const sourceId = this.dragTaskId || e.dataTransfer?.getData("text/plain");
        this.dragTaskId = null;
        if (sourceId) this.handleDropOnGroup("column", col.target, sourceId);
      });
    }
  }
  createTaskCard(item, kanbanTargetStatus) {
    const { trackIndex, track, taskIndex, task } = item;
    const card = document.createElement("div");
    card.className = "arrava-planner-card";
    card.setAttribute("draggable", "true");
    card.dataset.taskId = task.id || "";
    card.addEventListener("dragstart", (e) => {
      this.dragTaskId = task.id;
      e.dataTransfer?.setData("text/plain", task.id || "");
      if (e.dataTransfer) e.dataTransfer.effectAllowed = "move";
      card.addClass("is-dragging");
    });
    card.addEventListener("dragend", () => {
      card.removeClass("is-dragging");
      this.dragTaskId = null;
    });
    card.addEventListener("dragover", (e) => {
      if (!this.dragTaskId || this.dragTaskId === task.id) return;
      e.preventDefault();
      e.stopPropagation();
      card.addClass("is-dragover");
    });
    card.addEventListener("dragleave", () => card.removeClass("is-dragover"));
    card.addEventListener("drop", (e) => {
      e.preventDefault();
      e.stopPropagation();
      card.removeClass("is-dragover");
      const sourceId = this.dragTaskId || e.dataTransfer?.getData("text/plain");
      this.dragTaskId = null;
      if (sourceId) this.handleDropOnCard(sourceId, task.id, kanbanTargetStatus);
    });
    const head = card.createDiv("arrava-planner-card-head");
    head.createSpan({
      cls: "arrava-planner-drag-handle",
      text: "\u22EE\u22EE",
      attr: { title: "\u62D6\u62FD\u8C03\u6574\u987A\u5E8F / \u79FB\u52A8\u5230\u5176\u4ED6\u5206\u7EC4" }
    });
    const titleEl = head.createSpan({ cls: "arrava-planner-card-title", text: task.title || "(\u65E0\u6807\u9898)" });
    titleEl.onclick = () => this.openTaskModal(trackIndex, taskIndex);
    const statusBtn = head.createEl("button", {
      type: "button",
      cls: "arrava-planner-status-pill",
      text: PLANNER_STATUS_LABELS[task.status] || task.status,
      attr: { title: "\u70B9\u51FB\u5207\u6362\u5230\u4E0B\u4E00\u72B6\u6001" }
    });
    statusBtn.style.setProperty("--status-color", PLANNER_STATUS_COLORS[task.status] || "#888");
    statusBtn.onclick = (e) => {
      e.stopPropagation();
      this.cycleTaskStatus(task.id);
    };
    const priority = task.priority || "medium";
    const priorityEl = head.createSpan({
      cls: "arrava-planner-priority",
      text: PLANNER_PRIORITY_LABELS[priority] || priority,
      attr: { title: "\u4F18\u5148\u7EA7" }
    });
    priorityEl.style.setProperty("--priority-color", PLANNER_PRIORITY_COLORS[priority] || "#888");
    if (Array.isArray(task.tags) && task.tags.length > 0) {
      const tagsEl = card.createDiv("arrava-planner-tags");
      for (const tag of task.tags) {
        const pill = tagsEl.createSpan({ cls: "arrava-pill arrava-pill-tag", text: `#${tag}` });
        pill.style.setProperty("--pill-color", pillColorFor(`tag:${tag}`));
      }
    }
    if (task.meta || task.description) {
      if (task.meta) card.createDiv({ cls: "arrava-planner-meta-text", text: task.meta });
      if (task.description) card.createDiv({ cls: "arrava-planner-desc", text: task.description });
    }
    const meta = card.createDiv("arrava-planner-meta");
    meta.createSpan({ text: `${task.startDate || "?"} \u2192 ${task.endDate || "?"}` });
    meta.createSpan({ text: `${task.hours ?? 0} h` });
    if (task.href) {
      const link = meta.createEl("a", { text: task.href, attr: { href: task.href, target: "_blank", rel: "noopener noreferrer" } });
    }
    meta.createSpan({ cls: "arrava-planner-track-label", text: track.name || "" });
    if (Array.isArray(task.checklist) && task.checklist.length > 0) {
      const total = task.checklist.length;
      const progressRow = card.createDiv("arrava-planner-progress-row");
      const bar = progressRow.createDiv("arrava-planner-progress");
      const fill = bar.createDiv("arrava-planner-progress-fill");
      const progressText = progressRow.createSpan({ cls: "arrava-planner-progress-text" });
      const updateProgress = () => {
        const done = task.checklist.filter((c) => c.done).length;
        fill.style.width = `${total > 0 ? Math.round(done / total * 100) : 0}%`;
        progressText.setText(`\u6E05\u5355 ${done}/${total}`);
      };
      updateProgress();
      const checklistEl = card.createDiv("arrava-planner-checklist");
      task.checklist.forEach((checkItem) => {
        const label = checklistEl.createEl("label", { cls: "arrava-planner-check-item" });
        const cb = label.createEl("input", { type: "checkbox" });
        cb.checked = Boolean(checkItem.done);
        label.createSpan({ text: checkItem.text || "" });
        cb.onchange = () => {
          checkItem.done = cb.checked;
          updateProgress();
          this.persist();
        };
      });
    }
    const actions = card.createDiv("arrava-planner-card-actions");
    const fullTasks = track.tasks || [];
    const position = fullTasks.indexOf(task);
    const makeIconBtn = (icon, title, disabled) => {
      const btn = actions.createEl("button", { type: "button", cls: "arrava-planner-icon-btn", attr: { title } });
      (0, import_obsidian7.setIcon)(btn, icon);
      btn.disabled = Boolean(disabled);
      return btn;
    };
    const upBtn = makeIconBtn("arrow-up", "\u4E0A\u79FB", position <= 0);
    upBtn.onclick = (e) => {
      e.stopPropagation();
      this.moveTaskInTrack(trackIndex, position, -1);
    };
    const downBtn = makeIconBtn("arrow-down", "\u4E0B\u79FB", position < 0 || position >= fullTasks.length - 1);
    downBtn.onclick = (e) => {
      e.stopPropagation();
      this.moveTaskInTrack(trackIndex, position, 1);
    };
    const editBtn = makeIconBtn("pencil", "\u7F16\u8F91\u4EFB\u52A1");
    editBtn.onclick = (e) => {
      e.stopPropagation();
      this.openTaskModal(trackIndex, taskIndex);
    };
    return card;
  }
  cycleTaskStatus(taskId) {
    const found = this.findTaskById(taskId);
    if (!found) return;
    const idx = PLANNER_STATUS_ORDER.indexOf(found.task.status);
    const next = PLANNER_STATUS_ORDER[(idx + 1) % PLANNER_STATUS_ORDER.length];
    found.task.status = next;
    this.renderBody();
    this.persist();
  }
  moveTaskInTrack(trackIndex, taskIndex, delta) {
    const track = this.data?.tracks?.[trackIndex];
    if (!track || !Array.isArray(track.tasks)) return;
    const target = taskIndex + delta;
    if (taskIndex < 0 || target < 0 || target >= track.tasks.length) return;
    [track.tasks[taskIndex], track.tasks[target]] = [track.tasks[target], track.tasks[taskIndex]];
    this.renderBody();
    this.persist();
  }
  handleDropOnCard(sourceId, targetId, kanbanTargetStatus) {
    if (!sourceId || !targetId || sourceId === targetId) return;
    const src = this.findTaskById(sourceId);
    if (!src) return;
    const [moved] = src.track.tasks.splice(src.taskIndex, 1);
    const dst = this.findTaskById(targetId);
    if (!dst) {
      src.track.tasks.splice(src.taskIndex, 0, moved);
      return;
    }
    if (kanbanTargetStatus) {
      moved.status = kanbanTargetStatus;
    } else if (this.viewMode === "list" && this.groupBy === "status" && dst.task.status) {
      moved.status = dst.task.status;
    }
    dst.track.tasks.splice(dst.taskIndex, 0, moved);
    this.renderBody();
    this.persist();
  }
  handleDropOnGroup(kind, key, sourceId) {
    const src = this.findTaskById(sourceId);
    if (!src) return;
    if (kind === "track") {
      const target = this.data.tracks[Number(key)];
      if (!target) return;
      if (!Array.isArray(target.tasks)) target.tasks = [];
      const [moved] = src.track.tasks.splice(src.taskIndex, 1);
      target.tasks.push(moved);
    } else if (kind === "status") {
      const [moved] = src.track.tasks.splice(src.taskIndex, 1);
      moved.status = key;
      src.track.tasks.push(moved);
    } else if (kind === "column") {
      const [moved] = src.track.tasks.splice(src.taskIndex, 1);
      moved.status = key;
      src.track.tasks.push(moved);
    } else {
      return;
    }
    this.renderBody();
    this.persist();
  }
  openTaskModal(trackIndex, taskIndex) {
    this.ensureShape();
    const tracks = this.data.tracks || [];
    if (tracks.length === 0) {
      new import_obsidian7.Notice("\u8BF7\u5148\u65B0\u5EFA\u4E00\u4E2A\u8F68\u9053 / \u5206\u7EC4");
      return;
    }
    const task = trackIndex !== null && trackIndex !== void 0 && taskIndex !== null && taskIndex !== void 0 ? tracks[trackIndex]?.tasks?.[taskIndex] || null : null;
    new PlannerTaskModal(this.app, {
      tracks,
      task,
      trackIndex: trackIndex ?? 0,
      onSubmit: async ({ trackIndex: nextTrackIndex, task: nextTask, isEdit }) => {
        if (!isEdit) {
          nextTask.id = this.nextTaskId();
          const target = this.data.tracks[nextTrackIndex];
          if (!target) throw new Error("\u76EE\u6807\u8F68\u9053\u4E0D\u5B58\u5728");
          if (!Array.isArray(target.tasks)) target.tasks = [];
          target.tasks.push(nextTask);
        } else {
          const found = this.findTaskById(nextTask.id);
          let insertIndex = null;
          if (found) {
            found.track.tasks.splice(found.taskIndex, 1);
            if (found.trackIndex === nextTrackIndex) insertIndex = found.taskIndex;
          }
          const target = this.data.tracks[nextTrackIndex];
          if (!target) throw new Error("\u76EE\u6807\u8F68\u9053\u4E0D\u5B58\u5728");
          if (!Array.isArray(target.tasks)) target.tasks = [];
          if (insertIndex !== null) target.tasks.splice(Math.min(insertIndex, target.tasks.length), 0, nextTask);
          else target.tasks.push(nextTask);
        }
        this.render();
        await this.persist();
      },
      onDelete: async ({ taskId }) => {
        const found = this.findTaskById(taskId);
        if (!found) return;
        found.track.tasks.splice(found.taskIndex, 1);
        this.render();
        await this.persist();
      }
    }).open();
  }
  openTrackModal(trackIndex = null) {
    this.ensureShape();
    const track = trackIndex !== null && trackIndex !== void 0 ? this.data.tracks[trackIndex] || null : null;
    const categories = (this.data.filters || []).filter((f) => f.key !== "all").map((f) => ({ key: f.key, label: f.label }));
    if (categories.length === 0) {
      categories.push(
        { key: "blog", label: "\u535A\u5BA2\u5F00\u53D1" },
        { key: "study", label: "\u9605\u8BFB\u4E0E\u5199\u4F5C" },
        { key: "project", label: "\u6280\u672F\u5B9E\u8DF5" }
      );
    }
    new PlannerTrackModal(this.app, {
      categories,
      track,
      trackIndex: track ? trackIndex : null,
      onSubmit: async ({ name, subtitle, category, trackIndex: editIndex, isEdit }) => {
        if (isEdit && editIndex !== null && editIndex !== void 0) {
          const target = this.data.tracks[editIndex];
          if (!target) throw new Error("\u8F68\u9053\u4E0D\u5B58\u5728");
          target.name = name;
          target.subtitle = subtitle;
          target.category = category;
        } else {
          this.data.tracks.push({ name, subtitle, category, tasks: [] });
        }
        this.render();
        await this.persist();
      }
    }).open();
  }
  deleteTrack(trackIndex) {
    this.ensureShape();
    const track = this.data.tracks[trackIndex];
    if (!track) return;
    const taskCount = Array.isArray(track.tasks) ? track.tasks.length : 0;
    new ConfirmModal(this.app, {
      title: "\u5220\u9664\u8F68\u9053 / \u5206\u7EC4",
      message: taskCount > 0 ? `\u786E\u5B9A\u8981\u5220\u9664\u8F68\u9053\u300C${track.name}\u300D\u5417\uFF1F\u5176\u4E2D\u7684 ${taskCount} \u4E2A\u4EFB\u52A1\u4E5F\u4F1A\u4E00\u5E76\u5220\u9664\uFF0C\u6B64\u64CD\u4F5C\u4E0D\u53EF\u6062\u590D\u3002` : `\u786E\u5B9A\u8981\u5220\u9664\u8F68\u9053\u300C${track.name}\u300D\u5417\uFF1F`,
      confirmText: "\u5220\u9664",
      danger: true,
      onConfirm: async () => {
        try {
          this.data.tracks.splice(trackIndex, 1);
          this.render();
          await this.persist();
          new import_obsidian7.Notice(`\u5DF2\u5220\u9664\u8F68\u9053\uFF1A${track.name}`);
        } catch (err) {
          new import_obsidian7.Notice(`\u5220\u9664\u8F68\u9053\u5931\u8D25\uFF1A${err?.message || err}`);
        }
      }
    }).open();
  }
};

// src/views/rednotes-view.js
var import_obsidian8 = require("obsidian");
var MAX_IMAGES = 18;
var MAX_CONTENT = 1e3;
var RedNoteChoiceModal = class extends import_obsidian8.Modal {
  constructor(app, opts) {
    super(app);
    this.opts = opts;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.createEl("h3", { text: this.opts.title || "\u786E\u8BA4" });
    contentEl.createEl("p", { text: this.opts.message || "" });
    const actions = contentEl.createDiv();
    actions.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:16px;flex-wrap:wrap;";
    for (const choice of this.opts.choices || []) {
      const btn = actions.createEl("button", { type: "button", text: choice.label, cls: choice.cls || "" });
      btn.onclick = () => {
        this.close();
        this.opts.onChoose?.(choice.id);
      };
    }
  }
  onClose() {
    this.contentEl.empty();
  }
};
var RedNotesView = class extends import_obsidian8.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.notes = [];
    this.currentIndex = -1;
    this.previewMode = "note";
    this.previewImgIndex = 0;
    this.showHistory = false;
    this.saveStatusEl = null;
    this.imageGridEl = null;
    this.imageCountEl = null;
    this.previewBodyEl = null;
    this.tabButtons = [];
    this.timer = null;
    this.saving = false;
    this.lastRaw = null;
    this.lastSavedAt = null;
    this.dragImageIndex = null;
  }
  getViewType() {
    return REDNOTES_VIEW_TYPE;
  }
  getDisplayText() {
    return "RedNotes";
  }
  getIcon() {
    return "notebook-pen";
  }
  get current() {
    return this.notes[this.currentIndex] || null;
  }
  resolveImg(path) {
    return resolveRednoteImageUrl(this.app, path) || path;
  }
  ensureNoteShape(note) {
    if (!note || typeof note !== "object") return note;
    if (!note.id) note.id = `rn-${Date.now()}`;
    if (typeof note.title !== "string") note.title = "";
    if (typeof note.content !== "string") note.content = "";
    if (!note.category) note.category = "\u968F\u60F3";
    if (!Array.isArray(note.tags)) note.tags = [];
    if (!note.date) note.date = toDateInputString(/* @__PURE__ */ new Date());
    if (typeof note.likes !== "number") note.likes = 0;
    if (!Array.isArray(note.images)) note.images = [];
    note.images = note.images.filter((img) => typeof img === "string" && img.trim()).map((img) => {
      const clean = img.trim();
      if (/^https?:\/\//i.test(clean)) return clean;
      return clean.startsWith("public/") ? rednoteVaultPathToWeb(clean) : clean;
    });
    if (typeof note.coverIndex !== "number") note.coverIndex = 0;
    if (note.images.length > 0) {
      note.coverIndex = Math.min(Math.max(0, Math.floor(note.coverIndex)), note.images.length - 1);
    } else {
      note.coverIndex = 0;
    }
    if (typeof note.draft !== "boolean") note.draft = false;
    if (typeof note.pinned !== "boolean") note.pinned = false;
    if (typeof note.authorName !== "string") note.authorName = REDNOTE_DEFAULT_AUTHOR_NAME;
    if (typeof note.authorAvatar !== "string") note.authorAvatar = REDNOTE_DEFAULT_AUTHOR_AVATAR;
    if (!Array.isArray(note.comments)) note.comments = [];
    note.comments = note.comments.filter((c) => c && typeof c === "object").map((c, idx) => ({
      ...c,
      id: c.id || `c-${Date.now()}-${idx}`,
      identity: c.identity || "author",
      content: typeof c.content === "string" ? c.content : ""
    }));
    return note;
  }
  async onOpen() {
    this.registerEvent(
      this.app.vault.on("modify", (file) => {
        if (file?.path === REDNOTES_JSON_PATH) this.handleExternalModify();
      })
    );
    await this.reloadFromDisk();
  }
  onClose() {
    if (this.timer) {
      window.clearTimeout(this.timer);
      this.timer = null;
      this.persist(false);
    }
    this.contentEl.empty();
  }
  async reloadFromDisk(showNotice = false) {
    try {
      const exists = await this.app.vault.adapter.exists(REDNOTES_JSON_PATH);
      const raw = exists ? await this.app.vault.adapter.read(REDNOTES_JSON_PATH) : "[]";
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch (err) {
        throw new Error(`JSON \u89E3\u6790\u5931\u8D25\uFF1A${err?.message || err}`);
      }
      if (!Array.isArray(parsed)) throw new Error("rednotes.json \u5FC5\u987B\u662F\u4E00\u4E2A\u6570\u7EC4");
      this.notes = parsed.map((n) => this.ensureNoteShape(n));
      this.lastRaw = raw;
      if (this.currentIndex < 0 || !this.notes[this.currentIndex]) {
        this.currentIndex = this.notes.length > 0 ? 0 : -1;
      }
      this.previewImgIndex = Math.min(
        Math.max(0, this.current?.coverIndex ?? 0),
        Math.max(0, (this.current?.images?.length || 1) - 1)
      );
      this.render();
      if (showNotice) new import_obsidian8.Notice("\u5DF2\u91CD\u65B0\u52A0\u8F7D rednotes.json");
    } catch (err) {
      if (this.notes.length === 0) this.notes = [];
      this.render();
      new import_obsidian8.Notice(`\u8BFB\u53D6 rednotes.json \u5931\u8D25\uFF1A${err?.message || err}`);
    }
  }
  async handleExternalModify() {
    if (this.saving) return;
    try {
      const raw = await this.app.vault.adapter.read(REDNOTES_JSON_PATH);
      if (raw === this.lastRaw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;
      const currentId = this.current?.id;
      this.notes = parsed.map((n) => this.ensureNoteShape(n));
      this.currentIndex = Math.max(
        0,
        this.notes.findIndex((n) => n.id === currentId)
      );
      if (this.notes.length === 0) this.currentIndex = -1;
      this.lastRaw = raw;
      this.render();
      new import_obsidian8.Notice("\u68C0\u6D4B\u5230 rednotes.json \u88AB\u5916\u90E8\u4FEE\u6539\uFF0C\u5DF2\u81EA\u52A8\u5237\u65B0");
    } catch {
    }
  }
  updateSaveStatus(text) {
    if (this.saveStatusEl) this.saveStatusEl.setText(text);
  }
  scheduleSave() {
    this.updateSaveStatus("\u672A\u4FDD\u5B58\u2026");
    if (this.timer) window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.persist(false), 700);
  }
  async persist(showNotice = true) {
    if (this.saving) return;
    this.saving = true;
    this.updateSaveStatus("\u4FDD\u5B58\u4E2D\u2026");
    try {
      const json = JSON.stringify(this.notes, null, 4) + "\n";
      await this.app.vault.adapter.write(REDNOTES_JSON_PATH, json);
      this.lastRaw = json;
      this.lastSavedAt = /* @__PURE__ */ new Date();
      this.updateSaveStatus(`\u6700\u8FD1\u4FDD\u5B58\uFF1A${this.lastSavedAt.toLocaleTimeString("zh-CN", { hour12: false })}`);
      if (showNotice) new import_obsidian8.Notice("\u5DF2\u4FDD\u5B58 rednotes.json");
    } catch (err) {
      this.updateSaveStatus("\u4FDD\u5B58\u5931\u8D25");
      new import_obsidian8.Notice(`\u4FDD\u5B58 rednotes.json \u5931\u8D25\uFF1A${err?.message || err}`);
    } finally {
      this.saving = false;
    }
  }
  createBlankNote() {
    const today = toDateInputString(/* @__PURE__ */ new Date());
    const note = {
      id: `rn-${Date.now()}`,
      title: "",
      content: "",
      category: "\u968F\u60F3",
      tags: [],
      date: today,
      location: "",
      likes: 0,
      images: [],
      coverIndex: 0,
      draft: true,
      pinned: false,
      authorName: REDNOTE_DEFAULT_AUTHOR_NAME,
      authorAvatar: REDNOTE_DEFAULT_AUTHOR_AVATAR,
      comments: []
    };
    this.notes.push(note);
    this.currentIndex = this.notes.length - 1;
    this.previewImgIndex = 0;
    this.showHistory = false;
    this.render();
    this.scheduleSave();
  }
  getAllTags() {
    const counts = /* @__PURE__ */ new Map();
    for (const note of this.notes) {
      for (const tag of note.tags || []) {
        const s = String(tag || "").trim().replace(/^#/, "");
        if (s) counts.set(s, (counts.get(s) || 0) + 1);
      }
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([tag]) => tag);
  }
  render() {
    const container = this.contentEl;
    container.empty();
    container.addClass("arrava-rednotes-view");
    this.renderTopbar(container);
    if (this.showHistory) this.renderHistory(container);
    if (!this.current) {
      container.createDiv({
        cls: "arrava-rednotes-empty",
        text: "\u8FD8\u6CA1\u6709\u7B14\u8BB0\uFF0C\u70B9\u51FB\u4E0A\u65B9\u300C\u65B0\u5EFA\u7B14\u8BB0\u300D\u5F00\u59CB"
      });
      return;
    }
    const layout = container.createDiv("arrava-rednotes-layout");
    const left = layout.createDiv("arrava-rednotes-editor");
    const right = layout.createDiv("arrava-rednotes-preview");
    this.renderImageCard(left);
    this.renderTextCard(left);
    this.renderSettingsCard(left);
    this.renderPeopleCard(left);
    this.renderPreviewPanel(right);
    this.updatePreviews();
  }
  renderTopbar(container) {
    const bar = container.createDiv("arrava-rednotes-topbar");
    const titleEl = bar.createDiv("arrava-rednotes-topbar-title");
    const ic = titleEl.createSpan();
    (0, import_obsidian8.setIcon)(ic, "notebook-pen");
    titleEl.createSpan({ text: "RedNotes \u5DE5\u4F5C\u53F0" });
    const makeBtn = (icon, label, primary = false) => {
      const btn = bar.createEl("button", {
        type: "button",
        cls: `arrava-tool-btn ${primary ? "is-primary" : ""}`
      });
      const icEl = btn.createSpan();
      (0, import_obsidian8.setIcon)(icEl, icon);
      btn.createSpan({ text: label });
      return btn;
    };
    const historyBtn = makeBtn("history", "\u5386\u53F2\u7B14\u8BB0");
    historyBtn.onclick = () => {
      this.showHistory = !this.showHistory;
      this.render();
    };
    const newBtn = makeBtn("plus", "\u65B0\u5EFA\u7B14\u8BB0", true);
    newBtn.onclick = () => this.createBlankNote();
    const spacer = bar.createDiv("arrava-rednotes-topbar-spacer");
    spacer.style.flex = "1";
    const draftBtn = makeBtn("save", "\u4FDD\u5B58\u8349\u7A3F");
    draftBtn.onclick = async () => {
      if (!this.current) return;
      this.current.draft = true;
      await this.persist(true);
      this.render();
    };
    const saveBtn = makeBtn("check", "\u4FDD\u5B58\u5230 rednotes.json", true);
    saveBtn.onclick = () => this.persist(true);
    const reloadBtn = makeBtn("refresh-cw", "\u91CD\u65B0\u52A0\u8F7D");
    reloadBtn.onclick = () => this.reloadFromDisk(true);
    const deleteNoteBtn = makeBtn("trash-2", "\u5220\u9664\u7B14\u8BB0");
    deleteNoteBtn.onclick = () => this.confirmDeleteCurrentNote();
    const backBtn = bar.createEl("button", { type: "button", cls: "arrava-tool-btn", text: "\u2190 Posts" });
    backBtn.onclick = () => this.plugin.activateHomeTab();
    this.saveStatusEl = bar.createSpan({
      cls: "arrava-planner-save-status",
      text: this.lastSavedAt ? `\u6700\u8FD1\u4FDD\u5B58\uFF1A${this.lastSavedAt.toLocaleTimeString("zh-CN", { hour12: false })}` : "\u5DF2\u8BFB\u53D6 JSON"
    });
  }
  renderHistory(container) {
    const panel = container.createDiv("arrava-rednotes-history");
    const head = panel.createDiv("arrava-rednotes-history-head");
    head.createSpan({ cls: "arrava-rednotes-card-title", text: `\u5386\u53F2\u7B14\u8BB0\uFF08${this.notes.length}\uFF09` });
    const newInlineBtn = head.createEl("button", { type: "button", cls: "arrava-tool-btn", text: "\uFF0B \u65B0\u5EFA\u7A7A\u767D\u7B14\u8BB0" });
    newInlineBtn.onclick = () => this.createBlankNote();
    const list = panel.createDiv("arrava-rednotes-history-list");
    if (this.notes.length === 0) {
      list.createDiv({ cls: "arrava-rednotes-empty", text: "\u6682\u65E0\u7B14\u8BB0" });
      return;
    }
    this.notes.forEach((note, index) => {
      const row = list.createEl("button", {
        type: "button",
        cls: `arrava-rednotes-history-item ${index === this.currentIndex ? "is-active" : ""}`
      });
      row.createSpan({ cls: "arrava-rednotes-history-title", text: note.title || "\uFF08\u672A\u547D\u540D\u7B14\u8BB0\uFF09" });
      row.createSpan({ cls: "arrava-rednotes-history-meta", text: `${note.date || ""}${note.category ? ` \xB7 ${note.category}` : ""}` });
      if (note.pinned) row.createSpan({ cls: "arrava-rednotes-history-badge", text: "\u7F6E\u9876" });
      if (note.draft) row.createSpan({ cls: "arrava-rednotes-history-badge is-draft", text: "\u8349\u7A3F" });
      row.onclick = () => {
        this.currentIndex = index;
        this.previewImgIndex = Math.min(
          Math.max(0, note.coverIndex ?? 0),
          Math.max(0, (note.images?.length || 1) - 1)
        );
        this.showHistory = false;
        this.render();
      };
    });
  }
  // ===================== 左栏：图片卡片 =====================
  renderImageCard(parent) {
    const note = this.current;
    const card = parent.createDiv("arrava-rednotes-card");
    const head = card.createDiv("arrava-rednotes-card-head");
    head.createSpan({ cls: "arrava-rednotes-card-title", text: "\u56FE\u7247" });
    this.imageCountEl = head.createSpan({
      cls: "arrava-rednotes-count",
      text: `${note.images.length}/${MAX_IMAGES}`
    });
    const clearBtn = head.createEl("button", { type: "button", cls: "arrava-rednotes-link-btn", text: "\u6E05\u7A7A" });
    clearBtn.onclick = () => {
      if (!note.images.length) return;
      const images = [...note.images];
      new RedNoteChoiceModal(this.app, {
        title: "\u6E05\u7A7A\u56FE\u7247",
        message: `\u786E\u5B9A\u79FB\u9664\u5168\u90E8 ${images.length} \u5F20\u56FE\u7247\u5F15\u7528\u5417\uFF1F\u662F\u5426\u540C\u65F6\u5220\u9664 public/images/rednotes/ \u4E2D\u5BF9\u5E94\u7684\u672C\u5730\u56FE\u7247\u6587\u4EF6\uFF1F`,
        choices: [
          { id: "cancel", label: "\u53D6\u6D88" },
          { id: "ref", label: "\u4EC5\u6E05\u7A7A\u5F15\u7528" },
          { id: "files", label: "\u6E05\u7A7A\u5F15\u7528\u5E76\u5220\u9664\u56FE\u7247\u6587\u4EF6", cls: "mod-warning" }
        ],
        onChoose: async (choice) => {
          if (choice === "cancel") return;
          note.images = [];
          note.coverIndex = 0;
          this.previewImgIndex = 0;
          this.refreshImages();
          this.scheduleSave();
          if (choice === "files") {
            for (const img of images) await this.deleteImageIfOrphan(img);
          }
        }
      }).open();
    };
    const grid = card.createDiv("arrava-rednotes-image-grid");
    this.imageGridEl = grid;
    const fileInput = card.createEl("input", {
      type: "file",
      attr: { accept: "image/*", multiple: "true" }
    });
    fileInput.style.display = "none";
    fileInput.onchange = async () => {
      const files = Array.from(fileInput.files || []);
      fileInput.value = "";
      await this.addImageFiles(files);
    };
    card.addEventListener("dragover", (e) => {
      if (Array.from(e.dataTransfer?.types || []).includes("Files")) {
        e.preventDefault();
        card.addClass("is-dragover");
      }
    });
    card.addEventListener("dragleave", () => card.removeClass("is-dragover"));
    card.addEventListener("drop", async (e) => {
      e.preventDefault();
      card.removeClass("is-dragover");
      const files = Array.from(e.dataTransfer?.files || []).filter(
        (f) => f.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|avif)$/i.test(f.name)
      );
      if (files.length > 0) await this.addImageFiles(files);
    });
    this.renderImageGrid(fileInput);
  }
  renderImageGrid(fileInput) {
    const note = this.current;
    if (!this.imageGridEl) return;
    const grid = this.imageGridEl;
    grid.empty();
    note.images.forEach((src, idx) => {
      const isCover = idx === (note.coverIndex ?? 0);
      const thumb = grid.createDiv({
        cls: `arrava-rednote-thumb ${isCover ? "is-cover" : ""}`
      });
      thumb.setAttribute("draggable", "true");
      thumb.createEl("img", { attr: { src: this.resolveImg(src), alt: `\u56FE\u7247 ${idx + 1}`, loading: "lazy" } });
      if (isCover) {
        thumb.createSpan({ cls: "arrava-rednote-cover-badge", text: "\u5C01\u9762" });
      }
      const setCover = thumb.createEl("button", {
        type: "button",
        cls: "arrava-rednote-thumb-cover-btn",
        text: "\u8BBE\u4E3A\u5C01\u9762",
        attr: { title: "\u8BBE\u4E3A\u5C01\u9762" }
      });
      setCover.onclick = (e) => {
        e.stopPropagation();
        note.coverIndex = idx;
        this.previewImgIndex = idx;
        this.refreshImages();
        this.scheduleSave();
      };
      const removeBtn = thumb.createEl("button", {
        type: "button",
        cls: "arrava-rednote-thumb-remove",
        text: "\xD7",
        attr: { title: "\u5220\u9664\u56FE\u7247", "aria-label": "\u5220\u9664\u56FE\u7247" }
      });
      removeBtn.onclick = (e) => {
        e.stopPropagation();
        this.openDeleteImagePrompt(src, () => {
          const coverImage = note.images[note.coverIndex ?? 0];
          const removeAt = note.images.indexOf(src);
          if (removeAt < 0) return;
          note.images.splice(removeAt, 1);
          if (note.images.length === 0) {
            note.coverIndex = 0;
          } else if (coverImage && note.images.includes(coverImage)) {
            note.coverIndex = note.images.indexOf(coverImage);
          } else {
            note.coverIndex = Math.min(note.coverIndex ?? 0, note.images.length - 1);
          }
          this.previewImgIndex = Math.min(this.previewImgIndex, Math.max(0, note.images.length - 1));
          this.refreshImages();
          this.scheduleSave();
        });
      };
      thumb.addEventListener("dragstart", (e) => {
        this.dragImageIndex = idx;
        e.dataTransfer?.setData("text/plain", String(idx));
        if (e.dataTransfer) e.dataTransfer.effectAllowed = "move";
        thumb.addClass("is-dragging");
      });
      thumb.addEventListener("dragend", () => {
        thumb.removeClass("is-dragging");
        this.dragImageIndex = null;
      });
      thumb.addEventListener("dragover", (e) => {
        if (this.dragImageIndex === null) return;
        e.preventDefault();
        e.stopPropagation();
        thumb.addClass("is-dragover");
      });
      thumb.addEventListener("dragleave", () => thumb.removeClass("is-dragover"));
      thumb.addEventListener("drop", (e) => {
        e.preventDefault();
        e.stopPropagation();
        thumb.removeClass("is-dragover");
        const from = this.dragImageIndex;
        this.dragImageIndex = null;
        if (from === null || from === idx) return;
        const coverImage = note.images[note.coverIndex ?? 0];
        const [moved] = note.images.splice(from, 1);
        note.images.splice(idx, 0, moved);
        if (coverImage && note.images.includes(coverImage)) {
          note.coverIndex = note.images.indexOf(coverImage);
        }
        this.refreshImages();
        this.scheduleSave();
      });
    });
    const addBtn = grid.createEl("button", {
      type: "button",
      cls: "arrava-rednote-add-image",
      attr: { title: "\u6DFB\u52A0\u56FE\u7247" }
    });
    const plusIcon = addBtn.createSpan();
    (0, import_obsidian8.setIcon)(plusIcon, "plus");
    addBtn.createSpan({ text: "\u6DFB\u52A0\u56FE\u7247" });
    addBtn.onclick = () => {
      if (note.images.length >= MAX_IMAGES) {
        new import_obsidian8.Notice(`\u6700\u591A\u53EA\u80FD\u6DFB\u52A0 ${MAX_IMAGES} \u5F20\u56FE\u7247`);
        return;
      }
      fileInput.click();
    };
  }
  openDeleteImagePrompt(webPath, onRemoveRef) {
    const vaultPath = rednoteWebPathToVault(webPath) || webPath;
    new RedNoteChoiceModal(this.app, {
      title: "\u5220\u9664\u56FE\u7247",
      message: `\u662F\u5426\u540C\u65F6\u5220\u9664\u672C\u5730\u6587\u4EF6 ${vaultPath}\uFF1F\uFF08\u82E5\u5176\u4ED6\u7B14\u8BB0\u4ECD\u5F15\u7528\u540C\u4E00\u5F20\u56FE\u7247\uFF0C\u672C\u5730\u6587\u4EF6\u4F1A\u4FDD\u7559\uFF09`,
      choices: [
        { id: "cancel", label: "\u53D6\u6D88" },
        { id: "ref", label: "\u4EC5\u79FB\u9664\u5F15\u7528" },
        { id: "file", label: "\u79FB\u9664\u5F15\u7528\u5E76\u5220\u9664\u56FE\u7247\u6587\u4EF6", cls: "mod-warning" }
      ],
      onChoose: async (choice) => {
        if (choice === "cancel") return;
        onRemoveRef();
        if (choice === "file") await this.deleteImageIfOrphan(webPath);
      }
    }).open();
  }
  async deleteImageIfOrphan(webPath) {
    try {
      const stillUsed = this.notes.some((note) => (note.images || []).includes(webPath));
      if (stillUsed) {
        new import_obsidian8.Notice("\u8BE5\u56FE\u7247\u4ECD\u88AB\u5176\u4ED6\u7B14\u8BB0\u5F15\u7528\uFF0C\u5DF2\u4FDD\u7559\u672C\u5730\u6587\u4EF6");
        return;
      }
      const vaultPath = rednoteWebPathToVault(webPath);
      if (!vaultPath) return;
      const file = this.app.vault.getAbstractFileByPath(vaultPath);
      if (!file) return;
      if (this.app.fileManager?.trashFile) await this.app.fileManager.trashFile(file);
      else await this.app.vault.delete(file, true);
      new import_obsidian8.Notice(`\u5DF2\u5220\u9664\u672C\u5730\u56FE\u7247\uFF1A${vaultPath}`);
    } catch (err) {
      new import_obsidian8.Notice(`\u5220\u9664\u56FE\u7247\u6587\u4EF6\u5931\u8D25\uFF1A${err?.message || err}`);
    }
  }
  confirmDeleteCurrentNote() {
    const note = this.current;
    if (!note) return;
    const images = [...note.images || []];
    new RedNoteChoiceModal(this.app, {
      title: "\u5220\u9664\u7B14\u8BB0",
      message: `\u786E\u5B9A\u5220\u9664\u7B14\u8BB0\u300C${note.title || "\u672A\u547D\u540D\u7B14\u8BB0"}\u300D\u5417\uFF1F\u662F\u5426\u540C\u65F6\u5220\u9664\u5B83\u5F15\u7528\u7684\u672C\u5730\u56FE\u7247\u6587\u4EF6\uFF1F`,
      choices: [
        { id: "cancel", label: "\u53D6\u6D88" },
        { id: "ref", label: "\u4EC5\u5220\u9664\u7B14\u8BB0\uFF08\u4FDD\u7559\u56FE\u7247\uFF09" },
        { id: "files", label: "\u5220\u9664\u7B14\u8BB0\u5E76\u5220\u9664\u56FE\u7247\u6587\u4EF6", cls: "mod-warning" }
      ],
      onChoose: async (choice) => {
        if (choice === "cancel") return;
        const removeIndex = this.notes.findIndex((n) => n.id === note.id);
        if (removeIndex < 0) return;
        this.notes.splice(removeIndex, 1);
        this.currentIndex = this.notes.length === 0 ? -1 : Math.min(removeIndex, this.notes.length - 1);
        this.previewImgIndex = Math.min(
          Math.max(0, this.current?.coverIndex ?? 0),
          Math.max(0, (this.current?.images?.length || 1) - 1)
        );
        this.render();
        await this.persist(false);
        if (choice === "files") {
          for (const img of images) await this.deleteImageIfOrphan(img);
        }
        new import_obsidian8.Notice("\u5DF2\u5220\u9664\u7B14\u8BB0");
      }
    }).open();
  }
  refreshImages() {
    const note = this.current;
    if (!note) return;
    this.previewImgIndex = Math.min(
      Math.max(0, this.previewImgIndex),
      Math.max(0, note.images.length - 1)
    );
    if (this.imageCountEl) this.imageCountEl.setText(`${note.images.length}/${MAX_IMAGES}`);
    const fileInput = this.contentEl.querySelector('input[type="file"]');
    this.renderImageGrid(fileInput);
    this.updatePreviews();
    this.updateWordCount();
  }
  async addImageFiles(files) {
    const note = this.current;
    if (!note) return;
    const images = files.filter(
      (f) => f.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|avif)$/i.test(f.name)
    );
    if (images.length === 0) return;
    const remaining = MAX_IMAGES - note.images.length;
    if (remaining <= 0) {
      new import_obsidian8.Notice(`\u6700\u591A\u53EA\u80FD\u6DFB\u52A0 ${MAX_IMAGES} \u5F20\u56FE\u7247`);
      return;
    }
    const accepted = images.slice(0, remaining);
    if (accepted.length < images.length) {
      new import_obsidian8.Notice(`\u5DF2\u6DFB\u52A0\u524D ${accepted.length} \u5F20\uFF0C\u6700\u591A ${MAX_IMAGES} \u5F20\u56FE\u7247`);
    }
    try {
      if (!this.app.vault.getAbstractFileByPath(REDNOTES_IMAGES_DIR)) {
        await this.app.vault.createFolder(REDNOTES_IMAGES_DIR);
      }
      let added = 0;
      for (const file of accepted) {
        const buf = await file.arrayBuffer();
        const extMatch = String(file.name || "").match(/\.([a-zA-Z0-9]+)$/);
        const ext = (extMatch ? extMatch[1] : "png").toLowerCase();
        let filename = `${note.id}-${Date.now()}-${added}.${ext}`;
        let suffix = 0;
        while (this.app.vault.getAbstractFileByPath(`${REDNOTES_IMAGES_DIR}/${filename}`)) {
          suffix++;
          filename = `${note.id}-${Date.now()}-${added}-${suffix}.${ext}`;
        }
        await this.app.vault.createBinary(`${REDNOTES_IMAGES_DIR}/${filename}`, buf);
        note.images.push(`${REDNOTES_IMAGE_PREFIX}${filename}`);
        if (note.images.length === 1) note.coverIndex = 0;
        added++;
      }
      this.refreshImages();
      this.scheduleSave();
      new import_obsidian8.Notice(`\u5DF2\u6DFB\u52A0 ${added} \u5F20\u56FE\u7247`);
    } catch (err) {
      new import_obsidian8.Notice(`\u56FE\u7247\u4FDD\u5B58\u5931\u8D25\uFF1A${err?.message || err}`);
    }
  }
  // ===================== 左栏：标题与正文卡片 =====================
  renderTextCard(parent) {
    const note = this.current;
    const card = parent.createDiv("arrava-rednotes-card arrava-rednotes-text-card");
    const titleInput = card.createEl("input", {
      type: "text",
      cls: "arrava-rednotes-title-input",
      attr: { placeholder: "\u7B14\u8BB0\u6807\u9898\u2026" }
    });
    titleInput.value = note.title || "";
    titleInput.oninput = () => {
      note.title = titleInput.value;
      this.updatePreviews();
      this.scheduleSave();
    };
    const bodyWrap = card.createDiv("arrava-rednotes-body-wrap");
    const bodyInput = bodyWrap.createEl("textarea", {
      cls: "arrava-rednotes-body-input",
      attr: { rows: "8", placeholder: "\u5199\u70B9\u4EC0\u4E48\u2026\uFF08\u652F\u6301\u6362\u884C\u4E0E #\u8BDD\u9898\uFF09", maxlength: "1000" }
    });
    bodyInput.value = note.content || "";
    this.bodyInputEl = bodyInput;
    const countEl = bodyWrap.createDiv({ cls: "arrava-rednotes-wordcount" });
    this.wordCountEl = countEl;
    const updateCount = () => {
      const len = (note.content || "").length;
      countEl.setText(`${len}/${MAX_CONTENT}`);
      countEl.toggleClass("is-over", len > MAX_CONTENT);
    };
    bodyInput.oninput = () => {
      note.content = bodyInput.value;
      updateCount();
      this.updatePreviews();
      this.scheduleSave();
    };
    this.updateWordCount = updateCount;
    updateCount();
    const topicsLabel = card.createDiv({ cls: "arrava-rednotes-field-label", text: "\u5FEB\u6377\u8BDD\u9898" });
    const quickWrap = card.createDiv("arrava-rednotes-quick-tags");
    this.quickTagsEl = quickWrap;
    const tagList = card.createDiv("arrava-rednotes-tags-list");
    this.tagsListEl = tagList;
    const tagInput = card.createEl("input", {
      type: "text",
      cls: "arrava-rednotes-tag-input",
      attr: { placeholder: "\u8F93\u5165\u6807\u7B7E\u540E\u6309\u56DE\u8F66\u6216\u9017\u53F7\u6DFB\u52A0" }
    });
    const addTag = (raw) => {
      const tag = String(raw || "").trim().replace(/^#/, "");
      if (!tag) return;
      if (!note.tags.includes(tag)) {
        note.tags.push(tag);
        this.renderTags();
        this.updatePreviews();
        this.scheduleSave();
      }
    };
    tagInput.addEventListener("keydown", (e) => {
      if (e.isComposing) return;
      if (e.key === "Enter" || e.key === "," || e.key === "\uFF0C") {
        e.preventDefault();
        addTag(tagInput.value);
        tagInput.value = "";
      } else if (e.key === "Backspace" && !tagInput.value && note.tags.length > 0) {
        note.tags.pop();
        this.renderTags();
        this.updatePreviews();
        this.scheduleSave();
      }
    });
    tagInput.addEventListener("input", () => {
      if (/[,，]$/.test(tagInput.value)) {
        addTag(tagInput.value.replace(/[,，]+$/, ""));
        tagInput.value = "";
      }
    });
    tagInput.addEventListener("blur", () => {
      if (tagInput.value.trim()) {
        addTag(tagInput.value);
        tagInput.value = "";
      }
    });
    const emojiRow = card.createDiv("arrava-rednotes-emoji-row");
    const emojiToggle = emojiRow.createEl("button", {
      type: "button",
      cls: "arrava-rednotes-link-btn",
      text: "\u{1F60A} \u63D2\u5165\u8868\u60C5"
    });
    const emojiPalette = emojiRow.createDiv("arrava-rednotes-emoji-palette hidden");
    const insertEmoji = (emoji) => {
      const el = this.bodyInputEl;
      if (!el) return;
      const start = el.selectionStart ?? el.value.length;
      const end = el.selectionEnd ?? start;
      const next = el.value.slice(0, start) + emoji + el.value.slice(end);
      el.value = next;
      note.content = next;
      const pos = start + emoji.length;
      el.focus();
      el.setSelectionRange(pos, pos);
      updateCount();
      this.updatePreviews();
      this.scheduleSave();
    };
    REDNOTE_EMOJIS.forEach((emoji) => {
      const btn = emojiPalette.createEl("button", { type: "button", cls: "arrava-rednote-emoji-btn", text: emoji });
      btn.onclick = () => insertEmoji(emoji);
    });
    emojiToggle.onclick = () => emojiPalette.toggleClass("hidden", !emojiPalette.hasClass("hidden"));
    this.renderTags();
    void topicsLabel;
    this.tagInputEl = tagInput;
  }
  updateWordCountSafe() {
    if (this.updateWordCount) this.updateWordCount();
  }
  renderTags() {
    const note = this.current;
    if (!note) return;
    const allTags = this.getAllTags();
    if (this.quickTagsEl) {
      this.quickTagsEl.empty();
      if (allTags.length === 0) {
        this.quickTagsEl.createSpan({ cls: "arrava-rednotes-muted", text: "\u6682\u65E0\u5E38\u7528\u8BDD\u9898\uFF0C\u53EF\u5728\u4E0B\u65B9\u624B\u52A8\u6DFB\u52A0" });
      }
      allTags.slice(0, 16).forEach((tag) => {
        const active = note.tags.includes(tag);
        const btn = this.quickTagsEl.createEl("button", {
          type: "button",
          cls: `arrava-rednotes-topic ${active ? "is-active" : ""}`,
          text: `#${tag}`
        });
        btn.onclick = () => {
          if (note.tags.includes(tag)) {
            note.tags = note.tags.filter((t) => t !== tag);
          } else {
            note.tags.push(tag);
          }
          this.renderTags();
          this.updatePreviews();
          this.scheduleSave();
        };
      });
    }
    if (this.tagsListEl) {
      this.tagsListEl.empty();
      note.tags.forEach((tag) => {
        const chip = this.tagsListEl.createSpan({ cls: "arrava-rednote-tag-chip" });
        chip.createSpan({ text: `#${tag}` });
        const remove = chip.createEl("button", {
          type: "button",
          cls: "arrava-tag-remove",
          text: "\xD7",
          attr: { "aria-label": `\u79FB\u9664\u6807\u7B7E ${tag}` }
        });
        remove.onclick = () => {
          note.tags = note.tags.filter((t) => t !== tag);
          this.renderTags();
          this.updatePreviews();
          this.scheduleSave();
        };
      });
    }
    if (this.tagInputEl) this.tagInputEl.classList.toggle("hidden", false);
  }
  // ===================== 左栏：内容设置卡片 =====================
  renderSettingsCard(parent) {
    const note = this.current;
    const details = parent.createEl("details", {
      cls: "arrava-rednotes-card arrava-rednotes-settings",
      attr: { open: "" }
    });
    details.createEl("summary", { cls: "arrava-rednotes-settings-summary", text: "\u5185\u5BB9\u8BBE\u7F6E" });
    const body = details.createDiv("arrava-rednotes-settings-body");
    const row = (labelText, control) => {
      const field = body.createDiv("arrava-rednotes-setting");
      field.createEl("label", { cls: "arrava-rednotes-field-label", text: labelText });
      field.appendChild(control);
      return field;
    };
    const catSel = body.createEl("select", { cls: "dropdown" });
    const cats = [...REDNOTE_CATEGORIES];
    if (note.category && !cats.includes(note.category)) cats.push(note.category);
    cats.forEach((c) => catSel.createEl("option", { value: c, text: c }));
    catSel.value = note.category || "\u968F\u60F3";
    catSel.onchange = () => {
      note.category = catSel.value;
      this.updatePreviews();
      this.scheduleSave();
    };
    row("\u5206\u7C7B / \u5408\u96C6", catSel);
    const dateInput = body.createEl("input", { type: "date", cls: "arrava-input" });
    dateInput.value = note.date || toDateInputString(/* @__PURE__ */ new Date());
    dateInput.onchange = () => {
      note.date = dateInput.value;
      this.updatePreviews();
      this.scheduleSave();
    };
    row("\u53D1\u5E03\u65E5\u671F", dateInput);
    const locInput = body.createEl("input", {
      type: "text",
      cls: "arrava-input",
      attr: { placeholder: "\u5730\u70B9\uFF08\u53EF\u9009\uFF09" }
    });
    locInput.value = note.location || "";
    locInput.oninput = () => {
      note.location = locInput.value;
      this.updatePreviews();
      this.scheduleSave();
    };
    row("\u5730\u70B9", locInput);
    const switchRow = (labelText, checked, onChange) => {
      const field = body.createDiv("arrava-rednotes-setting arrava-rednotes-switch-setting");
      const label = field.createEl("label", { cls: "arrava-switch" });
      const cb = label.createEl("input", { type: "checkbox" });
      cb.checked = checked;
      label.createEl("span", { cls: "arrava-switch-slider" });
      field.createSpan({ cls: "arrava-rednotes-field-label", text: labelText });
      cb.onchange = () => onChange(cb.checked);
      return cb;
    };
    const pinCb = switchRow("\u7F6E\u9876\uFF08pinned\uFF09", Boolean(note.pinned), (checked) => {
      note.pinned = checked;
      this.scheduleSave();
    });
    const draftCb = switchRow("\u8349\u7A3F\uFF08draft\uFF09", Boolean(note.draft), (checked) => {
      note.draft = checked;
      this.scheduleSave();
    });
    this.draftCb = draftCb;
    void pinCb;
  }
  // ===================== 左栏：发布人与评论卡片 =====================
  renderPeopleCard(parent) {
    const note = this.current;
    const card = parent.createDiv("arrava-rednotes-card");
    const head = card.createDiv("arrava-rednotes-card-head");
    head.createSpan({ cls: "arrava-rednotes-card-title", text: "\u53D1\u5E03\u4EBA\u4E0E\u8BC4\u8BBA" });
    const nameField = card.createDiv("arrava-rednotes-field");
    nameField.createEl("label", { cls: "arrava-rednotes-field-label", text: "\u53D1\u5E03\u4EBA\u6635\u79F0" });
    const nameInput = nameField.createEl("input", {
      type: "text",
      cls: "arrava-input",
      attr: { placeholder: "\u53D1\u5E03\u4EBA\u6635\u79F0" }
    });
    nameInput.value = note.authorName || "";
    nameInput.oninput = () => {
      note.authorName = nameInput.value;
      this.updateAuthorAvatarPreview();
      this.updatePreviews();
      this.scheduleSave();
    };
    const avatarField = card.createDiv("arrava-rednotes-field");
    avatarField.createEl("label", { cls: "arrava-rednotes-field-label", text: "\u53D1\u5E03\u4EBA\u5934\u50CF" });
    const avatarRow = avatarField.createDiv("arrava-rednotes-avatar-row");
    this.avatarPreviewEl = avatarRow.createSpan({ cls: "arrava-rednote-avatar-preview" });
    const avatarInput = avatarRow.createEl("input", {
      type: "text",
      cls: "arrava-input arrava-rednotes-avatar-input",
      attr: { placeholder: "\u56FE\u7247\u8DEF\u5F84\uFF0C\u5982 /images/rednotes/avatar.png" }
    });
    avatarInput.value = note.authorAvatar || "";
    avatarInput.oninput = () => {
      note.authorAvatar = avatarInput.value.trim();
      this.updateAuthorAvatarPreview();
      this.updatePreviews();
      this.scheduleSave();
    };
    const avatarBtn = avatarRow.createEl("button", {
      type: "button",
      cls: "arrava-tool-btn",
      text: "\u9009\u62E9\u56FE\u7247"
    });
    const avatarFile = avatarRow.createEl("input", {
      type: "file",
      attr: { accept: "image/*" }
    });
    avatarFile.style.display = "none";
    avatarBtn.onclick = () => avatarFile.click();
    avatarFile.onchange = async () => {
      const file = avatarFile.files?.[0];
      avatarFile.value = "";
      if (!file) return;
      await this.addAvatarFile(file, avatarInput);
    };
    const commentHead = card.createDiv("arrava-rednotes-comments-head");
    commentHead.createSpan({ cls: "arrava-rednotes-field-label", text: "\u9884\u7F6E\u8BC4\u8BBA" });
    const addCommentBtn = commentHead.createEl("button", {
      type: "button",
      cls: "arrava-rednotes-link-btn",
      text: "\uFF0B \u6DFB\u52A0\u8BC4\u8BBA"
    });
    addCommentBtn.onclick = () => {
      if (!Array.isArray(note.comments)) note.comments = [];
      note.comments.push({ id: `c-${Date.now()}`, identity: "author", content: "" });
      this.renderCommentsEditor();
      this.updatePreviews();
      this.scheduleSave();
    };
    this.commentsEl = card.createDiv("arrava-rednotes-comments-editor");
    this.renderCommentsEditor();
    this.updateAuthorAvatarPreview();
  }
  renderCommentsEditor() {
    const note = this.current;
    const host = this.commentsEl;
    if (!host || !note) return;
    host.empty();
    if (!note.comments || note.comments.length === 0) {
      host.createDiv({
        cls: "arrava-rednotes-muted",
        text: "\u8FD8\u6CA1\u6709\u8BC4\u8BBA\uFF0C\u70B9\u51FB\u300C\uFF0B \u6DFB\u52A0\u8BC4\u8BBA\u300D\u9884\u7F6E\u4E00\u6761"
      });
      return;
    }
    note.comments.forEach((comment) => {
      const rowEl = host.createDiv("arrava-rednotes-comment-row");
      const sel = rowEl.createEl("select", { cls: "dropdown" });
      REDNOTE_COMMENT_IDENTITIES.forEach(
        (item) => sel.createEl("option", { value: item.key, text: item.label })
      );
      sel.value = comment.identity || "author";
      sel.onchange = () => {
        comment.identity = sel.value;
        this.updatePreviews();
        this.scheduleSave();
      };
      const contentInput = rowEl.createEl("textarea", {
        cls: "arrava-rednotes-comment-input",
        attr: { rows: "2", placeholder: "\u8F93\u5165\u8BC4\u8BBA\u5185\u5BB9\u2026" }
      });
      contentInput.value = comment.content || "";
      contentInput.oninput = () => {
        comment.content = contentInput.value;
        this.updatePreviews();
        this.scheduleSave();
      };
      const removeBtn = rowEl.createEl("button", {
        type: "button",
        cls: "arrava-planner-icon-btn",
        attr: { title: "\u5220\u9664\u8BC4\u8BBA" }
      });
      (0, import_obsidian8.setIcon)(removeBtn, "trash-2");
      removeBtn.onclick = () => {
        note.comments = note.comments.filter((c) => c.id !== comment.id);
        this.renderCommentsEditor();
        this.updatePreviews();
        this.scheduleSave();
      };
    });
  }
  updateAuthorAvatarPreview() {
    const host = this.avatarPreviewEl;
    const note = this.current;
    if (!host || !note) return;
    host.empty();
    const name = note.authorName || REDNOTE_DEFAULT_AUTHOR_NAME || "Arrava";
    const avatar = note.authorAvatar || "";
    const showInitial = () => {
      host.empty();
      host.setText(name.slice(0, 1) || "A");
    };
    if (avatar) {
      const img = host.createEl("img", { attr: { src: this.resolveImg(avatar), alt: name } });
      img.onerror = showInitial;
    } else {
      showInitial();
    }
  }
  async addAvatarFile(file, input) {
    const note = this.current;
    if (!note || !file) return;
    try {
      if (!this.app.vault.getAbstractFileByPath(REDNOTES_IMAGES_DIR)) {
        await this.app.vault.createFolder(REDNOTES_IMAGES_DIR);
      }
      const extMatch = String(file.name || "").match(/\.([a-zA-Z0-9]+)$/);
      const ext = (extMatch ? extMatch[1] : "png").toLowerCase();
      let filename = `avatar-${Date.now()}.${ext}`;
      let suffix = 0;
      while (this.app.vault.getAbstractFileByPath(`${REDNOTES_IMAGES_DIR}/${filename}`)) {
        suffix++;
        filename = `avatar-${Date.now()}-${suffix}.${ext}`;
      }
      await this.app.vault.createBinary(
        `${REDNOTES_IMAGES_DIR}/${filename}`,
        await file.arrayBuffer()
      );
      note.authorAvatar = `${REDNOTES_IMAGE_PREFIX}${filename}`;
      if (input) input.value = note.authorAvatar;
      this.updateAuthorAvatarPreview();
      this.updatePreviews();
      this.scheduleSave();
      new import_obsidian8.Notice(`\u5934\u50CF\u5DF2\u4FDD\u5B58\uFF1A${REDNOTES_IMAGE_PREFIX}${filename}`);
    } catch (err) {
      new import_obsidian8.Notice(`\u5934\u50CF\u4FDD\u5B58\u5931\u8D25\uFF1A${err?.message || err}`);
    }
  }
  createAvatarEl(parent, note, cls = "arrava-rednote-avatar") {
    const span = parent.createSpan({ cls });
    const name = note.authorName || REDNOTE_DEFAULT_AUTHOR_NAME || "Arrava";
    const avatar = note.authorAvatar || "";
    if (avatar) {
      const img = span.createEl("img", { attr: { src: this.resolveImg(avatar), alt: name } });
      img.onerror = () => {
        img.remove();
        span.setText(name.slice(0, 1) || "A");
      };
    } else {
      span.setText(name.slice(0, 1) || "A");
    }
    return span;
  }
  // ===================== 右栏：预览面板 =====================
  renderPreviewPanel(parent) {
    const tabs = parent.createDiv("arrava-rednotes-preview-tabs");
    this.tabButtons = [];
    [
      ["note", "\u7B14\u8BB0\u9884\u89C8"],
      ["cover", "\u5C01\u9762\u9884\u89C8"]
    ].forEach(([mode, label]) => {
      const btn = tabs.createEl("button", {
        type: "button",
        cls: `arrava-rednotes-preview-tab ${this.previewMode === mode ? "is-active" : ""}`,
        text: label
      });
      btn.onclick = () => {
        this.previewMode = mode;
        this.tabButtons.forEach((b) => b.el.classList.toggle("is-active", b.mode === mode));
        this.updatePreviews();
      };
      this.tabButtons.push({ mode, el: btn });
    });
    const hint = parent.createDiv({
      cls: "arrava-rednotes-preview-hint",
      text: "\u5DE6\u4FA7\u4FEE\u6539\u4F1A\u5B9E\u65F6\u540C\u6B65\u5230\u53F3\u4FA7\u9884\u89C8"
    });
    void hint;
    this.previewBodyEl = parent.createDiv("arrava-rednotes-preview-body");
  }
  updatePreviews() {
    const note = this.current;
    const body = this.previewBodyEl;
    if (!body || !note) return;
    this.updateAuthorAvatarPreview();
    body.empty();
    if (this.draftCb) this.draftCb.checked = Boolean(note.draft);
    if (this.previewMode === "cover") this.renderCoverPreview(body, note);
    else this.renderNotePreview(body, note);
  }
  getPreviewImage(note) {
    const imgs = note.images || [];
    if (imgs.length === 0) return { src: "", index: 0, total: 0 };
    const index = Math.min(Math.max(0, this.previewImgIndex), imgs.length - 1);
    this.previewImgIndex = index;
    return { src: imgs[index], index, total: imgs.length };
  }
  renderTextCoverPlaceholder(parent, note) {
    const tc = note.textCover || {};
    const el = parent.createDiv("arrava-rednote-textcover");
    el.style.background = tc.bg || "linear-gradient(145deg, #e0f2fe 0%, #bae6fd 100%)";
    el.style.color = tc.color || "#0c4a6e";
    el.createSpan({ cls: "arrava-rednote-textcover-quote", text: "\u201C" });
    el.createDiv({
      cls: "arrava-rednote-textcover-text",
      text: tc.text || note.title || "\u8FD8\u6CA1\u6709\u5C01\u9762\u56FE"
    });
    el.createSpan({ cls: "arrava-rednote-textcover-accent" });
  }
  renderNotePreview(body, note) {
    const phone = body.createDiv("arrava-rednote-phone");
    const status = phone.createDiv("arrava-rednote-phone-status");
    status.createSpan({ text: "9:41" });
    status.createSpan({ text: "\u25CF \u25CF \u25CF  \u25AE" });
    const nav = phone.createDiv("arrava-rednote-phone-nav");
    nav.createSpan({ cls: "arrava-rednote-nav-back", text: "\u2039" });
    const user = nav.createDiv("arrava-rednote-nav-user");
    this.createAvatarEl(user, note);
    user.createSpan({ text: note.authorName || REDNOTE_DEFAULT_AUTHOR_NAME || "Arrava" });
    nav.createSpan({ cls: "arrava-rednote-follow-btn", text: "\u5173\u6CE8" });
    const media = phone.createDiv("arrava-rednote-phone-media");
    const { src, index, total } = this.getPreviewImage(note);
    if (src) {
      media.createEl("img", { attr: { src: this.resolveImg(src), alt: note.title || "note image" } });
      if (total > 1) {
        const prev = media.createEl("button", { type: "button", cls: "arrava-rednote-phone-arrow is-left", text: "\u2039" });
        const next = media.createEl("button", { type: "button", cls: "arrava-rednote-phone-arrow is-right", text: "\u203A" });
        const move = (delta) => {
          this.previewImgIndex = (this.previewImgIndex + delta + total) % total;
          this.updatePreviews();
        };
        prev.onclick = () => move(-1);
        next.onclick = () => move(1);
        media.createSpan({ cls: "arrava-rednote-phone-pager", text: `${index + 1}/${total}` });
      }
    } else {
      this.renderTextCoverPlaceholder(media, note);
    }
    const info = phone.createDiv("arrava-rednote-phone-info");
    info.createDiv({ cls: "arrava-rednote-phone-title", text: note.title || "\u672A\u547D\u540D\u7B14\u8BB0" });
    info.createDiv({ cls: "arrava-rednote-phone-content", text: note.content || "\u6B63\u6587\u5185\u5BB9\u4F1A\u663E\u793A\u5728\u8FD9\u91CC\u2026" });
    const tagsRow = info.createDiv("arrava-rednote-phone-tags");
    (note.tags || []).forEach((tag) => {
      tagsRow.createSpan({ cls: "arrava-rednote-phone-tag", text: `#${tag}` });
    });
    const meta = info.createDiv("arrava-rednote-phone-meta");
    if (note.date) meta.createSpan({ text: note.date });
    if (note.location) meta.createSpan({ text: note.location });
    if (note.category) meta.createSpan({ text: note.category });
    const comments = (Array.isArray(note.comments) ? note.comments : []).filter(
      (c) => c && String(c.content || "").trim()
    );
    if (comments.length > 0) {
      const commentsEl = info.createDiv("arrava-rednote-phone-comments");
      commentsEl.createDiv({
        cls: "arrava-rednote-phone-comments-title",
        text: `\u8BC4\u8BBA\uFF08${comments.length}\uFF09`
      });
      comments.forEach((comment) => {
        const row = commentsEl.createDiv("arrava-rednote-phone-comment");
        const identity = REDNOTE_COMMENT_IDENTITIES.find((i) => i.key === comment.identity)?.label || comment.identity || "\u8BFB\u8005";
        row.createSpan({ cls: "arrava-rednote-phone-comment-badge", text: identity });
        row.createDiv({
          cls: "arrava-rednote-phone-comment-text",
          text: comment.content
        });
      });
    }
    const bar = phone.createDiv("arrava-rednote-phone-actions");
    bar.createSpan({ text: `\u2661 ${note.likes ?? 0}` });
    bar.createSpan({ text: "\u2606 \u6536\u85CF" });
    bar.createSpan({ text: "\u{1F4AC} \u8BC4\u8BBA" });
  }
  renderCoverPreview(body, note) {
    const wrap = body.createDiv("arrava-rednote-cover-preview");
    const card = wrap.createDiv("arrava-rednote-cover-card");
    const media = card.createDiv("arrava-rednote-cover-media");
    const imgs = note.images || [];
    if (imgs.length > 0) {
      const idx = Math.min(Math.max(0, note.coverIndex ?? 0), imgs.length - 1);
      media.createEl("img", { attr: { src: this.resolveImg(imgs[idx]), alt: note.title || "cover" } });
      if (imgs.length > 1) {
        media.createSpan({
          cls: "arrava-rednote-cover-count",
          text: `${idx + 1}/${imgs.length}`
        });
      }
    } else {
      this.renderTextCoverPlaceholder(media, note);
    }
    const info = card.createDiv("arrava-rednote-cover-info");
    info.createDiv({ cls: "arrava-rednote-cover-title", text: note.title || "\u7B14\u8BB0\u6807\u9898\u9884\u89C8" });
    const footer = info.createDiv("arrava-rednote-cover-footer");
    this.createAvatarEl(footer, note);
    footer.createSpan({
      cls: "arrava-rednote-cover-author",
      text: note.authorName || REDNOTE_DEFAULT_AUTHOR_NAME || "Arrava"
    });
    footer.createSpan({ cls: "arrava-rednote-cover-cat", text: note.category || "\u968F\u60F3" });
    wrap.createDiv({
      cls: "arrava-rednotes-muted arrava-rednote-cover-hint",
      text: "\u5355\u5F20\u7011\u5E03\u6D41\u5361\u7247\u6BD4\u4F8B\u9884\u89C8\uFF08\u4E0E notes.astro \u5C01\u9762\u5361\u7247\u4E00\u81F4\uFF09"
    });
  }
};

// src/views/ledger-view.js
var import_obsidian9 = require("obsidian");
var roundMoney = (value) => Math.round(Number(value || 0) * 100) / 100;
var ENTRY_TYPES = ["expense", "income", "subscription"];
var TYPE_LABELS = { expense: "\u652F\u51FA", income: "\u6536\u5165", subscription: "\u8BA2\u9605" };
var CATEGORY_EMOJIS = {
  \u9910\u996E: "\u{1F35C}",
  \u5B66\u4E60: "\u{1F4DA}",
  \u4EA4\u901A: "\u{1F687}",
  \u8BA2\u9605: "\u{1F501}",
  \u6536\u5165: "\u{1F4B0}",
  \u8D2D\u7269: "\u{1F6CD}\uFE0F",
  \u5A31\u4E50: "\u{1F3AE}",
  \u5C45\u4F4F: "\u{1F3E0}",
  \u533B\u7597: "\u{1F48A}"
};
var CSV_HEADERS = ["id", "type", "title", "amount", "currency", "category", "account", "date", "cycle", "status", "note"];
var LedgerCategoryModal = class extends import_obsidian9.Modal {
  constructor(app, opts) {
    super(app);
    this.opts = opts;
    this.items = (opts.categories || []).map((name) => ({ original: name, name }));
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.createEl("h3", { text: "\u7BA1\u7406\u5206\u7C7B" });
    contentEl.createEl("p", {
      text: "\u53EF\u4FEE\u6539\u5DF2\u6709\u5206\u7C7B\u540D\u79F0\uFF08\u4F1A\u540C\u6B65\u66F4\u65B0\u6240\u6709\u5F15\u7528\u8BE5\u5206\u7C7B\u7684\u6D41\u6C34\uFF09\u3001\u5220\u9664\u6216\u65B0\u589E\u5206\u7C7B\u3002"
    });
    const list = contentEl.createDiv("arrava-ledger-cat-manager-list");
    const renderRows = () => {
      list.empty();
      this.items.forEach((item, idx) => {
        const row = list.createDiv("arrava-ledger-cat-manager-row");
        const input = row.createEl("input", { type: "text", cls: "arrava-input" });
        input.value = item.name;
        input.oninput = () => {
          item.name = input.value;
        };
        const del = row.createEl("button", {
          type: "button",
          cls: "arrava-planner-icon-btn",
          attr: { title: "\u5220\u9664\u5206\u7C7B" }
        });
        (0, import_obsidian9.setIcon)(del, "trash-2");
        del.onclick = () => {
          this.items.splice(idx, 1);
          renderRows();
        };
      });
    };
    renderRows();
    const addBtn = contentEl.createEl("button", {
      type: "button",
      cls: "arrava-tool-btn",
      text: "\uFF0B \u6DFB\u52A0\u5206\u7C7B"
    });
    addBtn.onclick = () => {
      this.items.push({ original: null, name: "" });
      renderRows();
      const inputs = list.querySelectorAll("input");
      inputs[inputs.length - 1]?.focus();
    };
    const actions = contentEl.createDiv("arrava-ledger-cat-manager-actions");
    const cancel = actions.createEl("button", { type: "button", text: "\u53D6\u6D88" });
    cancel.onclick = () => this.close();
    const save = actions.createEl("button", { type: "button", text: "\u4FDD\u5B58\u5206\u7C7B", cls: "mod-cta" });
    save.onclick = async () => {
      const cleaned = [];
      for (const item of this.items) {
        const name = String(item.name || "").trim();
        if (name && !cleaned.includes(name)) cleaned.push(name);
      }
      if (cleaned.length === 0) {
        new import_obsidian9.Notice("\u81F3\u5C11\u4FDD\u7559\u4E00\u4E2A\u5206\u7C7B");
        return;
      }
      try {
        const renameMap = this.items.filter((item) => item.original && String(item.name || "").trim()).map((item) => ({ from: item.original, to: String(item.name).trim() })).filter((item) => item.from !== item.to);
        await this.opts.onSubmit(cleaned, renameMap);
        this.close();
      } catch (err) {
        new import_obsidian9.Notice(`\u4FDD\u5B58\u5206\u7C7B\u5931\u8D25\uFF1A${err?.message || err}`);
      }
    };
  }
  onClose() {
    this.contentEl.empty();
  }
};
var LedgerView = class extends import_obsidian9.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.ledger = {
      config: { currency: "CNY", categories: [], accounts: [] },
      budget: 0,
      entries: []
    };
    const now = /* @__PURE__ */ new Date();
    this.calYear = now.getFullYear();
    this.calMonth = now.getMonth();
    this.quickType = "expense";
    this.filters = { type: "all", category: "all", q: "" };
    this.editingId = null;
    this.editDraft = null;
    this.saving = false;
    this.lastRaw = null;
    this.lastSavedAt = null;
    this.timer = null;
    this.overviewEl = null;
    this.chartEl = null;
    this.listEl = null;
    this.saveStatusEl = null;
    this.amountInput = null;
    this.titleInput = null;
  }
  getViewType() {
    return LEDGER_VIEW_TYPE;
  }
  getDisplayText() {
    return "Ledger";
  }
  getIcon() {
    return "wallet";
  }
  get entries() {
    return this.ledger.entries;
  }
  get config() {
    return this.ledger.config;
  }
  nextEntryId() {
    let max = 0;
    for (const e of this.entries) {
      const m = String(e.id || "").match(/(\d+)$/);
      if (m) max = Math.max(max, Number(m[1]));
    }
    let id = `l${String(max + 1).padStart(3, "0")}`;
    let suffix = 0;
    while (this.entries.some((e) => e.id === id)) {
      suffix++;
      id = `l${String(max + 1).padStart(3, "0")}-${suffix}`;
    }
    return id;
  }
  normalizeEntry(raw) {
    const cfg = this.config;
    const type = ENTRY_TYPES.includes(raw?.type) ? raw.type : "expense";
    const date = /^\d{4}-\d{2}-\d{2}$/.test(String(raw?.date || "")) ? String(raw.date) : toDateInputString(/* @__PURE__ */ new Date());
    return {
      id: String(raw?.id || this.nextEntryId()),
      type,
      title: String(raw?.title ?? raw?.note ?? ""),
      amount: roundMoney(Math.abs(Number(raw?.amount) || 0)),
      currency: String(raw?.currency || cfg.currency || "CNY"),
      category: String(raw?.category || cfg.categories?.[0] || "\u672A\u5206\u7C7B"),
      account: String(raw?.account || cfg.accounts?.[0] || "\u9ED8\u8BA4\u8D26\u6237"),
      date,
      cycle: ["monthly", "yearly"].includes(raw?.cycle) ? raw.cycle : "",
      status: ["active", "paid", "paused", "cancelled"].includes(raw?.status) ? raw.status : "",
      note: String(raw?.note || "")
    };
  }
  normalizeLedger(parsed) {
    const config = {
      currency: String(parsed?.config?.currency || "CNY"),
      categories: Array.isArray(parsed?.config?.categories) ? parsed.config.categories.map(String) : [],
      accounts: Array.isArray(parsed?.config?.accounts) ? parsed.config.accounts.map(String) : []
    };
    this.ledger = { config, budget: 0, entries: [] };
    this.ledger.budget = roundMoney(Math.abs(Number(parsed?.budget) || 0));
    this.ledger.entries = Array.isArray(parsed?.entries) ? parsed.entries.map(
      (e, idx) => this.normalizeEntry({ ...e, id: e?.id || `e-${Date.now()}-${idx}` })
    ) : [];
    this.entries.sort((a, b) => b.date.localeCompare(a.date));
  }
  async onOpen() {
    this.registerEvent(
      this.app.vault.on("modify", (file) => {
        if (file?.path === LEDGER_JSON_PATH) this.handleExternalModify();
      })
    );
    await this.reloadFromDisk();
  }
  onClose() {
    if (this.timer) {
      window.clearTimeout(this.timer);
      this.timer = null;
      this.persist(false);
    }
    this.contentEl.empty();
  }
  async reloadFromDisk(showNotice = false) {
    try {
      const exists = await this.app.vault.adapter.exists(LEDGER_JSON_PATH);
      const raw = exists ? await this.app.vault.adapter.read(LEDGER_JSON_PATH) : JSON.stringify({ config: { currency: "CNY", categories: [], accounts: [] }, budget: 0, entries: [] });
      const parsed = JSON.parse(raw);
      this.normalizeLedger(parsed);
      this.lastRaw = raw;
      this.render();
      if (showNotice) new import_obsidian9.Notice("\u5DF2\u91CD\u65B0\u52A0\u8F7D ledger.json");
    } catch (err) {
      this.render();
      new import_obsidian9.Notice(`\u8BFB\u53D6 ledger.json \u5931\u8D25\uFF1A${err?.message || err}`);
    }
  }
  async handleExternalModify() {
    if (this.saving) return;
    try {
      const raw = await this.app.vault.adapter.read(LEDGER_JSON_PATH);
      if (raw === this.lastRaw) return;
      const parsed = JSON.parse(raw);
      this.normalizeLedger(parsed);
      this.lastRaw = raw;
      this.render();
      new import_obsidian9.Notice("\u68C0\u6D4B\u5230 ledger.json \u88AB\u5916\u90E8\u4FEE\u6539\uFF0C\u5DF2\u81EA\u52A8\u5237\u65B0");
    } catch {
    }
  }
  updateSaveStatus(text) {
    if (this.saveStatusEl) this.saveStatusEl.setText(text);
  }
  scheduleSave() {
    this.updateSaveStatus("\u672A\u4FDD\u5B58\u2026");
    if (this.timer) window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.persist(false), 600);
  }
  async persist(showNotice = true) {
    if (this.saving) return;
    this.saving = true;
    this.updateSaveStatus("\u4FDD\u5B58\u4E2D\u2026");
    try {
      const json = JSON.stringify(this.ledger, null, 4) + "\n";
      await this.app.vault.adapter.write(LEDGER_JSON_PATH, json);
      this.lastRaw = json;
      this.lastSavedAt = /* @__PURE__ */ new Date();
      this.updateSaveStatus(`\u6700\u8FD1\u4FDD\u5B58\uFF1A${this.lastSavedAt.toLocaleTimeString("zh-CN", { hour12: false })}`);
      if (showNotice) new import_obsidian9.Notice("\u5DF2\u4FDD\u5B58 ledger.json");
    } catch (err) {
      this.updateSaveStatus("\u4FDD\u5B58\u5931\u8D25");
      new import_obsidian9.Notice(`\u4FDD\u5B58 ledger.json \u5931\u8D25\uFF1A${err?.message || err}`);
    } finally {
      this.saving = false;
    }
  }
  formatMoney(value, currency = this.config.currency || "CNY") {
    const num = roundMoney(value);
    return currency === "CNY" ? `\xA5${num.toFixed(2)}` : `${currency} ${num.toFixed(2)}`;
  }
  getCategories() {
    return [.../* @__PURE__ */ new Set([...this.config.categories || [], ...this.entries.map((e) => e.category)])].filter(Boolean);
  }
  ensureCategory(cat) {
    const clean = String(cat || "").trim();
    if (!clean) return;
    if (!this.config.categories.includes(clean)) {
      this.config.categories.push(clean);
      if (this.categoryDatalist) this.categoryDatalist.createEl("option", { value: clean });
      if (this.filterCategorySel && !Array.from(this.filterCategorySel.options).some((o) => o.value === clean)) {
        this.filterCategorySel.createEl("option", { value: clean, text: clean });
      }
    }
  }
  openCategoryManager() {
    new LedgerCategoryModal(this.app, {
      categories: this.getCategories(),
      onSubmit: async (cleaned, renameMap) => {
        for (const { from, to } of renameMap) {
          for (const entry of this.entries) {
            if (entry.category === from) entry.category = to;
          }
        }
        this.config.categories = cleaned;
        for (const entry of this.entries) {
          if (entry.category && !this.config.categories.includes(entry.category)) {
            this.config.categories.push(entry.category);
          }
        }
        this.render();
        await this.persist(false);
        new import_obsidian9.Notice("\u5206\u7C7B\u5DF2\u66F4\u65B0");
      }
    }).open();
  }
  getAccounts() {
    return [.../* @__PURE__ */ new Set([...this.config.accounts || [], ...this.entries.map((e) => e.account)])].filter(Boolean);
  }
  getMonthPrefix() {
    return `${this.calYear}-${String(this.calMonth + 1).padStart(2, "0")}-`;
  }
  getMonthEntries() {
    const prefix = this.getMonthPrefix();
    return this.entries.filter((e) => e.date.startsWith(prefix));
  }
  getMonthSummary() {
    const monthEntries = this.getMonthEntries();
    let expense = 0;
    let income = 0;
    for (const e of monthEntries) {
      if (e.type === "income") income += Math.abs(e.amount);
      else if (e.status !== "paused" && e.status !== "cancelled") expense += Math.abs(e.amount);
    }
    expense = roundMoney(expense);
    income = roundMoney(income);
    const budget = this.ledger.budget || 0;
    const remaining = roundMoney(budget - expense);
    const percent = budget > 0 ? Math.round(expense / budget * 100) : 0;
    return { expense, income, balance: roundMoney(income - expense), remaining, budget, percent };
  }
  render() {
    const container = this.contentEl;
    container.empty();
    container.addClass("arrava-ledger-view");
    this.renderTopbar(container);
    this.overviewEl = container.createDiv("arrava-ledger-overview");
    const quickWrap = container.createDiv("arrava-ledger-quick-wrap");
    this.renderQuickBar(quickWrap);
    const statsWrap = container.createDiv("arrava-ledger-stats");
    this.renderStatsControls(statsWrap);
    this.listEl = container.createDiv("arrava-ledger-list");
    this.renderAll();
  }
  renderTopbar(container) {
    const bar = container.createDiv("arrava-rednotes-topbar arrava-ledger-topbar");
    const titleEl = bar.createDiv("arrava-rednotes-topbar-title");
    const ic = titleEl.createSpan();
    (0, import_obsidian9.setIcon)(ic, "wallet");
    titleEl.createSpan({ text: "Ledger \u5DE5\u4F5C\u53F0" });
    const makeBtn = (icon, label) => {
      const btn = bar.createEl("button", { type: "button", cls: "arrava-tool-btn" });
      const icEl = btn.createSpan();
      (0, import_obsidian9.setIcon)(icEl, icon);
      btn.createSpan({ text: label });
      return btn;
    };
    const reloadBtn = makeBtn("refresh-cw", "\u91CD\u65B0\u52A0\u8F7D");
    reloadBtn.onclick = () => this.reloadFromDisk(true);
    const saveBtn = makeBtn("save", "\u4FDD\u5B58");
    saveBtn.onclick = () => this.persist(true);
    const backBtn = bar.createEl("button", { type: "button", cls: "arrava-tool-btn", text: "\u2190 Posts" });
    backBtn.onclick = () => this.plugin.activateHomeTab();
    const spacer = bar.createDiv();
    spacer.style.flex = "1";
    this.saveStatusEl = bar.createSpan({
      cls: "arrava-planner-save-status",
      text: this.lastSavedAt ? `\u6700\u8FD1\u4FDD\u5B58\uFF1A${this.lastSavedAt.toLocaleTimeString("zh-CN", { hour12: false })}` : "\u5DF2\u8BFB\u53D6 JSON"
    });
  }
  renderOverview() {
    const host = this.overviewEl;
    if (!host) return;
    host.empty();
    const summary = this.getMonthSummary();
    const monthBar = host.createDiv("arrava-ledger-month-bar");
    const prevBtn = monthBar.createEl("button", { type: "button", cls: "arrava-ledger-month-btn", text: "\u2039" });
    prevBtn.onclick = () => {
      this.calMonth--;
      if (this.calMonth < 0) {
        this.calMonth = 11;
        this.calYear--;
      }
      this.renderAll();
    };
    monthBar.createSpan({
      cls: "arrava-ledger-month-label",
      text: `${this.calYear} \u5E74 ${this.calMonth + 1} \u6708`
    });
    const nextBtn = monthBar.createEl("button", { type: "button", cls: "arrava-ledger-month-btn", text: "\u203A" });
    nextBtn.onclick = () => {
      this.calMonth++;
      if (this.calMonth > 11) {
        this.calMonth = 0;
        this.calYear++;
      }
      this.renderAll();
    };
    const now = /* @__PURE__ */ new Date();
    const todayBtn = monthBar.createEl("button", {
      type: "button",
      cls: "arrava-ledger-today-btn",
      text: "\u56DE\u5230\u672C\u6708"
    });
    todayBtn.onclick = () => {
      this.calYear = now.getFullYear();
      this.calMonth = now.getMonth();
      this.renderAll();
    };
    const grid = host.createDiv("arrava-ledger-overview-grid");
    const makeCard = (label, value, cls = "") => {
      const card = grid.createDiv(`arrava-ledger-kpi ${cls}`);
      card.createDiv({ cls: "arrava-ledger-kpi-label", text: label });
      card.createDiv({ cls: "arrava-ledger-kpi-value", text: value });
      return card;
    };
    makeCard("\u672C\u6708\u652F\u51FA", this.formatMoney(summary.expense), "is-expense");
    makeCard("\u672C\u6708\u6536\u5165", this.formatMoney(summary.income), "is-income");
    makeCard("\u672C\u6708\u7ED3\u4F59", this.formatMoney(summary.balance), summary.balance >= 0 ? "is-income" : "is-expense");
    const budgetCard = grid.createDiv("arrava-ledger-kpi arrava-ledger-budget-card");
    budgetCard.createDiv({ cls: "arrava-ledger-kpi-label", text: "\u9884\u7B97\u8FDB\u5EA6" });
    const budgetRow = budgetCard.createDiv("arrava-ledger-budget-row");
    budgetRow.createSpan({ text: `${summary.percent}%` });
    budgetRow.createSpan({
      text: `\u5269\u4F59 ${this.formatMoney(summary.remaining)}`
    });
    const track = budgetCard.createDiv("arrava-ledger-budget-track");
    const fill = track.createDiv("arrava-ledger-budget-fill");
    fill.style.width = `${Math.min(100, Math.max(0, summary.percent))}%`;
    if (summary.percent > 100) {
      fill.addClass("is-over");
      budgetCard.addClass("is-over");
    } else if (summary.percent > 80) {
      fill.addClass("is-warn");
      budgetCard.addClass("is-warn");
    }
  }
  renderQuickBar(parent) {
    const form = parent.createEl("form", { cls: "arrava-ledger-quick" });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      this.submitQuickEntry();
    });
    const typeToggle = form.createDiv("arrava-ledger-type-toggle");
    const makeTypeBtn = (type, label) => {
      const btn = typeToggle.createEl("button", {
        type: "button",
        cls: `arrava-ledger-type-btn ${this.quickType === type ? "is-active" : ""}`,
        text: label
      });
      btn.onclick = () => {
        this.quickType = type;
        typeToggle.querySelectorAll("button").forEach((b) => b.classList.remove("is-active"));
        btn.addClass("is-active");
      };
    };
    makeTypeBtn("expense", "\u652F\u51FA");
    makeTypeBtn("income", "\u6536\u5165");
    this.amountInput = form.createEl("input", {
      type: "number",
      cls: "arrava-input arrava-ledger-amount-input",
      attr: { min: "0", step: "0.01", placeholder: "\u91D1\u989D", "aria-label": "\u91D1\u989D" }
    });
    const categories = this.getCategories();
    const datalist = form.createEl("datalist", { attr: { id: "arrava-ledger-category-list" } });
    this.categoryDatalist = datalist;
    if (categories.length === 0) datalist.createEl("option", { value: "\u672A\u5206\u7C7B" });
    categories.forEach((c) => datalist.createEl("option", { value: c }));
    const categorySel = form.createEl("input", {
      type: "text",
      cls: "arrava-input arrava-ledger-quick-select",
      attr: {
        list: "arrava-ledger-category-list",
        placeholder: "\u5206\u7C7B",
        "aria-label": "\u5206\u7C7B"
      }
    });
    categorySel.value = categories[0] || "\u672A\u5206\u7C7B";
    const manageCatBtn = form.createEl("button", {
      type: "button",
      cls: "arrava-tool-btn",
      text: "\u7BA1\u7406\u5206\u7C7B",
      attr: { title: "\u4FEE\u6539 / \u6DFB\u52A0\u5206\u7C7B" }
    });
    manageCatBtn.onclick = (e) => {
      e.preventDefault();
      this.openCategoryManager();
    };
    this.dateInput = form.createEl("input", {
      type: "date",
      cls: "arrava-input arrava-ledger-quick-date",
      attr: { "aria-label": "\u65E5\u671F" }
    });
    this.dateInput.value = toDateInputString(/* @__PURE__ */ new Date());
    const accounts = this.getAccounts();
    const accountSel = form.createEl("select", { cls: "dropdown arrava-ledger-quick-select", attr: { "aria-label": "\u8D26\u6237" } });
    if (accounts.length === 0) accountSel.createEl("option", { value: "\u9ED8\u8BA4\u8D26\u6237", text: "\u9ED8\u8BA4\u8D26\u6237" });
    accounts.forEach((a) => accountSel.createEl("option", { value: a, text: a }));
    this.titleInput = form.createEl("input", {
      type: "text",
      cls: "arrava-input arrava-ledger-quick-title",
      attr: { placeholder: "\u5907\u6CE8\uFF08\u56DE\u8F66\u76F4\u63A5\u5165\u8D26\uFF09", "aria-label": "\u5907\u6CE8" }
    });
    const submitBtn = form.createEl("button", {
      type: "submit",
      cls: "arrava-tool-btn is-primary",
      text: "\u8BB0\u4E00\u7B14"
    });
    void submitBtn;
    this.quickForm = { categorySel, accountSel };
  }
  submitQuickEntry() {
    const amount = Number(this.amountInput?.value);
    if (!Number.isFinite(amount) || amount <= 0) {
      new import_obsidian9.Notice("\u8BF7\u8F93\u5165\u5927\u4E8E 0 \u7684\u91D1\u989D");
      this.amountInput?.focus();
      return;
    }
    const entry = this.normalizeEntry({
      id: this.nextEntryId(),
      type: this.quickType,
      title: this.titleInput?.value.trim() || "",
      amount,
      currency: this.config.currency || "CNY",
      category: this.quickForm?.categorySel?.value.trim() || this.getCategories()[0] || "\u672A\u5206\u7C7B",
      account: this.quickForm?.accountSel?.value || this.getAccounts()[0] || "\u9ED8\u8BA4\u8D26\u6237",
      date: this.dateInput?.value || toDateInputString(/* @__PURE__ */ new Date()),
      cycle: "",
      status: "",
      note: ""
    });
    this.ensureCategory(entry.category);
    this.entries.push(entry);
    this.entries.sort((a, b) => b.date.localeCompare(a.date));
    if (this.amountInput) this.amountInput.value = "";
    if (this.titleInput) this.titleInput.value = "";
    this.renderAll();
    this.persist(false);
    this.amountInput?.focus();
  }
  renderStatsControls(parent) {
    parent.empty();
    const chartBlock = parent.createDiv("arrava-ledger-chart-block");
    chartBlock.createDiv({ cls: "arrava-rednotes-card-title", text: "\u672C\u6708\u652F\u51FA\u5206\u7C7B\u5360\u6BD4" });
    this.chartEl = chartBlock.createDiv("arrava-ledger-chart");
    const filterBar = parent.createDiv("arrava-ledger-filters");
    const typeSel = filterBar.createEl("select", { cls: "dropdown arrava-planner-filter", attr: { "aria-label": "\u6309\u7C7B\u578B\u7B5B\u9009" } });
    typeSel.createEl("option", { value: "all", text: "\u5168\u90E8\u7C7B\u578B" });
    Object.entries(TYPE_LABELS).forEach(([key, label]) => typeSel.createEl("option", { value: key, text: label }));
    typeSel.value = this.filters.type;
    typeSel.onchange = () => {
      this.filters.type = typeSel.value;
      this.renderList();
    };
    const catSel = filterBar.createEl("select", { cls: "dropdown arrava-planner-filter", attr: { "aria-label": "\u6309\u5206\u7C7B\u7B5B\u9009" } });
    this.filterCategorySel = catSel;
    catSel.createEl("option", { value: "all", text: "\u5168\u90E8\u5206\u7C7B" });
    this.getCategories().forEach((c) => catSel.createEl("option", { value: c, text: c }));
    if (!Array.from(catSel.options).some((o) => o.value === this.filters.category)) {
      this.filters.category = "all";
    }
    catSel.value = this.filters.category;
    catSel.onchange = () => {
      this.filters.category = catSel.value;
      this.renderList();
    };
    const searchInput = filterBar.createEl("input", {
      type: "text",
      cls: "arrava-planner-search",
      attr: { placeholder: "\u641C\u7D22\u5907\u6CE8 / \u6807\u9898\u2026", "aria-label": "\u641C\u7D22\u6D41\u6C34" }
    });
    searchInput.value = this.filters.q;
    searchInput.oninput = () => {
      this.filters.q = searchInput.value;
      this.renderList();
    };
    const actions = filterBar.createDiv("arrava-ledger-filter-actions");
    const exportBtn = actions.createEl("button", { type: "button", cls: "arrava-tool-btn", text: "\u5BFC\u51FA CSV" });
    exportBtn.onclick = () => this.exportCSV();
    const importBtn = actions.createEl("button", { type: "button", cls: "arrava-tool-btn", text: "\u5BFC\u5165\u5408\u5E76 JSON" });
    const fileInput = actions.createEl("input", {
      type: "file",
      attr: { accept: ".json,application/json" }
    });
    fileInput.style.display = "none";
    importBtn.onclick = () => fileInput.click();
    fileInput.onchange = async () => {
      const file = fileInput.files?.[0];
      fileInput.value = "";
      if (file) await this.importMergeJSON(file);
    };
  }
  renderChart() {
    if (!this.chartEl) return;
    const host = this.chartEl;
    host.empty();
    const monthEntries = this.getMonthEntries().filter(
      (e) => e.type !== "income" && e.status !== "paused" && e.status !== "cancelled"
    );
    const map = /* @__PURE__ */ new Map();
    let total = 0;
    for (const e of monthEntries) {
      const category = e.category || "\u672A\u5206\u7C7B";
      map.set(category, (map.get(category) || 0) + Math.abs(e.amount));
      total += Math.abs(e.amount);
    }
    const rows = [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
    if (rows.length === 0) {
      host.createDiv({ cls: "arrava-ledger-empty", text: "\u672C\u6708\u8FD8\u6CA1\u6709\u652F\u51FA\u8BB0\u5F55" });
      return;
    }
    rows.forEach(([category, amount]) => {
      const percent = total > 0 ? Math.min(100, amount / total * 100) : 0;
      const row = host.createDiv("arrava-ledger-bar-row");
      const label = row.createSpan({ cls: "arrava-ledger-bar-label", text: `${CATEGORY_EMOJIS[category] || "\u{1F9FE}"} ${category}` });
      void label;
      const track = row.createDiv("arrava-ledger-bar-track");
      const fill = track.createDiv("arrava-ledger-bar-fill");
      fill.style.width = `${Math.max(2, percent)}%`;
      fill.style.background = pillColorFor(`cat:${category}`);
      row.createSpan({
        cls: "arrava-ledger-bar-value",
        text: `${this.formatMoney(amount)} \xB7 ${Math.round(percent)}%`
      });
    });
  }
  getFilteredEntries() {
    const q = this.filters.q.trim().toLowerCase();
    return this.entries.filter((e) => {
      if (this.filters.type !== "all" && e.type !== this.filters.type) return false;
      if (this.filters.category !== "all" && e.category !== this.filters.category) return false;
      if (q) {
        const hay = `${e.title} ${e.note} ${e.category} ${e.account}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => b.date.localeCompare(a.date));
  }
  renderList() {
    const host = this.listEl;
    if (!host) return;
    host.empty();
    const filtered = this.getFilteredEntries();
    if (filtered.length === 0) {
      host.createDiv({ cls: "arrava-ledger-empty", text: "\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u6D41\u6C34" });
      return;
    }
    const groups = /* @__PURE__ */ new Map();
    for (const entry of filtered) {
      if (!groups.has(entry.date)) groups.set(entry.date, []);
      groups.get(entry.date).push(entry);
    }
    const weekdays = ["\u5468\u65E5", "\u5468\u4E00", "\u5468\u4E8C", "\u5468\u4E09", "\u5468\u56DB", "\u5468\u4E94", "\u5468\u516D"];
    for (const [date, entries] of groups.entries()) {
      const groupEl = host.createDiv("arrava-ledger-day-group");
      const head = groupEl.createDiv("arrava-ledger-day-head");
      const d = /* @__PURE__ */ new Date(`${date}T00:00:00`);
      const weekday = Number.isNaN(d.getTime()) ? "" : weekdays[d.getDay()];
      head.createSpan({ cls: "arrava-ledger-day-date", text: `${date.slice(5)} ${weekday}` });
      let dayExpense = 0;
      let dayIncome = 0;
      for (const e of entries) {
        if (e.type === "income") dayIncome += Math.abs(e.amount);
        else if (e.status !== "paused" && e.status !== "cancelled") dayExpense += Math.abs(e.amount);
      }
      const parts = [];
      if (dayExpense > 0) parts.push(`\u652F\u51FA ${this.formatMoney(dayExpense)}`);
      if (dayIncome > 0) parts.push(`\u6536\u5165 ${this.formatMoney(dayIncome)}`);
      head.createSpan({ cls: "arrava-ledger-day-sum", text: parts.join(" \xB7 ") || "\u2014" });
      for (const entry of entries) {
        this.renderRow(groupEl, entry);
        if (this.editingId === entry.id) this.renderEditPanel(groupEl, entry);
      }
    }
  }
  renderRow(parent, entry) {
    const row = parent.createDiv("arrava-ledger-row");
    row.onclick = () => {
      if (this.editingId === entry.id) {
        this.editingId = null;
        this.editDraft = null;
      } else {
        this.editingId = entry.id;
        this.editDraft = { ...entry };
      }
      this.renderList();
    };
    const cat = row.createSpan({
      cls: "arrava-ledger-cat-pill",
      text: `${CATEGORY_EMOJIS[entry.category] || "\u{1F9FE}"} ${entry.category}`
    });
    cat.style.setProperty("--pill-color", pillColorFor(`cat:${entry.category}`));
    const main = row.createDiv("arrava-ledger-row-main");
    main.createDiv({
      cls: "arrava-ledger-row-title",
      text: entry.title || entry.note || "\uFF08\u65E0\u5907\u6CE8\uFF09"
    });
    const subParts = [entry.account];
    if (entry.title && entry.note) subParts.push(entry.note);
    if (entry.cycle) subParts.push(entry.cycle === "monthly" ? "\u6BCF\u6708\u5FAA\u73AF" : "\u6BCF\u5E74\u5FAA\u73AF");
    if (entry.status === "paused") subParts.push("\u5DF2\u6682\u505C");
    if (entry.status === "cancelled") subParts.push("\u5DF2\u53D6\u6D88");
    main.createDiv({ cls: "arrava-ledger-row-sub", text: subParts.filter(Boolean).join(" \xB7 ") });
    const amountEl = row.createSpan({
      cls: `arrava-ledger-amount ${entry.type === "income" ? "is-income" : "is-expense"} ${entry.status === "paused" || entry.status === "cancelled" ? "is-muted" : ""}`,
      text: `${entry.type === "income" ? "+" : "-"}${this.formatMoney(entry.amount, entry.currency)}`
    });
    void amountEl;
  }
  renderEditPanel(parent, entry) {
    const draft = this.editDraft;
    if (!draft) return;
    const panel = parent.createDiv("arrava-ledger-edit-panel");
    const grid = panel.createDiv("arrava-ledger-edit-grid");
    const field = (label, control) => {
      const f = grid.createDiv("arrava-ledger-edit-field");
      f.createEl("label", { text: label, cls: "arrava-rednotes-field-label" });
      f.appendChild(control);
      return control;
    };
    const typeSel = field("\u7C7B\u578B", panel.createEl("select", { cls: "dropdown" }));
    Object.entries(TYPE_LABELS).forEach(([key, label]) => typeSel.createEl("option", { value: key, text: label }));
    typeSel.value = draft.type;
    typeSel.onchange = () => draft.type = typeSel.value;
    const titleInput = field("\u6807\u9898 / \u5907\u6CE8", panel.createEl("input", { type: "text", cls: "arrava-input" }));
    titleInput.value = draft.title || "";
    titleInput.oninput = () => draft.title = titleInput.value;
    const amountInput = field("\u91D1\u989D", panel.createEl("input", { type: "number", cls: "arrava-input", attr: { min: "0", step: "0.01" } }));
    amountInput.value = String(draft.amount ?? "");
    amountInput.oninput = () => draft.amount = Number(amountInput.value);
    const currencyInput = field("\u5E01\u79CD", panel.createEl("input", { type: "text", cls: "arrava-input" }));
    currencyInput.value = draft.currency || "CNY";
    currencyInput.oninput = () => draft.currency = currencyInput.value.trim() || "CNY";
    const editCatList = panel.createEl("datalist", { attr: { id: "arrava-ledger-edit-cat-list" } });
    const cats = this.getCategories();
    if (draft.category && !cats.includes(draft.category)) cats.push(draft.category);
    cats.forEach((c) => editCatList.createEl("option", { value: c, text: c }));
    const catSel = field(
      "\u5206\u7C7B",
      panel.createEl("input", {
        type: "text",
        cls: "arrava-input",
        attr: { list: "arrava-ledger-edit-cat-list", placeholder: "\u9009\u62E9\u6216\u8F93\u5165\u65B0\u5206\u7C7B" }
      })
    );
    catSel.value = draft.category || "";
    catSel.oninput = () => {
      draft.category = catSel.value.trim();
    };
    const accountSel = field("\u8D26\u6237", panel.createEl("select", { cls: "dropdown" }));
    const accounts = this.getAccounts();
    if (draft.account && !accounts.includes(draft.account)) accounts.push(draft.account);
    accounts.forEach((a) => accountSel.createEl("option", { value: a, text: a }));
    accountSel.value = draft.account;
    accountSel.onchange = () => draft.account = accountSel.value;
    const dateInput = field("\u65E5\u671F", panel.createEl("input", { type: "date", cls: "arrava-input" }));
    dateInput.value = draft.date || toDateInputString(/* @__PURE__ */ new Date());
    dateInput.onchange = () => draft.date = dateInput.value;
    const cycleSel = field("\u5468\u671F", panel.createEl("select", { cls: "dropdown" }));
    [
      ["", "\u65E0"],
      ["monthly", "\u6BCF\u6708"],
      ["yearly", "\u6BCF\u5E74"]
    ].forEach(([v, l]) => cycleSel.createEl("option", { value: v, text: l }));
    cycleSel.value = draft.cycle || "";
    cycleSel.onchange = () => draft.cycle = cycleSel.value;
    const statusSel = field("\u72B6\u6001", panel.createEl("select", { cls: "dropdown" }));
    [
      ["", "\u2014"],
      ["active", "\u5F85\u6263\u6B3E"],
      ["paid", "\u5DF2\u6263\u6B3E"],
      ["paused", "\u5DF2\u6682\u505C"],
      ["cancelled", "\u5DF2\u53D6\u6D88"]
    ].forEach(([v, l]) => statusSel.createEl("option", { value: v, text: l }));
    statusSel.value = draft.status || "";
    statusSel.onchange = () => draft.status = statusSel.value;
    const noteField = panel.createDiv("arrava-ledger-edit-field arrava-ledger-edit-note");
    noteField.createEl("label", { text: "\u8865\u5145\u5907\u6CE8", cls: "arrava-rednotes-field-label" });
    const noteInput = noteField.createEl("textarea", { cls: "arrava-input", attr: { rows: "2" } });
    noteInput.value = draft.note || "";
    noteInput.oninput = () => draft.note = noteInput.value;
    const actions = panel.createDiv("arrava-ledger-edit-actions");
    const deleteBtn = actions.createEl("button", { type: "button", cls: "mod-warning", text: "\u5220\u9664" });
    deleteBtn.onclick = (e) => {
      e.stopPropagation();
      this.confirmDeleteEntry(entry);
    };
    const cancelBtn = actions.createEl("button", { type: "button", text: "\u53D6\u6D88" });
    cancelBtn.onclick = (e) => {
      e.stopPropagation();
      this.editingId = null;
      this.editDraft = null;
      this.renderList();
    };
    const saveBtn = actions.createEl("button", { type: "button", cls: "mod-cta", text: "\u4FDD\u5B58\u4FEE\u6539" });
    saveBtn.onclick = (e) => {
      e.stopPropagation();
      this.saveEdit(entry);
    };
  }
  saveEdit(entry) {
    const draft = this.editDraft;
    if (!draft) return;
    if (!Number.isFinite(Number(draft.amount)) || Number(draft.amount) <= 0) {
      new import_obsidian9.Notice("\u91D1\u989D\u5FC5\u987B\u5927\u4E8E 0");
      return;
    }
    const index = this.entries.findIndex((e) => e.id === entry.id);
    if (index < 0) return;
    this.ensureCategory(draft.category);
    this.entries[index] = this.normalizeEntry({ ...draft, id: entry.id });
    this.entries.sort((a, b) => b.date.localeCompare(a.date));
    this.editingId = null;
    this.editDraft = null;
    this.renderAll();
    this.persist(false);
    new import_obsidian9.Notice("\u5DF2\u4FDD\u5B58\u4FEE\u6539");
  }
  confirmDeleteEntry(entry) {
    new ConfirmModal(this.app, {
      title: "\u5220\u9664\u6D41\u6C34",
      message: `\u786E\u5B9A\u8981\u5220\u9664\u300C${entry.title || "\u672A\u547D\u540D\u6D41\u6C34"}\u300D${this.formatMoney(entry.amount, entry.currency)} \u5417\uFF1F`,
      confirmText: "\u5220\u9664",
      danger: true,
      onConfirm: async () => {
        const index = this.entries.findIndex((e) => e.id === entry.id);
        if (index < 0) return;
        this.entries.splice(index, 1);
        this.editingId = null;
        this.editDraft = null;
        this.renderAll();
        await this.persist(false);
        new import_obsidian9.Notice("\u6D41\u6C34\u5DF2\u5220\u9664");
      }
    }).open();
  }
  renderAll() {
    this.renderOverview();
    this.renderChart();
    this.renderList();
  }
  exportCSV() {
    const csvField = (val) => {
      const s = String(val ?? "");
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const rows = [
      CSV_HEADERS.join(","),
      ...this.entries.slice().sort((a2, b) => b.date.localeCompare(a2.date)).map((e) => CSV_HEADERS.map((h) => csvField(e[h])).join(","))
    ];
    const blob = new Blob(["\uFEFF" + rows.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `arrava-ledger-${toDateInputString(/* @__PURE__ */ new Date())}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    new import_obsidian9.Notice(`\u5DF2\u5BFC\u51FA ${this.entries.length} \u6761\u6D41\u6C34`);
  }
  async importMergeJSON(file) {
    try {
      const parsed = JSON.parse(await file.text());
      const incoming = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.entries) ? parsed.entries : null;
      if (!incoming) throw new Error("JSON \u5FC5\u987B\u662F\u6D41\u6C34\u6570\u7EC4\uFF0C\u6216\u5305\u542B entries \u6570\u7EC4\u7684\u5BF9\u8C61");
      let added = 0;
      let updated = 0;
      for (const raw of incoming) {
        const entry = this.normalizeEntry(raw);
        this.ensureCategory(entry.category);
        const idx = this.entries.findIndex((e) => e.id === entry.id);
        if (idx >= 0) {
          this.entries[idx] = entry;
          updated++;
        } else {
          this.entries.push(entry);
          added++;
        }
      }
      this.entries.sort((a, b) => b.date.localeCompare(a.date));
      this.renderAll();
      await this.persist(false);
      new import_obsidian9.Notice(`\u5408\u5E76\u5B8C\u6210\uFF1A\u65B0\u589E ${added} \u6761\uFF0C\u66F4\u65B0 ${updated} \u6761`);
    } catch (err) {
      new import_obsidian9.Notice(`\u5BFC\u5165\u5408\u5E76\u5931\u8D25\uFF1A${err?.message || err}`);
    }
  }
};

// src/main.js
var ArravaStudioPlugin = class extends import_obsidian10.Plugin {
  async onload() {
    this.registerView(VIEW_TYPE, (leaf) => new ArravaHomeView(leaf, this));
    this.registerView(PLANNER_VIEW_TYPE, (leaf) => new ArravaPlannerView(leaf, this));
    this.registerView(REDNOTES_VIEW_TYPE, (leaf) => new RedNotesView(leaf, this));
    this.registerView(LEDGER_VIEW_TYPE, (leaf) => new LedgerView(leaf, this));
    this.registerEditorExtension(arravaLivePreviewPlugin);
    this.addRibbonIcon("layout-grid", "\u6253\u5F00 Arrava Home", () => {
      this.activateHomeTab();
    });
    this.addRibbonIcon("calendar-range", "\u6253\u5F00 Planner \u5DE5\u4F5C\u53F0", () => {
      this.activatePlannerTab();
    });
    this.addRibbonIcon("notebook-pen", "\u6253\u5F00 RedNotes \u5DE5\u4F5C\u53F0", () => {
      this.activateRedNotesTab();
    });
    this.addRibbonIcon("wallet", "\u6253\u5F00 Ledger \u5DE5\u4F5C\u53F0", () => {
      this.activateLedgerTab();
    });
    this.addCommand({
      id: "open-arrava-home",
      name: "\u6253\u5F00 Home \u6587\u7AE0\u753B\u5ECA\u6807\u7B7E\u9875",
      callback: () => this.activateHomeTab()
    });
    this.addCommand({
      id: "open-arrava-planner",
      name: "\u6253\u5F00 Planner \u5DE5\u4F5C\u53F0",
      callback: () => this.activatePlannerTab()
    });
    this.addCommand({
      id: "open-arrava-rednotes",
      name: "\u6253\u5F00 RedNotes \u5DE5\u4F5C\u53F0",
      callback: () => this.activateRedNotesTab()
    });
    this.addCommand({
      id: "open-arrava-ledger",
      name: "\u6253\u5F00 Ledger \u5DE5\u4F5C\u53F0",
      callback: () => this.activateLedgerTab()
    });
    this.addCommand({
      id: "new-arrava-post",
      name: "\u65B0\u5EFA\u535A\u5BA2\u6587\u7AE0",
      callback: () => this.openNewPostModal()
    });
    this.addCommand({
      id: "pick-arrava-cover",
      name: "\u4E3A\u5F53\u524D\u6587\u7AE0\u9009\u62E9\u5C01\u9762\u56FE",
      callback: () => {
        const active = this.app.workspace.getActiveFile();
        if (!active) return new import_obsidian10.Notice("\u8BF7\u5148\u6253\u5F00\u4E00\u7BC7\u6587\u7AE0");
        this.pickCoverForFile(active);
      }
    });
    this.registerEvent(this.app.workspace.on("active-leaf-change", () => this.syncEditorBanners()));
    this.registerEvent(this.app.workspace.on("layout-change", () => this.syncEditorBanners()));
    this.registerEvent(this.app.metadataCache.on("changed", () => this.syncEditorBanners()));
    this.app.workspace.onLayoutReady(() => this.syncEditorBanners());
    this.syncEditorBanners();
    this.registerEvent(this.app.workspace.on("layout-change", () => this.replaceEmptyTabs()));
    this.registerEvent(this.app.workspace.on("active-leaf-change", () => this.replaceEmptyTabs()));
    this.app.workspace.onLayoutReady(() => this.replaceEmptyTabs());
    registerCalloutAndCode(this);
    registerSnippetCommands(this);
  }
  onunload() {
    this.removeAllBanners();
  }
  pickCoverForFile(file) {
    const images = this.app.vault.getFiles().filter((f) => f.path.startsWith(IMAGES_DIR + "/") && /\.(png|jpe?g|webp|gif)$/i.test(f.name));
    if (images.length === 0) {
      return new import_obsidian10.Notice(`\u672A\u5728 ${IMAGES_DIR} \u627E\u5230\u53EF\u7528\u5C01\u9762\u56FE\u7247`);
    }
    new CoverPickerModal(this.app, images, async (imgFile) => {
      const rel = getRelativePath(file.parent?.path || POSTS_DIR, imgFile.path);
      await this.app.fileManager.processFrontMatter(file, (fm) => {
        fm.cover = rel;
      });
      new import_obsidian10.Notice(`\u5DF2\u8BBE\u7F6E\u5C01\u9762\uFF1A${rel}`);
    }).open();
  }
  async togglePostDraft(file) {
    const fm = this.app.metadataCache.getFileCache(file)?.frontmatter || {};
    const nextDraft = !Boolean(fm.draft);
    await this.app.fileManager.processFrontMatter(file, (frontmatter) => {
      frontmatter.draft = nextDraft;
    });
    new import_obsidian10.Notice(nextDraft ? "\u5DF2\u5207\u6362\u4E3A\u8349\u7A3F" : "\u5DF2\u5207\u6362\u4E3A\u5DF2\u53D1\u5E03");
  }
  async copyPostRoute(route) {
    const text = String(route || "");
    if (!text) return new import_obsidian10.Notice("\u6587\u7AE0\u8DEF\u7531\u4E3A\u7A7A");
    try {
      await navigator.clipboard.writeText(text);
      new import_obsidian10.Notice(`\u5DF2\u590D\u5236\u8DEF\u7531\uFF1A${text}`);
    } catch (err) {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.cssText = "position:fixed;opacity:0;";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        new import_obsidian10.Notice(`\u5DF2\u590D\u5236\u8DEF\u7531\uFF1A${text}`);
      } catch {
        new import_obsidian10.Notice(`\u590D\u5236\u5931\u8D25\uFF1A${err?.message || "\u672A\u77E5\u9519\u8BEF"}`);
      }
    }
  }
  renameOrMovePost(file) {
    new MoveRenamePostModal(this.app, file, async (name, sub) => {
      const targetDir = sub ? `${POSTS_DIR}/${sub}` : POSTS_DIR;
      const targetPath = (0, import_obsidian10.normalizePath)(`${targetDir}/${name}.md`);
      if (targetPath === file.path) return;
      const existing = this.app.vault.getAbstractFileByPath(targetPath);
      if (existing && existing !== file) {
        return new import_obsidian10.Notice(`\u76EE\u6807\u5DF2\u5B58\u5728\uFF1A${targetPath}`);
      }
      try {
        await this.ensureFolderPath(targetDir);
        await this.app.fileManager.renameFile(file, targetPath);
        new import_obsidian10.Notice(`\u5DF2\u79FB\u52A8\u5230\uFF1A${targetPath}`);
      } catch (err) {
        new import_obsidian10.Notice(`\u91CD\u547D\u540D / \u79FB\u52A8\u5931\u8D25\uFF1A${err?.message || "\u672A\u77E5\u9519\u8BEF"}`);
      }
    }).open();
  }
  async ensureFolderPath(folderPath) {
    const parts = (0, import_obsidian10.normalizePath)(folderPath).split("/").filter(Boolean);
    let cur = "";
    for (const part of parts) {
      cur = cur ? `${cur}/${part}` : part;
      if (!this.app.vault.getAbstractFileByPath(cur)) {
        await this.app.vault.createFolder(cur);
      }
    }
  }
  async revealPostInExplorer(file) {
    const leaf = this.app.workspace.getLeavesOfType("file-explorer")[0];
    const view = leaf?.view;
    if (leaf) this.app.workspace.revealLeaf(leaf);
    if (view && typeof view.revealInFolder === "function") {
      view.revealInFolder(file);
      return;
    }
    if (view && typeof view.revealFile === "function") {
      view.revealFile(file);
      return;
    }
    await this.app.workspace.getLeaf("tab").openFile(file);
    this.app.commands.executeCommandById("file-explorer:reveal-active-file");
  }
  deletePost(file) {
    new ConfirmModal(this.app, {
      title: "\u5220\u9664\u6587\u7AE0",
      message: `\u786E\u5B9A\u8981\u5220\u9664\u300A${file.basename}\u300B\u5417\uFF1F\u6587\u4EF6\u5C06\u6309 Obsidian \u7684\u300C\u5220\u9664\u6587\u4EF6\u300D\u8BBE\u7F6E\u79FB\u5165\u56DE\u6536\u7AD9 / \u5E9F\u7EB8\u7BD3\u3002`,
      confirmText: "\u5220\u9664",
      danger: true,
      onConfirm: async () => {
        try {
          await this.app.fileManager.trashFile(file);
          new import_obsidian10.Notice("\u6587\u7AE0\u5DF2\u5220\u9664");
        } catch (err) {
          new import_obsidian10.Notice(`\u5220\u9664\u5931\u8D25\uFF1A${err?.message || "\u672A\u77E5\u9519\u8BEF"}`);
        }
      }
    }).open();
  }
  replaceEmptyTabs() {
    this.app.workspace.iterateAllLeaves((leaf) => {
      if (leaf.getRoot() !== this.app.workspace.rootSplit) return;
      if (leaf.view?.getViewType() !== "empty") return;
      if (leaf._arravaReplacing) return;
      leaf._arravaReplacing = true;
      leaf.setViewState({
        type: VIEW_TYPE,
        active: leaf === this.app.workspace.activeLeaf
      }).finally(() => {
        leaf._arravaReplacing = false;
      });
    });
  }
  async activateHomeTab() {
    const existing = this.app.workspace.getLeavesOfType(VIEW_TYPE)[0];
    if (existing) {
      this.app.workspace.revealLeaf(existing);
      return;
    }
    const leaf = this.app.workspace.getLeaf("tab");
    await leaf.setViewState({ type: VIEW_TYPE, active: true });
    this.app.workspace.revealLeaf(leaf);
  }
  async activatePlannerTab() {
    const existing = this.app.workspace.getLeavesOfType(PLANNER_VIEW_TYPE)[0];
    if (existing) {
      this.app.workspace.revealLeaf(existing);
      return;
    }
    const leaf = this.app.workspace.getLeaf("tab");
    await leaf.setViewState({ type: PLANNER_VIEW_TYPE, active: true });
    this.app.workspace.revealLeaf(leaf);
  }
  async activateRedNotesTab() {
    const existing = this.app.workspace.getLeavesOfType(REDNOTES_VIEW_TYPE)[0];
    if (existing) {
      this.app.workspace.revealLeaf(existing);
      return;
    }
    const leaf = this.app.workspace.getLeaf("tab");
    await leaf.setViewState({ type: REDNOTES_VIEW_TYPE, active: true });
    this.app.workspace.revealLeaf(leaf);
  }
  async activateLedgerTab() {
    const existing = this.app.workspace.getLeavesOfType(LEDGER_VIEW_TYPE)[0];
    if (existing) {
      this.app.workspace.revealLeaf(existing);
      return;
    }
    const leaf = this.app.workspace.getLeaf("tab");
    await leaf.setViewState({ type: LEDGER_VIEW_TYPE, active: true });
    this.app.workspace.revealLeaf(leaf);
  }
  openNewPostModal() {
    new NewPostModal(
      this.app,
      async (data) => {
        const dir = data.subFolder ? (0, import_obsidian10.normalizePath)(`${POSTS_DIR}/${data.subFolder}`) : POSTS_DIR;
        await this.ensureFolderPath(dir);
        const targetPath = (0, import_obsidian10.normalizePath)(`${dir}/${data.slug}.md`);
        if (this.app.vault.getAbstractFileByPath(targetPath)) {
          throw new Error(`\u76EE\u6807\u6587\u4EF6\u5DF2\u5B58\u5728\uFF1A${targetPath}`);
        }
        const frontmatter = buildPostFrontmatter(data);
        const body = BODY_TEMPLATES[data.template]?.body || "";
        const content = `${frontmatter}

${body}`;
        const file = await this.app.vault.create(targetPath, content);
        clearNewPostDraft();
        new import_obsidian10.Notice(`\u5DF2\u521B\u5EFA\u6587\u7AE0\uFF1A${targetPath}`);
        await this.app.workspace.getLeaf("tab").openFile(file);
      },
      getNewPostDraft()
    ).open();
  }
  syncEditorBanners() {
    syncEditorBanners(this);
  }
  removeAllBanners() {
    removeAllBanners();
  }
};
if (module.exports && module.exports.default) module.exports = module.exports.default;
