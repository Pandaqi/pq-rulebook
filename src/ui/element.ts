/** `<pq-rulebook src="game.rulebook">` */
import { mount, type Mounted, type MountRequest, type SiteSettings } from "./mount";

export const RULEBOOK_TAG = "pq-rulebook";

const PASSED = ["src", "lang", "theme", "mode", "display", "motion", "sound", "toolbar", "toc"] as const;
const YES_NO = ["toolbar", "toc"];

export function defineRulebookElement() : void
{
    if(typeof customElements === "undefined" || customElements.get(RULEBOOK_TAG)) { return; }

    class PqRulebook extends HTMLElement
    {
        static observedAttributes: string[] = [...PASSED];
        #mounted: Mounted | null = null;

        connectedCallback() { this.#open(); }

        disconnectedCallback()
        {
            this.#mounted?.destroy();
            this.#mounted = null;
        }

        attributeChangedCallback(name: string, before: string | null, value: string | null)
        {
            if(!this.#mounted || before === value) { return; }
            if(name === "src" || YES_NO.includes(name))
            {
                this.disconnectedCallback();
                this.#open();
            }
            else { this.#mounted.update({ [name]: value ?? undefined }); }
        }

        get settings() : SiteSettings | undefined { return this.#mounted?.settings; }

        update(next: Partial<MountRequest>) { this.#mounted?.update(next); }

        #open()
        {
            if(!this.hasAttribute("src")) { return; }
            const options = Object.fromEntries(PASSED.flatMap((name) =>
            {
                const value = this.getAttribute(name);
                return value === null ? [] : [[name, YES_NO.includes(name) ? value !== "false" : value]];
            })) as MountRequest;
            const mounted = mount(this, options);
            for(const name of ["ready", "error"] as const)
            {
                mounted.on(name, (detail) => this.dispatchEvent(new CustomEvent(name, { detail })));
            }
            this.#mounted = mounted;
        }
    }

    customElements.define(RULEBOOK_TAG, PqRulebook);
}
