import { Modal, Notice, normalizePath } from "obsidian";
import { POSTS_DIR } from "../constants.js";

export class MoveRenamePostModal extends Modal {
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

export class ConfirmModal extends Modal {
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
