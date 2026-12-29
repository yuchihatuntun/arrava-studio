import { TFile, normalizePath } from "obsidian";

// 解析 frontmatter 中的相对图片路径为 Obsidian 可显示 URL
export function resolveImageUrl(app, mdFile, rawPath) {
    if (!rawPath || typeof rawPath !== "string") return "";
    if (/^https?:\/\//.test(rawPath)) return rawPath;
    const clean = rawPath.replace(/^["']|["']$/g, "").trim();
    const dirParts = mdFile.parent ? mdFile.parent.path.split("/").filter(Boolean) : [];
    for (const part of clean.split("/")) {
        if (part === "..") dirParts.pop();
        else if (part !== "." && part !== "") dirParts.push(part);
    }
    const target = app.vault.getAbstractFileByPath(normalizePath(dirParts.join("/")));
    return target instanceof TFile ? app.vault.getResourcePath(target) : "";
}

// 计算从文章目录到图片文件的相对路径（如 ../../assets/images/cover-01.png）
export function getRelativePath(fromDir, toPath) {
    const fromParts = fromDir.split("/").filter(Boolean);
    const toParts = toPath.split("/").filter(Boolean);
    let i = 0;
    while (i < fromParts.length && i < toParts.length && fromParts[i] === toParts[i]) i++;
    const ups = new Array(fromParts.length - i).fill("..");
    return [...ups, ...toParts.slice(i)].join("/");
}

export function getDisplayFolder(file) {
    const rel = file.parent?.path || "";
    if (rel.startsWith("src/content/")) return rel.slice("src/content/".length);
    return rel || "posts";
}

export function getPostRoute(file) {
    const folder = getDisplayFolder(file);
    return `/${folder}/${file.basename}`;
}

// ========== RedNotes 图片路径双向映射 ==========
// Vault 路径（public/images/rednotes/foo.png）→ 写入 JSON 的网页路径（/images/rednotes/foo.png）
export function rednoteVaultPathToWeb(vaultPath) {
    const clean = normalizePath(String(vaultPath || "").trim());
    if (!clean) return "";
    if (clean.startsWith("public/")) return `/${clean.slice("public/".length)}`;
    return clean.startsWith("/") ? clean : `/${clean}`;
}

// 写入 JSON 的网页路径（/images/rednotes/foo.png）→ Vault 路径（public/images/rednotes/foo.png）
export function rednoteWebPathToVault(webPath) {
    const clean = String(webPath || "").trim();
    if (!clean || /^https?:\/\//i.test(clean)) return "";
    if (clean.startsWith("/")) return normalizePath(`public${clean}`);
    return normalizePath(`public/${clean}`);
}

// 插件界面渲染用：网页路径 → Obsidian 可显示的本地资源 URL
export function resolveRednoteImageUrl(app, webPath) {
    const clean = String(webPath || "").trim();
    if (/^https?:\/\//i.test(clean)) return clean;
    const vaultPath = rednoteWebPathToVault(clean);
    if (!vaultPath) return "";
    const file = app.vault.getAbstractFileByPath(vaultPath);
    return file instanceof TFile ? app.vault.getResourcePath(file) : "";
}
