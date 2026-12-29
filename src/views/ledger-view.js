import { ItemView, Modal, Notice, setIcon } from "obsidian";
import { LEDGER_JSON_PATH, LEDGER_VIEW_TYPE } from "../constants.js";
import { ConfirmModal } from "../modals/common-modals.js";
import { toDateInputString } from "../utils/frontmatter.js";
import { pillColorFor } from "../utils/ui.js";

const roundMoney = (value) => Math.round(Number(value || 0) * 100) / 100;
const ENTRY_TYPES = ["expense", "income", "subscription"];
const TYPE_LABELS = { expense: "支出", income: "收入", subscription: "订阅" };
const CATEGORY_EMOJIS = {
    餐饮: "🍜",
    学习: "📚",
    交通: "🚇",
    订阅: "🔁",
    收入: "💰",
    购物: "🛍️",
    娱乐: "🎮",
    居住: "🏠",
    医疗: "💊",
};
const CSV_HEADERS = ["id", "type", "title", "amount", "currency", "category", "account", "date", "cycle", "status", "note"];

class LedgerCategoryModal extends Modal {
    constructor(app, opts) {
        super(app);
        this.opts = opts;
        this.items = (opts.categories || []).map((name) => ({ original: name, name }));
    }
    onOpen() {
        const { contentEl } = this;
        contentEl.createEl("h3", { text: "管理分类" });
        contentEl.createEl("p", {
            text: "可修改已有分类名称（会同步更新所有引用该分类的流水）、删除或新增分类。",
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
                    attr: { title: "删除分类" },
                });
                setIcon(del, "trash-2");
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
            text: "＋ 添加分类",
        });
        addBtn.onclick = () => {
            this.items.push({ original: null, name: "" });
            renderRows();
            const inputs = list.querySelectorAll("input");
            inputs[inputs.length - 1]?.focus();
        };
        const actions = contentEl.createDiv("arrava-ledger-cat-manager-actions");
        const cancel = actions.createEl("button", { type: "button", text: "取消" });
        cancel.onclick = () => this.close();
        const save = actions.createEl("button", { type: "button", text: "保存分类", cls: "mod-cta" });
        save.onclick = async () => {
            const cleaned = [];
            for (const item of this.items) {
                const name = String(item.name || "").trim();
                if (name && !cleaned.includes(name)) cleaned.push(name);
            }
            if (cleaned.length === 0) {
                new Notice("至少保留一个分类");
                return;
            }
            try {
                const renameMap = this.items
                    .filter((item) => item.original && String(item.name || "").trim())
                    .map((item) => ({ from: item.original, to: String(item.name).trim() }))
                    .filter((item) => item.from !== item.to);
                await this.opts.onSubmit(cleaned, renameMap);
                this.close();
            } catch (err) {
                new Notice(`保存分类失败：${err?.message || err}`);
            }
        };
    }
    onClose() {
        this.contentEl.empty();
    }
}

export class LedgerView extends ItemView {
    constructor(leaf, plugin) {
        super(leaf);
        this.plugin = plugin;
        this.ledger = {
            config: { currency: "CNY", categories: [], accounts: [] },
            budget: 0,
            entries: [],
        };
        const now = new Date();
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
        const date = /^\d{4}-\d{2}-\d{2}$/.test(String(raw?.date || ""))
            ? String(raw.date)
            : toDateInputString(new Date());
        return {
            id: String(raw?.id || this.nextEntryId()),
            type,
            title: String(raw?.title ?? raw?.note ?? ""),
            amount: roundMoney(Math.abs(Number(raw?.amount) || 0)),
            currency: String(raw?.currency || cfg.currency || "CNY"),
            category: String(raw?.category || cfg.categories?.[0] || "未分类"),
            account: String(raw?.account || cfg.accounts?.[0] || "默认账户"),
            date,
            cycle: ["monthly", "yearly"].includes(raw?.cycle) ? raw.cycle : "",
            status: ["active", "paid", "paused", "cancelled"].includes(raw?.status) ? raw.status : "",
            note: String(raw?.note || ""),
        };
    }

    normalizeLedger(parsed) {
        const config = {
            currency: String(parsed?.config?.currency || "CNY"),
            categories: Array.isArray(parsed?.config?.categories)
                ? parsed.config.categories.map(String)
                : [],
            accounts: Array.isArray(parsed?.config?.accounts)
                ? parsed.config.accounts.map(String)
                : [],
        };
        this.ledger = { config, budget: 0, entries: [] };
        this.ledger.budget = roundMoney(Math.abs(Number(parsed?.budget) || 0));
        this.ledger.entries = Array.isArray(parsed?.entries)
            ? parsed.entries.map((e, idx) =>
                  this.normalizeEntry({ ...e, id: e?.id || `e-${Date.now()}-${idx}` }),
              )
            : [];
        this.entries.sort((a, b) => b.date.localeCompare(a.date));
    }

    async onOpen() {
        this.registerEvent(
            this.app.vault.on("modify", (file) => {
                if (file?.path === LEDGER_JSON_PATH) this.handleExternalModify();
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
            const exists = await this.app.vault.adapter.exists(LEDGER_JSON_PATH);
            const raw = exists
                ? await this.app.vault.adapter.read(LEDGER_JSON_PATH)
                : JSON.stringify({ config: { currency: "CNY", categories: [], accounts: [] }, budget: 0, entries: [] });
            const parsed = JSON.parse(raw);
            this.normalizeLedger(parsed);
            this.lastRaw = raw;
            this.render();
            if (showNotice) new Notice("已重新加载 ledger.json");
        } catch (err) {
            this.render();
            new Notice(`读取 ledger.json 失败：${err?.message || err}`);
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
            new Notice("检测到 ledger.json 被外部修改，已自动刷新");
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
        this.timer = window.setTimeout(() => this.persist(false), 600);
    }

    async persist(showNotice = true) {
        if (this.saving) return;
        this.saving = true;
        this.updateSaveStatus("保存中…");
        try {
            const json = JSON.stringify(this.ledger, null, 4) + "\n";
            await this.app.vault.adapter.write(LEDGER_JSON_PATH, json);
            this.lastRaw = json;
            this.lastSavedAt = new Date();
            this.updateSaveStatus(`最近保存：${this.lastSavedAt.toLocaleTimeString("zh-CN", { hour12: false })}`);
            if (showNotice) new Notice("已保存 ledger.json");
        } catch (err) {
            this.updateSaveStatus("保存失败");
            new Notice(`保存 ledger.json 失败：${err?.message || err}`);
        } finally {
            this.saving = false;
        }
    }

    formatMoney(value, currency = this.config.currency || "CNY") {
        const num = roundMoney(value);
        return currency === "CNY" ? `¥${num.toFixed(2)}` : `${currency} ${num.toFixed(2)}`;
    }

    getCategories() {
        return [...new Set([...(this.config.categories || []), ...this.entries.map((e) => e.category)])].filter(Boolean);
    }

    ensureCategory(cat) {
        const clean = String(cat || "").trim();
        if (!clean) return;
        if (!this.config.categories.includes(clean)) {
            this.config.categories.push(clean);
            if (this.categoryDatalist) this.categoryDatalist.createEl("option", { value: clean });
            if (
                this.filterCategorySel &&
                !Array.from(this.filterCategorySel.options).some((o) => o.value === clean)
            ) {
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
                new Notice("分类已更新");
            },
        }).open();
    }

    getAccounts() {
        return [...new Set([...(this.config.accounts || []), ...this.entries.map((e) => e.account)])].filter(Boolean);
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
        const percent = budget > 0 ? Math.round((expense / budget) * 100) : 0;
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
        setIcon(ic, "wallet");
        titleEl.createSpan({ text: "Ledger 工作台" });

        const makeBtn = (icon, label) => {
            const btn = bar.createEl("button", { type: "button", cls: "arrava-tool-btn" });
            const icEl = btn.createSpan();
            setIcon(icEl, icon);
            btn.createSpan({ text: label });
            return btn;
        };
        const reloadBtn = makeBtn("refresh-cw", "重新加载");
        reloadBtn.onclick = () => this.reloadFromDisk(true);
        const saveBtn = makeBtn("save", "保存");
        saveBtn.onclick = () => this.persist(true);
        const backBtn = bar.createEl("button", { type: "button", cls: "arrava-tool-btn", text: "← Posts" });
        backBtn.onclick = () => this.plugin.activateHomeTab();
        const spacer = bar.createDiv();
        spacer.style.flex = "1";
        this.saveStatusEl = bar.createSpan({
            cls: "arrava-planner-save-status",
            text: this.lastSavedAt
                ? `最近保存：${this.lastSavedAt.toLocaleTimeString("zh-CN", { hour12: false })}`
                : "已读取 JSON",
        });
    }

    renderOverview() {
        const host = this.overviewEl;
        if (!host) return;
        host.empty();
        const summary = this.getMonthSummary();

        const monthBar = host.createDiv("arrava-ledger-month-bar");
        const prevBtn = monthBar.createEl("button", { type: "button", cls: "arrava-ledger-month-btn", text: "‹" });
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
            text: `${this.calYear} 年 ${this.calMonth + 1} 月`,
        });
        const nextBtn = monthBar.createEl("button", { type: "button", cls: "arrava-ledger-month-btn", text: "›" });
        nextBtn.onclick = () => {
            this.calMonth++;
            if (this.calMonth > 11) {
                this.calMonth = 0;
                this.calYear++;
            }
            this.renderAll();
        };
        const now = new Date();
        const todayBtn = monthBar.createEl("button", {
            type: "button",
            cls: "arrava-ledger-today-btn",
            text: "回到本月",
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
        makeCard("本月支出", this.formatMoney(summary.expense), "is-expense");
        makeCard("本月收入", this.formatMoney(summary.income), "is-income");
        makeCard("本月结余", this.formatMoney(summary.balance), summary.balance >= 0 ? "is-income" : "is-expense");

        const budgetCard = grid.createDiv("arrava-ledger-kpi arrava-ledger-budget-card");
        budgetCard.createDiv({ cls: "arrava-ledger-kpi-label", text: "预算进度" });
        const budgetRow = budgetCard.createDiv("arrava-ledger-budget-row");
        budgetRow.createSpan({ text: `${summary.percent}%` });
        budgetRow.createSpan({
            text: `剩余 ${this.formatMoney(summary.remaining)}`,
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
                text: label,
            });
            btn.onclick = () => {
                this.quickType = type;
                typeToggle.querySelectorAll("button").forEach((b) => b.classList.remove("is-active"));
                btn.addClass("is-active");
            };
        };
        makeTypeBtn("expense", "支出");
        makeTypeBtn("income", "收入");

        this.amountInput = form.createEl("input", {
            type: "number",
            cls: "arrava-input arrava-ledger-amount-input",
            attr: { min: "0", step: "0.01", placeholder: "金额", "aria-label": "金额" },
        });

        const categories = this.getCategories();
        const datalist = form.createEl("datalist", { attr: { id: "arrava-ledger-category-list" } });
        this.categoryDatalist = datalist;
        if (categories.length === 0) datalist.createEl("option", { value: "未分类" });
        categories.forEach((c) => datalist.createEl("option", { value: c }));
        const categorySel = form.createEl("input", {
            type: "text",
            cls: "arrava-input arrava-ledger-quick-select",
            attr: {
                list: "arrava-ledger-category-list",
                placeholder: "分类",
                "aria-label": "分类",
            },
        });
        categorySel.value = categories[0] || "未分类";
        const manageCatBtn = form.createEl("button", {
            type: "button",
            cls: "arrava-tool-btn",
            text: "管理分类",
            attr: { title: "修改 / 添加分类" },
        });
        manageCatBtn.onclick = (e) => {
            e.preventDefault();
            this.openCategoryManager();
        };

        this.dateInput = form.createEl("input", {
            type: "date",
            cls: "arrava-input arrava-ledger-quick-date",
            attr: { "aria-label": "日期" },
        });
        this.dateInput.value = toDateInputString(new Date());

        const accounts = this.getAccounts();
        const accountSel = form.createEl("select", { cls: "dropdown arrava-ledger-quick-select", attr: { "aria-label": "账户" } });
        if (accounts.length === 0) accountSel.createEl("option", { value: "默认账户", text: "默认账户" });
        accounts.forEach((a) => accountSel.createEl("option", { value: a, text: a }));

        this.titleInput = form.createEl("input", {
            type: "text",
            cls: "arrava-input arrava-ledger-quick-title",
            attr: { placeholder: "备注（回车直接入账）", "aria-label": "备注" },
        });
        const submitBtn = form.createEl("button", {
            type: "submit",
            cls: "arrava-tool-btn is-primary",
            text: "记一笔",
        });
        void submitBtn;

        this.quickForm = { categorySel, accountSel };
    }

    submitQuickEntry() {
        const amount = Number(this.amountInput?.value);
        if (!Number.isFinite(amount) || amount <= 0) {
            new Notice("请输入大于 0 的金额");
            this.amountInput?.focus();
            return;
        }
        const entry = this.normalizeEntry({
            id: this.nextEntryId(),
            type: this.quickType,
            title: this.titleInput?.value.trim() || "",
            amount,
            currency: this.config.currency || "CNY",
            category:
                this.quickForm?.categorySel?.value.trim() ||
                this.getCategories()[0] ||
                "未分类",
            account: this.quickForm?.accountSel?.value || this.getAccounts()[0] || "默认账户",
            date: this.dateInput?.value || toDateInputString(new Date()),
            cycle: "",
            status: "",
            note: "",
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
        chartBlock.createDiv({ cls: "arrava-rednotes-card-title", text: "本月支出分类占比" });
        this.chartEl = chartBlock.createDiv("arrava-ledger-chart");

        const filterBar = parent.createDiv("arrava-ledger-filters");
        const typeSel = filterBar.createEl("select", { cls: "dropdown arrava-planner-filter", attr: { "aria-label": "按类型筛选" } });
        typeSel.createEl("option", { value: "all", text: "全部类型" });
        Object.entries(TYPE_LABELS).forEach(([key, label]) => typeSel.createEl("option", { value: key, text: label }));
        typeSel.value = this.filters.type;
        typeSel.onchange = () => {
            this.filters.type = typeSel.value;
            this.renderList();
        };

        const catSel = filterBar.createEl("select", { cls: "dropdown arrava-planner-filter", attr: { "aria-label": "按分类筛选" } });
        this.filterCategorySel = catSel;
        catSel.createEl("option", { value: "all", text: "全部分类" });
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
            attr: { placeholder: "搜索备注 / 标题…", "aria-label": "搜索流水" },
        });
        searchInput.value = this.filters.q;
        searchInput.oninput = () => {
            this.filters.q = searchInput.value;
            this.renderList();
        };

        const actions = filterBar.createDiv("arrava-ledger-filter-actions");
        const exportBtn = actions.createEl("button", { type: "button", cls: "arrava-tool-btn", text: "导出 CSV" });
        exportBtn.onclick = () => this.exportCSV();
        const importBtn = actions.createEl("button", { type: "button", cls: "arrava-tool-btn", text: "导入合并 JSON" });
        const fileInput = actions.createEl("input", {
            type: "file",
            attr: { accept: ".json,application/json" },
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
            (e) => e.type !== "income" && e.status !== "paused" && e.status !== "cancelled",
        );
        const map = new Map();
        let total = 0;
        for (const e of monthEntries) {
            const category = e.category || "未分类";
            map.set(category, (map.get(category) || 0) + Math.abs(e.amount));
            total += Math.abs(e.amount);
        }
        const rows = [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
        if (rows.length === 0) {
            host.createDiv({ cls: "arrava-ledger-empty", text: "本月还没有支出记录" });
            return;
        }
        rows.forEach(([category, amount]) => {
            const percent = total > 0 ? Math.min(100, (amount / total) * 100) : 0;
            const row = host.createDiv("arrava-ledger-bar-row");
            const label = row.createSpan({ cls: "arrava-ledger-bar-label", text: `${CATEGORY_EMOJIS[category] || "🧾"} ${category}` });
            void label;
            const track = row.createDiv("arrava-ledger-bar-track");
            const fill = track.createDiv("arrava-ledger-bar-fill");
            fill.style.width = `${Math.max(2, percent)}%`;
            fill.style.background = pillColorFor(`cat:${category}`);
            row.createSpan({
                cls: "arrava-ledger-bar-value",
                text: `${this.formatMoney(amount)} · ${Math.round(percent)}%`,
            });
        });
    }

    getFilteredEntries() {
        const q = this.filters.q.trim().toLowerCase();
        return this.entries
            .filter((e) => {
                if (this.filters.type !== "all" && e.type !== this.filters.type) return false;
                if (this.filters.category !== "all" && e.category !== this.filters.category) return false;
                if (q) {
                    const hay = `${e.title} ${e.note} ${e.category} ${e.account}`.toLowerCase();
                    if (!hay.includes(q)) return false;
                }
                return true;
            })
            .sort((a, b) => b.date.localeCompare(a.date));
    }

    renderList() {
        const host = this.listEl;
        if (!host) return;
        host.empty();
        const filtered = this.getFilteredEntries();
        if (filtered.length === 0) {
            host.createDiv({ cls: "arrava-ledger-empty", text: "没有符合条件的流水" });
            return;
        }
        const groups = new Map();
        for (const entry of filtered) {
            if (!groups.has(entry.date)) groups.set(entry.date, []);
            groups.get(entry.date).push(entry);
        }
        const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
        for (const [date, entries] of groups.entries()) {
            const groupEl = host.createDiv("arrava-ledger-day-group");
            const head = groupEl.createDiv("arrava-ledger-day-head");
            const d = new Date(`${date}T00:00:00`);
            const weekday = Number.isNaN(d.getTime()) ? "" : weekdays[d.getDay()];
            head.createSpan({ cls: "arrava-ledger-day-date", text: `${date.slice(5)} ${weekday}` });
            let dayExpense = 0;
            let dayIncome = 0;
            for (const e of entries) {
                if (e.type === "income") dayIncome += Math.abs(e.amount);
                else if (e.status !== "paused" && e.status !== "cancelled") dayExpense += Math.abs(e.amount);
            }
            const parts = [];
            if (dayExpense > 0) parts.push(`支出 ${this.formatMoney(dayExpense)}`);
            if (dayIncome > 0) parts.push(`收入 ${this.formatMoney(dayIncome)}`);
            head.createSpan({ cls: "arrava-ledger-day-sum", text: parts.join(" · ") || "—" });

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
            text: `${CATEGORY_EMOJIS[entry.category] || "🧾"} ${entry.category}`,
        });
        cat.style.setProperty("--pill-color", pillColorFor(`cat:${entry.category}`));

        const main = row.createDiv("arrava-ledger-row-main");
        main.createDiv({
            cls: "arrava-ledger-row-title",
            text: entry.title || entry.note || "（无备注）",
        });
        const subParts = [entry.account];
        if (entry.title && entry.note) subParts.push(entry.note);
        if (entry.cycle) subParts.push(entry.cycle === "monthly" ? "每月循环" : "每年循环");
        if (entry.status === "paused") subParts.push("已暂停");
        if (entry.status === "cancelled") subParts.push("已取消");
        main.createDiv({ cls: "arrava-ledger-row-sub", text: subParts.filter(Boolean).join(" · ") });

        const amountEl = row.createSpan({
            cls: `arrava-ledger-amount ${entry.type === "income" ? "is-income" : "is-expense"} ${entry.status === "paused" || entry.status === "cancelled" ? "is-muted" : ""}`,
            text: `${entry.type === "income" ? "+" : "-"}${this.formatMoney(entry.amount, entry.currency)}`,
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

        const typeSel = field("类型", panel.createEl("select", { cls: "dropdown" }));
        Object.entries(TYPE_LABELS).forEach(([key, label]) => typeSel.createEl("option", { value: key, text: label }));
        typeSel.value = draft.type;
        typeSel.onchange = () => (draft.type = typeSel.value);

        const titleInput = field("标题 / 备注", panel.createEl("input", { type: "text", cls: "arrava-input" }));
        titleInput.value = draft.title || "";
        titleInput.oninput = () => (draft.title = titleInput.value);

        const amountInput = field("金额", panel.createEl("input", { type: "number", cls: "arrava-input", attr: { min: "0", step: "0.01" } }));
        amountInput.value = String(draft.amount ?? "");
        amountInput.oninput = () => (draft.amount = Number(amountInput.value));

        const currencyInput = field("币种", panel.createEl("input", { type: "text", cls: "arrava-input" }));
        currencyInput.value = draft.currency || "CNY";
        currencyInput.oninput = () => (draft.currency = currencyInput.value.trim() || "CNY");

        const editCatList = panel.createEl("datalist", { attr: { id: "arrava-ledger-edit-cat-list" } });
        const cats = this.getCategories();
        if (draft.category && !cats.includes(draft.category)) cats.push(draft.category);
        cats.forEach((c) => editCatList.createEl("option", { value: c, text: c }));
        const catSel = field(
            "分类",
            panel.createEl("input", {
                type: "text",
                cls: "arrava-input",
                attr: { list: "arrava-ledger-edit-cat-list", placeholder: "选择或输入新分类" },
            }),
        );
        catSel.value = draft.category || "";
        catSel.oninput = () => {
            draft.category = catSel.value.trim();
        };

        const accountSel = field("账户", panel.createEl("select", { cls: "dropdown" }));
        const accounts = this.getAccounts();
        if (draft.account && !accounts.includes(draft.account)) accounts.push(draft.account);
        accounts.forEach((a) => accountSel.createEl("option", { value: a, text: a }));
        accountSel.value = draft.account;
        accountSel.onchange = () => (draft.account = accountSel.value);

        const dateInput = field("日期", panel.createEl("input", { type: "date", cls: "arrava-input" }));
        dateInput.value = draft.date || toDateInputString(new Date());
        dateInput.onchange = () => (draft.date = dateInput.value);

        const cycleSel = field("周期", panel.createEl("select", { cls: "dropdown" }));
        [
            ["", "无"],
            ["monthly", "每月"],
            ["yearly", "每年"],
        ].forEach(([v, l]) => cycleSel.createEl("option", { value: v, text: l }));
        cycleSel.value = draft.cycle || "";
        cycleSel.onchange = () => (draft.cycle = cycleSel.value);

        const statusSel = field("状态", panel.createEl("select", { cls: "dropdown" }));
        [
            ["", "—"],
            ["active", "待扣款"],
            ["paid", "已扣款"],
            ["paused", "已暂停"],
            ["cancelled", "已取消"],
        ].forEach(([v, l]) => statusSel.createEl("option", { value: v, text: l }));
        statusSel.value = draft.status || "";
        statusSel.onchange = () => (draft.status = statusSel.value);

        const noteField = panel.createDiv("arrava-ledger-edit-field arrava-ledger-edit-note");
        noteField.createEl("label", { text: "补充备注", cls: "arrava-rednotes-field-label" });
        const noteInput = noteField.createEl("textarea", { cls: "arrava-input", attr: { rows: "2" } });
        noteInput.value = draft.note || "";
        noteInput.oninput = () => (draft.note = noteInput.value);

        const actions = panel.createDiv("arrava-ledger-edit-actions");
        const deleteBtn = actions.createEl("button", { type: "button", cls: "mod-warning", text: "删除" });
        deleteBtn.onclick = (e) => {
            e.stopPropagation();
            this.confirmDeleteEntry(entry);
        };
        const cancelBtn = actions.createEl("button", { type: "button", text: "取消" });
        cancelBtn.onclick = (e) => {
            e.stopPropagation();
            this.editingId = null;
            this.editDraft = null;
            this.renderList();
        };
        const saveBtn = actions.createEl("button", { type: "button", cls: "mod-cta", text: "保存修改" });
        saveBtn.onclick = (e) => {
            e.stopPropagation();
            this.saveEdit(entry);
        };
    }

    saveEdit(entry) {
        const draft = this.editDraft;
        if (!draft) return;
        if (!Number.isFinite(Number(draft.amount)) || Number(draft.amount) <= 0) {
            new Notice("金额必须大于 0");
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
        new Notice("已保存修改");
    }

    confirmDeleteEntry(entry) {
        new ConfirmModal(this.app, {
            title: "删除流水",
            message: `确定要删除「${entry.title || "未命名流水"}」${this.formatMoney(entry.amount, entry.currency)} 吗？`,
            confirmText: "删除",
            danger: true,
            onConfirm: async () => {
                const index = this.entries.findIndex((e) => e.id === entry.id);
                if (index < 0) return;
                this.entries.splice(index, 1);
                this.editingId = null;
                this.editDraft = null;
                this.renderAll();
                await this.persist(false);
                new Notice("流水已删除");
            },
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
            ...this.entries
                .slice()
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((e) => CSV_HEADERS.map((h) => csvField(e[h])).join(",")),
        ];
        const blob = new Blob(["\uFEFF" + rows.join("\n")], { type: "text/csv;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `arrava-ledger-${toDateInputString(new Date())}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        new Notice(`已导出 ${this.entries.length} 条流水`);
    }

    async importMergeJSON(file) {
        try {
            const parsed = JSON.parse(await file.text());
            const incoming = Array.isArray(parsed)
                ? parsed
                : Array.isArray(parsed?.entries)
                    ? parsed.entries
                    : null;
            if (!incoming) throw new Error("JSON 必须是流水数组，或包含 entries 数组的对象");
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
            new Notice(`合并完成：新增 ${added} 条，更新 ${updated} 条`);
        } catch (err) {
            new Notice(`导入合并失败：${err?.message || err}`);
        }
    }
}
