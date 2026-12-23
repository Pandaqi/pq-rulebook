// The rules-aid build for a page that links the rulebook stylesheet itself (and maybe the rules-aid
// stylesheet): no embedded CSS, but the tree engine and its section links are registered.
import { registerRulesAidAdapter } from "./register";

registerRulesAidAdapter();

export * from "../global";
