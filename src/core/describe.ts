/** A rulebook as a work: its facts and its mistakes. Pure: no browser, no disk. */
import { parse } from "./syntax-generated.js";

/** The facts every framework gives about a work. */
export interface WorkInfo
{
    id: string;
    title: string;
    summary: string;
    kind: string;
    languages: string[];
    maker: string;
    version: string;
    seed: string;
    theme: string;
    topics: string[];
    ai: string[] | null;
    media: string[];
    count: Record<string, number>;
}

export interface Problem { file: string; line: number; what: string; why: string; fix: string }

export interface Work
{
    settings: Record<string, string>;
    title: string;
    body: string; // the Markdown below the front matter
    bodyLine: number; // the file line the body starts on
}

export const slug = (value: string): string =>
    value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
        .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "rulebook";

export const readWork = (text: string): Work =>
{
    const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);
    const end = lines[0] === "---" ? lines.indexOf("---", 1) : -1;
    const front = end < 0 ? "" : lines.slice(0, end + 1).join("\n");
    const { tree } = parse(front);
    const settings = Object.fromEntries(tree.settings.map((one) => [one.key.toLowerCase(), one.value]));
    return { settings, title: tree.name, body: lines.slice(end + 1).join("\n"), bodyLine: end + 2 };
};

const PICTURE = /!\[[^\]]*\]\(([^)\s]+)[^)]*\)|<img[^>]*\bsrc=["']([^"']+)["']/g;

const list = (value: string | undefined): string[] =>
    (value ?? "").split(/[|,]/).map((one) => one.trim()).filter(Boolean);

export const describe = (text: string): WorkInfo =>
{
    const { settings, title, body } = readWork(text);
    const media = [...body.matchAll(PICTURE)].map((found) => found[1] ?? found[2]!)
        .filter((path) => !/^(https?:|data:)/.test(path));
    return {
        id: settings.id || slug(title),
        title,
        summary: settings.summary ?? "",
        kind: "rulebook",
        languages: [settings.language || "en"],
        maker: settings.maker || settings.author || "",
        version: settings.version ?? "",
        seed: "",
        theme: settings.theme ?? "",
        topics: list(settings.topics),
        ai: settings.ai === undefined ? null : list(settings.ai),
        media: [...new Set(media)].sort(),
        count: { sections: (body.match(/^#{1,6}\s+\S/gm) ?? []).length, words: (body.match(/\S+/g) ?? []).length },
    };
};

export const check = (text: string, file = "game.rulebook") : { ok: boolean; problems: Problem[]; data: WorkInfo } =>
{
    const { title, body, bodyLine } = readWork(text);
    const problems: Problem[] = [];
    const add = (line: number, what: string, why: string, fix: string) => problems.push({ file, line, what, why, fix });

    if(!title) { add(1, "There is no title", "The rulebook and the catalogue show it.", "Add title: at the top, between two --- lines."); }
    if(!body.trim()) { add(bodyLine, "There are no rules", "The page would be empty.", "Write the rules in Markdown below the front matter."); }

    let fence = 0;
    body.split("\n").forEach((line, at) =>
    {
        const number = bodyLine + at;
        if(/^\s*(```|~~~)/.test(line)) { fence = fence ? 0 : number; return; }
        if(!fence && /^#{1,6}[^#\s]/.test(line))
        {
            add(number, "A heading needs a space after #", "It shows as plain text, not as a section.", `Write "${line.replace(/^#+/, "$& ")}".`);
        }
    });
    if(fence) { add(fence, "This ``` block is never closed", "Everything after it shows as code.", "Add a closing ``` line."); }

    return { ok: problems.length === 0, problems, data: describe(text) };
};

/** A small rulebook to start from. */
export const newWork = (id: string): string => `---
id: ${slug(id)}
title: ${id.replace(/[-_]+/g, " ")}
summary: What the game is about, in one sentence.
language: en
---

## Setup

How to get ready.

## Gameplay

What happens on a turn.

## Scoring

How somebody wins.
`;
