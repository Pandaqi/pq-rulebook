import { defineConfig } from "vitepress";

export default defineConfig({
    title: "PQ Rulebook",
    description: "Turn an HTML or Markdown page into an interactive, printable rulebook for a board game.",
    base: "/pq-rulebook/",
    cleanUrls: true,
    themeConfig: {
        nav: [
            { text: "Guide", link: "/guide/getting-started" },
            { text: "Reference", link: "/reference/config" },
        ],
        sidebar: [
            {
                text: "Guide",
                items: [
                    { text: "Getting started", link: "/guide/getting-started" },
                    { text: "Writing the content", link: "/guide/content" },
                    { text: "Sections and references", link: "/guide/sections" },
                    { text: "Tables and images", link: "/guide/tables-images" },
                    { text: "Interactive examples", link: "/guide/examples" },
                    { text: "Rules aid", link: "/guide/rules-aid" },
                    { text: "Printing", link: "/guide/printing" },
                    { text: "Hugo", link: "/guide/hugo" },
                ],
            },
            {
                text: "Reference",
                items: [
                    { text: "Configuration", link: "/reference/config" },
                    { text: "Styling", link: "/reference/styling" },
                ],
            },
        ],
        socialLinks: [{ icon: "github", link: "https://github.com/Pandaqi/pq-rulebook" }],
        search: { provider: "local" },
        outline: { level: [2, 3] },
        editLink: {
            pattern: "https://github.com/Pandaqi/pq-rulebook/edit/main/docs/:path",
            text: "Edit this page on GitHub",
        },
        footer: {
            message: "Released under the MIT license.",
            copyright: "Made by Pandaqi.",
        },
    },
});
