import fs from "node:fs";
export const read = p => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
export const json = p => JSON.parse(read(p));
export const write = (p, d) => fs.writeFileSync(new URL("../" + p, import.meta.url), typeof d === "string" ? d : JSON.stringify(d, null, 1) + "\n");
export const exists = p => fs.existsSync(new URL("../" + p, import.meta.url));
export const mkdir = p => fs.mkdirSync(new URL("../" + p, import.meta.url), { recursive: true });
