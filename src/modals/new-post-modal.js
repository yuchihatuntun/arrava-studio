import { Modal, Notice, TFolder, normalizePath, setIcon } from "obsidian";
import { BODY_TEMPLATES, HEALTH_META, IMAGES_DIR, POSTS_DIR } from "../constants.js";
import { getRelativePath, resolveImageUrl } from "../utils/path.js";
import { buildPostFrontmatter, formatDate, isValidPublishedDate, slugifyTitle, toDateInputString } from "../utils/frontmatter.js";
import { pillColorFor } from "../utils/ui.js";

// 未创建的草稿暂存（关闭弹窗后下次自动恢复）
let newPostDraftCache = null;

export function getNewPostDraft() {
    return newPostDraftCache;
}

export function clearNewPostDraft() {
    newPostDraftCache = null;
}

export class NewPostModal extends Modal {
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
