// The self-contained build WITH the rules aid inside: the whole rulebook surface plus the tree engine
// and its section links, for a page that only loads the library and links no CSS of its own.
import { registerRulesAidAdapter } from "./register";

registerRulesAidAdapter();

export * from "../index";
