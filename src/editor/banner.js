import { resolveImageUrl } from "../utils/path.js";

export function syncEditorBanners(plugin) {
    plugin.app.workspace.iterateAllLeaves((leaf) => {
        const view = leaf.view;
        if (!view || view.getViewType() !== "markdown" || !view.file) return;
        const file = view.file;
        const cache = plugin.app.metadataCache.getFileCache(file);
        const rawCover = cache?.frontmatter?.cover || cache?.frontmatter?.image || "";
        const coverUrl = resolveImageUrl(plugin.app, file, rawCover);

        const containers = view.contentEl.querySelectorAll(".cm-scroller, .markdown-preview-view");
        containers.forEach((scroller) => {
            let banner = scroller.querySelector(":scope > .arrava-editor-banner");
            if (!coverUrl) {
                banner?.remove();
                scroller.classList.remove("arrava-has-banner");
                return;
            }
            scroller.classList.add("arrava-has-banner");
            if (!banner) {
                banner = document.createElement("div");
                banner.className = "arrava-editor-banner";
                const img = document.createElement("img");
                img.alt = "cover banner";
                banner.appendChild(img);
                scroller.insertBefore(banner, scroller.firstChild);
            }
            const img = banner.querySelector("img");
            if (img && img.getAttribute("src") !== coverUrl) {
                img.setAttribute("src", coverUrl);
            }
        });
    });
}

export function removeAllBanners() {
    document.querySelectorAll(".arrava-editor-banner").forEach((el) => el.remove());
    document.querySelectorAll(".arrava-has-banner").forEach((el) => el.classList.remove("arrava-has-banner"));
}
