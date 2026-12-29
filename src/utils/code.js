// Expressive Code 围栏元数据解析
// 解析 "{3-4,7}" 为 Set([3, 4, 7])
export function parseLineRanges(spec) {
    const set = new Set();
    if (!spec) return set;
    for (const part of spec.split(",")) {
        const m = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
        if (!m) continue;
        const a = Number(m[1]);
        const b = m[2] ? Number(m[2]) : a;
        for (let i = Math.min(a, b); i <= Math.max(a, b); i++) set.add(i);
    }
    return set;
}

// 解析 Expressive Code 围栏首行元数据
export function parseCodeMeta(headerLine) {
    const m = (headerLine || "").trim().match(/^```(\S*)(.*)$/);
    if (!m) return null;
    const lang = m[1] || "";
    const rest = m[2] || "";
    const titleMatch = rest.match(/title="([^"]+)"/);
    const collapseMatch = rest.match(/collapse=\{([^}]+)\}/);
    // 匹配独立的 {3-4}（排除 collapse={...}）
    const restNoCollapse = rest.replace(/collapse=\{[^}]+\}/g, "");
    const hlMatch = restNoCollapse.match(/\{([^}]+)\}/);

    if (!titleMatch && !collapseMatch && !hlMatch) return null;
    return {
        lang,
        title: titleMatch ? titleMatch[1] : "",
        highlights: parseLineRanges(hlMatch ? hlMatch[1] : ""),
        collapses: parseLineRanges(collapseMatch ? collapseMatch[1] : ""),
    };
}
