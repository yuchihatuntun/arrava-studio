import { Decoration, ViewPlugin, WidgetType } from "@codemirror/view";
import { RangeSetBuilder } from "@codemirror/state";
import { parseCodeMeta } from "../utils/code.js";

class CodeTitleWidget extends WidgetType {
    constructor(title, lang) {
        super();
        this.title = title;
        this.lang = lang;
    }
    eq(other) {
        return other.title === this.title && other.lang === this.lang;
    }
    toDOM() {
        const bar = document.createElement("div");
        bar.className = "arrava-lp-code-title";
        const name = document.createElement("span");
        name.textContent = this.title || this.lang || "code";
        const lang = document.createElement("span");
        lang.className = "arrava-lp-code-title-lang";
        lang.textContent = this.lang || "";
        bar.appendChild(name);
        bar.appendChild(lang);
        return bar;
    }
    ignoreEvent() {
        return true;
    }
}

function buildLiveDecorations(view) {
    const builder = new RangeSetBuilder();
    const doc = view.state.doc;

    let inCallout = null; // "note" | "tip" | ...
    let codeMeta = null;  // { lang, title, highlights, collapses }
    let codeLineIndex = 0;

    for (let i = 1; i <= doc.lines; i++) {
        const line = doc.line(i);
        const text = line.text;
        const trimmed = text.trim();

        // 1) 处理代码块围栏 ```
        if (trimmed.startsWith("```")) {
            if (!codeMeta) {
                const parsed = parseCodeMeta(trimmed);
                codeMeta = parsed || { lang: "", title: "", highlights: new Set(), collapses: new Set() };
                codeLineIndex = 0;
                if (codeMeta.title) {
                    builder.add(
                        line.from,
                        line.from,
                        Decoration.widget({
                            widget: new CodeTitleWidget(codeMeta.title, codeMeta.lang),
                            side: -1,
                        }),
                    );
                }
            } else {
                codeMeta = null;
                codeLineIndex = 0;
            }
            continue;
        }

        // 2) 代码块内部行高亮 / 折叠提示
        if (codeMeta) {
            codeLineIndex++;
            const cls = [];
            if (codeMeta.highlights.has(codeLineIndex)) cls.push("arrava-lp-code-hl");
            if (codeMeta.collapses.has(codeLineIndex)) cls.push("arrava-lp-code-collapse");
            if (cls.length) {
                builder.add(line.from, line.from, Decoration.line({ class: cls.join(" ") }));
            }
            continue;
        }

        // 3) 处理 :::note ... ::: 提示框
        if (!inCallout) {
            const openMatch = trimmed.match(/^:::(note|tip|important|warning|caution)(?:\[[^\]]*\])?\s*$/i);
            if (openMatch) {
                inCallout = openMatch[1].toLowerCase();
                builder.add(
                    line.from,
                    line.from,
                    Decoration.line({
                        class: `arrava-lp-callout arrava-lp-callout-start arrava-lp-${inCallout}`,
                    }),
                );
            }
        } else {
            if (trimmed === ":::") {
                builder.add(
                    line.from,
                    line.from,
                    Decoration.line({
                        class: `arrava-lp-callout arrava-lp-callout-end arrava-lp-${inCallout}`,
                    }),
                );
                inCallout = null;
            } else {
                builder.add(
                    line.from,
                    line.from,
                    Decoration.line({
                        class: `arrava-lp-callout arrava-lp-${inCallout}`,
                    }),
                );
            }
        }
    }

    return builder.finish();
}

export const arravaLivePreviewPlugin = ViewPlugin.fromClass(
    class {
        constructor(view) {
            this.decorations = buildLiveDecorations(view);
        }
        update(update) {
            if (update.docChanged || update.viewportChanged) {
                this.decorations = buildLiveDecorations(update.view);
            }
        }
    },
    { decorations: (v) => v.decorations },
);
