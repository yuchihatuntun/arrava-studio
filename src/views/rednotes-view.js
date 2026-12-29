import { ItemView, Modal, Notice, setIcon } from "obsidian";
import {
    REDNOTE_CATEGORIES,
    REDNOTE_COMMENT_IDENTITIES,
    REDNOTE_DEFAULT_AUTHOR_AVATAR,
    REDNOTE_DEFAULT_AUTHOR_NAME,
    REDNOTE_EMOJIS,
    REDNOTES_IMAGES_DIR,
    REDNOTES_IMAGE_PREFIX,
    REDNOTES_JSON_PATH,
    REDNOTES_VIEW_TYPE,
} from "../constants.js";
import { toDateInputString } from "../utils/frontmatter.js";
import {
    rednoteVaultPathToWeb,
    rednoteWebPathToVault,
    resolveRednoteImageUrl,
} from "../utils/path.js";

const MAX_IMAGES = 18;
const MAX_CONTENT = 1000;

class RedNoteChoiceModal extends Modal {
    constructor(app, opts) {
        super(app);
        this.opts = opts;
    }
    onOpen() {
        const { contentEl } = this;
        contentEl.createEl("h3", { text: this.opts.title || "确认" });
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
}

export class RedNotesView extends ItemView {
    constructor(leaf, plugin) {
        super(leaf);
        this.plugin = plugin;
        this.notes = [];
        this.currentIndex = -1;
        this.previewMode = "note"; // note | cover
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
        if (!note.category) note.category = "随想";
        if (!Array.isArray(note.tags)) note.tags = [];
        if (!note.date) note.date = toDateInputString(new Date());
        if (typeof note.likes !== "number") note.likes = 0;
        if (!Array.isArray(note.images)) note.images = [];
        // 兼容历史/手写数据：统一把 public/... 归一化为写入 JSON 的网页路径
        note.images = note.images
            .filter((img) => typeof img === "string" && img.trim())
            .map((img) => {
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
        note.comments = note.comments
            .filter((c) => c && typeof c === "object")
            .map((c, idx) => ({
                ...c,
                id: c.id || `c-${Date.now()}-${idx}`,
                identity: c.identity || "author",
                content: typeof c.content === "string" ? c.content : "",
            }));
        return note;
    }

    async onOpen() {
        this.registerEvent(
            this.app.vault.on("modify", (file) => {
                if (file?.path === REDNOTES_JSON_PATH) this.handleExternalModify();
            }),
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
                throw new Error(`JSON 解析失败：${err?.message || err}`);
            }
            if (!Array.isArray(parsed)) throw new Error("rednotes.json 必须是一个数组");
            this.notes = parsed.map((n) => this.ensureNoteShape(n));
            this.lastRaw = raw;
            if (this.currentIndex < 0 || !this.notes[this.currentIndex]) {
                this.currentIndex = this.notes.length > 0 ? 0 : -1;
            }
            this.previewImgIndex = Math.min(
                Math.max(0, this.current?.coverIndex ?? 0),
                Math.max(0, (this.current?.images?.length || 1) - 1),
            );
            this.render();
            if (showNotice) new Notice("已重新加载 rednotes.json");
        } catch (err) {
            if (this.notes.length === 0) this.notes = [];
            this.render();
            new Notice(`读取 rednotes.json 失败：${err?.message || err}`);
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
                this.notes.findIndex((n) => n.id === currentId),
            );
            if (this.notes.length === 0) this.currentIndex = -1;
            this.lastRaw = raw;
            this.render();
            new Notice("检测到 rednotes.json 被外部修改，已自动刷新");
        } catch {
            // 忽略写入过程中的临时不一致
        }
    }

    updateSaveStatus(text) {
        if (this.saveStatusEl) this.saveStatusEl.setText(text);
    }

    scheduleSave() {
        this.updateSaveStatus("未保存…");
        if (this.timer) window.clearTimeout(this.timer);
        this.timer = window.setTimeout(() => this.persist(false), 700);
    }

    async persist(showNotice = true) {
        if (this.saving) return;
        this.saving = true;
        this.updateSaveStatus("保存中…");
        try {
            const json = JSON.stringify(this.notes, null, 4) + "\n";
            await this.app.vault.adapter.write(REDNOTES_JSON_PATH, json);
            this.lastRaw = json;
            this.lastSavedAt = new Date();
            this.updateSaveStatus(`最近保存：${this.lastSavedAt.toLocaleTimeString("zh-CN", { hour12: false })}`);
            if (showNotice) new Notice("已保存 rednotes.json");
        } catch (err) {
            this.updateSaveStatus("保存失败");
            new Notice(`保存 rednotes.json 失败：${err?.message || err}`);
        } finally {
            this.saving = false;
        }
    }

    createBlankNote() {
        const today = toDateInputString(new Date());
        const note = {
            id: `rn-${Date.now()}`,
            title: "",
            content: "",
            category: "随想",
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
            comments: [],
        };
        this.notes.push(note);
        this.currentIndex = this.notes.length - 1;
        this.previewImgIndex = 0;
        this.showHistory = false;
        this.render();
        this.scheduleSave();
    }

    getAllTags() {
        const counts = new Map();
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
                text: "还没有笔记，点击上方「新建笔记」开始",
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
        setIcon(ic, "notebook-pen");
        titleEl.createSpan({ text: "RedNotes 工作台" });

        const makeBtn = (icon, label, primary = false) => {
            const btn = bar.createEl("button", {
                type: "button",
                cls: `arrava-tool-btn ${primary ? "is-primary" : ""}`,
            });
            const icEl = btn.createSpan();
            setIcon(icEl, icon);
            btn.createSpan({ text: label });
            return btn;
        };

        const historyBtn = makeBtn("history", "历史笔记");
        historyBtn.onclick = () => {
            this.showHistory = !this.showHistory;
            this.render();
        };
        const newBtn = makeBtn("plus", "新建笔记", true);
        newBtn.onclick = () => this.createBlankNote();

        const spacer = bar.createDiv("arrava-rednotes-topbar-spacer");
        spacer.style.flex = "1";

        const draftBtn = makeBtn("save", "保存草稿");
        draftBtn.onclick = async () => {
            if (!this.current) return;
            this.current.draft = true;
            await this.persist(true);
            this.render();
        };
        const saveBtn = makeBtn("check", "保存到 rednotes.json", true);
        saveBtn.onclick = () => this.persist(true);
        const reloadBtn = makeBtn("refresh-cw", "重新加载");
        reloadBtn.onclick = () => this.reloadFromDisk(true);
        const deleteNoteBtn = makeBtn("trash-2", "删除笔记");
        deleteNoteBtn.onclick = () => this.confirmDeleteCurrentNote();

        const backBtn = bar.createEl("button", { type: "button", cls: "arrava-tool-btn", text: "← Posts" });
        backBtn.onclick = () => this.plugin.activateHomeTab();

        this.saveStatusEl = bar.createSpan({
            cls: "arrava-planner-save-status",
            text: this.lastSavedAt
                ? `最近保存：${this.lastSavedAt.toLocaleTimeString("zh-CN", { hour12: false })}`
                : "已读取 JSON",
        });
    }

    renderHistory(container) {
        const panel = container.createDiv("arrava-rednotes-history");
        const head = panel.createDiv("arrava-rednotes-history-head");
        head.createSpan({ cls: "arrava-rednotes-card-title", text: `历史笔记（${this.notes.length}）` });
        const newInlineBtn = head.createEl("button", { type: "button", cls: "arrava-tool-btn", text: "＋ 新建空白笔记" });
        newInlineBtn.onclick = () => this.createBlankNote();

        const list = panel.createDiv("arrava-rednotes-history-list");
        if (this.notes.length === 0) {
            list.createDiv({ cls: "arrava-rednotes-empty", text: "暂无笔记" });
            return;
        }
        this.notes.forEach((note, index) => {
            const row = list.createEl("button", {
                type: "button",
                cls: `arrava-rednotes-history-item ${index === this.currentIndex ? "is-active" : ""}`,
            });
            row.createSpan({ cls: "arrava-rednotes-history-title", text: note.title || "（未命名笔记）" });
            row.createSpan({ cls: "arrava-rednotes-history-meta", text: `${note.date || ""}${note.category ? ` · ${note.category}` : ""}` });
            if (note.pinned) row.createSpan({ cls: "arrava-rednotes-history-badge", text: "置顶" });
            if (note.draft) row.createSpan({ cls: "arrava-rednotes-history-badge is-draft", text: "草稿" });
            row.onclick = () => {
                this.currentIndex = index;
                this.previewImgIndex = Math.min(
                    Math.max(0, note.coverIndex ?? 0),
                    Math.max(0, (note.images?.length || 1) - 1),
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
        head.createSpan({ cls: "arrava-rednotes-card-title", text: "图片" });
        this.imageCountEl = head.createSpan({
            cls: "arrava-rednotes-count",
            text: `${note.images.length}/${MAX_IMAGES}`,
        });
        const clearBtn = head.createEl("button", { type: "button", cls: "arrava-rednotes-link-btn", text: "清空" });
        clearBtn.onclick = () => {
            if (!note.images.length) return;
            const images = [...note.images];
            new RedNoteChoiceModal(this.app, {
                title: "清空图片",
                message: `确定移除全部 ${images.length} 张图片引用吗？是否同时删除 public/images/rednotes/ 中对应的本地图片文件？`,
                choices: [
                    { id: "cancel", label: "取消" },
                    { id: "ref", label: "仅清空引用" },
                    { id: "files", label: "清空引用并删除图片文件", cls: "mod-warning" },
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
                },
            }).open();
        };

        const grid = card.createDiv("arrava-rednotes-image-grid");
        this.imageGridEl = grid;

        const fileInput = card.createEl("input", {
            type: "file",
            attr: { accept: "image/*", multiple: "true" },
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
                (f) => f.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|avif)$/i.test(f.name),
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
                cls: `arrava-rednote-thumb ${isCover ? "is-cover" : ""}`,
            });
            thumb.setAttribute("draggable", "true");
            thumb.createEl("img", { attr: { src: this.resolveImg(src), alt: `图片 ${idx + 1}`, loading: "lazy" } });

            if (isCover) {
                thumb.createSpan({ cls: "arrava-rednote-cover-badge", text: "封面" });
            }
            const setCover = thumb.createEl("button", {
                type: "button",
                cls: "arrava-rednote-thumb-cover-btn",
                text: "设为封面",
                attr: { title: "设为封面" },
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
                text: "×",
                attr: { title: "删除图片", "aria-label": "删除图片" },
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
            attr: { title: "添加图片" },
        });
        const plusIcon = addBtn.createSpan();
        setIcon(plusIcon, "plus");
        addBtn.createSpan({ text: "添加图片" });
        addBtn.onclick = () => {
            if (note.images.length >= MAX_IMAGES) {
                new Notice(`最多只能添加 ${MAX_IMAGES} 张图片`);
                return;
            }
            fileInput.click();
        };
    }

    openDeleteImagePrompt(webPath, onRemoveRef) {
        const vaultPath = rednoteWebPathToVault(webPath) || webPath;
        new RedNoteChoiceModal(this.app, {
            title: "删除图片",
            message: `是否同时删除本地文件 ${vaultPath}？（若其他笔记仍引用同一张图片，本地文件会保留）`,
            choices: [
                { id: "cancel", label: "取消" },
                { id: "ref", label: "仅移除引用" },
                { id: "file", label: "移除引用并删除图片文件", cls: "mod-warning" },
            ],
            onChoose: async (choice) => {
                if (choice === "cancel") return;
                onRemoveRef();
                if (choice === "file") await this.deleteImageIfOrphan(webPath);
            },
        }).open();
    }

    async deleteImageIfOrphan(webPath) {
        try {
            const stillUsed = this.notes.some((note) => (note.images || []).includes(webPath));
            if (stillUsed) {
                new Notice("该图片仍被其他笔记引用，已保留本地文件");
                return;
            }
            const vaultPath = rednoteWebPathToVault(webPath);
            if (!vaultPath) return;
            const file = this.app.vault.getAbstractFileByPath(vaultPath);
            if (!file) return;
            if (this.app.fileManager?.trashFile) await this.app.fileManager.trashFile(file);
            else await this.app.vault.delete(file, true);
            new Notice(`已删除本地图片：${vaultPath}`);
        } catch (err) {
            new Notice(`删除图片文件失败：${err?.message || err}`);
        }
    }

    confirmDeleteCurrentNote() {
        const note = this.current;
        if (!note) return;
        const images = [...(note.images || [])];
        new RedNoteChoiceModal(this.app, {
            title: "删除笔记",
            message: `确定删除笔记「${note.title || "未命名笔记"}」吗？是否同时删除它引用的本地图片文件？`,
            choices: [
                { id: "cancel", label: "取消" },
                { id: "ref", label: "仅删除笔记（保留图片）" },
                { id: "files", label: "删除笔记并删除图片文件", cls: "mod-warning" },
            ],
            onChoose: async (choice) => {
                if (choice === "cancel") return;
                const removeIndex = this.notes.findIndex((n) => n.id === note.id);
                if (removeIndex < 0) return;
                this.notes.splice(removeIndex, 1);
                this.currentIndex = this.notes.length === 0
                    ? -1
                    : Math.min(removeIndex, this.notes.length - 1);
                this.previewImgIndex = Math.min(
                    Math.max(0, this.current?.coverIndex ?? 0),
                    Math.max(0, (this.current?.images?.length || 1) - 1),
                );
                this.render();
                await this.persist(false);
                if (choice === "files") {
                    for (const img of images) await this.deleteImageIfOrphan(img);
                }
                new Notice("已删除笔记");
            },
        }).open();
    }

    refreshImages() {
        const note = this.current;
        if (!note) return;
        this.previewImgIndex = Math.min(
            Math.max(0, this.previewImgIndex),
            Math.max(0, note.images.length - 1),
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
            (f) => f.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|avif)$/i.test(f.name),
        );
        if (images.length === 0) return;
        const remaining = MAX_IMAGES - note.images.length;
        if (remaining <= 0) {
            new Notice(`最多只能添加 ${MAX_IMAGES} 张图片`);
            return;
        }
        const accepted = images.slice(0, remaining);
        if (accepted.length < images.length) {
            new Notice(`已添加前 ${accepted.length} 张，最多 ${MAX_IMAGES} 张图片`);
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
                while (
                    this.app.vault.getAbstractFileByPath(`${REDNOTES_IMAGES_DIR}/${filename}`)
                ) {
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
            new Notice(`已添加 ${added} 张图片`);
        } catch (err) {
            new Notice(`图片保存失败：${err?.message || err}`);
        }
    }

    // ===================== 左栏：标题与正文卡片 =====================

    renderTextCard(parent) {
        const note = this.current;
        const card = parent.createDiv("arrava-rednotes-card arrava-rednotes-text-card");

        const titleInput = card.createEl("input", {
            type: "text",
            cls: "arrava-rednotes-title-input",
            attr: { placeholder: "笔记标题…" },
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
            attr: { rows: "8", placeholder: "写点什么…（支持换行与 #话题）", maxlength: "1000" },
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

        // 快捷话题与标签输入
        const topicsLabel = card.createDiv({ cls: "arrava-rednotes-field-label", text: "快捷话题" });
        const quickWrap = card.createDiv("arrava-rednotes-quick-tags");
        this.quickTagsEl = quickWrap;
        const tagList = card.createDiv("arrava-rednotes-tags-list");
        this.tagsListEl = tagList;
        const tagInput = card.createEl("input", {
            type: "text",
            cls: "arrava-rednotes-tag-input",
            attr: { placeholder: "输入标签后按回车或逗号添加" },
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
            if (e.key === "Enter" || e.key === "," || e.key === "，") {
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

        // 插入常用表情
        const emojiRow = card.createDiv("arrava-rednotes-emoji-row");
        const emojiToggle = emojiRow.createEl("button", {
            type: "button",
            cls: "arrava-rednotes-link-btn",
            text: "😊 插入表情",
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
                this.quickTagsEl.createSpan({ cls: "arrava-rednotes-muted", text: "暂无常用话题，可在下方手动添加" });
            }
            allTags.slice(0, 16).forEach((tag) => {
                const active = note.tags.includes(tag);
                const btn = this.quickTagsEl.createEl("button", {
                    type: "button",
                    cls: `arrava-rednotes-topic ${active ? "is-active" : ""}`,
                    text: `#${tag}`,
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
                    text: "×",
                    attr: { "aria-label": `移除标签 ${tag}` },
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
            attr: { open: "" },
        });
        details.createEl("summary", { cls: "arrava-rednotes-settings-summary", text: "内容设置" });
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
        catSel.value = note.category || "随想";
        catSel.onchange = () => {
            note.category = catSel.value;
            this.updatePreviews();
            this.scheduleSave();
        };
        row("分类 / 合集", catSel);

        const dateInput = body.createEl("input", { type: "date", cls: "arrava-input" });
        dateInput.value = note.date || toDateInputString(new Date());
        dateInput.onchange = () => {
            note.date = dateInput.value;
            this.updatePreviews();
            this.scheduleSave();
        };
        row("发布日期", dateInput);

        const locInput = body.createEl("input", {
            type: "text",
            cls: "arrava-input",
            attr: { placeholder: "地点（可选）" },
        });
        locInput.value = note.location || "";
        locInput.oninput = () => {
            note.location = locInput.value;
            this.updatePreviews();
            this.scheduleSave();
        };
        row("地点", locInput);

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
        const pinCb = switchRow("置顶（pinned）", Boolean(note.pinned), (checked) => {
            note.pinned = checked;
            this.scheduleSave();
        });
        const draftCb = switchRow("草稿（draft）", Boolean(note.draft), (checked) => {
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
        head.createSpan({ cls: "arrava-rednotes-card-title", text: "发布人与评论" });

        const nameField = card.createDiv("arrava-rednotes-field");
        nameField.createEl("label", { cls: "arrava-rednotes-field-label", text: "发布人昵称" });
        const nameInput = nameField.createEl("input", {
            type: "text",
            cls: "arrava-input",
            attr: { placeholder: "发布人昵称" },
        });
        nameInput.value = note.authorName || "";
        nameInput.oninput = () => {
            note.authorName = nameInput.value;
            this.updateAuthorAvatarPreview();
            this.updatePreviews();
            this.scheduleSave();
        };

        const avatarField = card.createDiv("arrava-rednotes-field");
        avatarField.createEl("label", { cls: "arrava-rednotes-field-label", text: "发布人头像" });
        const avatarRow = avatarField.createDiv("arrava-rednotes-avatar-row");
        this.avatarPreviewEl = avatarRow.createSpan({ cls: "arrava-rednote-avatar-preview" });
        const avatarInput = avatarRow.createEl("input", {
            type: "text",
            cls: "arrava-input arrava-rednotes-avatar-input",
            attr: { placeholder: "图片路径，如 /images/rednotes/avatar.png" },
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
            text: "选择图片",
        });
        const avatarFile = avatarRow.createEl("input", {
            type: "file",
            attr: { accept: "image/*" },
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
        commentHead.createSpan({ cls: "arrava-rednotes-field-label", text: "预置评论" });
        const addCommentBtn = commentHead.createEl("button", {
            type: "button",
            cls: "arrava-rednotes-link-btn",
            text: "＋ 添加评论",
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
                text: "还没有评论，点击「＋ 添加评论」预置一条",
            });
            return;
        }
        note.comments.forEach((comment) => {
            const rowEl = host.createDiv("arrava-rednotes-comment-row");
            const sel = rowEl.createEl("select", { cls: "dropdown" });
            REDNOTE_COMMENT_IDENTITIES.forEach((item) =>
                sel.createEl("option", { value: item.key, text: item.label }),
            );
            sel.value = comment.identity || "author";
            sel.onchange = () => {
                comment.identity = sel.value;
                this.updatePreviews();
                this.scheduleSave();
            };
            const contentInput = rowEl.createEl("textarea", {
                cls: "arrava-rednotes-comment-input",
                attr: { rows: "2", placeholder: "输入评论内容…" },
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
                attr: { title: "删除评论" },
            });
            setIcon(removeBtn, "trash-2");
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
                await file.arrayBuffer(),
            );
            note.authorAvatar = `${REDNOTES_IMAGE_PREFIX}${filename}`;
            if (input) input.value = note.authorAvatar;
            this.updateAuthorAvatarPreview();
            this.updatePreviews();
            this.scheduleSave();
            new Notice(`头像已保存：${REDNOTES_IMAGE_PREFIX}${filename}`);
        } catch (err) {
            new Notice(`头像保存失败：${err?.message || err}`);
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
            ["note", "笔记预览"],
            ["cover", "封面预览"],
        ].forEach(([mode, label]) => {
            const btn = tabs.createEl("button", {
                type: "button",
                cls: `arrava-rednotes-preview-tab ${this.previewMode === mode ? "is-active" : ""}`,
                text: label,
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
            text: "左侧修改会实时同步到右侧预览",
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
        el.createSpan({ cls: "arrava-rednote-textcover-quote", text: "“" });
        el.createDiv({
            cls: "arrava-rednote-textcover-text",
            text: tc.text || note.title || "还没有封面图",
        });
        el.createSpan({ cls: "arrava-rednote-textcover-accent" });
    }

    renderNotePreview(body, note) {
        const phone = body.createDiv("arrava-rednote-phone");
        const status = phone.createDiv("arrava-rednote-phone-status");
        status.createSpan({ text: "9:41" });
        status.createSpan({ text: "● ● ●  ▮" });

        const nav = phone.createDiv("arrava-rednote-phone-nav");
        nav.createSpan({ cls: "arrava-rednote-nav-back", text: "‹" });
        const user = nav.createDiv("arrava-rednote-nav-user");
        this.createAvatarEl(user, note);
        user.createSpan({ text: note.authorName || REDNOTE_DEFAULT_AUTHOR_NAME || "Arrava" });
        nav.createSpan({ cls: "arrava-rednote-follow-btn", text: "关注" });

        const media = phone.createDiv("arrava-rednote-phone-media");
        const { src, index, total } = this.getPreviewImage(note);
        if (src) {
            media.createEl("img", { attr: { src: this.resolveImg(src), alt: note.title || "note image" } });
            if (total > 1) {
                const prev = media.createEl("button", { type: "button", cls: "arrava-rednote-phone-arrow is-left", text: "‹" });
                const next = media.createEl("button", { type: "button", cls: "arrava-rednote-phone-arrow is-right", text: "›" });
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
        info.createDiv({ cls: "arrava-rednote-phone-title", text: note.title || "未命名笔记" });
        info.createDiv({ cls: "arrava-rednote-phone-content", text: note.content || "正文内容会显示在这里…" });
        const tagsRow = info.createDiv("arrava-rednote-phone-tags");
        (note.tags || []).forEach((tag) => {
            tagsRow.createSpan({ cls: "arrava-rednote-phone-tag", text: `#${tag}` });
        });
        const meta = info.createDiv("arrava-rednote-phone-meta");
        if (note.date) meta.createSpan({ text: note.date });
        if (note.location) meta.createSpan({ text: note.location });
        if (note.category) meta.createSpan({ text: note.category });
        const comments = (Array.isArray(note.comments) ? note.comments : []).filter(
            (c) => c && String(c.content || "").trim(),
        );
        if (comments.length > 0) {
            const commentsEl = info.createDiv("arrava-rednote-phone-comments");
            commentsEl.createDiv({
                cls: "arrava-rednote-phone-comments-title",
                text: `评论（${comments.length}）`,
            });
            comments.forEach((comment) => {
                const row = commentsEl.createDiv("arrava-rednote-phone-comment");
                const identity =
                    REDNOTE_COMMENT_IDENTITIES.find((i) => i.key === comment.identity)?.label ||
                    comment.identity ||
                    "读者";
                row.createSpan({ cls: "arrava-rednote-phone-comment-badge", text: identity });
                row.createDiv({
                    cls: "arrava-rednote-phone-comment-text",
                    text: comment.content,
                });
            });
        }
        const bar = phone.createDiv("arrava-rednote-phone-actions");
        bar.createSpan({ text: `♡ ${note.likes ?? 0}` });
        bar.createSpan({ text: "☆ 收藏" });
        bar.createSpan({ text: "💬 评论" });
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
                    text: `${idx + 1}/${imgs.length}`,
                });
            }
        } else {
            this.renderTextCoverPlaceholder(media, note);
        }
        const info = card.createDiv("arrava-rednote-cover-info");
        info.createDiv({ cls: "arrava-rednote-cover-title", text: note.title || "笔记标题预览" });
        const footer = info.createDiv("arrava-rednote-cover-footer");
        this.createAvatarEl(footer, note);
        footer.createSpan({
            cls: "arrava-rednote-cover-author",
            text: note.authorName || REDNOTE_DEFAULT_AUTHOR_NAME || "Arrava",
        });
        footer.createSpan({ cls: "arrava-rednote-cover-cat", text: note.category || "随想" });
        wrap.createDiv({
            cls: "arrava-rednotes-muted arrava-rednote-cover-hint",
            text: "单张瀑布流卡片比例预览（与 notes.astro 封面卡片一致）",
        });
    }
}
