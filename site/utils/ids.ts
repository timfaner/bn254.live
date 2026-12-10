/**
 * Element ids for components rendered many times on a page (tooltips). A
 * build-wide counter: unique within every page, and stable for a given build
 * order, unlike random ids.
 */
let n = 0;
export const nextId = (prefix: string): string => `${prefix}-${(++n).toString(36)}`;
