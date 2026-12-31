// Ids that differ between rulebooks on one page, without chance: the same page gives the same markup.
let count = 0;

export const uniqueID = (prefix:string) => `${prefix}-${++count}`;
