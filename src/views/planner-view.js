import { ItemView, Notice, setIcon } from "obsidian";
import { PLANNER_KANBAN_COLUMNS, PLANNER_JSON_PATH, PLANNER_PRIORITY_COLORS, PLANNER_PRIORITY_LABELS, PLANNER_STATUS_COLORS, PLANNER_STATUS_LABELS, PLANNER_STATUS_ORDER, PLANNER_VIEW_TYPE } from "../constants.js";
import { pillColorFor } from "../utils/ui.js";
import { ConfirmModal } from "../modals/common-modals.js";
import { PlannerTaskModal, PlannerTrackModal } from "../modals/planner-modals.js";

export class ArravaPlannerView extends ItemView {
    constructor(leaf, plugin) {
        super(leaf);
        this.plugin = plugin;
        this.data = null;
        this.viewMode = "list"; // list | kanban
        this.groupBy = "track"; // track | status
        this.filters = {
            status: "all",
            priority: "all",
            tag: "all",
            q: "",
            onlyIncomplete: false,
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
            }),
        );
        await this.reloadFromDisk();
    }

    async reloadFromDisk(showNotice = false) {
        try {
            const exists = await this.app.vault.adapter.exists(PLANNER_JSON_PATH);
            if (!exists) throw new Error(`未找到 ${PLANNER_JSON_PATH}`);
            const raw = await this.app.vault.adapter.read(PLANNER_JSON_PATH);
            const parsed = JSON.parse(raw);
            if (!parsed || !Array.isArray(parsed.tracks)) {
                throw new Error("planner.json 格式不正确：缺少 tracks 数组");
            }
            this.data = parsed;
            this.lastRaw = raw;
            this.render();
            if (showNotice) new Notice("已重新加载 planner.json");
        } catch (err) {
            if (!this.data) {
                this.data = { title: "近期计划看板", filters: [], tracks: [] };
                this.render();
            }
            new Notice(`读取 planner.json 失败：${err?.message || err}`);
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
            new Notice("检测到 planner.json 被外部修改，已自动刷新");
        } catch {
            // 忽略外部写入过程中的临时不一致
        }
    }

    async persist() {
        if (!this.data) return;
        this.saving = true;
        this.updateSaveStatus("保存中…");
        try {
            const json = JSON.stringify(this.data, null, 4) + "\n";
            await this.app.vault.adapter.write(PLANNER_JSON_PATH, json);
            this.lastRaw = json;
            this.lastSavedAt = new Date();
            this.updateSaveStatus(`最近保存：${this.lastSavedAt.toLocaleTimeString("zh-CN", { hour12: false })}`);
        } catch (err) {
            this.updateSaveStatus("保存失败");
            new Notice(`保存 planner.json 失败：${err?.message || err}`);
        } finally {
            this.saving = false;
        }
    }

    updateSaveStatus(text) {
        if (this.saveStatusEl) this.saveStatusEl.setText(text);
    }

    ensureShape() {
        if (!this.data) this.data = { title: "近期计划看板", filters: [], tracks: [] };
        if (!Array.isArray(this.data.tracks)) this.data.tracks = [];
        if (!Array.isArray(this.data.filters)) this.data.filters = [];
        for (const track of this.data.tracks) {
            if (!Array.isArray(track.tasks)) track.tasks = [];
        }
    }

    collectTags() {
        const set = new Set();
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
                        track.subtitle,
                    ]
                        .filter(Boolean)
                        .join(" ")
                        .toLowerCase();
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
        setIcon(titleIcon, "calendar-range");
        titleEl.createSpan({ text: "Planner 工作台" });
        this.countEl = row1.createSpan({ cls: "arrava-planner-count" });

        const segment = row1.createDiv("arrava-planner-segment");
        [
            ["list", "列表 / 分组"],
            ["kanban", "看板"],
        ].forEach(([mode, label]) => {
            const btn = segment.createEl("button", {
                type: "button",
                cls: `arrava-planner-seg-btn ${this.viewMode === mode ? "is-active" : ""}`,
                text: label,
            });
            btn.onclick = () => {
                if (this.viewMode === mode) return;
                this.viewMode = mode;
                this.render();
            };
        });

        const homeBtn = row1.createEl("button", { type: "button", cls: "arrava-tool-btn", text: "← Posts" });
        homeBtn.onclick = () => this.plugin.activateHomeTab();

        const row2 = toolbar.createDiv("arrava-planner-toolbar-row");
        if (this.viewMode === "list") {
            const groupSel = row2.createEl("select", { cls: "dropdown arrava-planner-filter", attr: { title: "列表分组方式" } });
            groupSel.createEl("option", { value: "track", text: "按轨道 / 阶段分组" });
            groupSel.createEl("option", { value: "status", text: "按状态分组" });
            groupSel.value = this.groupBy;
            groupSel.onchange = () => {
                this.groupBy = groupSel.value;
                this.renderBody();
            };
        }

        const statusSel = row2.createEl("select", { cls: "dropdown arrava-planner-filter", attr: { title: "按状态筛选" } });
        statusSel.createEl("option", { value: "all", text: "全部状态" });
        PLANNER_STATUS_ORDER.forEach((key) =>
            statusSel.createEl("option", { value: key, text: PLANNER_STATUS_LABELS[key] }),
        );
        statusSel.value = this.filters.status;
        statusSel.onchange = () => {
            this.filters.status = statusSel.value;
            this.renderBody();
        };

        const prioritySel = row2.createEl("select", { cls: "dropdown arrava-planner-filter", attr: { title: "按优先级筛选" } });
        prioritySel.createEl("option", { value: "all", text: "全部优先级" });
        Object.entries(PLANNER_PRIORITY_LABELS).forEach(([key, label]) =>
            prioritySel.createEl("option", { value: key, text: label }),
        );
        prioritySel.value = this.filters.priority;
        prioritySel.onchange = () => {
            this.filters.priority = prioritySel.value;
            this.renderBody();
        };

        const tagSel = row2.createEl("select", { cls: "dropdown arrava-planner-filter", attr: { title: "按标签筛选" } });
        tagSel.createEl("option", { value: "all", text: "全部标签" });
        const tags = this.collectTags();
        tags.forEach((tag) => tagSel.createEl("option", { value: tag, text: `#${tag}` }));
        tagSel.createEl("option", { value: "__none__", text: "无标签" });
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
            placeholder: "搜索标题 / 描述 / 标签 / 轨道…",
            attr: { "aria-label": "搜索任务" },
        });
        searchInput.value = this.filters.q;
        searchInput.oninput = () => {
            this.filters.q = searchInput.value;
            this.renderBody();
        };

        const onlyLabel = row2.createEl("label", { cls: "arrava-planner-checkbox-label" });
        const onlyInput = onlyLabel.createEl("input", { type: "checkbox" });
        onlyInput.checked = this.filters.onlyIncomplete;
        onlyLabel.createSpan({ text: "仅看未完成" });
        onlyInput.onchange = () => {
            this.filters.onlyIncomplete = onlyInput.checked;
            this.renderBody();
        };

        const actions = row2.createDiv("arrava-planner-actions");
        const makeActionBtn = (icon, label, primary = false) => {
            const btn = actions.createEl("button", {
                type: "button",
                cls: `arrava-tool-btn ${primary ? "is-primary" : ""}`,
            });
            const ic = btn.createSpan();
            setIcon(ic, icon);
            btn.createSpan({ text: label });
            return btn;
        };
        const addTaskBtn = makeActionBtn("plus", "新建任务", true);
        addTaskBtn.onclick = () => this.openTaskModal(null, null);
        const addTrackBtn = makeActionBtn("folder-plus", "新建轨道");
        addTrackBtn.onclick = () => this.openTrackModal();
        const saveBtn = makeActionBtn("save", "保存");
        saveBtn.onclick = async () => {
            await this.persist();
            new Notice("已保存 planner.json");
        };
        const reloadBtn = makeActionBtn("refresh-cw", "重新加载 JSON");
        reloadBtn.onclick = () => this.reloadFromDisk(true);

        this.saveStatusEl = row2.createSpan({
            cls: "arrava-planner-save-status",
            text: this.lastSavedAt
                ? `最近保存：${this.lastSavedAt.toLocaleTimeString("zh-CN", { hour12: false })}`
                : "已读取 JSON",
        });
    }

    renderBody() {
        if (!this.bodyEl) return;
        this.bodyEl.empty();
        this.ensureShape();
        const items = this.getFilteredItems();
        const total = (this.data.tracks || []).reduce((n, t) => n + (t.tasks || []).length, 0);
        if (this.countEl) this.countEl.setText(`${items.length} / ${total} 个任务`);
        if (this.viewMode === "kanban") this.renderKanban(items);
        else this.renderList(items);
    }

    renderList(items) {
        const body = this.bodyEl;
        if (this.groupBy === "track") {
            if ((this.data.tracks || []).length === 0) {
                body.createDiv({ cls: "arrava-planner-empty", text: "暂无轨道，点击「新建轨道」开始规划" });
                return;
            }
            this.data.tracks.forEach((track, trackIndex) => {
                const groupItems = items.filter((i) => i.trackIndex === trackIndex);
                this.renderGroup(body, {
                    kind: "track",
                    key: trackIndex,
                    name: track.name,
                    subtitle: track.subtitle || "",
                    category: track.category || "",
                }, groupItems);
            });
        } else {
            PLANNER_STATUS_ORDER.forEach((status) => {
                const groupItems = items.filter((i) => i.task.status === status);
                this.renderGroup(body, {
                    kind: "status",
                    key: status,
                    name: PLANNER_STATUS_LABELS[status] || status,
                    color: PLANNER_STATUS_COLORS[status],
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
                    attr: { title },
                });
                setIcon(btn, icon);
                btn.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handler();
                };
                btn.onmousedown = (e) => e.stopPropagation();
                return btn;
            };
            makeGroupAction("plus", "在此轨道新建任务", () => this.openTaskModal(group.key, null));
            makeGroupAction("pencil", "编辑轨道", () => this.openTrackModal(group.key));
            makeGroupAction("trash-2", "删除轨道", () => this.deleteTrack(group.key));
        }

        const list = details.createDiv("arrava-planner-task-list");
        if (groupItems.length === 0) {
            list.createDiv({ cls: "arrava-planner-empty", text: "暂无任务" });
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
                list.createDiv({ cls: "arrava-planner-empty", text: "暂无任务" });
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
            text: "⋮⋮",
            attr: { title: "拖拽调整顺序 / 移动到其他分组" },
        });
        const titleEl = head.createSpan({ cls: "arrava-planner-card-title", text: task.title || "(无标题)" });
        titleEl.onclick = () => this.openTaskModal(trackIndex, taskIndex);

        const statusBtn = head.createEl("button", {
            type: "button",
            cls: "arrava-planner-status-pill",
            text: PLANNER_STATUS_LABELS[task.status] || task.status,
            attr: { title: "点击切换到下一状态" },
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
            attr: { title: "优先级" },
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
        meta.createSpan({ text: `${task.startDate || "?"} → ${task.endDate || "?"}` });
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
                fill.style.width = `${total > 0 ? Math.round((done / total) * 100) : 0}%`;
                progressText.setText(`清单 ${done}/${total}`);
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
            setIcon(btn, icon);
            btn.disabled = Boolean(disabled);
            return btn;
        };
        const upBtn = makeIconBtn("arrow-up", "上移", position <= 0);
        upBtn.onclick = (e) => {
            e.stopPropagation();
            this.moveTaskInTrack(trackIndex, position, -1);
        };
        const downBtn = makeIconBtn("arrow-down", "下移", position < 0 || position >= fullTasks.length - 1);
        downBtn.onclick = (e) => {
            e.stopPropagation();
            this.moveTaskInTrack(trackIndex, position, 1);
        };
        const editBtn = makeIconBtn("pencil", "编辑任务");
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
            new Notice("请先新建一个轨道 / 分组");
            return;
        }
        const task =
            trackIndex !== null && trackIndex !== undefined && taskIndex !== null && taskIndex !== undefined
                ? tracks[trackIndex]?.tasks?.[taskIndex] || null
                : null;
        new PlannerTaskModal(this.app, {
            tracks,
            task,
            trackIndex: trackIndex ?? 0,
            onSubmit: async ({ trackIndex: nextTrackIndex, task: nextTask, isEdit }) => {
                if (!isEdit) {
                    nextTask.id = this.nextTaskId();
                    const target = this.data.tracks[nextTrackIndex];
                    if (!target) throw new Error("目标轨道不存在");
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
                    if (!target) throw new Error("目标轨道不存在");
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
            },
        }).open();
    }

    openTrackModal(trackIndex = null) {
        this.ensureShape();
        const track =
            trackIndex !== null && trackIndex !== undefined ? this.data.tracks[trackIndex] || null : null;
        const categories = (this.data.filters || [])
            .filter((f) => f.key !== "all")
            .map((f) => ({ key: f.key, label: f.label }));
        if (categories.length === 0) {
            categories.push(
                { key: "blog", label: "博客开发" },
                { key: "study", label: "阅读与写作" },
                { key: "project", label: "技术实践" },
            );
        }
        new PlannerTrackModal(this.app, {
            categories,
            track,
            trackIndex: track ? trackIndex : null,
            onSubmit: async ({ name, subtitle, category, trackIndex: editIndex, isEdit }) => {
                if (isEdit && editIndex !== null && editIndex !== undefined) {
                    const target = this.data.tracks[editIndex];
                    if (!target) throw new Error("轨道不存在");
                    target.name = name;
                    target.subtitle = subtitle;
                    target.category = category;
                } else {
                    this.data.tracks.push({ name, subtitle, category, tasks: [] });
                }
                this.render();
                await this.persist();
            },
        }).open();
    }

    deleteTrack(trackIndex) {
        this.ensureShape();
        const track = this.data.tracks[trackIndex];
        if (!track) return;
        const taskCount = Array.isArray(track.tasks) ? track.tasks.length : 0;
        new ConfirmModal(this.app, {
            title: "删除轨道 / 分组",
            message: taskCount > 0
                ? `确定要删除轨道「${track.name}」吗？其中的 ${taskCount} 个任务也会一并删除，此操作不可恢复。`
                : `确定要删除轨道「${track.name}」吗？`,
            confirmText: "删除",
            danger: true,
            onConfirm: async () => {
                try {
                    this.data.tracks.splice(trackIndex, 1);
                    this.render();
                    await this.persist();
                    new Notice(`已删除轨道：${track.name}`);
                } catch (err) {
                    new Notice(`删除轨道失败：${err?.message || err}`);
                }
            },
        }).open();
    }
}
