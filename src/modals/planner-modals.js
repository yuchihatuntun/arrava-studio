import { Modal, Notice } from "obsidian";
import { PLANNER_PRIORITY_LABELS, PLANNER_STATUS_LABELS, PLANNER_STATUS_ORDER } from "../constants.js";
import { addDaysISO, toDateInputString } from "../utils/frontmatter.js";
import { ConfirmModal } from "./common-modals.js";

export class PlannerTaskModal extends Modal {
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
        const today = toDateInputString(new Date());

        contentEl.createEl("h3", { text: isEdit ? "编辑任务" : "新建任务" });
        const makeField = (label, parent = contentEl) => {
            const f = parent.createDiv("arrava-newpost-field");
            f.createEl("label", { text: label, cls: "arrava-newpost-label" });
            return f;
        };

        const trackField = makeField("所属轨道");
        const trackSel = trackField.createEl("select", { cls: "dropdown" });
        tracks.forEach((t, i) => trackSel.createEl("option", { value: String(i), text: t.name }));
        trackSel.value = String(Math.max(0, Number(this.opts.trackIndex ?? 0)));

        const titleField = makeField("标题 *");
        const titleInput = titleField.createEl("input", {
            type: "text",
            cls: "arrava-input",
            placeholder: "任务标题",
        });
        titleInput.value = task?.title || "";

        const metaField = makeField("简短备注（meta）");
        const metaInput = metaField.createEl("input", {
            type: "text",
            cls: "arrava-input",
            placeholder: "如：已完成 / Vercel / 周五截稿",
        });
        metaInput.value = task?.meta || "";

        const descField = makeField("描述");
        const descInput = descField.createEl("textarea", {
            cls: "arrava-input",
            attr: { rows: "3", placeholder: "任务详细说明…" },
        });
        descInput.value = task?.description || "";

        const row1 = contentEl.createDiv("arrava-planner-form-row");
        const statusField = makeField("状态", row1);
        const statusSel = statusField.createEl("select", { cls: "dropdown" });
        PLANNER_STATUS_ORDER.forEach((key) =>
            statusSel.createEl("option", { value: key, text: PLANNER_STATUS_LABELS[key] }),
        );
        statusSel.value = task?.status || "scheduled";

        const priorityField = makeField("优先级", row1);
        const prioritySel = priorityField.createEl("select", { cls: "dropdown" });
        Object.entries(PLANNER_PRIORITY_LABELS).forEach(([key, label]) =>
            prioritySel.createEl("option", { value: key, text: label }),
        );
        prioritySel.value = task?.priority || "medium";

        const row2 = contentEl.createDiv("arrava-planner-form-row");
        const startField = makeField("开始日期", row2);
        const startInput = startField.createEl("input", { type: "date", cls: "arrava-input" });
        startInput.value = task?.startDate || today;
        const endField = makeField("结束日期", row2);
        const endInput = endField.createEl("input", { type: "date", cls: "arrava-input" });
        endInput.value = task?.endDate || addDaysISO(today, 3);

        const row3 = contentEl.createDiv("arrava-planner-form-row");
        const hoursField = makeField("预估工时（小时）", row3);
        const hoursInput = hoursField.createEl("input", {
            type: "number",
            cls: "arrava-input",
            attr: { min: "0", step: "0.5" },
        });
        hoursInput.value = String(task?.hours ?? 4);
        const hrefField = makeField("关联链接（href，可选）", row3);
        const hrefInput = hrefField.createEl("input", {
            type: "text",
            cls: "arrava-input",
            placeholder: "/posts/xxx/ 或 https://…",
        });
        hrefInput.value = task?.href || "";

        const tagsField = makeField("标签（用逗号分隔，可选）");
        const tagsInput = tagsField.createEl("input", {
            type: "text",
            cls: "arrava-input",
            placeholder: "如：前端, Astro, 写作",
        });
        tagsInput.value = (Array.isArray(task?.tags) ? task.tags : []).join(", ");

        const checklistField = makeField("子清单（每行一项，已完成项以 [x] 开头）");
        const checklistInput = checklistField.createEl("textarea", {
            cls: "arrava-input",
            attr: { rows: "4", placeholder: "[x] 已完成的子项\n[ ] 待完成的子项" },
        });
        checklistInput.value = (Array.isArray(task?.checklist) ? task.checklist : [])
            .map((item) => `${item.done ? "[x]" : "[ ]"} ${item.text || ""}`)
            .join("\n");

        const actions = contentEl.createDiv("arrava-planner-modal-actions");
        if (isEdit) {
            const delBtn = actions.createEl("button", { type: "button", text: "删除任务", cls: "mod-warning" });
            delBtn.onclick = () => {
                new ConfirmModal(this.app, {
                    title: "删除任务",
                    message: `确定要删除任务「${task.title || task.id}」吗？`,
                    confirmText: "删除",
                    danger: true,
                    onConfirm: async () => {
                        try {
                            await this.opts.onDelete?.({ taskId: task.id });
                            this.close();
                        } catch (err) {
                            new Notice(`删除失败：${err?.message || err}`);
                        }
                    },
                }).open();
            };
        }
        actions.createDiv("arrava-planner-modal-spacer");
        const cancelBtn = actions.createEl("button", { type: "button", text: "取消" });
        cancelBtn.onclick = () => this.close();
        const saveBtn = actions.createEl("button", { type: "button", text: isEdit ? "保存修改" : "创建任务", cls: "mod-cta" });
        saveBtn.onclick = async () => {
            const title = titleInput.value.trim();
            if (!title) {
                titleInput.focus();
                new Notice("请输入任务标题");
                return;
            }
            const hours = Number(hoursInput.value);
            if (!Number.isFinite(hours) || hours < 0) {
                hoursInput.focus();
                new Notice("预估工时需为非负数字");
                return;
            }
            const startDate = startInput.value || today;
            const endDate = endInput.value || startDate;
            const tags = tagsInput.value
                .split(/[,，]/)
                .map((s) => s.trim().replace(/^#/, ""))
                .filter(Boolean)
                .filter((v, i, arr) => arr.indexOf(v) === i);
            const checklist = checklistInput.value
                .split(/\r?\n/)
                .map((l) => l.trim())
                .filter(Boolean)
                .map((line) => {
                    const m = line.match(/^[-*]?\s*\[([ xX])\]\s*(.*)$/);
                    if (m) {
                        return { text: m[2].trim() || "(空清单项)", done: m[1].toLowerCase() === "x" };
                    }
                    return { text: line, done: false };
                });
            const nextTask = {
                ...(task || {}),
                title,
                meta: metaInput.value.trim() || undefined,
                description: descInput.value.trim() || undefined,
                status: statusSel.value,
                startDate,
                endDate,
                hours,
                href: hrefInput.value.trim() || undefined,
                priority: prioritySel.value,
                tags,
                checklist,
            };
            saveBtn.disabled = true;
            try {
                await this.opts.onSubmit({
                    trackIndex: Number(trackSel.value),
                    task: nextTask,
                    isEdit,
                });
                this.close();
            } catch (err) {
                saveBtn.disabled = false;
                new Notice(`保存失败：${err?.message || err}`);
            }
        };
    }
    onClose() {
        this.contentEl.empty();
    }
}

export class PlannerTrackModal extends Modal {
    constructor(app, opts) {
        super(app);
        this.opts = opts;
    }
    onOpen() {
        this.modalEl.addClass("arrava-planner-modal");
        const { contentEl } = this;
        const track = this.opts.track || null;
        const isEdit = Boolean(track);
        contentEl.createEl("h3", { text: isEdit ? "编辑分组 / 轨道" : "新建分组 / 轨道" });
        const makeField = (label) => {
            const f = contentEl.createDiv("arrava-newpost-field");
            f.createEl("label", { text: label, cls: "arrava-newpost-label" });
            return f;
        };
        const nameField = makeField("轨道名称 *");
        const nameInput = nameField.createEl("input", { type: "text", cls: "arrava-input", placeholder: "如：专栏写作" });
        nameInput.value = track?.name || "";
        const subtitleField = makeField("副标题");
        const subtitleInput = subtitleField.createEl("input", {
            type: "text",
            cls: "arrava-input",
            placeholder: "如：Markdown · 内容集合",
        });
        subtitleInput.value = track?.subtitle || "";
        const categoryField = makeField("分类");
        const catSel = categoryField.createEl("select", { cls: "dropdown" });
        (this.opts.categories || []).forEach((c) => catSel.createEl("option", { value: c.key, text: c.label }));
        if (track?.category && !(this.opts.categories || []).some((c) => c.key === track.category)) {
            catSel.createEl("option", { value: track.category, text: track.category });
        }
        catSel.value = track?.category || this.opts.categories?.[0]?.key || "blog";
        const actions = contentEl.createDiv("arrava-planner-modal-actions");
        actions.createDiv("arrava-planner-modal-spacer");
        const cancelBtn = actions.createEl("button", { type: "button", text: "取消" });
        cancelBtn.onclick = () => this.close();
        const saveBtn = actions.createEl("button", { type: "button", text: isEdit ? "保存修改" : "创建轨道", cls: "mod-cta" });
        saveBtn.onclick = async () => {
            const name = nameInput.value.trim();
            if (!name) {
                nameInput.focus();
                new Notice("请输入轨道名称");
                return;
            }
            saveBtn.disabled = true;
            try {
                await this.opts.onSubmit({
                    name,
                    subtitle: subtitleInput.value.trim(),
                    category: catSel.value || "blog",
                    trackIndex: this.opts.trackIndex ?? null,
                    isEdit,
                });
                this.close();
            } catch (err) {
                saveBtn.disabled = false;
                new Notice(`${isEdit ? "保存" : "创建"}失败：${err?.message || err}`);
            }
        };
    }
    onClose() {
        this.contentEl.empty();
    }
}
