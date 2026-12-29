// 路径、视图与 UI 常量
export const VIEW_TYPE = "arrava-home-view";
export const POSTS_DIR = "src/content/posts";
export const IMAGES_DIR = "src/assets/images";
export const REDNOTES_VIEW_TYPE = "arrava-rednotes-view";
export const REDNOTES_JSON_PATH = "src/data/rednotes.json";
export const REDNOTES_IMAGES_DIR = "public/images/rednotes";
export const REDNOTES_IMAGE_PREFIX = "/images/rednotes/";
export const LEDGER_VIEW_TYPE = "arrava-ledger-view";
export const LEDGER_JSON_PATH = "src/data/ledger.json";
export const REDNOTE_CATEGORIES = ["学习", "开发", "日常", "工具", "随想"];
export const REDNOTE_EMOJIS = ["✨", "📚", "💡", "🔥", "🌿", "☕", "📝", "❤️", "😆", "🥹", "🙌", "🌙"];
export const REDNOTE_DEFAULT_AUTHOR_NAME = "Arrava";
export const REDNOTE_DEFAULT_AUTHOR_AVATAR = "/images/avatar.jpg";
export const REDNOTE_COMMENT_IDENTITIES = [
    { key: "author", label: "博主（作者）" },
    { key: "friend", label: "好友" },
    { key: "reader", label: "读者" },
    { key: "guest", label: "路人" },
];

// 发布前健康检查项（Home 页状态点与筛选共用）
export const HEALTH_META = {
    "missing-cover": { label: "缺少封面", color: "#fbbf24" },
    "missing-description": { label: "缺少 description", color: "#60a5fa" },
    "broken-cover": { label: "cover 路径失效（图片被删或改名）", color: "#f87171" },
    "invalid-date": { label: "published 日期格式异常", color: "#c084fc" },
};

// 分类 / 标签胶囊的随机配色方案（按文字哈希取色，保证刷新后颜色稳定）
export const PILL_PALETTE = [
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

// ========== Planner 工作台 ==========
export const PLANNER_VIEW_TYPE = "arrava-planner-view";
export const PLANNER_JSON_PATH = "src/data/planner.json";
export const PLANNER_STATUS_ORDER = ["scheduled", "doing", "soon", "overdue", "done"];
export const PLANNER_STATUS_LABELS = {
    scheduled: "已排期",
    doing: "进行中",
    soon: "即将到期",
    overdue: "已延期",
    done: "已完成",
};
export const PLANNER_STATUS_COLORS = {
    scheduled: "#1e5f74",
    doing: "#0f766e",
    soon: "#d97706",
    overdue: "#dc2626",
    done: "#16a34a",
};
export const PLANNER_PRIORITY_LABELS = {
    high: "高优先级",
    medium: "中优先级",
    low: "低优先级",
};
export const PLANNER_PRIORITY_COLORS = {
    high: "#ef4444",
    medium: "#f59e0b",
    low: "#10b981",
};
export const PLANNER_KANBAN_COLUMNS = [
    { key: "todo", label: "未开始", target: "scheduled", statuses: ["scheduled", "soon"] },
    { key: "doing", label: "进行中", target: "doing", statuses: ["doing", "overdue"] },
    { key: "done", label: "已完成", target: "done", statuses: ["done"] },
];

// 新建文章的正文起始模板
export const BODY_TEMPLATES = {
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
