import { parseCodeMeta } from "../utils/code.js";

const CALLOUT_LABELS = {
    note: "NOTE",
    tip: "TIP",
    important: "IMPORTANT",
    warning: "WARNING",
    caution: "CAUTION",
};

export function registerCalloutAndCode(plugin) {
    // 1) :::note 提示框 & Expressive Code 代码块增强（阅读视图生效）
    plugin.registerMarkdownPostProcessor((el, ctx) => {
        // --- A. 处理 :::note ... ::: ---
        el.querySelectorAll("p").forEach((p) => {
            const raw = p.textContent || "";
            const m = raw.trim().match(/^:::(note|tip|important|warning|caution)(?:\[([^\]]*)\])?\s*\n([\s\S]*?)\n?:::$/i);
            if (!m) return;
            const type = m[1].toLowerCase();
            const customTitle = m[2] || CALLOUT_LABELS[type] || type.toUpperCase();
            const bodyText = m[3].trim();

            const box = document.createElement("div");
            box.className = `arrava-callout arrava-callout-${type}`;
            const titleEl = document.createElement("div");
            titleEl.className = "arrava-callout-title";
            titleEl.textContent = customTitle;
            const bodyEl = document.createElement("div");
            bodyEl.className = "arrava-callout-body";
            bodyEl.textContent = bodyText;
            box.appendChild(titleEl);
            box.appendChild(bodyEl);
            p.replaceWith(box);
        });

        // --- B. 处理 Expressive Code 围栏元数据 ---
        const pre = el.querySelector("pre");
        if (!pre || !ctx.getSectionInfo) return;
        const info = ctx.getSectionInfo(el);
        if (!info) return;

        const lines = info.text.split(/\r?\n/);
        const headerLine = lines[info.lineStart] || "";
        const meta = parseCodeMeta(headerLine);
        if (!meta) return;

        const codeEl = pre.querySelector("code");
        const rawCode = (codeEl ? codeEl.textContent : pre.textContent || "").replace(/\n$/, "");
        const codeLines = rawCode.split(/\r?\n/);

        const wrap = document.createElement("div");
        wrap.className = "arrava-ec-wrap";

        const header = document.createElement("div");
        header.className = "arrava-ec-header";
        const titleSpan = document.createElement("span");
        titleSpan.textContent = meta.title || meta.lang || "code";
        const langSpan = document.createElement("span");
        langSpan.className = "arrava-ec-lang";
        langSpan.textContent = meta.lang;
        header.appendChild(titleSpan);
        header.appendChild(langSpan);
        wrap.appendChild(header);

        const body = document.createElement("div");
        body.className = "arrava-ec-body";

        const makeLineEl = (text, num) => {
            const row = document.createElement("div");
            row.className = `arrava-ec-line ${meta.highlights.has(num) ? "is-highlight" : ""}`;
            const ln = document.createElement("span");
            ln.className = "arrava-ec-ln";
            ln.textContent = String(num);
            const content = document.createElement("span");
            content.textContent = text || " ";
            row.appendChild(ln);
            row.appendChild(content);
            return row;
        };

        let i = 0;
        while (i < codeLines.length) {
            const lineNum = i + 1;
            if (meta.collapses.has(lineNum)) {
                const start = lineNum;
                const details = document.createElement("details");
                details.className = "arrava-ec-collapse";
                const inner = [];
                while (i < codeLines.length && meta.collapses.has(i + 1)) {
                    inner.push(makeLineEl(codeLines[i], i + 1));
                    i++;
                }
                const end = i;
                const summary = document.createElement("summary");
                summary.textContent = `展开第 ${start}–${end} 行（${end - start + 1} 行已折叠）`;
                details.appendChild(summary);
                inner.forEach((n) => details.appendChild(n));
                body.appendChild(details);
            } else {
                body.appendChild(makeLineEl(codeLines[i], lineNum));
                i++;
            }
        }

        wrap.appendChild(body);
        pre.replaceWith(wrap);
    });
}

export function registerSnippetCommands(plugin) {
    // 2) 自定义快捷片段命令（在「设置 → 快捷键」里搜 Arrava 绑定按键）
    const snippets = [
        {
            id: "snippet-note",
            name: "插入提示框 :::note",
            build: (sel) => `:::note\n${sel || "在这里写提示内容"}\n:::\n`,
        },
        {
            id: "snippet-tip",
            name: "插入提示框 :::tip",
            build: (sel) => `:::tip\n${sel || "在这里写技巧内容"}\n:::\n`,
        },
        {
            id: "snippet-warning",
            name: "插入提示框 :::warning",
            build: (sel) => `:::warning\n${sel || "在这里写警告内容"}\n:::\n`,
        },
        {
            id: "snippet-code-title",
            name: "插入带标题代码块 (Expressive Code)",
            build: (sel) => `\`\`\`ts title="src/example.ts" {1-2}\n${sel || "// code here"}\n\`\`\`\n`,
        },
        {
            id: "snippet-code-collapse",
            name: "插入可折叠代码块 (Expressive Code)",
            build: (sel) => `\`\`\`python title="demo.py" collapse={2-5}\n${sel || "# code here"}\n\`\`\`\n`,
        },
    ];

    for (const s of snippets) {
        plugin.addCommand({
            id: s.id,
            name: s.name,
            editorCallback: (editor) => {
                const selected = editor.getSelection();
                editor.replaceSelection(s.build(selected));
            },
        });
    }
}
