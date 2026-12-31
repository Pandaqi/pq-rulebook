#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { check, newWork, readWork, slug, type Problem } from "../core/describe";

const HELP = `pq-rulebook <command>

  new <id>        write an example rulebook as <id>.rulebook
  check <file>    find mistakes
  preview <file>  write a page to try it, and say where it is
  export <file>   write <file>.html: the rulebook with everything, offline

  --json          answer as one object
`;

interface Answer { ok: boolean, problems: Problem[], data: unknown, say?: string }

const WRONG_USE = 2;
const DIST = join(dirname(fileURLToPath(import.meta.url)), "..");

const lineOf = (text:string, word:string) => text.split("\n").findIndex((line) => line.includes(word)) + 1;

const examine = (path:string) : Answer =>
{
    const file = basename(path);
    const text = readFileSync(path, "utf8");
    const answer = check(text, file);
    const lost = answer.data.media.filter((name) => !existsSync(join(dirname(path), name))).map((name) => (
        { file, line: lineOf(text, name), what: `The picture "${name}" is not there`, why: "The rules would show a broken picture.", fix: "Put the file beside the .rulebook file, or correct the name." }));
    return { ok: answer.ok && !lost.length, problems: [...answer.problems, ...lost], data: answer.data };
};

const TYPES:Record<string,string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif", svg: "image/svg+xml" };

// Pictures go into the page, so the one file works on its own.
const withPictures = (text:string, folder:string, names:string[]) => names.reduce((result, name) =>
{
    const type = TYPES[name.split(".").pop()!.toLowerCase()];
    if(!type) { return result; }
    return result.split(name).join(`data:${type};base64,${readFileSync(join(folder, name)).toString("base64")}`);
}, text);

const pageOf = (text:string, title:string, lang:string) =>
{
    const script = readFileSync(join(DIST, "pq-rulebook.global.js"), "utf8").replace(/<\/script/gi, "<\\/script");
    const work = readWork(text);
    const data = JSON.stringify({ text: work.body, title: work.title, titleHref: "", subtitle: work.settings.subtitle, container: "rulebook-content" }).replace(/</g, "\\u003c");
    return `<!doctype html>
<html lang="${lang}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</title>
<body>
<article id="rulebook-content"></article>
<script>${script}</script>
<script>PQ_RULEBOOK.loadRulebook(${data});</script>
`;
};

const write = (path:string, into:string) : Answer =>
{
    const answer = examine(path);
    if(!answer.ok) { return answer; }
    const facts = answer.data as { title:string, languages:string[], media:string[] };
    mkdirSync(dirname(into), { recursive: true });
    writeFileSync(into, pageOf(withPictures(readFileSync(path, "utf8"), dirname(path), facts.media), facts.title, facts.languages[0]!), "utf8");
    return { ...answer, data: { page: into }, say: into };
};

const create = (id:string) : Answer =>
{
    const file = resolve(`${slug(id)}.rulebook`);
    if(existsSync(file)) { return { ok: false, problems: [{ file, line: 1, what: "That file exists", why: "It would be overwritten.", fix: "Choose another id." }], data: null }; }
    writeFileSync(file, newWork(id), "utf8");
    return { ok: true, problems: [], data: { file }, say: file };
};

const name = (path:string) => basename(path).replace(/\.[^.]+$/, "");

const COMMANDS:Record<string,(target:string) => Answer> = {
    new: create,
    check: (target) => examine(resolve(target)),
    preview: (target) => write(resolve(target), join(tmpdir(), "pq-rulebook", `${name(target)}.html`)),
    export: (target) => write(resolve(target), resolve(`${name(target)}.html`)),
};

const main = (args:string[]) =>
{
    const asJson = args.includes("--json");
    const [command, target] = args.filter((arg) => arg !== "--json");
    if(command === "--help") { console.log(HELP); return 0; }
    const run = COMMANDS[command ?? ""];
    const missing = command !== "new" && target && !existsSync(target);
    if(!run || !target || missing)
    {
        console.error(missing ? `There is no file ${target}.` : HELP);
        return WRONG_USE;
    }
    const { say, ...answer } = run(target);
    if(asJson) { console.log(JSON.stringify(answer)); }
    else
    {
        for(const problem of answer.problems) { console.log(`${problem.file}:${problem.line} ${problem.what}. ${problem.fix}`); }
        if(answer.ok) { console.log(say ?? "All good."); }
    }
    return answer.ok ? 0 : 1;
};

process.exitCode = main(process.argv.slice(2));
