// A wording entry that is a list holds one item in each paragraph (R-WORDING-002). Returns the items.
export const list = (value) => value.split(/\n\n/).map((s) => s.trim()).filter(Boolean);
