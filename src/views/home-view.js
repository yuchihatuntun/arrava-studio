import { ItemView, Menu, setIcon } from "obsidian";
import { HEALTH_META, POSTS_DIR, VIEW_TYPE } from "../constants.js";
import { getDisplayFolder, getPostRoute, resolveImageUrl } from "../utils/path.js";
import { formatDate, isValidPublishedDate, toDateInputString } from "../utils/frontmatter.js";
import { pillColorFor } from "../utils/ui.js";

export class ArravaHomeView extends ItemView {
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

        // 切换到 Planner 工作台
        const plannerBtn = right.createEl("button", { type: "button", cls: "arrava-tool-btn" });
        const plannerIcon = plannerBtn.createSpan();
        setIcon(plannerIcon, "calendar-range");
        plannerBtn.createSpan({ text: "Planner" });
        plannerBtn.onclick = () => this.plugin.activatePlannerTab();

        const rednotesBtn = right.createEl("button", { type: "button", cls: "arrava-tool-btn" });
        const rednotesIcon = rednotesBtn.createSpan();
        setIcon(rednotesIcon, "notebook-pen");
        rednotesBtn.createSpan({ text: "RedNotes" });
        rednotesBtn.onclick = () => this.plugin.activateRedNotesTab();

        const ledgerBtn = right.createEl("button", { type: "button", cls: "arrava-tool-btn" });
        const ledgerIcon = ledgerBtn.createSpan();
        setIcon(ledgerIcon, "wallet");
        ledgerBtn.createSpan({ text: "Ledger" });
        ledgerBtn.onclick = () => this.plugin.activateLedgerTab();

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
