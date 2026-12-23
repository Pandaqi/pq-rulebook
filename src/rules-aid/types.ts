import type { RulebookAPI } from "../api";

export interface RulesAidMountOptions
{
    api: RulebookAPI,
    root: HTMLElement,
    autoBind?: boolean,
    follow?: boolean,
    onError?: (error: Error) => void,
}

export type RulesAidMounter = (options: RulesAidMountOptions) => unknown;

export interface RulesAidOptions
{
    /** Text on the launch bar that opens the rules aid. Default: "Open Rules Aid". */
    label?: string,
    /** Short line next to the launch bar label that tells the reader why to press it. */
    hint?: string,
    /** Heading at the top of the panel and text of the toolbar button. Default: "Rules Aid". */
    panelTitle?: string,
    /** Screen-reader label of the close button. Default: "Close rules aid". */
    closeLabel?: string,
    /** Bind a tree node to a rulebook section when their IDs match. Default: true. */
    autoBind?: boolean,
    /** Pan the tree to the matching node when a section header is clicked. Default: true. */
    follow?: boolean,
    /** Custom tree mounter. Defaults to the mounter registered by `@pandaqi/pq-rulebook/rules-aid`. */
    mount?: RulesAidMounter,
}
