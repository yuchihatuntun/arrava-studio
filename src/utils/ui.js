import { PILL_PALETTE } from "../constants.js";

export function pillColorFor(text) {
    const str = String(text || "");
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    }
    return PILL_PALETTE[hash % PILL_PALETTE.length];
}
