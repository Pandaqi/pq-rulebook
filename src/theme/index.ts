import { registerRulebookThemer } from "./hook";
import { wearRulebook } from "./wear";

registerRulebookThemer(wearRulebook);

export { wearRulebook };
export * from "./hook";
