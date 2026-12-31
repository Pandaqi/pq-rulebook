export interface Setting { key: string; value: string; line: number }
export function parse(text: string): {
    tree: { name: string; settings: Setting[] };
    problems: { line: number; what: string; fix: string }[];
};
