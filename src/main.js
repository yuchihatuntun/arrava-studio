import { Notice, Plugin, normalizePath } from "obsidian";
import { BODY_TEMPLATES, IMAGES_DIR, LEDGER_VIEW_TYPE, PLANNER_VIEW_TYPE, POSTS_DIR, REDNOTES_VIEW_TYPE, VIEW_TYPE } from "./constants.js";
import { syncEditorBanners as applyEditorBanners, removeAllBanners as clearEditorBanners } from "./editor/banner.js";
import { registerCalloutAndCode, registerSnippetCommands } from "./editor/callout-and-code.js";
import { arravaLivePreviewPlugin } from "./editor/live-preview.js";
import { ConfirmModal, MoveRenamePostModal } from "./modals/common-modals.js";
import { CoverPickerModal } from "./modals/cover-picker-modal.js";
import { clearNewPostDraft, getNewPostDraft, NewPostModal } from "./modals/new-post-modal.js";
import { ArravaHomeView } from "./views/home-view.js";
import { ArravaPlannerView } from "./views/planner-view.js";
import { RedNotesView } from "./views/rednotes-view.js";
import { LedgerView } from "./views/ledger-view.js";
import { buildPostFrontmatter } from "./utils/frontmatter.js";
import { getRelativePath } from "./utils/path.js";

export default class ArravaStudioPlugin extends Plugin {
    async onload() {
        this.registerView(VIEW_TYPE, (leaf) => new ArravaHomeView(leaf, this));
        this.registerView(PLANNER_VIEW_TYPE, (leaf) => new ArravaPlannerView(leaf, this));
        this.registerView(REDNOTES_VIEW_TYPE, (leaf) => new RedNotesView(leaf, this));
        this.registerView(LEDGER_VIEW_TYPE, (leaf) => new LedgerView(leaf, this));
        // 实时预览 / 源码编辑模式下的代码块标题与提示框装饰
        this.registerEditorExtension(arravaLivePreviewPlugin);

        // 左侧边栏快捷图标：一键在主区域新标签页打开 Home
        this.addRibbonIcon("layout-grid", "打开 Arrava Home", () => {
            this.activateHomeTab();
        });
        this.addRibbonIcon("calendar-range", "打开 Planner 工作台", () => {
            this.activatePlannerTab();
        });
        this.addRibbonIcon("notebook-pen", "打开 RedNotes 工作台", () => {
            this.activateRedNotesTab();
        });
        this.addRibbonIcon("wallet", "打开 Ledger 工作台", () => {
            this.activateLedgerTab();
        });

        this.addCommand({
            id: "open-arrava-home",
            name: "打开 Home 文章画廊标签页",
            callback: () => this.activateHomeTab(),
        });

        this.addCommand({
            id: "open-arrava-planner",
            name: "打开 Planner 工作台",
            callback: () => this.activatePlannerTab(),
        });

        this.addCommand({
            id: "open-arrava-rednotes",
            name: "打开 RedNotes 工作台",
            callback: () => this.activateRedNotesTab(),
        });

        this.addCommand({
            id: "open-arrava-ledger",
            name: "打开 Ledger 工作台",
            callback: () => this.activateLedgerTab(),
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


        // 阅读视图 :::note 提示框与 Expressive Code 代码块增强
        registerCalloutAndCode(this);
        registerSnippetCommands(this);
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
                clearNewPostDraft();
                new Notice(`已创建文章：${targetPath}`);
                await this.app.workspace.getLeaf("tab").openFile(file);
            },
            getNewPostDraft(),
        ).open();
    }

    syncEditorBanners() {
        applyEditorBanners(this);
    }

    removeAllBanners() {
        clearEditorBanners();
    }
};
