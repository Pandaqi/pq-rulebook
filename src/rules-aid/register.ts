// Wires the @pandaqi/pq-rules-aid adapter into the rulebook's rules-aid panel. Imported (for its
// side effect) only by the `/rules-aid` entries, so the core entry stays free of the tree engine.
import { mountRulebookTrees } from "@pandaqi/pq-rules-aid/rulebook";
import { registerRulesAidMounter } from "./ui";

export const registerRulesAidAdapter = () => registerRulesAidMounter((options) => mountRulebookTrees({
    api: options.api,
    root: options.root,
    autoBind: options.autoBind,
    follow: options.follow,
    onError: options.onError,
}));
