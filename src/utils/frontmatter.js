// 日期、slug 与 frontmatter 相关工具
export function formatDate(val) {
    if (!val) return "";
    const str = String(val).slice(0, 10).replace(/-/g, "/");
    return str.replace(/\/0(\d)/g, "/$1");
}

export function toDateInputString(val) {
    if (val instanceof Date && !Number.isNaN(val.getTime())) {
        const y = val.getFullYear();
        const m = String(val.getMonth() + 1).padStart(2, "0");
        const d = String(val.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    }
    return String(val || "").trim();
}

export function isValidPublishedDate(val) {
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

export function addDaysISO(iso, days) {
    const [y, m, d] = String(iso || "").split("-").map(Number);
    const dt = new Date(y || new Date().getFullYear(), (m || 1) - 1, d || 1);
    dt.setDate(dt.getDate() + days);
    return toDateInputString(dt);
}


export function slugifyTitle(text) {
    return String(text || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^\p{L}\p{N}._-]+/gu, "")
        .replace(/-+/g, "-")
        .replace(/^[-._]+|[-._]+$/g, "");
}

export function buildPostFrontmatter(data) {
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
