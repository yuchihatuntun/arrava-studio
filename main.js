const {
    Plugin,
    ItemView,
    Modal,
    Notice,
    TFile,
    TFolder,
    FuzzySuggestModal,
    Menu,
    normalizePath,
    setIcon,
} = require("obsidian");
const { Decoration, ViewPlugin, WidgetType } = require("@codemirror/view");
const { RangeSetBuilder } = require("@codemirror/state");

class CodeTitleWidget extends WidgetType {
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
}

function buildLiveDecorations(view) {
    const builder = new RangeSetBuilder();
    const doc = view.state.doc;

    let inCallout = null; // "note" | "tip" | ...
    let codeMeta = null;  // { lang, title, highlights, collapses }
    let codeLineIndex = 0;

    for (let i = 1; i <= doc.lines; i++) {
        const line = doc.line(i);
        const text = line.text;
        const trimmed = text.trim();

        // 1) 处理代码块围栏 ```
        if (trimmed.startsWith("```")) {
            if (!codeMeta) {
                const parsed = parseCodeMeta(trimmed);
                codeMeta = parsed || { lang: "", title: "", highlights: new Set(), collapses: new Set() };
                codeLineIndex = 0;
                if (codeMeta.title) {
                    builder.add(
                        line.from,
                        line.from,
                        Decoration.widget({
                            widget: new CodeTitleWidget(codeMeta.title, codeMeta.lang),
                            side: -1,
                        }),
                    );
                }
            } else {
                codeMeta = null;
                codeLineIndex = 0;
            }
            continue;
        }

        // 2) 代码块内部行高亮 / 折叠提示
        if (codeMeta) {
            codeLineIndex++;
            const cls = [];
            if (codeMeta.highlights.has(codeLineIndex)) cls.push("arrava-lp-code-hl");
            if (codeMeta.collapses.has(codeLineIndex)) cls.push("arrava-lp-code-collapse");
            if (cls.length) {
                builder.add(line.from, line.from, Decoration.line({ class: cls.join(" ") }));
            }
            continue;
        }

        // 3) 处理 :::note ... ::: 提示框
        if (!inCallout) {
            const openMatch = trimmed.match(/^:::(note|tip|important|warning|caution)(?:\[[^\]]*\])?\s*$/i);
            if (openMatch) {
                inCallout = openMatch[1].toLowerCase();
                builder.add(
                    line.from,
                    line.from,
                    Decoration.line({
                        class: `arrava-lp-callout arrava-lp-callout-start arrava-lp-${inCallout}`,
                    }),
                );
            }
        } else {
            if (trimmed === ":::") {
                builder.add(
                    line.from,
                    line.from,
                    Decoration.line({
                        class: `arrava-lp-callout arrava-lp-callout-end arrava-lp-${inCallout}`,
                    }),
                );
                inCallout = null;
            } else {
                builder.add(
                    line.from,
                    line.from,
                    Decoration.line({
                        class: `arrava-lp-callout arrava-lp-${inCallout}`,
                    }),
                );
            }
        }
    }

    return builder.finish();
}

const arravaLivePreviewPlugin = ViewPlugin.fromClass(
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
    { decorations: (v) => v.decorations },
);

const VIEW_TYPE = "arrava-home-view";
const POSTS_DIR = "src/content/posts";
const IMAGES_DIR = "src/assets/images";

// 解析 "{3-4,7}" 为 Set([3, 4, 7])
function parseLineRanges(spec) {
    const set = new Set();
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

// 解析 Expressive Code 围栏首行元数据
function parseCodeMeta(headerLine) {
    const m = (headerLine || "").trim().match(/^```(\S*)(.*)$/);
    if (!m) return null;
    const lang = m[1] || "";
    const rest = m[2] || "";
    const titleMatch = rest.match(/title="([^"]+)"/);
    const collapseMatch = rest.match(/collapse=\{([^}]+)\}/);
    // 匹配独立的 {3-4}（排除 collapse={...}）
    const restNoCollapse = rest.replace(/collapse=\{[^}]+\}/g, "");
    const hlMatch = restNoCollapse.match(/\{([^}]+)\}/);

    if (!titleMatch && !collapseMatch && !hlMatch) return null;
    return {
        lang,
        title: titleMatch ? titleMatch[1] : "",
        highlights: parseLineRanges(hlMatch ? hlMatch[1] : ""),
        collapses: parseLineRanges(collapseMatch ? collapseMatch[1] : ""),
    };
}

const CALLOUT_LABELS = {
    note: "NOTE",
    tip: "TIP",
    important: "IMPORTANT",
    warning: "WARNING",
    caution: "CAUTION",
};

// 解析 frontmatter 中的相对图片路径为 Obsidian 可显示 URL
function resolveImageUrl(app, mdFile, rawPath) {
    if (!rawPath || typeof rawPath !== "string") return "";
    if (/^https?:\/\//.test(rawPath)) return rawPath;
    const clean = rawPath.replace(/^["']|["']$/g, "").trim();
    const dirParts = mdFile.parent ? mdFile.parent.path.split("/").filter(Boolean) : [];
    for (const part of clean.split("/")) {
        if (part === "..") dirParts.pop();
        else if (part !== "." && part !== "") dirParts.push(part);
    }
    const target = app.vault.getAbstractFileByPath(normalizePath(dirParts.join("/")));
    return target instanceof TFile ? app.vault.getResourcePath(target) : "";
}

// 计算从文章目录到图片文件的相对路径（如 ../../assets/images/cover-01.png）
function getRelativePath(fromDir, toPath) {
    const fromParts = fromDir.split("/").filter(Boolean);
    const toParts = toPath.split("/").filter(Boolean);
    let i = 0;
    while (i < fromParts.length && i < toParts.length && fromParts[i] === toParts[i]) i++;
    const ups = new Array(fromParts.length - i).fill("..");
    return [...ups, ...toParts.slice(i)].join("/");
}

function formatDate(val) {
    if (!val) return "";
    const str = String(val).slice(0, 10).replace(/-/g, "/");
    return str.replace(/\/0(\d)/g, "/$1");
}

// 发布前健康检查项（Home 页状态点与筛选共用）
const HEALTH_META = {
    "missing-cover": { label: "缺少封面", color: "#fbbf24" },
    "missing-description": { label: "缺少 description", color: "#60a5fa" },
    "broken-cover": { label: "cover 路径失效（图片被删或改名）", color: "#f87171" },
    "invalid-date": { label: "published 日期格式异常", color: "#c084fc" },
};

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

function getDisplayFolder(file) {
    const rel = file.parent?.path || "";
    if (rel.startsWith("src/content/")) return rel.slice("src/content/".length);
    return rel || "posts";
}

function getPostRoute(file) {
    const folder = getDisplayFolder(file);
    return `/${folder}/${file.basename}`;
}

// 分类 / 标签胶囊的随机配色方案（按文字哈希取色，保证刷新后颜色稳定）
const PILL_PALETTE = [
    "#3b82f6", // 蓝
    "#8b5cf6", // 紫
    "#ec4899", // 粉
    "#f97316", // 橙
    "#f59e0b", // 琥珀
    "#10b981", // 绿
    "#14b8a6", // 青绿
    "#06b6d4", // 青
    "#6366f1", // 靛
    "#ef4444", // 红
    "#84cc16", // 柠檬绿
    "#d946ef", // 洋红
];

function pillColorFor(text) {
    const str = String(text || "");
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    }
    return PILL_PALETTE[hash % PILL_PALETTE.length];
}

// 新建文章的正文起始模板
const BODY_TEMPLATES = {
    blank: {
        label: "空白正文",
        body: "",
    },
    tutorial: {
        label: "技术教程框架（背景 / 步骤 / 总结）",
        body: `## 背景\n\n在这里写清楚问题背景与动机。\n\n:::note\n补充说明：可以在这里放前置知识或注意事项。\n:::\n\n## 步骤\n\n1. 准备环境\n2. 实现核心功能\n3. 验证结果\n\n## 总结\n\n回顾关键点与后续可优化的方向。\n`,
    },
    reading: {
        label: "读书笔记框架",
        body: `## 核心观点\n\n- 观点一\n- 观点二\n\n## 摘录与思考\n\n> 在这里摘录原文，并写下自己的理解。\n\n:::tip\n可以记录一个让你印象最深的案例。\n:::\n\n## 行动清单\n\n- [ ] 待实践的事项\n`,
    },
    experiment: {
        label: "实验记录框架",
        body: `## 实验目标\n\n要验证的假设与目标。\n\n## 环境与配置\n\n- 环境：\n- 版本：\n- 关键配置：\n\n## 过程记录\n\n:::warning\n注意记录异常现象与失败尝试。\n:::\n\n## 结果与分析\n\n在这里填写数据与结论。\n\n## 结论\n\n总结实验结论与后续计划。\n`,
    },
};

// 未创建的草稿暂存（关闭弹窗后下次自动恢复）
let newPostDraftCache = null;

function slugifyTitle(text) {
    return String(text || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^\p{L}\p{N}._-]+/gu, "")
        .replace(/-+/g, "-")
        .replace(/^[-._]+|[-._]+$/g, "");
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

class NewPostModal extends Modal {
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
        const today = toDateInputString(new Date());

        // 读取现有文章，提取分类 / 常用标签 / 子文件夹 / 封面图库
        const postFiles = app.vault
            .getMarkdownFiles()
            .filter((f) => f.path.startsWith(POSTS_DIR + "/"));
        const categorySet = new Set();
        const tagCounts = new Map();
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
        const commonTags = [...tagCounts.entries()]
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8)
            .map(([t]) => t);
        const folders = app.vault
            .getAllLoadedFiles()
            .filter((f) => f instanceof TFolder && f.path.startsWith(POSTS_DIR + "/"))
            .map((f) => f.path.slice(POSTS_DIR.length + 1))
            .sort((a, b) => a.localeCompare(b));
        const imageFiles = app.vault
            .getFiles()
            .filter((f) => f.path.startsWith(IMAGES_DIR + "/") && /\.(png|jpe?g|webp|gif)$/i.test(f.name))
            .sort((a, b) => a.path.localeCompare(b.path));

        contentEl.createEl("h3", { text: "新建博客文章" });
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

        // ======================= 左栏：配置表单 =======================

        // ---- 基础信息 ----
        const basicSec = makeSection("基础信息");
        const titleField = makeField("标题（title）*", basicSec);
        const titleInput = titleField.createEl("input", {
            type: "text",
            cls: "arrava-input",
            placeholder: "文章标题",
        });
        titleInput.value = d.title || "";

        const slugField = makeField("文件名（slug）", basicSec);
        const slugInput = slugField.createEl("input", {
            type: "text",
            cls: "arrava-input",
            placeholder: "my-note（由标题自动生成，可手动修改）",
        });
        slugInput.value = d.slug || "";
        const slugHint = slugField.createDiv("arrava-newpost-hint");

        const folderField = makeField("存放目录（子文件夹）", basicSec);
        const folderSelect = folderField.createEl("select", { cls: "dropdown" });
        folderSelect.createEl("option", { value: "", text: "posts（根目录）" });
        folders.forEach((f) => folderSelect.createEl("option", { value: f, text: f }));
        folderSelect.createEl("option", { value: "__new__", text: "＋ 新建子文件夹…" });
        const folderNewWrap = folderField.createDiv("arrava-newpost-subfield hidden");
        const folderNewInput = folderNewWrap.createEl("input", {
            type: "text",
            cls: "arrava-input",
            placeholder: "子文件夹路径（如 notes 或 notes/astro）",
        });
        const cachedFolder = String(d.subFolder || "");
        const folderIsNew =
            Boolean(d.folderIsNew) || (Boolean(cachedFolder) && !folders.includes(cachedFolder));
        if (folderIsNew) {
            folderSelect.value = "__new__";
            folderNewInput.value = cachedFolder;
            folderNewWrap.removeClass("hidden");
        } else {
            folderSelect.value = cachedFolder;
        }

        const descField = makeField("摘要（description）", basicSec);
        const descInput = descField.createEl("textarea", {
            cls: "arrava-input",
            attr: { rows: "3", placeholder: "写一段 40～100 字的摘要，方便首页卡片展示与搜索索引" },
        });
        descInput.value = d.description || "";
        const descCount = descField.createDiv("arrava-newpost-hint");

        // ---- 分类与标签 ----
        const catSec = makeSection("分类与标签");
        const catField = makeField("分类（category）", catSec);
        const catSelect = catField.createEl("select", { cls: "dropdown" });
        catSelect.createEl("option", { value: "", text: "（不设置分类）" });
        categories.forEach((c) => catSelect.createEl("option", { value: c, text: c }));
        catSelect.createEl("option", { value: "__new__", text: "＋ 新建分类…" });
        const catNewWrap = catField.createDiv("arrava-newpost-subfield hidden");
        const catNewInput = catNewWrap.createEl("input", {
            type: "text",
            cls: "arrava-input",
            placeholder: "输入新分类名称",
        });
        const defaultCategory = d.category !== undefined
            ? String(d.category || "")
            : categories.includes("随笔")
                ? "随笔"
                : "";
        const catIsNew =
            Boolean(d.categoryIsNew) || (Boolean(defaultCategory) && !categories.includes(defaultCategory));
        if (catIsNew) {
            catSelect.value = "__new__";
            catNewInput.value = defaultCategory;
            catNewWrap.removeClass("hidden");
        } else {
            catSelect.value = defaultCategory;
        }

        const tagsField = makeField("标签（tags）", catSec);
        const tagsBox = tagsField.createDiv("arrava-tags-box");
        const tagsList = tagsBox.createDiv("arrava-tags-list");
        const tagsInput = tagsBox.createEl("input", {
            type: "text",
            cls: "arrava-tags-input",
            attr: { placeholder: "输入标签后按回车或逗号添加" },
        });
        const tagSuggestWrap = tagsField.createDiv("arrava-tag-suggestions");

        // ---- 发布控制 ----
        const publishSec = makeSection("发布控制");
        const pubField = makeField("发布日期（published）", publishSec);
        const pubInput = pubField.createEl("input", { type: "date", cls: "arrava-input" });
        pubInput.value = d.published || today;

        const draftRow = publishSec.createDiv("arrava-newpost-switch-row");
        const draftSwitch = draftRow.createEl("label", { cls: "arrava-switch" });
        const draftInput = draftSwitch.createEl("input", { type: "checkbox" });
        draftSwitch.createEl("span", { cls: "arrava-switch-slider" });
        draftRow.createSpan({
            cls: "arrava-newpost-switch-text",
            text: "草稿状态（draft，默认开启，防止误发布）",
        });
        draftInput.checked = d.draft !== undefined ? Boolean(d.draft) : true;

        // ---- 封面与正文模板 ----
        const mediaSec = makeSection("封面与正文模板");
        const coverField = makeField("封面图（cover，可选）", mediaSec);
        const coverInput = coverField.createEl("input", {
            type: "text",
            cls: "arrava-input",
            placeholder: "留空，或从下方图库选择 / 拖入本地图片 / 手动填写路径",
        });
        coverInput.value = d.cover || "";

        const coverBox = coverField.createDiv("arrava-cover-box");
        const coverPreview = coverBox.createDiv("arrava-cover-preview");
        const coverClear = coverBox.createEl("button", {
            type: "button",
            cls: "arrava-cover-clear",
            text: "清除封面",
        });
        const coverHint = coverField.createDiv("arrava-newpost-hint");
        const thumbWrap = coverField.createDiv("arrava-cover-grid");
        if (imageFiles.length === 0) {
            coverField.createDiv({
                cls: "arrava-newpost-hint",
                text: `暂无图片，把图片放入 ${IMAGES_DIR} 后重新打开此弹窗即可选择`,
            });
        }
        const thumbs = [];
        for (const img of imageFiles) {
            const thumbBtn = thumbWrap.createEl("button", {
                type: "button",
                cls: "arrava-cover-thumb",
                attr: { title: img.path },
            });
            thumbBtn.createEl("img", {
                attr: { src: app.vault.getResourcePath(img), alt: img.name, loading: "lazy" },
            });
            thumbBtn.onclick = () => {
                coverInput.value = getRelativePath(getPostDir(), img.path);
                refresh();
            };
            thumbs.push({ img, btn: thumbBtn });
        }

        const tplField = makeField("正文起始模板", mediaSec);
        const tplSelect = tplField.createEl("select", { cls: "dropdown" });
        for (const [key, tpl] of Object.entries(BODY_TEMPLATES)) {
            tplSelect.createEl("option", { value: key, text: tpl.label });
        }
        tplSelect.value = d.template && BODY_TEMPLATES[d.template] ? d.template : "blank";

        // ---- 更多设置 ----
        const more = formCol.createEl("details", { cls: "arrava-newpost-more" });
        more.createEl("summary", { text: "更多设置（updated / lang）" });
        const moreBody = more.createDiv("arrava-newpost-more-body");
        const updField = makeField("更新日期（updated，可选）", moreBody);
        const updInput = updField.createEl("input", { type: "date", cls: "arrava-input" });
        updInput.value = d.updated || "";
        const langField = makeField("语言（lang，可选，留空跟随站点）", moreBody);
        const langInput = langField.createEl("input", {
            type: "text",
            cls: "arrava-input",
            placeholder: "zh_CN",
        });
        langInput.value = d.lang || "";

        // ======================= 右栏：实时预览 =======================

        const cardBlock = previewCol.createDiv("arrava-preview-block");
        cardBlock.createDiv({ cls: "arrava-preview-block-title", text: "Home 卡片预览" });
        const previewCardHost = cardBlock.createDiv("arrava-preview-card-host");

        const pathBlock = previewCol.createDiv("arrava-preview-block");
        pathBlock.createDiv({ cls: "arrava-preview-block-title", text: "落地路径与路由" });
        const previewFileEl = pathBlock.createDiv("arrava-preview-path");
        const previewRouteEl = pathBlock.createDiv("arrava-preview-path");

        const fmBlock = previewCol.createDiv("arrava-preview-block");
        const fmDetails = fmBlock.createEl("details", { cls: "arrava-preview-fm", attr: { open: "" } });
        fmDetails.createEl("summary", { text: "Frontmatter 预览（只读）" });
        const fmPre = fmDetails.createEl("pre", { cls: "arrava-preview-yaml" });

        // ---- 底部操作栏 ----
        const footer = contentEl.createDiv("arrava-newpost-footer");
        const statusEl = footer.createDiv("arrava-newpost-status");
        const actions = footer.createDiv("arrava-newpost-actions");
        const cancelBtn = actions.createEl("button", { type: "button", text: "取消" });
        const createBtn = actions.createEl("button", { type: "button", text: "确认创建", cls: "mod-cta" });

        // ======================= 状态与校验 =======================

        const getSubFolder = () => {
            if (folderSelect.value === "__new__") {
                return folderNewInput.value.trim().replace(/^\/+|\/+$/g, "");
            }
            return folderSelect.value;
        };
        const getPostDir = () => {
            const sub = getSubFolder();
            return sub ? normalizePath(`${POSTS_DIR}/${sub}`) : POSTS_DIR;
        };
        const getCategory = () => {
            if (catSelect.value === "__new__") return catNewInput.value.trim();
            return catSelect.value;
        };
        const getData = () => {
            const title = titleInput.value.trim();
            const slug = slugInput.value.trim();
            const sub = getSubFolder();
            const dir = sub ? normalizePath(`${POSTS_DIR}/${sub}`) : POSTS_DIR;
            const path = normalizePath(`${dir}/${slug || "untitled"}.md`);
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
                template: tplSelect.value,
            };
        };
        const validate = (data) => {
            const errors = [];
            const titleValid = Boolean(data.title);
            const slugValid = /^[\p{L}\p{N}][\p{L}\p{N}._-]*$/u.test(data.slug);
            const sub = data.subFolder;
            const folderValid = !sub || (!sub.split("/").some((p) => !p || p === "." || p === "..") && !/[\\:*?"<>|]/.test(sub));
            const categoryValid = !(catSelect.value === "__new__" && !data.category);
            const publishedValid = isValidPublishedDate(data.published);
            const updatedValid = !data.updated || isValidPublishedDate(data.updated);
            const coverUrl = data.cover
                ? resolveImageUrl(app, { parent: { path: data.dir } }, data.cover)
                : "";
            const coverValid = !data.cover || Boolean(coverUrl);
            const collision = Boolean(app.vault.getAbstractFileByPath(data.path));
            if (!titleValid) errors.push("请填写文章标题");
            if (!slugValid) errors.push("文件名（slug）不合法：仅允许中文、字母、数字、-、_、.，且不能包含空格、斜杠、冒号、问号等字符");
            if (!folderValid) errors.push("存放目录不合法");
            if (!categoryValid) errors.push("请输入新分类名称");
            if (!publishedValid) errors.push("published 日期格式异常");
            if (!updatedValid) errors.push("updated 日期格式异常");
            if (!coverValid) errors.push("封面路径无效：未找到图片");
            if (collision) errors.push(`目标文件已存在：${data.path}`);
            return { errors, titleValid, slugValid, folderValid, categoryValid, publishedValid, updatedValid, coverUrl, coverValid, collision };
        };

        // 切换目录时，把相对封面路径重新相对化，避免图片失效
        let lastDir = getPostDir();
        let titleAttempted = false;
        const rebaseCover = () => {
            const newDir = getPostDir();
            if (newDir === lastDir) return;
            const raw = coverInput.value.trim();
            if (raw && !/^https?:\/\//.test(raw)) {
                const oldVaultPath = raw.startsWith("/")
                    ? normalizePath(raw.slice(1))
                    : normalizePath(`${lastDir}/${raw}`);
                if (app.vault.getAbstractFileByPath(oldVaultPath)) {
                    coverInput.value = getRelativePath(newDir, oldVaultPath);
                }
            }
            lastDir = newDir;
        };

        // ---- 标签胶囊 ----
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
                    text: "×",
                    attr: { "aria-label": `移除标签 ${tag}` },
                });
                x.onclick = (e) => {
                    e.stopPropagation();
                    removeTag(tag);
                };
            }
            tagSuggestWrap.empty();
            if (commonTags.length > 0) {
                tagSuggestWrap.createSpan({ cls: "arrava-newpost-hint", text: "常用标签：" });
                for (const tag of commonTags) {
                    const selected = this.tags.includes(tag);
                    const btn = tagSuggestWrap.createEl("button", {
                        type: "button",
                        cls: `arrava-tag-suggestion ${selected ? "is-selected" : ""}`,
                        text: `#${tag}`,
                    });
                    btn.onclick = () => {
                        if (this.tags.includes(tag)) removeTag(tag);
                        else addTag(tag);
                        tagsInput.focus();
                    };
                }
            }
        };

        // ---- 封面预览 / 拖拽上传 ----
        const attachmentDir = (() => {
            const cfg = app.vault.getConfig?.("attachmentFolderPath");
            if (typeof cfg === "string" && cfg && cfg !== "/" && cfg !== "." && cfg !== "./") {
                return normalizePath(cfg.startsWith("/") ? cfg.slice(1) : cfg);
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
                (f) => f.type.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(f.name),
            );
            if (!file) return new Notice("请拖入图片文件（png / jpg / webp / gif）");
            try {
                const buf = await file.arrayBuffer();
                if (!app.vault.getAbstractFileByPath(attachmentDir)) {
                    await app.vault.createFolder(attachmentDir);
                }
                const safeBase = file.name.replace(/[\\/:*?"<>|]/g, "-").replace(/\s+/g, "-");
                let target = normalizePath(`${attachmentDir}/${safeBase}`);
                let i = 1;
                while (app.vault.getAbstractFileByPath(target)) {
                    const dot = safeBase.lastIndexOf(".");
                    const stem = dot > 0 ? safeBase.slice(0, dot) : safeBase;
                    const ext = dot > 0 ? safeBase.slice(dot) : "";
                    target = normalizePath(`${attachmentDir}/${stem}-${i}${ext}`);
                    i++;
                }
                await app.vault.createBinary(target, buf);
                coverInput.value = getRelativePath(getPostDir(), target);
                refresh();
                new Notice(`封面已保存：${target}`);
            } catch (err) {
                new Notice(`封面保存失败：${err?.message || "未知错误"}`);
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
                    text: data.cover ? "未找到图片" : "无封面",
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
            body.createDiv({ cls: "arrava-card-title", text: data.title || "文章标题预览" });
            const pills = body.createDiv("arrava-card-pills");
            const catPill = pills.createSpan({
                cls: "arrava-pill arrava-pill-cat",
                text: data.category || "未分类",
            });
            catPill.style.setProperty("--pill-color", pillColorFor(`cat:${data.category || "未分类"}`));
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
                text: formatDate(data.published) || "-",
            });
            const draftField = body.createDiv("arrava-card-field");
            draftField.createDiv({ cls: "arrava-card-label", text: "Draft" });
            const draftPreviewBtn = draftField.createEl("button", {
                type: "button",
                cls: `arrava-draft-btn ${data.draft ? "is-checked" : ""}`,
                attr: { title: data.draft ? "草稿" : "已发布" },
            });
            if (data.draft) setIcon(draftPreviewBtn, "check");
        };

        // ======================= 刷新与事件绑定 =======================

        const refresh = () => {
            const data = getData();
            const v = validate(data);

            // 摘要字数
            const len = data.description.length;
            descCount.textContent = `${len} 字 · 建议 40～100 字`;
            descCount.toggleClass("is-warn", len > 0 && (len < 40 || len > 100));

            // slug 提示
            if (!v.slugValid) {
                slugHint.textContent = "仅允许中文、字母、数字、-、_、.，不能包含空格、斜杠、冒号、问号等字符";
                slugHint.addClass("is-error");
            } else {
                slugHint.textContent = `将生成：${data.path}`;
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

            // 封面预览与校验
            coverHint.removeClass("is-error");
            coverPreview.empty();
            if (!data.cover) {
                coverPreview.createDiv({
                    cls: "arrava-preview-cover-placeholder",
                    text: "未选择封面（可留空）",
                });
                coverHint.textContent = "支持从图库选择、拖动本地图片到此处，或直接填写相对路径";
            } else if (!v.coverValid) {
                coverPreview.createDiv({ cls: "arrava-cover-invalid", text: "未找到图片" });
                coverHint.textContent = `未找到图片：${data.cover}`;
                coverHint.addClass("is-error");
            } else {
                coverPreview.createEl("img", { attr: { src: v.coverUrl, alt: "封面预览" } });
                coverHint.textContent = `封面：${data.cover}`;
            }
            coverClear.toggleClass("hidden", !data.cover);
            coverField.toggleClass("is-invalid", !v.coverValid);
            thumbs.forEach(({ img, btn }) => {
                const rel = getRelativePath(data.dir, img.path);
                btn.toggleClass("is-selected", data.cover === rel);
            });

            // 标签
            renderTags();

            // 路径与路由
            previewFileEl.setText(`将创建文件：${data.path}`);
            previewRouteEl.setText(`对应博客路由：${data.route}`);

            // Frontmatter 预览
            fmPre.setText(buildPostFrontmatter(data));

            // 卡片预览
            const health = [];
            if (!data.cover) health.push("missing-cover");
            if (!data.description) health.push("missing-description");
            if (data.cover && !v.coverValid) health.push("broken-cover");
            if (!v.publishedValid) health.push("invalid-date");
            renderPreviewCard(data, v.coverUrl, health);

            // 状态提示与按钮
            if (v.errors.length > 0) {
                statusEl.setText(
                    data.title ? v.errors[0] : "填写标题后即可创建；未填标题时点击创建会自动聚焦标题框",
                );
                statusEl.toggleClass("is-error", Boolean(data.title));
            } else {
                statusEl.setText("准备就绪，可以创建");
                statusEl.removeClass("is-error");
            }
            const hasBlockingErrors =
                !v.slugValid || !v.folderValid || !v.categoryValid || !v.publishedValid || !v.updatedValid || !v.coverValid || v.collision;
            createBtn.disabled = Boolean(data.title) && hasBlockingErrors;
            createBtn.toggleClass(
                "is-collision",
                v.collision,
            );
            if (data.title && v.collision) {
                statusEl.setText(`目标文件已存在，请修改 slug 或存放目录：${data.path}`);
                statusEl.addClass("is-error");
            }
            return { data, v };
        };

        // 标题 → 自动 slug（用户手动改过 slug 后不再覆盖）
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

        // 标签输入：回车 / 逗号添加，退格删除
        tagsInput.addEventListener("keydown", (e) => {
            if (e.isComposing) return;
            if (e.key === "Enter" || e.key === "," || e.key === "，") {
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

        // 创建 / 取消
        let submitting = false;
        const handleCreate = async () => {
            if (submitting) return;
            titleAttempted = true;
            const { data, v } = refresh();
            if (!data.title) {
                titleInput.focus();
                statusEl.setText("请先填写文章标题");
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
            createBtn.setText("创建中…");
            try {
                await this.onSubmit(data);
                this.created = true;
                newPostDraftCache = null;
                this.close();
            } catch (err) {
                submitting = false;
                createBtn.disabled = false;
                createBtn.setText("确认创建");
                statusEl.setText(`创建失败：${err?.message || err}`);
                statusEl.addClass("is-error");
                new Notice(`创建失败：${err?.message || err}`);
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

        // 供 onClose 暂存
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
            template: tplSelect.value,
        });

        refresh();
        titleInput.focus();
    }

    onClose() {
        if (!this.created && this.getCachedState) {
            const state = this.getCachedState();
            const hasContent =
                Boolean(state.title || state.description || state.cover) ||
                state.tags.length > 0;
            if (hasContent) {
                newPostDraftCache = state;
                new Notice("已暂存未创建的草稿，下次新建时会自动恢复");
            }
        }
        this.contentEl.empty();
    }
}

class CoverPickerModal extends FuzzySuggestModal {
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
}

class MoveRenamePostModal extends Modal {
    constructor(app, file, onSubmit) {
        super(app);
        this.file = file;
        this.onSubmit = onSubmit;
    }
    onOpen() {
        const { contentEl } = this;
        contentEl.createEl("h3", { text: "重命名 / 移动文章" });

        const parentPath = this.file.parent?.path || "";
        const currentSub = parentPath.startsWith(POSTS_DIR + "/")
            ? parentPath.slice(POSTS_DIR.length + 1)
            : "";

        const nameInput = contentEl.createEl("input", {
            type: "text",
            placeholder: "文件名（不含 .md）",
        });
        nameInput.value = this.file.basename;
        nameInput.style.cssText = "width:100%;margin-bottom:8px;";

        const folderInput = contentEl.createEl("input", {
            type: "text",
            placeholder: "子文件夹（留空表示 posts 根目录，如 notes）",
        });
        folderInput.value = currentSub;
        folderInput.style.cssText = "width:100%;margin-bottom:8px;";

        const preview = contentEl.createDiv();
        preview.style.cssText =
            "font-size:11px;color:var(--text-muted);margin-bottom:12px;word-break:break-all;";

        const getTarget = () => {
            const name = nameInput.value.trim().replace(/\.md$/i, "");
            const sub = folderInput.value.trim().replace(/^\/+|\/+$/g, "");
            return { name, sub, path: `${POSTS_DIR}/${sub ? sub + "/" : ""}${name}.md` };
        };
        const updatePreview = () => {
            const { path } = getTarget();
            preview.textContent = `目标路径：${path}`;
        };
        nameInput.oninput = updatePreview;
        folderInput.oninput = updatePreview;
        updatePreview();

        const actions = contentEl.createDiv();
        actions.style.cssText = "display:flex;justify-content:flex-end;gap:8px;";
        const cancel = actions.createEl("button", { text: "取消" });
        cancel.onclick = () => this.close();
        const ok = actions.createEl("button", { text: "确认移动", cls: "mod-cta" });
        ok.onclick = () => {
            const { name, sub } = getTarget();
            if (!name) return new Notice("请输入文件名");
            if (/[\\/:*?"<>|]/.test(name)) return new Notice("文件名包含非法字符");
            if (sub.split("/").some((p) => p === ".." || p === ".")) {
                return new Notice("子文件夹路径无效");
            }
            this.onSubmit(name, sub);
            this.close();
        };
    }
    onClose() {
        this.contentEl.empty();
    }
}

class ConfirmModal extends Modal {
    constructor(app, opts) {
        super(app);
        this.opts = opts;
    }
    onOpen() {
        const { contentEl } = this;
        contentEl.createEl("h3", { text: this.opts.title || "确认" });
        contentEl.createEl("p", { text: this.opts.message || "" });

        const actions = contentEl.createDiv();
        actions.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:16px;";
        const cancel = actions.createEl("button", { text: "取消" });
        cancel.onclick = () => this.close();
        const ok = actions.createEl("button", {
            text: this.opts.confirmText || "确认",
            cls: this.opts.danger ? "mod-warning" : "mod-cta",
        });
        ok.onclick = () => {
            this.close();
            this.opts.onConfirm?.();
        };
    }
    onClose() {
        this.contentEl.empty();
    }
}

class ArravaHomeView extends ItemView {
    constructor(leaf, plugin) {
        super(leaf);
        this.plugin = plugin;
        this.sortBy = "date-desc"; // date-desc | date-asc | title-asc | title-desc
        this.groupBy = "folder"; // folder | category | none
        this.filterMode = "all"; // all | draft | published | has-cover | no-cover | no-description | broken-cover | invalid-date
        this.activeTag = "";
        this.activeCategory = "";
        this.searchQuery = "";
        this.showSearch = false;
        this.openPopover = null; // sort | group | filter | props | null
        this.props = {
            path: true,
            date: true,
            draft: true,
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
        const files = this.app.vault
            .getMarkdownFiles()
            .filter((f) => f.path.startsWith(POSTS_DIR + "/"));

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
                category: String(fm.category || "未分类"),
                tags: Array.isArray(fm.tags) ? fm.tags.map(String) : [],
                cover,
                coverUrl,
                description,
                dateValid,
                health,
                folder: getDisplayFolder(file),
                route: getPostRoute(file),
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

        // 左侧：视图标题 + 结果数
        const left = bar.createDiv("arrava-toolbar-left");
        const titleBtn = left.createDiv("arrava-view-title");
        const gridIcon = titleBtn.createSpan();
        setIcon(gridIcon, "layout-grid");
        titleBtn.createSpan({ text: "Posts" });
        left.createSpan({ text: `${totalCount} 个结果`, cls: "arrava-result-count" });

        // 当前激活的标签 / 分类筛选
        const activeFilters = [];
        if (this.activeCategory) {
            activeFilters.push({
                label: `分类：${this.activeCategory}`,
                clear: () => {
                    this.activeCategory = "";
                },
            });
        }
        if (this.activeTag) {
            activeFilters.push({
                label: `#${this.activeTag}`,
                clear: () => {
                    this.activeTag = "";
                },
            });
        }
        if (activeFilters.length > 0) {
            const chips = left.createDiv("arrava-filter-chips");
            activeFilters.forEach((f) => {
                const chip = chips.createEl("button", {
                    cls: "arrava-filter-chip",
                    text: `${f.label} ×`,
                    attr: { title: "点击清除该筛选" },
                });
                chip.onclick = (e) => {
                    e.stopPropagation();
                    f.clear();
                    this.render();
                };
            });
        }

        // 右侧：排序 / 分组 / 筛选 / 属性 / 搜索 / 新建
        const right = bar.createDiv("arrava-toolbar-right");

        const makeMenuBtn = (id, iconName, label, active, options, onSelect) => {
            const anchor = right.createDiv("arrava-popover-anchor");
            const btn = anchor.createEl("button", {
                cls: `arrava-tool-btn ${active || this.openPopover === id ? "is-active" : ""}`,
            });
            const ic = btn.createSpan();
            setIcon(ic, iconName);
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
                        cls: `arrava-popover-item ${opt.selected ? "is-selected" : ""}`,
                    });
                    item.createSpan({ text: opt.label });
                    if (opt.selected) {
                        const check = item.createSpan();
                        setIcon(check, "check");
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
            "排序",
            this.sortBy !== "date-desc",
            [
                { value: "date-desc", label: "日期：新 → 旧", selected: this.sortBy === "date-desc" },
                { value: "date-asc", label: "日期：旧 → 新", selected: this.sortBy === "date-asc" },
                { value: "title-asc", label: "标题：A → Z", selected: this.sortBy === "title-asc" },
                { value: "title-desc", label: "标题：Z → A", selected: this.sortBy === "title-desc" },
            ],
            (v) => (this.sortBy = v),
        );

        makeMenuBtn(
            "group",
            "rows-3",
            "分组",
            this.groupBy !== "folder",
            [
                { value: "folder", label: "按文件夹", selected: this.groupBy === "folder" },
                { value: "category", label: "按分类", selected: this.groupBy === "category" },
                { value: "none", label: "不分组", selected: this.groupBy === "none" },
            ],
            (v) => (this.groupBy = v),
        );

        makeMenuBtn(
            "filter",
            "list-filter",
            "筛选",
            this.filterMode !== "all",
            [
                { value: "all", label: "全部文章", selected: this.filterMode === "all" },
                { value: "draft", label: "仅草稿", selected: this.filterMode === "draft" },
                { value: "published", label: "仅已发布", selected: this.filterMode === "published" },
                { value: "has-cover", label: "仅有封面", selected: this.filterMode === "has-cover" },
                { value: "no-cover", label: "无封面", selected: this.filterMode === "no-cover" },
                { value: "no-description", label: "无简介", selected: this.filterMode === "no-description" },
                { value: "broken-cover", label: "路径失效", selected: this.filterMode === "broken-cover" },
                { value: "invalid-date", label: "日期异常", selected: this.filterMode === "invalid-date" },
            ],
            (v) => (this.filterMode = v),
        );

        makeMenuBtn(
            "props",
            "list",
            "属性",
            false,
            [
                { value: "path", label: "显示 Path", selected: this.props.path },
                { value: "date", label: "显示 Date", selected: this.props.date },
                { value: "draft", label: "显示 Draft", selected: this.props.draft },
            ],
            (v) => {
                this.props[v] = !this.props[v];
            },
        );

        // 搜索按钮 / 输入框
        const searchWrap = right.createDiv("arrava-search-wrap");
        if (this.showSearch) {
            const input = searchWrap.createEl("input", {
                type: "text",
                placeholder: "搜标题、路径、标签...",
                cls: "arrava-search-input",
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
            cls: `arrava-tool-btn ${this.showSearch ? "is-active" : ""}`,
        });
        const sIcon = searchBtn.createSpan();
        setIcon(sIcon, "search");
        searchBtn.createSpan({ text: "搜索" });
        searchBtn.onclick = () => {
            this.showSearch = !this.showSearch;
            if (!this.showSearch) this.searchQuery = "";
            this.render();
        };

        // + 新建
        const newBtn = right.createEl("button", { cls: "arrava-tool-btn is-primary" });
        const pIcon = newBtn.createSpan();
        setIcon(pIcon, "plus");
        newBtn.createSpan({ text: "新建" });
        newBtn.onclick = () => this.plugin.openNewPostModal();
    }

    renderGroups(container, items) {
        container.empty();
        if (items.length === 0) {
            container.createDiv({ text: "没有符合条件的文章", cls: "arrava-empty" });
            return;
        }

        const groupMap = new Map();
        for (const item of items) {
            const key =
                this.groupBy === "folder"
                    ? item.folder
                    : this.groupBy === "category"
                        ? item.category
                        : "__all__";
            if (!groupMap.has(key)) groupMap.set(key, []);
            groupMap.get(key).push(item);
        }

        for (const [groupKey, list] of groupMap.entries()) {
            const groupEl = container.createDiv("arrava-group");
            if (this.groupBy !== "none") {
                const header = groupEl.createDiv("arrava-group-header");
                header.createSpan({
                    text: this.groupBy === "folder" ? "文件夹" : "分类",
                    cls: "arrava-group-prefix",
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
                    const menu = new Menu();
                    menu.addItem((mi) =>
                        mi.setTitle("打开编辑")
                            .setIcon("pencil")
                            .onClick(() => this.app.workspace.getLeaf("tab").openFile(item.file)),
                    );
                    menu.addSeparator();
                    menu.addItem((mi) =>
                        mi.setTitle("更换封面")
                            .setIcon("image")
                            .onClick(() => this.plugin.pickCoverForFile(item.file)),
                    );
                    menu.addItem((mi) =>
                        mi.setTitle("复制文章路由")
                            .setIcon("copy")
                            .onClick(() => this.plugin.copyPostRoute(item.route)),
                    );
                    menu.addItem((mi) =>
                        mi.setTitle(item.draft ? "切换为已发布" : "切换为草稿")
                            .setIcon(item.draft ? "send" : "file-pen-line")
                            .onClick(() => this.plugin.togglePostDraft(item.file)),
                    );
                    menu.addItem((mi) =>
                        mi.setTitle("重命名 / 移动到子文件夹")
                            .setIcon("folder-input")
                            .onClick(() => this.plugin.renameOrMovePost(item.file)),
                    );
                    menu.addItem((mi) =>
                        mi.setTitle("在文件管理器中定位")
                            .setIcon("folder-open")
                            .onClick(() => this.plugin.revealPostInExplorer(item.file)),
                    );
                    menu.addSeparator();
                    menu.addItem((mi) =>
                        mi.setTitle("删除文章")
                            .setIcon("trash-2")
                            .onClick(() => this.plugin.deletePost(item.file)),
                    );
                    menu.showAtMouseEvent(e);
                });

                // 封面
                const coverWrap = card.createDiv("arrava-card-cover-wrap");
                const coverUrl = item.coverUrl;
                if (coverUrl) {
                    coverWrap.createEl("img", {
                        attr: { src: coverUrl, alt: item.title },
                        cls: "arrava-card-cover",
                    });
                }
                // 发布前健康检查状态点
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

                // 分类 / 标签胶囊：点击直接筛选
                const pills = body.createDiv("arrava-card-pills");
                const catPill = pills.createEl("button", {
                    cls: `arrava-pill arrava-pill-cat ${this.activeCategory === item.category ? "is-active" : ""}`,
                    text: item.category,
                    attr: { title: `按分类筛选：${item.category}` },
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
                        attr: { title: `按标签筛选：#${tag}` },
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
                        attr: { title: item.draft ? "点击取消草稿" : "点击设为草稿" },
                    });
                    if (item.draft) setIcon(btn, "check");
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
        if (countEl) countEl.textContent = `${items.length} 个结果`;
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
}

module.exports = class ArravaStudioPlugin extends Plugin {
    async onload() {
        this.registerView(VIEW_TYPE, (leaf) => new ArravaHomeView(leaf, this));
        // 实时预览 / 源码编辑模式下的代码块标题与提示框装饰
        this.registerEditorExtension(arravaLivePreviewPlugin);

        // 左侧边栏快捷图标：一键在主区域新标签页打开 Home
        this.addRibbonIcon("layout-grid", "打开 Arrava Home", () => {
            this.activateHomeTab();
        });

        this.addCommand({
            id: "open-arrava-home",
            name: "打开 Home 文章画廊标签页",
            callback: () => this.activateHomeTab(),
        });

        this.addCommand({
            id: "new-arrava-post",
            name: "新建博客文章",
            callback: () => this.openNewPostModal(),
        });

        this.addCommand({
            id: "pick-arrava-cover",
            name: "为当前文章选择封面图",
            callback: () => {
                const active = this.app.workspace.getActiveFile();
                if (!active) return new Notice("请先打开一篇文章");
                this.pickCoverForFile(active);
            },
        });

        this.registerEvent(this.app.workspace.on("active-leaf-change", () => this.syncEditorBanners()));
        this.registerEvent(this.app.workspace.on("layout-change", () => this.syncEditorBanners()));
        this.registerEvent(this.app.metadataCache.on("changed", () => this.syncEditorBanners()));
        this.app.workspace.onLayoutReady(() => this.syncEditorBanners());
        this.syncEditorBanners();

        // 主编辑区出现空白新标签页时，自动替换为 Arrava Home
        this.registerEvent(this.app.workspace.on("layout-change", () => this.replaceEmptyTabs()));
        this.registerEvent(this.app.workspace.on("active-leaf-change", () => this.replaceEmptyTabs()));
        this.app.workspace.onLayoutReady(() => this.replaceEmptyTabs());

        // 1) :::note 提示框 & Expressive Code 代码块增强（阅读视图生效）
        this.registerMarkdownPostProcessor((el, ctx) => {
            // --- A. 处理 :::note ... ::: ---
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

            // --- B. 处理 Expressive Code 围栏元数据 ---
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
                    summary.textContent = `展开第 ${start}–${end} 行（${end - start + 1} 行已折叠）`;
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

        // 2) 自定义快捷片段命令（在「设置 → 快捷键」里搜 Arrava 绑定按键）
        const snippets = [
            {
                id: "snippet-note",
                name: "插入提示框 :::note",
                build: (sel) => `:::note\n${sel || "在这里写提示内容"}\n:::\n`,
            },
            {
                id: "snippet-tip",
                name: "插入提示框 :::tip",
                build: (sel) => `:::tip\n${sel || "在这里写技巧内容"}\n:::\n`,
            },
            {
                id: "snippet-warning",
                name: "插入提示框 :::warning",
                build: (sel) => `:::warning\n${sel || "在这里写警告内容"}\n:::\n`,
            },
            {
                id: "snippet-code-title",
                name: "插入带标题代码块 (Expressive Code)",
                build: (sel) => `\`\`\`ts title="src/example.ts" {1-2}\n${sel || "// code here"}\n\`\`\`\n`,
            },
            {
                id: "snippet-code-collapse",
                name: "插入可折叠代码块 (Expressive Code)",
                build: (sel) => `\`\`\`python title="demo.py" collapse={2-5}\n${sel || "# code here"}\n\`\`\`\n`,
            },
        ];

        for (const s of snippets) {
            this.addCommand({
                id: s.id,
                name: s.name,
                editorCallback: (editor) => {
                    const selected = editor.getSelection();
                    editor.replaceSelection(s.build(selected));
                },
            });
        }
    }

    onunload() {
        this.removeAllBanners();
    }

    pickCoverForFile(file) {
        const images = this.app.vault
            .getFiles()
            .filter((f) => f.path.startsWith(IMAGES_DIR + "/") && /\.(png|jpe?g|webp|gif)$/i.test(f.name));
        if (images.length === 0) {
            return new Notice(`未在 ${IMAGES_DIR} 找到可用封面图片`);
        }
        new CoverPickerModal(this.app, images, async (imgFile) => {
            const rel = getRelativePath(file.parent?.path || POSTS_DIR, imgFile.path);
            await this.app.fileManager.processFrontMatter(file, (fm) => {
                fm.cover = rel;
            });
            new Notice(`已设置封面：${rel}`);
        }).open();
    }

    async togglePostDraft(file) {
        const fm = this.app.metadataCache.getFileCache(file)?.frontmatter || {};
        const nextDraft = !Boolean(fm.draft);
        await this.app.fileManager.processFrontMatter(file, (frontmatter) => {
            frontmatter.draft = nextDraft;
        });
        new Notice(nextDraft ? "已切换为草稿" : "已切换为已发布");
    }

    async copyPostRoute(route) {
        const text = String(route || "");
        if (!text) return new Notice("文章路由为空");
        try {
            await navigator.clipboard.writeText(text);
            new Notice(`已复制路由：${text}`);
        } catch (err) {
            try {
                const ta = document.createElement("textarea");
                ta.value = text;
                ta.style.cssText = "position:fixed;opacity:0;";
                document.body.appendChild(ta);
                ta.select();
                document.execCommand("copy");
                ta.remove();
                new Notice(`已复制路由：${text}`);
            } catch {
                new Notice(`复制失败：${err?.message || "未知错误"}`);
            }
        }
    }

    renameOrMovePost(file) {
        new MoveRenamePostModal(this.app, file, async (name, sub) => {
            const targetDir = sub ? `${POSTS_DIR}/${sub}` : POSTS_DIR;
            const targetPath = normalizePath(`${targetDir}/${name}.md`);
            if (targetPath === file.path) return;
            const existing = this.app.vault.getAbstractFileByPath(targetPath);
            if (existing && existing !== file) {
                return new Notice(`目标已存在：${targetPath}`);
            }
            try {
                await this.ensureFolderPath(targetDir);
                await this.app.fileManager.renameFile(file, targetPath);
                new Notice(`已移动到：${targetPath}`);
            } catch (err) {
                new Notice(`重命名 / 移动失败：${err?.message || "未知错误"}`);
            }
        }).open();
    }

    async ensureFolderPath(folderPath) {
        const parts = normalizePath(folderPath).split("/").filter(Boolean);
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
        // 兜底：新标签页打开后调用原生定位命令
        await this.app.workspace.getLeaf("tab").openFile(file);
        this.app.commands.executeCommandById("file-explorer:reveal-active-file");
    }

    deletePost(file) {
        new ConfirmModal(this.app, {
            title: "删除文章",
            message: `确定要删除《${file.basename}》吗？文件将按 Obsidian 的「删除文件」设置移入回收站 / 废纸篓。`,
            confirmText: "删除",
            danger: true,
            onConfirm: async () => {
                try {
                    await this.app.fileManager.trashFile(file);
                    new Notice("文章已删除");
                } catch (err) {
                    new Notice(`删除失败：${err?.message || "未知错误"}`);
                }
            },
        }).open();
    }

    replaceEmptyTabs() {
        this.app.workspace.iterateAllLeaves((leaf) => {
            // 只拦截主编辑区（rootSplit）的默认空白新标签页，避免误伤侧边栏
            if (leaf.getRoot() !== this.app.workspace.rootSplit) return;
            if (leaf.view?.getViewType() !== "empty") return;

            // 避免重复触发
            if (leaf._arravaReplacing) return;
            leaf._arravaReplacing = true;

            leaf.setViewState({
                type: VIEW_TYPE,
                active: leaf === this.app.workspace.activeLeaf,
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
        // 直接在主区域开新标签页
        const leaf = this.app.workspace.getLeaf("tab");
        await leaf.setViewState({ type: VIEW_TYPE, active: true });
        this.app.workspace.revealLeaf(leaf);
    }

    openNewPostModal() {
        new NewPostModal(
            this.app,
            async (data) => {
                const dir = data.subFolder ? normalizePath(`${POSTS_DIR}/${data.subFolder}`) : POSTS_DIR;
                await this.ensureFolderPath(dir);
                const targetPath = normalizePath(`${dir}/${data.slug}.md`);
                if (this.app.vault.getAbstractFileByPath(targetPath)) {
                    throw new Error(`目标文件已存在：${targetPath}`);
                }
                const frontmatter = buildPostFrontmatter(data);
                const body = BODY_TEMPLATES[data.template]?.body || "";
                const content = `${frontmatter}\n\n${body}`;
                const file = await this.app.vault.create(targetPath, content);
                newPostDraftCache = null;
                new Notice(`已创建文章：${targetPath}`);
                await this.app.workspace.getLeaf("tab").openFile(file);
            },
            newPostDraftCache,
        ).open();
    }

    syncEditorBanners() {
        this.app.workspace.iterateAllLeaves((leaf) => {
            const view = leaf.view;
            if (!view || view.getViewType() !== "markdown" || !view.file) return;
            const file = view.file;
            const cache = this.app.metadataCache.getFileCache(file);
            const rawCover = cache?.frontmatter?.cover || cache?.frontmatter?.image || "";
            const coverUrl = resolveImageUrl(this.app, file, rawCover);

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
                    const img = document.createElement("img");
                    img.alt = "cover banner";
                    banner.appendChild(img);
                    scroller.insertBefore(banner, scroller.firstChild);
                }
                const img = banner.querySelector("img");
                if (img && img.getAttribute("src") !== coverUrl) {
                    img.setAttribute("src", coverUrl);
                }
            });
        });
    }

    removeAllBanners() {
        document.querySelectorAll(".arrava-editor-banner").forEach((el) => el.remove());
        document.querySelectorAll(".arrava-has-banner").forEach((el) => el.classList.remove("arrava-has-banner"));
    }
};
